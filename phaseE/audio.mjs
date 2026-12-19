// V2.6 Audio Overhaul — Deterministic 48 kHz Stereo Procedural Synthesizer
// Isolated write path: public/audio-v2/{sfx,bgm}.wav & out/phaseE/audio/stems/*.wav
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import {
  RATE,
  TAU,
  createRng,
  createStereo,
  panGains,
  clamp,
  smoothstep,
  ease,
  easeDeriv,
  midiHz,
  softClip,
  Biquad,
  applyBiquadStereo,
  addReverb,
  compressStereo,
  limitStereo,
  measureStereo,
  writeStereoWav,
  goertzelDb,
} from "./audio/dsp.mjs";

const timelineSrc = readFileSync("src/config/timeline.ts", "utf8");
const { fps, frames, duration, cues, entry, chase } = await import(
  "data:text/javascript," + encodeURIComponent(stripTypeScriptTypes(timelineSrc))
);

const SPF = RATE / fps; // Exactly 800 samples/frame @ 48 kHz / 60 fps
const N = duration * SPF; // 5384 * 800 = 4,307,200 samples (89.733333 s)
const offsets = frames.map((_, i) =>
  frames.slice(0, i).reduce((a, b) => a + b, 0),
);
const rand = createRng(20260526);

// Separate stems for transparent mix control and QA inspection
const motors = createStereo(N);
const impacts = createStereo(N);
const fxTension = createStereo(N);
const bleepStem = createStereo(N);
const bgm = createStereo(N);

function frameToSample(globalFrame) {
  return Math.round(globalFrame * SPF);
}

function addMonoEvent(dst, globalFrame, durationSec, pan, fn, attSec = 0.006, relSec = 0.04) {
  const start = frameToSample(globalFrame);
  const count = Math.min(N - start, Math.round(durationSec * RATE));
  if (start >= N || count <= 0) return;
  const [gL, gR] = panGains(pan);
  const attSamp = Math.max(1, Math.round(attSec * RATE));
  const relSamp = Math.max(1, Math.round(relSec * RATE));
  for (let i = 0; i < count; i++) {
    const idx = start + i;
    if (idx < 0) continue;
    let env = 1;
    if (i < attSamp) env = 0.5 - 0.5 * Math.cos((Math.PI * i) / attSamp);
    const rem = count - 1 - i;
    if (rem < relSamp) {
      env *= 0.5 - 0.5 * Math.cos((Math.PI * rem) / relSamp);
    }
    const v = fn(i / RATE, i / count, globalFrame + i / SPF) * env;
    dst.L[idx] += v * gL;
    dst.R[idx] += v * gR;
  }
}

// ============================================================================
// 1. LAYERED MOTORCYCLE & WIND ENGINE (CURVE-DRIVEN)
// ============================================================================
// style: "matic" (family cyan), "cop" (aggressive pursuit/escort), "ojol" (light commuter)
function renderEngine(opts) {
  const {
    startFrame,
    endFrame,
    style = "matic",
    gain = 0.25,
    speedFn, // returns normalized speed [0..1.5]
    throttleFn = () => 0.3, // returns throttle load [0..1]
    panFn = () => 0,
    distanceFn = () => 0, // 0 = close, 1 = far (low-pass + softer)
    detune = 1.0,
    attSec = 0.08,
    relSec = 0.14,
  } = opts;

  const start = frameToSample(startFrame);
  const count = Math.min(N - start, frameToSample(endFrame) - start);
  if (start >= N || count <= 0) return;

  const attSamp = Math.max(1, Math.round(attSec * RATE));
  const relSamp = Math.max(1, Math.round(relSec * RATE));

  const isCop = style === "cop";
  const isOjol = style === "ojol";
  const baseRpm = (isCop ? 38 : isOjol ? 46 : 44) * detune;
  const maxRpm = (isCop ? 124 : isOjol ? 102 : 108) * detune;

  const exhaustLpf = new Biquad();
  const bodyBpf = new Biquad();
  const windBpf = new Biquad();
  const roadLpf = new Biquad();
  const distLpf = new Biquad();

  let phase = rand() * TAU;
  let cvtPhase = rand() * TAU;
  let subPhase = rand() * TAU;
  let lastSpeed = clamp(speedFn(startFrame), 0, 1.5);

  for (let i = 0; i < count; i++) {
    const idx = start + i;
    if (idx < 0) continue;
    const gf = startFrame + i / SPF;
    const t = i / RATE;
    const spd = clamp(speedFn(gf), 0, 1.5);
    const thr = clamp(throttleFn(gf), 0, 1.2);
    const dist = clamp(distanceFn(gf), 0, 1);

    // Smooth micro-flutter and engine combustion jitter
    const accel = clamp((spd - lastSpeed) * 900, -1, 1);
    lastSpeed = spd;
    const jitter =
      1.6 * Math.sin(t * 17.3 + detune * 3) +
      0.9 * Math.sin(t * 41.7) +
      0.5 * (rand() * 0.4);
    const rpm =
      baseRpm +
      (maxRpm - baseRpm) * Math.pow(clamp(spd, 0, 1.3), 0.85) +
      16 * thr +
      8 * Math.max(0, accel) +
      jitter;

    phase += (TAU * rpm) / RATE;
    subPhase += (TAU * rpm * 0.5) / RATE;
    cvtPhase += (TAU * (rpm * (isCop ? 4.2 : 5.4))) / RATE;

    // Update filters every 16 samples for efficiency without zipper noise
    if ((i & 15) === 0) {
      const exhaustCut =
        (isCop ? 420 : 340) +
        (isCop ? 1150 : 780) * clamp(spd + 0.45 * thr, 0, 1.4);
      exhaustLpf.setLowpass(exhaustCut, isCop ? 1.05 : 0.85);
      bodyBpf.setBandpass(
        (isCop ? 210 : 280) + 260 * clamp(spd, 0, 1.2),
        1.4,
      );
      windBpf.setBandpass(260 + 820 * spd, 0.9);
      roadLpf.setLowpass(180 + 460 * spd, 0.8);
      distLpf.setLowpass(4800 * (1 - 0.72 * dist) + 420, 0.75);
    }

    // 4-stroke asymmetric firing waveshape + upper harmonics
    const rawCore =
      0.48 * Math.sin(phase) +
      0.32 * Math.sin(phase * 2 + 0.35) +
      0.20 * Math.sin(phase * 3 - 0.2) +
      0.11 * Math.sin(phase * 4 + 0.5) +
      (isCop ? 0.14 * Math.sin(phase * 5) + 0.22 * Math.sin(subPhase) : 0.06 * Math.sin(phase * 5));
    const shaped = softClip(rawCore, isCop ? 2.1 + 0.7 * thr : 1.35 + 0.4 * thr);

    const n1 = rand();
    const n2 = rand();
    const exhaust = exhaustLpf.process(shaped + (isCop ? 0.16 : 0.08) * n1);
    const body = bodyBpf.process(shaped);
    const cvt =
      (isCop ? 0.035 : 0.075) *
      (0.3 + 0.7 * spd) *
      Math.sin(cvtPhase + 0.15 * Math.sin(phase));
    const wind = windBpf.process(n2) * (0.04 + 0.44 * spd * spd);
    const road = roadLpf.process(n1) * (0.04 + 0.24 * spd);

    const dynGain = (0.45 + 0.55 * clamp(spd + 0.35 * thr, 0, 1.3)) * (1 - 0.55 * dist);
    let sig = distLpf.process(0.68 * exhaust + 0.28 * body + cvt + wind + road) * dynGain * gain;

    // Envelope
    let env = 1;
    if (i < attSamp) env = 0.5 - 0.5 * Math.cos((Math.PI * i) / attSamp);
    const rem = count - 1 - i;
    if (rem < relSamp) env *= 0.5 - 0.5 * Math.cos((Math.PI * rem) / relSamp);
    sig *= env;

    const [gL, gR] = panGains(panFn(gf));
    motors.L[idx] += sig * gL;
    motors.R[idx] += sig * gR;
  }
}

// --- S1 Entry (global 180..719) ---
// 1a. Family cyan scooter enters relaxed (0..100), muffled idle on freeze (100..220), accelerates out (220..310)
renderEngine({
  startFrame: offsets[1],
  endFrame: offsets[1] + entry.ambush + 4,
  style: "matic",
  gain: 0.28,
  speedFn: (gf) => {
    const f = gf - offsets[1];
    if (f < entry.freeze) {
      // Derivative of 560 * e(f, 0, 100), normalized ~0..0.65 (relaxed home cruise)
      return 0.16 + 0.52 * (easeDeriv(f, 0, 100) * 66.67);
    }
    if (f < entry.resume) {
      return 0.08; // Freeze card idle
    }
    const run = clamp((f - entry.resume) / 90, 0, 1);
    return 0.14 + 0.72 * run;
  },
  throttleFn: (gf) => {
    const f = gf - offsets[1];
    if (f >= entry.freeze && f < entry.resume) return 0.04;
    if (f >= entry.resume) return 0.25 + 0.65 * clamp((f - entry.resume) / 90, 0, 1);
    return 0.25;
  },
  distanceFn: (gf) => {
    const f = gf - offsets[1];
    if (f >= entry.freeze && f < entry.resume) return 0.72; // Pull back cleanly during character intro freeze
    if (f > 280) return clamp((f - 280) / 35, 0, 0.75);
    return 0.15;
  },
  panFn: (gf) => {
    const f = gf - offsets[1];
    if (f < entry.freeze) return -0.45 + 0.55 * ease(f, 0, 96);
    if (f < entry.resume) return 0.1;
    return 0.1 + 0.55 * clamp((f - entry.resume) / 90, 0, 1);
  },
  attSec: 0.12,
  relSec: 0.12,
});

// 1b. Ambush 2 police bikes idling (310..510), revving on HEI KEJAR (372), launching hard (510..540 -> into S2)
for (const [idxBike, det, panBase] of [
  [0, 0.94, -0.28],
  [1, 1.05, 0.22],
]) {
  renderEngine({
    startFrame: offsets[1] + entry.ambush,
    endFrame: offsets[2] + 16,
    style: "cop",
    gain: idxBike === 0 ? 0.17 : 0.21,
    detune: det,
    speedFn: (gf) => {
      const f = gf - offsets[1];
      if (f < entry.launch) {
        // Aggressive throttle blip at entry.shout (372)
        const rev = Math.exp(-(((f - (entry.shout + 16)) / 18) ** 2)) * 0.42;
        const rev2 = Math.exp(-(((f - (entry.launch - 18)) / 14) ** 2)) * 0.25;
        return 0.11 + rev + rev2;
      }
      const go = clamp((f - entry.launch) / 30, 0, 1.3);
      return 0.25 + 1.05 * go;
    },
    throttleFn: (gf) => {
      const f = gf - offsets[1];
      if (f >= entry.launch) return 1.0;
      const rev = Math.exp(-(((f - (entry.shout + 14)) / 15) ** 2)) * 0.85;
      return 0.15 + rev;
    },
    panFn: (gf) => {
      const f = gf - offsets[1];
      const go = clamp((f - entry.launch) / 30, 0, 1);
      return clamp(panBase + 0.45 * go, -0.7, 0.7);
    },
    distanceFn: (gf) => {
      const f = gf - offsets[1];
      return f < entry.launch ? 0.22 : 0.05;
    },
    attSec: 0.09,
    relSec: 0.12,
  });
}

// --- S2 Chase (global 720..1379) ---
// Road velocity curve from phaseC2/story.tsx: constant 11 px/f until brake (556), linear decel to 0 at stop (605)
const s2Speed = (localF) => {
  if (localF < chase.brake) {
    // Slight surge entering low street shot (390)
    return localF >= chase.street ? 1.18 : 1.05;
  }
  if (localF <= chase.stop) {
    return 1.18 * (1 - (localF - chase.brake) / (chase.stop - chase.brake));
  }
  return 0.06; // trembling idle at dead-end wall
};

// 2a. Family cyan scooter fleeing at peak RPM, then hard decel at 556..605
renderEngine({
  startFrame: offsets[2],
  endFrame: offsets[2] + frames[2],
  style: "matic",
  gain: 0.23,
  detune: 1.06,
  speedFn: (gf) => s2Speed(gf - offsets[2]),
  throttleFn: (gf) => {
    const f = gf - offsets[2];
    if (f >= chase.brake) return 0.03;
    return 0.92;
  },
  distanceFn: (gf) => {
    const f = gf - offsets[2];
    if (f >= chase.map && f < chase.street) return 0.46; // Overhead formation map perspective
    if (f > chase.stop + 8) return 0.35;
    return 0.04;
  },
  panFn: (gf) => {
    const f = gf - offsets[2];
    if (f < chase.map) return 0.22;
    if (f < chase.street) return 0.08 * Math.sin(f * 0.04);
    return 0.05;
  },
  attSec: 0.05,
  relSec: 0.14,
});

// 2b. Four pursuing police bikes layered (3 distinct cop layers + family = full 4-bike chase pack!)
for (const [det, panBase, gainBike, stopShift] of [
  [0.88, -0.42, 0.145, 4],
  [1.01, -0.18, 0.13, 7],
  [1.13, 0.34, 0.11, 10],
]) {
  renderEngine({
    startFrame: offsets[2],
    endFrame: offsets[2] + chase.stop + 32,
    style: "cop",
    gain: gainBike,
    detune: det,
    speedFn: (gf) => {
      const f = gf - offsets[2];
      if (f < chase.brake) return 1.12 + 0.06 * Math.sin(f * 0.07 + det * 5);
      const u = clamp((f - chase.brake) / (chase.stop - chase.brake + stopShift), 0, 1);
      return 1.12 * (1 - u);
    },
    throttleFn: (gf) => (gf - offsets[2] < chase.brake ? 0.95 : 0.05),
    distanceFn: (gf) => {
      const f = gf - offsets[2];
      if (f >= chase.map && f < chase.street) return 0.48;
      if (f >= chase.street && f < chase.brake) return 0.28; // Following behind in low street shot
      if (f >= chase.brake) return 0.38 + 0.35 * clamp((f - chase.brake) / 60, 0, 1);
      return 0.12;
    },
    panFn: (gf) => {
      const f = gf - offsets[2];
      return clamp(panBase + 0.12 * Math.sin(f * 0.035 + det * 4), -0.65, 0.65);
    },
    attSec: 0.05,
    relSec: 0.22,
  });
}

// --- S2 EMERGENCY BRAKE, TIRE SKID & SUSPENSION THUD (local 556..605) ---
{
  const brakeStart = offsets[2] + chase.brake; // global 1276
  const brakeFrames = chase.stop - chase.brake; // 49 frames = 0.8167 s
  const skidDur = (brakeFrames + 4) / fps; // ~0.883 s
  const bpf1 = new Biquad();
  const bpf2 = new Biquad();
  const bpf3 = new Biquad();
  const gritBpf = new Biquad();
  let p1 = 0,
    p2 = 0,
    p3 = 0;

  addMonoEvent(
    motors,
    brakeStart,
    skidDur,
    0.05,
    (t, u) => {
      // Exact speed envelope matching road'(f) = 1 - (f-556)/49
      const speed = Math.max(0, 1 - u * 1.03);
      // Multi-modal tire rubber resonance + micro stick-slip chatter
      const chatter = 1 + 0.28 * Math.sin(TAU * (38 - 18 * u) * t) + 0.14 * Math.sin(TAU * 93 * t);
      const f1 = 1090 - 440 * u + 32 * Math.sin(47 * t);
      const f2 = 1560 - 590 * u + 45 * Math.sin(63 * t);
      const f3 = 2380 - 920 * u;

      p1 += (TAU * f1) / RATE;
      p2 += (TAU * f2) / RATE;
      p3 += (TAU * f3) / RATE;

      const n = rand();
      bpf1.setBandpass(f1, 3.8);
      bpf2.setBandpass(f2, 4.2);
      bpf3.setBandpass(f3, 3.5);
      gritBpf.setBandpass(620 - 300 * u, 1.1);

      const modal =
        0.48 * bpf1.process(n * 2.1 + 0.09 * Math.sin(p1)) +
        0.34 * bpf2.process(n * 1.9 + 0.07 * Math.sin(p2)) +
        0.20 * bpf3.process(n * 1.6 + 0.04 * Math.sin(p3));
      const asphaltGrit = 0.46 * gritBpf.process(n) * Math.pow(speed, 0.65);
      const squealEnv = Math.pow(speed, 0.65) * (0.78 + 0.22 * chatter);
      return 0.64 * (modal * squealEnv + asphaltGrit);
    },
    0.012,
    0.08,
  );

  // Initial brake caliper bite + weight pitch forward at f=556
  addMonoEvent(
    motors,
    brakeStart,
    0.26,
    0.0,
    (t) => {
      const f = 92 * Math.exp(-10 * t) + 42;
      return (
        0.48 * Math.sin(TAU * f * t) * Math.exp(-16 * t) +
        0.22 * rand() * Math.exp(-42 * t)
      );
    },
    0.002,
    0.06,
  );

  // Heavy front-fork suspension bottom-out & rebound thud right at stop (f=603..608)
  const stopFrame = offsets[2] + chase.stop - 1;
  const susLpf = new Biquad().setLowpass(240, 1.2);
  addMonoEvent(
    motors,
    stopFrame,
    0.38,
    0.04,
    (t) => {
      const thud = Math.sin(TAU * (58 * t + 1.8 * (1 - Math.exp(-34 * t)))) * Math.exp(-12 * t);
      const rebound =
        t > 0.085
          ? 0.42 * Math.sin(TAU * 46 * (t - 0.085)) * Math.exp(-16 * (t - 0.085))
          : 0;
      const clunk = susLpf.process(rand()) * Math.exp(-28 * t);
      return 0.72 * thud + 0.45 * rebound + 0.38 * clunk;
    },
    0.002,
    0.09,
  );
}

// --- S3 Police Motorcycles Arriving (global 1380..2119) ---
// 3a. Heavy cop pulls up and stops (local 30..87 -> e(f, 30, 87))
renderEngine({
  startFrame: offsets[3] + 22,
  endFrame: offsets[3] + 98,
  style: "cop",
  gain: 0.26,
  detune: 0.86,
  speedFn: (gf) => {
    const f = gf - offsets[3];
    if (f < 30) return 0.55;
    if (f <= 87) return 0.08 + 0.68 * (easeDeriv(f, 30, 87) * 38);
    return 0.04;
  },
  throttleFn: (gf) => (gf - offsets[3] < 65 ? 0.42 : 0.04),
  panFn: (gf) => -0.65 + 0.45 * ease(gf - offsets[3], 30, 87),
  distanceFn: (gf) => 0.35 * (1 - ease(gf - offsets[3], 30, 80)),
  attSec: 0.08,
  relSec: 0.16,
});

// 3b. Three backup bikes pull up staggered: e(f, 487+i*9, 532+i*9)
for (const [i, det, panEnd] of [
  [0, 0.92, -0.45],
  [1, 1.03, -0.15],
  [2, 1.11, 0.18],
]) {
  const a = 487 + i * 9;
  const b = 532 + i * 9;
  renderEngine({
    startFrame: offsets[3] + a - 6,
    endFrame: offsets[3] + b + 20,
    style: "cop",
    gain: 0.15,
    detune: det,
    speedFn: (gf) => {
      const f = gf - offsets[3];
      if (f < a) return 0.6;
      if (f <= b) return 0.08 + 0.62 * (easeDeriv(f, a, b) * 30);
      return 0.04;
    },
    throttleFn: (gf) => (gf - offsets[3] < b - 12 ? 0.38 : 0.04),
    panFn: (gf) => -0.75 + (panEnd + 0.75) * ease(gf - offsets[3], a, b),
    distanceFn: () => 0.38,
    attSec: 0.06,
    relSec: 0.16,
  });
}

// --- S7 -> S8 Escort Bike Carrying Rui Away (S7 local 393..464 -> S8 local 0..178) ---
renderEngine({
  startFrame: offsets[7] + 393,
  endFrame: offsets[8] + 178,
  style: "cop",
  gain: 0.20,
  detune: 0.95,
  speedFn: (gf) => {
    if (gf < offsets[8]) {
      const leave = clamp((gf - (offsets[7] + 393)) / 72, 0, 1);
      return 0.16 + 0.66 * leave;
    }
    const f8 = gf - offsets[8];
    const surge = ease(f8, 45, 178);
    return 0.78 + 0.36 * surge;
  },
  throttleFn: (gf) => (gf < offsets[8] ? 0.55 : 0.48),
  panFn: (gf) => {
    if (gf < offsets[8]) return -0.05 + 0.25 * clamp((gf - (offsets[7] + 393)) / 72, 0, 1);
    const f8 = gf - offsets[8];
    return clamp(0.2 + 0.6 * ease(f8, 45, 178), -0.8, 0.8);
  },
  distanceFn: (gf) => {
    if (gf < offsets[8]) return 0.22;
    const f8 = gf - offsets[8];
    return 0.32 + 0.65 * ease(f8, 45, 178);
  },
  attSec: 0.12,
  relSec: 0.28,
});

// --- S8 Family Scooter (Abil + Dinda): cruise 0..178, gentle stop 178..226, idle 226..325, accelerate away 325..390 ---
renderEngine({
  startFrame: offsets[8],
  endFrame: offsets[8] + 395,
  style: "matic",
  gain: 0.21,
  detune: 1.0,
  speedFn: (gf) => {
    const f = gf - offsets[8];
    if (f < 178) return 0.56;
    if (f <= 226) return 0.08 + 0.48 * (1 - (f - 178) / 48);
    if (f < 325) return 0.07; // idle while Dinda steps off
    const go = clamp((f - 325) / 57, 0, 1.15);
    return 0.12 + 0.88 * go;
  },
  throttleFn: (gf) => {
    const f = gf - offsets[8];
    if (f >= 325) return 0.82;
    if (f >= 178 && f < 325) return 0.05;
    return 0.32;
  },
  panFn: (gf) => {
    const f = gf - offsets[8];
    if (f < 178) return -0.1;
    if (f < 325) return 0.08;
    return clamp(0.08 + 0.72 * clamp((f - 325) / 57, 0, 1), -0.8, 0.8);
  },
  distanceFn: (gf) => {
    const f = gf - offsets[8];
    if (f > 350) return clamp((f - 350) / 45, 0, 0.92);
    return 0.24;
  },
  attSec: 0.14,
  relSec: 0.25,
});

// Subtle normal disc-brake friction when Abil stops gently for Dinda (S8 f=194..224)
{
  const padBpf = new Biquad();
  addMonoEvent(
    motors,
    offsets[8] + 194,
    0.48,
    0.05,
    (t, u) => {
      padBpf.setBandpass(1180 - 420 * u, 2.2);
      return 0.055 * padBpf.process(rand()) * Math.sin(Math.PI * u) * (1 - 0.4 * u);
    },
    0.04,
    0.08,
  );
}

// --- S8 Ojol Bike: approaches & slows 441..500, calm idle 500..631, departs gently home 632..765 ---
renderEngine({
  startFrame: offsets[8] + 441,
  endFrame: offsets[8] + 775,
  style: "ojol",
  gain: 0.20,
  detune: 1.08,
  speedFn: (gf) => {
    const f = gf - offsets[8];
    if (f < 500) {
      // arrival = 1 - (1-u)^2 => velocity ~ 2*(1-u)
      const u = clamp((f - 441) / 59, 0, 1);
      return 0.07 + 0.62 * (1 - u);
    }
    if (f < 632) return 0.07; // calm idle while Dinda negotiates & mounts
    // home = u^2 => velocity ~ 2*u, then easing toward house
    const u = clamp((f - 632) / 108, 0, 1);
    return 0.1 + 0.52 * Math.sin(Math.PI * 0.68 * u);
  },
  throttleFn: (gf) => {
    const f = gf - offsets[8];
    if (f >= 632 && f < 720) return 0.42;
    return 0.1;
  },
  panFn: (gf) => {
    const f = gf - offsets[8];
    if (f < 500) return 0.45 - 0.25 * ease(f, 441, 500);
    if (f < 632) return 0.2;
    return 0.2 - 0.35 * ease(f, 632, 740);
  },
  distanceFn: (gf) => {
    const f = gf - offsets[8];
    if (f < 500) return 0.62 * (1 - ease(f, 441, 500)) + 0.18;
    if (f > 700) return 0.22 + 0.6 * clamp((f - 700) / 70, 0, 1);
    return 0.22;
  },
  attSec: 0.16,
  relSec: 0.45,
});

// ============================================================================
// 2. LAYERED IMPACTS, PUNCHES, KICKS, STOMPS, FALLS & FOOTSTEPS
// ============================================================================
function addWhoosh(dst, globalFrame, durationSec, pan, gain = 0.22, fStart = 280, fEnd = 1650) {
  const bpf = new Biquad();
  addMonoEvent(
    dst,
    globalFrame,
    durationSec,
    pan,
    (t, u) => {
      const freq = fStart + (fEnd - fStart) * Math.sin(Math.PI * u);
      bpf.setBandpass(freq, 1.7);
      return gain * Math.sin(Math.PI * u) * bpf.process(rand() * 2.2);
    },
    0.01,
    0.02,
  );
}

// 4-layer cinematic impact: crisp transient crack + fleshy mid punch + sub-bass weight + grit
function addImpact(globalFrame, opts = {}) {
  const {
    power = 1.0,
    pan = 0,
    type = "punch", // "punch" | "kick" | "slam" | "stomp" | "panel" | "shout"
    preWhoosh = true,
  } = opts;

  if (preWhoosh) {
    const preFrames = type === "kick" ? 9 : type === "stomp" ? 6 : 7;
    addWhoosh(
      impacts,
      globalFrame - preFrames,
      preFrames / fps + 0.02,
      pan * 0.8,
      (type === "stomp" ? 0.14 : 0.22) * power,
      type === "kick" ? 220 : 340,
      type === "kick" ? 1150 : 1900,
    );
  }

  const crackBpf = new Biquad().setBandpass(
    type === "punch" ? 2350 : type === "stomp" ? 1450 : type === "slam" ? 1100 : 1750,
    1.2,
  );
  const midBpf = new Biquad().setBandpass(
    type === "punch" ? 290 : type === "kick" ? 175 : type === "stomp" ? 150 : 210,
    1.1,
  );
  const subStartHz =
    type === "kick"
      ? 112
      : type === "slam"
        ? 98
        : type === "stomp"
          ? 104
          : type === "panel"
            ? 86
            : 128;
  const subEndHz =
    type === "kick" ? 44 : type === "slam" ? 38 : type === "stomp" ? 42 : 52;
  const decaySub = type === "kick" || type === "slam" ? 10.5 : type === "stomp" ? 12.5 : 14.5;
  const crackAmt = type === "punch" ? 0.95 : type === "panel" ? 0.35 : type === "shout" ? 0.45 : 0.72;
  const subAmt = type === "kick" || type === "slam" ? 1.05 : type === "stomp" ? 0.96 : 0.82;

  let subPhase = 0;
  let midPhase = 0;
  const dur = type === "slam" || type === "kick" ? 0.56 : 0.44;

  addMonoEvent(
    impacts,
    globalFrame,
    dur,
    pan,
    (t) => {
      const fSub = subEndHz + (subStartHz - subEndHz) * Math.exp(-32 * t);
      const fMid = (type === "punch" ? 230 : 165) * Math.exp(-18 * t) + 75;
      subPhase += (TAU * fSub) / RATE;
      midPhase += (TAU * fMid) / RATE;

      const n = rand();
      const crack = crackBpf.process(n) * Math.exp(-95 * t) * crackAmt;
      const bodyNoise = midBpf.process(n) * Math.exp(-28 * t) * 0.65;
      const midTone = Math.sin(midPhase) * Math.exp(-22 * t) * 0.42;
      const sub = Math.sin(subPhase) * Math.exp(-decaySub * t) * subAmt;

      return power * 0.78 * softClip(crack + bodyNoise + midTone + sub, 1.35);
    },
    0.0005, // Ultra-crisp transient onset right on the exact frame!
    0.05,
  );
}

function addFootstep(globalFrame, pan = 0, power = 0.22, hard = false) {
  const lpf = new Biquad().setLowpass(hard ? 1400 : 850, 0.9);
  const hpf = new Biquad().setHighpass(95, 0.8);
  addMonoEvent(
    impacts,
    globalFrame,
    0.11,
    pan,
    (t) => {
      const n = hpf.process(lpf.process(rand()));
      const thud = Math.sin(TAU * (85 * t + 0.4 * (1 - Math.exp(-40 * t)))) * Math.exp(-38 * t);
      return power * (0.55 * n * Math.exp(-45 * t) + 0.45 * thud);
    },
    0.001,
    0.03,
  );
}

function addClothGrab(globalFrame, durationSec, pan = 0, power = 0.25) {
  const bpf = new Biquad().setBandpass(720, 1.1);
  addMonoEvent(
    impacts,
    globalFrame,
    durationSec,
    pan,
    (t, u) => power * bpf.process(rand()) * Math.sin(Math.PI * u) * (0.7 + 0.3 * Math.sin(t * 48)),
    0.008,
    0.03,
  );
}

// --- S3 footsteps, guard grab, punch (681), kick (721) ---
for (const lf of [8, 22, 36, 50]) addFootstep(offsets[3] + lf, 0.25, 0.16); // Rui stepping back in panic
for (const lf of [632, 646, 658, 666]) addFootstep(offsets[3] + lf, -0.2, 0.24, true); // Guards & attacker rush
addClothGrab(offsets[3] + 648, 0.22, 0.0, 0.28); // Guards lock Rui's arms
addImpact(offsets[3] + cues.punch[0], { power: 1.05, pan: 0.04, type: "punch", preWhoosh: true }); // f=681 (global 2061)
addImpact(offsets[3] + cues.punch[1], { power: 1.15, pan: 0.06, type: "kick", preWhoosh: true }); // f=721 (global 2101)

// --- S4 split panel cues (44, 116), Abil steps, Abil hit (161) & fall (193), cop shout (369) ---
addImpact(offsets[4] + cues.panel[0], { power: 0.44, pan: -0.15, type: "panel", preWhoosh: false });
addImpact(offsets[4] + cues.panel[1], { power: 0.48, pan: 0.1, type: "panel", preWhoosh: false });
for (const lf of [68, 94, 120, 146]) addFootstep(offsets[4] + lf, -0.25 + (lf - 68) * 0.004, 0.2, true);
addImpact(offsets[4] + cues.panel[2], { power: 1.12, pan: 0.02, type: "punch", preWhoosh: true }); // f=161 (global 2281)
addImpact(offsets[4] + 193, { power: 0.72, pan: -0.22, type: "slam", preWhoosh: false }); // Abil hits ground
addImpact(offsets[4] + 369, { power: 0.62, pan: 0.22, type: "shout", preWhoosh: false }); // Cop barks DIAM!!
for (const lf of [375, 391, 405]) addFootstep(offsets[4] + lf, -0.3, 0.19, true); // Friend steps back

// --- S5 threat cues (36, 90) & heavy cop footsteps (144, 160, 174) ---
addImpact(offsets[5] + cues.threat[0], { power: 0.34, pan: -0.12, type: "panel", preWhoosh: false });
addImpact(offsets[5] + cues.threat[1], { power: 0.38, pan: 0.12, type: "panel", preWhoosh: false });
for (const lf of [144, 159, 173]) addFootstep(offsets[5] + lf, -0.35 + (lf - 144) * 0.01, 0.26, true);

// --- S6 chase run, collar grab, drag, fall (100), 4 stomps (138, 181, 224, 262) ---
for (const lf of [4, 15, 26, 36]) addFootstep(offsets[6] + lf, -0.1 + lf * 0.008, 0.24, true); // Rui sprinting
addClothGrab(offsets[6] + 36, 0.24, 0.0, 0.38); // Collar catch at f=37
addClothGrab(offsets[6] + 52, 0.38, -0.05, 0.30); // Violent drag pull 44..75
// Fall to ground: cues.ground[0] = 100 (global 3704)
addImpact(offsets[6] + cues.ground[0], { power: 1.06, pan: 0.02, type: "slam", preWhoosh: false });
// Gravel scrape after fall
addClothGrab(offsets[6] + 102, 0.22, 0.04, 0.24);
// Four stomps: cues.ground[1..4] = [138, 181, 224, 262]
cues.ground.slice(1).forEach((lf, idx) => {
  const powers = [0.96, 1.06, 0.98, 1.08];
  const pans = [-0.04, 0.05, -0.03, 0.04];
  addImpact(offsets[6] + lf, {
    power: powers[idx],
    pan: pans[idx],
    type: "stomp",
    preWhoosh: true,
  });
});
// Dinda rushing in to shield Rui (151..207)
for (const lf of [156, 170, 184, 197]) addFootstep(offsets[6] + lf, -0.45 + (lf - 156) * 0.01, 0.19);
addClothGrab(offsets[6] + 198, 0.2, -0.05, 0.2); // Dinda drops to shield Rui

// --- S7 known officer footsteps & intervention ---
for (const lf of [8, 22, 33]) addFootstep(offsets[7] + lf, 0.42 - lf * 0.005, 0.22, true);
for (const lf of [228, 244, 258]) addFootstep(offsets[7] + lf, 0.28, 0.25, true);
// S8 Dinda steps off bike (228..252) & mounts ojol (602..626)
for (const lf of [231, 245]) addFootstep(offsets[8] + lf, -0.15, 0.13);
for (const lf of [602, 616]) addFootstep(offsets[8] + lf, 0.1, 0.12);

// ============================================================================
// 3. AMBIENCE, TENSION DRONE, HEARTBEAT, GUN MECHANICS & TRANSITIONS
// ============================================================================

// 3a. Night-alley continuous ambience (subtle night breeze + distant urban air + faint crickets in quiet S1/S8)
{
  const airLpfL = new Biquad().setLowpass(540, 0.75);
  const airLpfR = new Biquad().setLowpass(580, 0.75);
  const airHpfL = new Biquad().setHighpass(95, 0.7);
  const airHpfR = new Biquad().setHighpass(95, 0.7);
  const cricketBpf = new Biquad().setBandpass(4150, 9.0);
  const murmurBpf = new Biquad().setBandpass(380, 1.5);

  for (let i = 0; i < N; i++) {
    const gf = i / SPF;
    const t = i / RATE;
    const nL = airHpfL.process(airLpfL.process(rand()));
    const nR = airHpfR.process(airLpfR.process(rand()));
    const breezeMod = 0.7 + 0.3 * Math.sin(TAU * 0.14 * t + 0.4);
    // Keep ambience quiet during loud chase/rewind, slightly present in dark alley scenes
    let ambGain = 0.072;
    if (gf >= offsets[2] && gf < offsets[2] + chase.stop) ambGain = 0.032;
    if (gf >= offsets[8]) ambGain = 0.078;

    let L = nL * ambGain * breezeMod;
    let R = nR * ambGain * (0.7 + 0.3 * Math.sin(TAU * 0.13 * t + 1.9));

    // Faint nocturnal cricket pulse in calm S1 (before ambush) & quiet S8
    const quietNight =
      (gf >= offsets[1] && gf < offsets[1] + entry.ambush) ||
      (gf >= offsets[8] + 220 && gf < offsets[8] + 740);
    if (quietNight) {
      const chirpGate =
        Math.max(0, Math.sin(TAU * 2.2 * t)) ** 6 *
        (0.5 + 0.5 * Math.sin(TAU * 28 * t));
      const c = 0.011 * chirpGate * Math.sin(TAU * 4120 * t + 0.2 * cricketBpf.process(rand()));
      L += c * 0.85;
      R += c * 0.45;
    }

    // Subtle muffled crowd murmur when neighbours gather in S6 (229..535) & S7 (0..69)
    if (gf >= offsets[6] + 229 && gf < offsets[7] + 75) {
      const crowdEnv =
        ease(gf, offsets[6] + 229, offsets[6] + 310) *
        (1 - ease(gf, offsets[7] + 20, offsets[7] + 75));
      const m = murmurBpf.process(rand()) * 0.065 * crowdEnv * (0.75 + 0.25 * Math.sin(t * 7.1));
      L += m * 0.9;
      R += m * 1.1;
    }

    fxTension.L[i] += L;
    fxTension.R[i] += R;
  }
}

// 3b. Low Tension Drone (S0, S3 todongan, S5 todongan & zoom, S6)
function addTensionDrone(startFrame, endFrame, baseHz, peakGain, riseCurve = false) {
  const lpf = new Biquad().setLowpass(240, 0.9);
  const start = frameToSample(startFrame);
  const count = Math.min(N - start, frameToSample(endFrame) - start);
  if (start >= N || count <= 0) return;
  let p1 = 0,
    p2 = 0;
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const t = i / RATE;
    const f1 = baseHz * (riseCurve ? 1 + 0.14 * u : 1);
    const f2 = f1 * 1.498; // dark fifth
    p1 += (TAU * f1) / RATE;
    p2 += (TAU * f2) / RATE;
    const env =
      smoothstep(u / 0.12) *
      smoothstep((1 - u) / 0.14) *
      (riseCurve ? 0.55 + 0.65 * u : 1.0);
    const sig =
      peakGain *
      env *
      lpf.process(
        0.58 * Math.sin(p1) +
          0.26 * Math.sin(p1 * 2 + 0.4 * Math.sin(t * 1.7)) +
          0.18 * Math.sin(p2) +
          0.08 * rand(),
      );
    const sway = 0.15 * Math.sin(t * 0.7);
    const [gL, gR] = panGains(sway);
    fxTension.L[start + i] += sig * gL;
    fxTension.R[start + i] += sig * gR;
  }
}

addTensionDrone(0, 134, 46, 0.17, false); // S0 Hook gunpoint
addTensionDrone(offsets[3] + 95, offsets[3] + 490, 44, 0.18, true); // S3 Gunpoint interrogation
addTensionDrone(offsets[5] + 145, offsets[5] + 445, 45, 0.16, false); // S5 First gun threat
addTensionDrone(offsets[5] + 597, offsets[5] + 835, 44, 0.22, true); // S5 Zoom-in build to sensor5
addTensionDrone(offsets[6] + 20, offsets[6] + 368, 43, 0.14, false); // S6 Drag & crowd tension

// 3c. Realistic Lub-Dub Heartbeat (accelerating smoothly in tense gunpoint windows)
function addHeartbeatSpan(startFrame, endFrame, beatFramesStart, beatFramesEnd, gainStart, gainEnd) {
  let cursor = startFrame;
  const span = Math.max(1, endFrame - startFrame);
  while (cursor < endFrame - 12) {
    const u = clamp((cursor - startFrame) / span, 0, 1);
    const beat = beatFramesStart + (beatFramesEnd - beatFramesStart) * u;
    const gain = gainStart + (gainEnd - gainStart) * u;

    // LUB (deeper, stronger)
    addMonoEvent(
      fxTension,
      cursor,
      0.24,
      0,
      (t) =>
        gain *
        0.92 *
        Math.sin(TAU * (52 * t + 0.85 * (1 - Math.exp(-46 * t)))) *
        Math.exp(-15.5 * t),
      0.005,
      0.04,
    );
    // DUB (slightly higher, softer, 10 frames = ~167 ms later)
    addMonoEvent(
      fxTension,
      cursor + Math.round(beat * 0.24),
      0.2,
      0,
      (t) =>
        gain *
        0.58 *
        Math.sin(TAU * (66 * t + 0.65 * (1 - Math.exp(-54 * t)))) *
        Math.exp(-18.5 * t),
      0.004,
      0.04,
    );
    cursor += beat;
  }
}

addHeartbeatSpan(6, 130, 44, 36, 0.22, 0.30); // S0 Hook
addHeartbeatSpan(offsets[3] + 104, offsets[3] + 444, 48, 40, 0.21, 0.30); // S3 Gunpoint
addHeartbeatSpan(offsets[5] + 152, offsets[5] + 440, 44, 38, 0.21, 0.27); // S5 Aim 1
addHeartbeatSpan(offsets[5] + 598, offsets[5] + 826, 40, 27, 0.23, 0.36); // S5 Zoom 597..831 escalating fast!

// 3d. Mechanical Weapon Draw / Cock Clicks (S0 f=12, S3 f=86, S5 f=172 & f=598)
function addGunClick(globalFrame, pan = -0.25, gain = 0.24) {
  const hpf = new Biquad().setHighpass(1400, 1.1);
  const bpf = new Biquad().setBandpass(3600, 3.2);
  addMonoEvent(
    fxTension,
    globalFrame,
    0.16,
    pan,
    (t) => {
      const click1 = Math.exp(-140 * t) * (0.7 * bpf.process(rand()) + 0.35 * Math.sin(TAU * 2850 * t));
      const click2 =
        t > 0.055
          ? Math.exp(-130 * (t - 0.055)) *
            (0.9 * hpf.process(rand()) + 0.4 * Math.sin(TAU * 3420 * (t - 0.055)))
          : 0;
      return gain * (click1 + click2);
    },
    0.001,
    0.02,
  );
}
addGunClick(12, -0.25, 0.20);
addGunClick(offsets[3] + 86, -0.22, 0.26);
addGunClick(offsets[5] + 172, -0.24, 0.25);
addGunClick(offsets[5] + 598, -0.22, 0.22);

// 3e. Transitions, Rewind, Whooshes & Narrative Accents
// S0 Rewind (cues.rewind = 135, 0.72 s): clean tape spin-back + filtered air sweep
{
  const bpf = new Biquad();
  let p = 0;
  let p2 = 0;
  addMonoEvent(
    fxTension,
    cues.rewind,
    0.72,
    0,
    (t, u) => {
      // High-to-low tape flutter spinback
      const tapeHz = 210 + 1350 * (1 - u) ** 1.7 + 90 * Math.sin(TAU * 34 * t);
      p += (TAU * tapeHz) / RATE;
      p2 += (TAU * (tapeHz * 1.98)) / RATE;
      bpf.setBandpass(450 + 2600 * Math.sin(Math.PI * u), 1.4);
      const air = bpf.process(rand()) * 0.42;
      const flutter = 0.72 + 0.28 * Math.sin(TAU * (26 + 38 * (1 - u)) * t);
      const tone = (0.14 * Math.sin(p) + 0.06 * Math.sin(p2)) * flutter;
      return Math.sin(Math.PI * u) * (air + tone);
    },
    0.015,
    0.04,
  );
}

// S1 Freeze card soft shutter-whoosh (entry.freeze = 100) & HEI KEJAR alert stinger (entry.shout = 372)
addWhoosh(fxTension, offsets[1] + entry.freeze - 2, 0.22, 0, 0.14, 900, 320);
addMonoEvent(
  fxTension,
  offsets[1] + entry.shout,
  0.34,
  0,
  (t) =>
    0.26 *
    (Math.sin(TAU * 110 * t) * Math.exp(-10 * t) +
      0.45 * Math.sin(TAU * 233 * t) * Math.exp(-14 * t) +
      0.22 * Math.sin(TAU * 466 * t) * Math.exp(-22 * t)),
  0.002,
  0.05,
);

// S2 Tactical map transitions (180, 390) & wall reveal tension pulse (510)
addWhoosh(fxTension, offsets[2] + chase.map - 3, 0.30, 0, 0.26, 360, 2200);
addWhoosh(fxTension, offsets[2] + chase.street - 3, 0.28, 0, 0.28, 1900, 380);
addMonoEvent(
  fxTension,
  offsets[2] + chase.wall,
  0.55,
  0,
  (t, u) =>
    0.20 *
    (Math.sin(TAU * (72 + 48 * u) * t) + 0.35 * Math.sin(TAU * (145 + 90 * u) * t)) *
    Math.sin(Math.PI * u),
  0.02,
  0.06,
);

// S5 Insert HP flashback whoosh-in (447), soft phone tuck (447+98), whoosh-out (591)
addWhoosh(fxTension, offsets[5] + cues.insert - 2, 0.38, 0, 0.26, 320, 2100);
addClothGrab(offsets[5] + cues.insert + 92, 0.28, 0.05, 0.18);
addWhoosh(fxTension, offsets[5] + 590, 0.26, 0, 0.22, 1800, 360);

// S7 Recognition (!) sting (f=21), Pesantren flashback shimmer whoosh (f=70..228), STOP resolve accent (f=229)
addMonoEvent(
  fxTension,
  offsets[7] + 21,
  0.36,
  0.22,
  (t) =>
    0.16 *
    (Math.sin(TAU * midiHz(69) * t) * Math.exp(-7 * t) +
      0.5 * Math.sin(TAU * midiHz(76) * t) * Math.exp(-9 * t)),
  0.005,
  0.06,
);
addWhoosh(fxTension, offsets[7] + 68, 0.44, 0, 0.20, 280, 1400);
// Warm shimmering pad inside Pesantren memory (f=70..228)
addMonoEvent(
  fxTension,
  offsets[7] + 70,
  158 / fps,
  0,
  (t, u) => {
    const f1 = midiHz(62), // D4
      f2 = midiHz(69), // A4
      f3 = midiHz(74); // D5
    const shim =
      0.065 *
      Math.sin(Math.PI * u) *
      (0.55 * Math.sin(TAU * f1 * t) +
        0.35 * Math.sin(TAU * f2 * t + 0.15 * Math.sin(t * 2.1)) +
        0.20 * Math.sin(TAU * f3 * t));
    return shim;
  },
  0.22,
  0.28,
);
addWhoosh(fxTension, offsets[7] + 223, 0.28, 0, 0.18, 1250, 320);
// Authoritative resolve hit at STOP (f=229)
addImpact(offsets[7] + 229, { power: 0.56, pan: 0.18, type: "panel", preWhoosh: false });

// ============================================================================
// 4. PRECISION 1000 Hz BLEEP SENSOR (GLOBAL 3462 & 3969) — ZERO BLEED
// ============================================================================
const BLEEP_FRAMES = [
  offsets[5] + cues.censor5 + 1, // 2630 + 831 + 1 = 3462 (57.700 s)
  offsets[6] + cues.censor6 + 1, // 3604 + 364 + 1 = 3969 (66.150 s)
];
const BLEEP_DUR_SEC = 0.42; // 25.2 frames = 20,160 samples
const BLEEP_GAIN = 0.21; // ~ -13.5 dBFS: crisp & clear on smartphone without piercing

for (const bf of BLEEP_FRAMES) {
  const start = frameToSample(bf);
  const count = Math.min(N - start, Math.round(BLEEP_DUR_SEC * RATE));
  const attSamp = Math.round(0.005 * RATE); // 5 ms smooth raised-cosine attack (zero click)
  const relSamp = Math.round(0.014 * RATE); // 14 ms smooth raised-cosine release
  for (let i = 0; i < count; i++) {
    let env = 1;
    if (i < attSamp) env = 0.5 - 0.5 * Math.cos((Math.PI * i) / attSamp);
    const rem = count - 1 - i;
    if (rem < relSamp) env *= 0.5 - 0.5 * Math.cos((Math.PI * rem) / relSamp);
    const v = BLEEP_GAIN * env * Math.sin((TAU * 1000 * i) / RATE);
    bleepStem.L[start + i] += v;
    bleepStem.R[start + i] += v;
  }
}

// ============================================================================
// 5. BGM INSTRUMENTAL V2 (DARK GRITTY NOIR S0-S7 -> COLD MELANCHOLIC S8)
// ============================================================================
function addBgmPad(globalFrame, midi, durSec, gain, pan = 0, warm = false) {
  const f = midiHz(midi);
  const lpf = new Biquad().setLowpass(warm ? 1850 : 980, 0.8);
  addMonoEvent(
    bgm,
    globalFrame,
    durSec,
    pan,
    (t) => {
      const vib = 0.14 * Math.sin(TAU * 1.4 * t);
      const raw =
        0.55 * Math.sin(TAU * f * t + vib) +
        0.32 * Math.sin(TAU * f * 1.0035 * t) +
        0.22 * Math.sin(TAU * f * 0.9965 * t) +
        (warm ? 0.18 * Math.sin(TAU * f * 2 * t) : 0.14 * Math.sin(TAU * f * 2 * t) + 0.06 * Math.sin(TAU * f * 3 * t));
      return gain * lpf.process(raw);
    },
    warm ? 0.45 : 0.55,
    warm ? 0.95 : 0.85,
  );
}

// Felt piano voice with gentle hammer transient & warm lowpass decay
function addFeltKey(globalFrame, midi, durSec, gain, pan = 0, dark = true) {
  const f = midiHz(midi);
  const lpf = new Biquad().setLowpass(dark ? 1500 : 2800, 0.75);
  addMonoEvent(
    bgm,
    globalFrame,
    durSec,
    pan,
    (t) => {
      const body =
        Math.sin(TAU * f * t) * Math.exp(-1.15 * t) +
        0.36 * Math.sin(TAU * f * 2.001 * t) * Math.exp(-2.6 * t) +
        0.12 * Math.sin(TAU * f * 3.005 * t) * Math.exp(-4.8 * t) +
        (dark ? 0 : 0.05 * Math.sin(TAU * f * 4.01 * t) * Math.exp(-7.2 * t));
      const hammer = 0.05 * rand() * Math.exp(-95 * t);
      return gain * lpf.process(body + hammer);
    },
    0.005,
    0.38,
  );
}

// Driving muted bass pluck for S2 chase & S6 urgency
function addBassPulse(globalFrame, midi, durSec, gain, pan = 0) {
  const f = midiHz(midi);
  const lpf = new Biquad();
  addMonoEvent(
    bgm,
    globalFrame,
    durSec,
    pan,
    (t, u) => {
      lpf.setLowpass(140 + 460 * Math.exp(-11 * t), 1.15);
      // Soft saw-like harmonic stack
      const raw =
        0.62 * Math.sin(TAU * f * t) +
        0.35 * Math.sin(TAU * f * 2 * t) +
        0.18 * Math.sin(TAU * f * 3 * t) +
        0.10 * Math.sin(TAU * f * 4 * t);
      return gain * lpf.process(raw) * Math.exp(-3.4 * t) * (1 - 0.25 * u);
    },
    0.004,
    0.04,
  );
}

// --- S0 Hook (0..179): Dark brooding D minor opening ---
addBgmPad(0, 38, 2.7, 0.34, -0.1, false); // D2
addBgmPad(0, 45, 2.7, 0.20, 0.15, false); // A2
addFeltKey(2, 50, 2.5, 0.34, -0.12, true); // D3
addFeltKey(76, 53, 1.5, 0.22, 0.18, true); // F3

// --- S1 Entry (180..719): Sparse nocturnal pulse -> ambush shift at 490 ---
addBgmPad(offsets[1], 38, 5.2, 0.26, -0.1, false);
addBgmPad(offsets[1], 50, 5.2, 0.14, 0.15, false);
for (const [lf, m, g, p] of [
  [18, 62, 0.24, -0.15],
  [96, 65, 0.20, 0.12],
  [172, 64, 0.18, -0.1],
  [248, 62, 0.22, 0.14],
]) {
  addFeltKey(offsets[1] + lf, m, 2.4, g, p, true);
}
// Ambush darker Bb -> A tension (310..540)
addBgmPad(offsets[1] + 310, 34, 3.8, 0.30, -0.15, false); // Bb1
addBgmPad(offsets[1] + 310, 41, 3.8, 0.18, 0.15, false); // F2
addFeltKey(offsets[1] + 372, 45, 2.2, 0.32, 0, true); // A2 accent on HEI KEJAR
for (let step = 0; step < 8; step++) {
  const lf = 420 + step * 15;
  addBassPulse(offsets[1] + lf, step < 4 ? 34 : 33, 0.24, 0.20 + step * 0.018, (step % 2 ? 1 : -1) * 0.1);
}

// --- S2 Chase (720..1379): High-energy noir ostinato that CUTS CLEANLY at brake (556) ---
{
  const chaseEnd = offsets[2] + chase.brake; // global 1276 — exact musical brake!
  const roots = [38, 38, 34, 33, 38, 41, 34, 33];
  // 16th-note pulse every 12 frames (5 Hz = 150 BPM driving feel!)
  for (let gf = offsets[2], step = 0; gf < chaseEnd - 4; gf += 12, step++) {
    const bar = Math.floor(step / 8);
    const root = roots[bar % roots.length];
    const accent = step % 4 === 0 ? 1.0 : step % 2 === 0 ? 0.72 : 0.48;
    const note = step % 8 === 6 ? root + 7 : step % 8 === 7 ? root + 3 : root;
    addBassPulse(gf, note, 0.22, 0.32 * accent, (step % 2 ? 0.14 : -0.14));
    // Subtle dark muted rhythmic tick
    if (step % 2 === 0) {
      addMonoEvent(
        bgm,
        gf,
        0.045,
        step % 4 === 0 ? -0.18 : 0.18,
        (t) => 0.08 * accent * rand() * Math.exp(-85 * t),
        0.001,
        0.015,
      );
    }
  }
  // Dark high-tension sustained fifths underneath chase
  for (let b = 0; b < 5; b++) {
    const gf = offsets[2] + b * 110;
    const len = Math.min(2.0, (chaseEnd - gf) / fps);
    if (len > 0.3) {
      const r = roots[b % roots.length];
      addBgmPad(gf, r + 12, len, 0.22, -0.18, false);
      addBgmPad(gf, r + 19, len, 0.15, 0.18, false);
    }
  }
  // Hollow sub-drop right after brake (556..660) leaving brake skid completely clear
  addBgmPad(chaseEnd + 6, 38, 1.7, 0.24, 0, false);
}

// --- S3 Todongan & Impact (1380..2119): Sparse dark bowed-fifths + dramatic tension ---
{
  const chords3 = [
    [0, 38, 45, 3.6],
    [190, 34, 41, 3.6],
    [380, 33, 40, 3.4],
    [540, 38, 44, 3.1], // Diminished fifth (Ab) dread into punches
  ];
  for (const [lf, r, fifth, dur] of chords3) {
    addBgmPad(offsets[3] + lf, r, dur, 0.28, -0.15, false);
    addBgmPad(offsets[3] + lf, fifth, dur, 0.16, 0.15, false);
  }
  for (const [lf, m, g] of [
    [60, 62, 0.18],
    [185, 61, 0.16],
    [320, 60, 0.17],
    [455, 58, 0.22],
    [590, 57, 0.24],
  ]) {
    addFeltKey(offsets[3] + lf, m, 2.6, g, -0.1, true);
  }
}

// --- S4 Split Panel (2120..2629): Heavy tragic dark pulse ---
{
  for (let lf = 0, step = 0; lf < frames[4] - 12; lf += 24, step++) {
    const root = lf < 222 ? (step % 4 < 2 ? 38 : 34) : step % 4 < 2 ? 33 : 34;
    addBassPulse(offsets[4] + lf, root, 0.38, step % 2 === 0 ? 0.26 : 0.17, (step % 2 ? 0.12 : -0.12));
  }
  addBgmPad(offsets[4], 38, 4.0, 0.26, -0.14, false);
  addBgmPad(offsets[4] + 222, 33, 4.8, 0.28, 0.14, false);
  addFeltKey(offsets[4] + 30, 65, 2.4, 0.22, 0.18, true);
  addFeltKey(offsets[4] + 165, 61, 2.2, 0.26, -0.18, true);
  addFeltKey(offsets[4] + 260, 62, 2.5, 0.22, 0.12, true);
  addFeltKey(offsets[4] + 372, 57, 2.4, 0.25, -0.14, true);
}

// --- S5 Ancaman & HP (2630..3603): Suspense bed -> intimate insert HP -> tense climb ---
{
  // Part 1: 0..446
  addBgmPad(offsets[5], 38, 4.0, 0.25, -0.12, false);
  addBgmPad(offsets[5] + 210, 34, 4.1, 0.25, 0.12, false);
  addFeltKey(offsets[5] + 45, 62, 2.4, 0.20, 0.15, true);
  addFeltKey(offsets[5] + 240, 60, 2.4, 0.19, -0.15, true);
  // Part 2: Insert HP flashback (447..596) — minimal fragile felt notes
  addBgmPad(offsets[5] + 447, 50, 2.5, 0.15, 0, true);
  addFeltKey(offsets[5] + 462, 69, 2.0, 0.20, -0.18, false);
  addFeltKey(offsets[5] + 520, 65, 2.0, 0.18, 0.18, false);
  // Part 3: Zoom threat & BLEEP 1 (597..973) — dark climbing drone (low frequency, clear around 1 kHz)
  addBgmPad(offsets[5] + 597, 33, 6.2, 0.28, -0.12, false);
  addBgmPad(offsets[5] + 597, 40, 6.2, 0.16, 0.12, false);
  addFeltKey(offsets[5] + 640, 57, 2.5, 0.20, 0, true);
  addFeltKey(offsets[5] + 755, 58, 2.2, 0.22, 0.12, true);
}

// --- S6 Tarikan & Warga (3604..4138): Urgent low ostinato -> somber crowd bed ---
{
  for (let lf = 0, step = 0; lf < 276; lf += 18, step++) {
    const root = step % 6 < 3 ? 38 : 34;
    addBassPulse(offsets[6] + lf, root, 0.28, 0.26, (step % 2 ? 0.15 : -0.15));
  }
  addBgmPad(offsets[6], 38, 4.6, 0.26, -0.14, false);
  addBgmPad(offsets[6] + 250, 34, 4.8, 0.26, 0.14, false);
  addFeltKey(offsets[6] + 295, 62, 2.6, 0.20, -0.12, true);
  addFeltKey(offsets[6] + 425, 60, 2.6, 0.21, 0.14, true);
}

// --- S7 Ingatan & STOP (4139..4603): De-escalation -> Warm Pesantren Memory -> Bridge to S8 ---
{
  addBgmPad(offsets[7], 38, 1.8, 0.20, -0.1, false);
  // Flashback Pesantren (70..228): Warm hopeful F major / Dm9 harmony
  addBgmPad(offsets[7] + 70, 41, 2.8, 0.22, -0.2, true); // F2
  addBgmPad(offsets[7] + 70, 53, 2.8, 0.18, 0.2, true); // F3
  addBgmPad(offsets[7] + 70, 57, 2.8, 0.14, 0, true); // A3
  addFeltKey(offsets[7] + 82, 69, 2.3, 0.28, -0.15, false); // A4
  addFeltKey(offsets[7] + 132, 72, 2.2, 0.26, 0.15, false); // C5
  addFeltKey(offsets[7] + 180, 69, 2.0, 0.22, -0.1, false); // A4
  // Intervention STOP -> Bridge to S8 (229..464)
  addBgmPad(offsets[7] + 229, 38, 4.2, 0.26, -0.14, true); // D2
  addBgmPad(offsets[7] + 229, 45, 4.2, 0.18, 0.14, true); // A2
  addFeltKey(offsets[7] + 245, 65, 2.8, 0.25, 0.12, false); // F4
  addFeltKey(offsets[7] + 340, 64, 2.8, 0.23, -0.12, false); // E4
  addFeltKey(offsets[7] + 408, 62, 2.8, 0.24, 0.08, false); // D4
}

// --- S8 Pulang & Ojol (4604..5383): Cold Melancholic Felt Piano & Soft Cello/Pad Coda ---
{
  const s8 = offsets[8];
  const prog = [
    // [localStart, durSec, chordMidi]
    [0, 3.4, [34, 46, 53, 57]], // Bb maj7
    [180, 3.4, [36, 48, 55, 57]], // C6
    [360, 3.4, [33, 45, 52, 55]], // Am7
    [540, 4.0, [38, 45, 53, 57]], // Dm (warm final resolution)
  ];
  for (const [lf, dur, notes] of prog) {
    notes.forEach((m, idx) => {
      const p = (idx - 1.5) * 0.16;
      addBgmPad(s8 + lf, m, dur, idx === 0 ? 0.28 : 0.17, p, true);
    });
  }
  // Expressive melancholic felt-piano melody (unhurried, breathing, leading home)
  const melody = [
    [16, 65, 0.40, -0.16],
    [68, 69, 0.36, 0.12],
    [118, 72, 0.38, -0.1],
    [168, 69, 0.34, 0.14],
    [220, 67, 0.38, -0.14],
    [274, 64, 0.34, 0.12],
    [326, 62, 0.36, -0.12],
    [382, 60, 0.34, 0.14],
    [438, 64, 0.38, -0.14],
    [492, 69, 0.40, 0.15],
    [548, 67, 0.36, -0.12],
    [602, 64, 0.34, 0.10],
    [652, 65, 0.36, -0.08],
    [702, 62, 0.38, 0.0], // Gentle final D4 resolving into dark fade-out
  ];
  for (const [lf, m, g, p] of melody) {
    addFeltKey(s8 + lf, m, 3.2, g, p, false);
  }
}

// ============================================================================
// 6. SPATIAL REVERB, SUB-SONIC CLEANUP, BLEEP DUCKING & MASTERING
// ============================================================================

// Add subtle tight concrete-alley room reverb to impacts and slight ambient depth to fxTension
addReverb(impacts, impacts, {
  wet: 0.15,
  room: 0.56,
  damp: 0.52,
  preDelayMs: 9,
  highpassHz: 180,
  lowpassHz: 3600,
});

// Add lush stereo hall warmth to BGM (especially noticeable on S8 felt piano & pads)
addReverb(bgm, bgm, {
  wet: 0.24,
  room: 0.72,
  damp: 0.42,
  preDelayMs: 16,
  highpassHz: 150,
  lowpassHz: 4600,
});

// Clean sub-sonic rumble (< 28 Hz) on motors, impacts, fxTension, and BGM for clean mobile playback
for (const stem of [motors, impacts, fxTension, bgm]) {
  applyBiquadStereo(stem, (bq) => bq.setHighpass(28, 0.707));
}

// Combine non-bleep SFX stems into sfxBus
const sfx = createStereo(N);
for (let i = 0; i < N; i++) {
  sfx.L[i] = motors.L[i] + impacts.L[i] + fxTension.L[i];
  sfx.R[i] = motors.R[i] + impacts.R[i] + fxTension.R[i];
}

// Gentle dynamic compression on SFX bus (before BLEEP addition!) to keep punchy impacts + audible details
compressStereo(sfx, {
  threshold: 0.28,
  ratio: 2.8,
  attackMs: 3.5,
  releaseMs: 120,
  makeup: 1.32,
});

// Gentle bus compression on BGM so noir bed & S8 melodic piano stay warm, cohesive, and audible on phones
compressStereo(bgm, {
  threshold: 0.22,
  ratio: 3.2,
  attackMs: 10,
  releaseMs: 180,
  makeup: 1.65,
});

// Normalize BGM to clean -1.5 dBFS ceiling (0.84) with warm density so at composition volume=0.16 it sits cleanly under SFX
{
  // Gentle harmonic warmth / lift so BGM RMS sits ~ -13.5 dBFS (≈ -29.5 dBFS at 0.16 in mix, warmer in S8)
  for (let i = 0; i < N; i++) {
    const gf = i / SPF;
    // Slight musical lift during S8 melancholic ending (+2.5 dB) where SFX is sparse
    const s8Lift = 1 + 0.34 * ease(gf, offsets[8] - 20, offsets[8] + 40);
    bgm.L[i] = softClip(bgm.L[i] * 1.45 * s8Lift, 1.35);
    bgm.R[i] = softClip(bgm.R[i] * 1.45 * s8Lift, 1.35);
  }
  const m = measureStereo(bgm);
  const k = m.peak > 0 ? 0.84 / m.peak : 1;
  for (let i = 0; i < N; i++) {
    bgm.L[i] *= k;
    bgm.R[i] *= k;
  }
}

// Subtle clean ducking on non-bleep SFX and BGM during the exact 2 BLEEP windows (3462 & 3969)
// Ensures crystal-clear 1000 Hz tone with zero muddiness or overlap
for (const bf of BLEEP_FRAMES) {
  const start = frameToSample(bf);
  const durSamp = Math.round(BLEEP_DUR_SEC * RATE);
  const pad = Math.round(0.012 * RATE); // 12 ms smooth duck ramp
  for (let i = -pad; i < durSamp + pad; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= N) continue;
    let d = 1;
    if (i < 0) d = smoothstep((i + pad) / pad);
    else if (i >= durSamp) d = 1 - smoothstep((i - durSamp) / pad);
    const sfxDuck = 1 - 0.55 * d; // -7 dB under bleep
    const bgmDuck = 1 - 0.42 * d; // -4.7 dB under bleep
    sfx.L[idx] *= sfxDuck;
    sfx.R[idx] *= sfxDuck;
    bgm.L[idx] *= bgmDuck;
    bgm.R[idx] *= bgmDuck;
  }
}

// Add precision BLEEP stem AFTER compression/reverb so there is ZERO pre/post bleed!
for (let i = 0; i < N; i++) {
  sfx.L[i] += bleepStem.L[i];
  sfx.R[i] += bleepStem.R[i];
}

// Natural end fade-out over the last 1.5 s (matching S8 visual fade-to-black f=725..779)
const fadeOutSamp = Math.round(1.5 * RATE);
const fadeInSamp = Math.round(0.025 * RATE);
for (let i = 0; i < N; i++) {
  let fEnv = 1;
  if (i < fadeInSamp) fEnv = smoothstep(i / fadeInSamp);
  const rem = N - 1 - i;
  if (rem < fadeOutSamp) fEnv *= smoothstep(rem / fadeOutSamp);
  sfx.L[i] *= fEnv;
  sfx.R[i] *= fEnv;
  bgm.L[i] *= fEnv;
  bgm.R[i] *= fEnv;
}

// Lookahead brickwall limiter on SFX (ceiling 0.72 ≈ -2.85 dBFS) so SFX + 0.16*BGM (max ~0.85 ≈ -1.4 dBFS)
// guarantees True Peak well below -1.0 dBTP with ZERO clipping!
limitStereo(sfx, 0.72, 3.0, 75);
limitStereo(bgm, 0.80, 3.0, 90);

// Build exact reference mix matching phaseE/index.tsx & render-v2.yml (sfx * 1.0 + bgm * 0.16)
const mixRef = createStereo(N);
for (let i = 0; i < N; i++) {
  mixRef.L[i] = sfx.L[i] + 0.16 * bgm.L[i];
  mixRef.R[i] = sfx.R[i] + 0.16 * bgm.R[i];
}

// Safety verification before writing
const mixStats = measureStereo(mixRef);
if (!(mixStats.peak > 0.2 && mixStats.peak < 0.88)) {
  throw new Error(`Mix peak out of safe target range: ${mixStats.peak} (${mixStats.peakDb.toFixed(2)} dBFS)`);
}

// Write public/audio-v2 master tracks (NEVER touching frozen public/audio/*.wav!)
const sfxStat = writeStereoWav("public/audio-v2/sfx.wav", sfx);
const bgmStat = writeStereoWav("public/audio-v2/bgm.wav", bgm);

// Write isolated stems & reference mix for QA audit
writeStereoWav("out/phaseE/audio/stems/motors.wav", motors);
writeStereoWav("out/phaseE/audio/stems/impacts.wav", impacts);
writeStereoWav("out/phaseE/audio/stems/fx_tension.wav", fxTension);
writeStereoWav("out/phaseE/audio/stems/bleep.wav", bleepStem);
writeStereoWav("out/phaseE/audio/stems/sfx.wav", sfx);
writeStereoWav("out/phaseE/audio/stems/bgm.wav", bgm);
writeStereoWav("out/phaseE/audio/stems/mix_ref.wav", mixRef);

console.log("=== V2.6 AUDIO SYNTHESIS COMPLETE ===");
console.log(`Duration: ${duration} frames = ${(N / RATE).toFixed(6)} s (${N} sample frames @ ${RATE} Hz Stereo 16-bit)`);
console.log(`SFX peak: ${sfxStat.peakDb.toFixed(2)} dBFS | RMS: ${sfxStat.rmsDb.toFixed(2)} dBFS`);
console.log(`BGM peak: ${bgmStat.peakDb.toFixed(2)} dBFS | RMS: ${bgmStat.rmsDb.toFixed(2)} dBFS`);
console.log(`MIX (SFX + 0.16*BGM) peak: ${mixStats.peakDb.toFixed(2)} dBFS | RMS: ${mixStats.rmsDb.toFixed(2)} dBFS`);

for (const bf of BLEEP_FRAMES) {
  const prevDb = goertzelDb(mixRef.L, (bf - 1) * SPF, SPF, 1000);
  const currDb = goertzelDb(mixRef.L, bf * SPF, SPF, 1000);
  const nextDb = goertzelDb(mixRef.L, (bf + 1) * SPF, SPF, 1000);
  console.log(
    `BLEEP @ global ${bf} (${(bf / fps).toFixed(3)} s): f-1=${prevDb.toFixed(1)} dB | f0=${currDb.toFixed(1)} dB | f+1=${nextDb.toFixed(1)} dB`,
  );
}
