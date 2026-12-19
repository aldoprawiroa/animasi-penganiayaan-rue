// Independent QA verification for V2.6 Audio Overhaul
// Verifies WAV sample count, FFmpeg ebur128/astats, per-scene dynamics, and exact 1000 Hz BLEEP onsets.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { stripTypeScriptTypes } from "node:module";
import { RATE } from "./audio/dsp.mjs";

function hannGoertzelDb(samples, startIdx, count, targetHz = 1000) {
  const w = (2 * Math.PI * targetHz) / RATE;
  const coeff = 2 * Math.cos(w);
  let s0 = 0;
  let s1 = 0;
  let s2 = 0;
  let winSum = 0;
  for (let i = 0; i < count; i++) {
    const idx = startIdx + i;
    const win = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (count - 1));
    winSum += win;
    const x = idx >= 0 && idx < samples.length ? samples[idx] * win : 0;
    s0 = x + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  const real = s1 - s2 * Math.cos(w);
  const imag = s2 * Math.sin(w);
  const mag = (2 * Math.hypot(real, imag)) / winSum;
  return mag > 1e-9 ? 20 * Math.log10(mag) : -180;
}

const timelineSrc = readFileSync("src/config/timeline.ts", "utf8");
const { fps, frames, duration, cues } = await import(
  "data:text/javascript," + encodeURIComponent(stripTypeScriptTypes(timelineSrc))
);
const SPF = RATE / fps;
const EXPECTED_SAMPLES = duration * SPF;
const offsets = frames.map((_, i) =>
  frames.slice(0, i).reduce((a, b) => a + b, 0),
);

function readStereoWav(path) {
  const buf = readFileSync(path);
  const riff = buf.toString("ascii", 0, 4);
  const wave = buf.toString("ascii", 8, 12);
  if (riff !== "RIFF" || wave !== "WAVE") throw new Error(`Invalid WAV: ${path}`);
  const channels = buf.readUInt16LE(22);
  const sampleRate = buf.readUInt32LE(24);
  const bitsPerSample = buf.readUInt16LE(34);
  const dataSize = buf.readUInt32LE(40);
  const totalFrames = dataSize / (channels * (bitsPerSample / 8));
  const L = new Float64Array(totalFrames);
  const R = new Float64Array(totalFrames);
  let off = 44;
  for (let i = 0; i < totalFrames; i++) {
    const l = buf.readInt16LE(off) / 32768;
    const r = channels === 2 ? buf.readInt16LE(off + 2) / 32768 : l;
    L[i] = l;
    R[i] = r;
    off += channels * 2;
  }
  return { channels, sampleRate, bitsPerSample, totalFrames, L, R };
}

function runFfmpeg(args) {
  const res = spawnSync("ffmpeg", args, {
    encoding: "utf8",
    maxBuffer: 25 * 1024 * 1024,
  });
  return (res.stdout || "") + "\n" + (res.stderr || "");
}

function measureWithFfmpeg(sfxPath, bgmPath) {
  // Exact mix filter matching phaseE/index.tsx and .github/workflows/render-v2.yml
  const out = runFfmpeg([
    "-nostats",
    "-i",
    sfxPath,
    "-i",
    bgmPath,
    "-filter_complex",
    "[0:a]aresample=48000,volume=1.0[sfx];[1:a]aresample=48000,volume=0.16[bgm];[sfx][bgm]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,ebur128=peak=true,astats=metadata=0:reset=0",
    "-f",
    "null",
    "-",
  ]);
  const summaryIdx = out.lastIndexOf("Summary:");
  const tail = summaryIdx >= 0 ? out.slice(summaryIdx) : out.slice(-2500);
  const iMatch = tail.match(/I:\s+(-?[\d.]+)\s+LUFS/);
  const lraMatch = tail.match(/LRA:\s+(-?[\d.]+)\s+LU/);
  const tpMatch = tail.match(/Peak:\s+(-?[\d.]+)\s+dBFS/);
  const overallIdx = out.lastIndexOf("Overall");
  const astatsOverall = overallIdx >= 0 ? out.slice(overallIdx) : tail;
  const peakMatch = astatsOverall.match(/Peak level dB:\s+(-?[\d.]+)/);
  const rmsMatch = astatsOverall.match(/RMS level dB:\s+(-?[\d.]+)/);
  const flatMatch = astatsOverall.match(/Flat factor:\s+([\d.]+)/);
  const samplesMatch = astatsOverall.match(/Number of samples:\s+(\d+)/);
  return {
    integratedLufs: iMatch ? parseFloat(iMatch[1]) : NaN,
    lraLu: lraMatch ? parseFloat(lraMatch[1]) : NaN,
    truePeakDbtp: tpMatch ? parseFloat(tpMatch[1]) : NaN,
    peakDb: peakMatch ? parseFloat(peakMatch[1]) : NaN,
    rmsDb: rmsMatch ? parseFloat(rmsMatch[1]) : NaN,
    flatFactor: flatMatch ? parseFloat(flatMatch[1]) : NaN,
    samples: samplesMatch ? parseInt(samplesMatch[1], 10) : NaN,
    rawSummary: tail.trim(),
  };
}

const sfxWav = readStereoWav("public/audio-v2/sfx.wav");
const bgmWav = readStereoWav("public/audio-v2/bgm.wav");
const mixRef = readStereoWav("out/phaseE/audio/stems/mix_ref.wav");

// Verify exact sample count & format
for (const [name, w] of [
  ["public/audio-v2/sfx.wav", sfxWav],
  ["public/audio-v2/bgm.wav", bgmWav],
  ["out/phaseE/audio/stems/mix_ref.wav", mixRef],
]) {
  if (w.sampleRate !== RATE || w.totalFrames !== EXPECTED_SAMPLES || w.bitsPerSample !== 16) {
    throw new Error(
      `Format mismatch on ${name}: rate=${w.sampleRate}, frames=${w.totalFrames} (expected ${EXPECTED_SAMPLES}), bits=${w.bitsPerSample}`,
    );
  }
}

// Per-scene loudness & peak inspection
const sceneStats = frames.map((len, idx) => {
  const s0 = offsets[idx] * SPF;
  const s1 = (offsets[idx] + len) * SPF;
  let peak = 0;
  let sumSq = 0;
  let bgmSq = 0;
  for (let i = s0; i < s1; i++) {
    const l = mixRef.L[i];
    const r = mixRef.R[i];
    peak = Math.max(peak, Math.abs(l), Math.abs(r));
    sumSq += 0.5 * (l * l + r * r);
    const bl = 0.16 * bgmWav.L[i];
    const br = 0.16 * bgmWav.R[i];
    bgmSq += 0.5 * (bl * bl + br * br);
  }
  const n = s1 - s0;
  return {
    scene: `S${idx}`,
    globalStart: offsets[idx],
    frames: len,
    mixPeakDb: +(20 * Math.log10(peak || 1e-9)).toFixed(2),
    mixRmsDb: +(20 * Math.log10(Math.sqrt(sumSq / n) || 1e-9)).toFixed(2),
    bgmRmsDb: +(20 * Math.log10(Math.sqrt(bgmSq / n) || 1e-9)).toFixed(2),
  };
});

// Exact 1000 Hz BLEEP onset & bleed analysis (per-frame 800 samples)
const bleepTargets = [
  { label: "BLEEP_1 (S5)", globalFrame: offsets[5] + cues.censor5 + 1 }, // 3462
  { label: "BLEEP_2 (S6)", globalFrame: offsets[6] + cues.censor6 + 1 }, // 3969
];
const bleepResults = bleepTargets.map(({ label, globalFrame }) => {
  const window = [];
  for (let df = -4; df <= 29; df++) {
    const gf = globalFrame + df;
    const db1kL = hannGoertzelDb(mixRef.L, gf * SPF, SPF, 1000);
    const db1kR = hannGoertzelDb(mixRef.R, gf * SPF, SPF, 1000);
    const db800 = hannGoertzelDb(mixRef.L, gf * SPF, SPF, 800);
    const db1200 = hannGoertzelDb(mixRef.L, gf * SPF, SPF, 1200);
    window.push({
      df,
      gf,
      sec: +(gf / fps).toFixed(4),
      db1kL: +db1kL.toFixed(2),
      db1kR: +db1kR.toFixed(2),
      db800: +db800.toFixed(2),
      db1200: +db1200.toFixed(2),
    });
  }
  const preMax = Math.max(...window.filter((w) => w.df < 0).map((w) => w.db1kL));
  const onset = window.find((w) => w.df === 0);
  const steady = window.find((w) => w.df === 5);
  const postAfter = Math.max(...window.filter((w) => w.df >= 27).map((w) => w.db1kL));
  const pass =
    preMax < -40 &&
    onset.db1kL > -22 &&
    steady.db1kL > -16 &&
    steady.db1kL - Math.max(steady.db800, steady.db1200) > 25 &&
    postAfter < -40;
  return {
    label,
    globalFrame,
    timestampSec: +(globalFrame / fps).toFixed(3),
    preMaxDb: +preMax.toFixed(2),
    onsetDb: onset.db1kL,
    steadyDb: steady.db1kL,
    sidebandSuppressionDb: +(steady.db1kL - Math.max(steady.db800, steady.db1200)).toFixed(2),
    postMaxDb: +postAfter.toFixed(2),
    pass,
    window,
  };
});

// Check key cue transient peaks (impact frames vs 3 frames prior)
const cueChecks = [
  { name: "S2 Brake onset", gf: offsets[2] + 556 },
  { name: "S2 Stop thud", gf: offsets[2] + 604 },
  { name: "S3 Punch 1", gf: offsets[3] + cues.punch[0] },
  { name: "S3 Kick 2", gf: offsets[3] + cues.punch[1] },
  { name: "S4 Abil hit", gf: offsets[4] + cues.panel[2] },
  { name: "S6 Rui fall", gf: offsets[6] + cues.ground[0] },
  { name: "S6 Stomp 1", gf: offsets[6] + cues.ground[1] },
  { name: "S6 Stomp 2", gf: offsets[6] + cues.ground[2] },
  { name: "S6 Stomp 3", gf: offsets[6] + cues.ground[3] },
  { name: "S6 Stomp 4", gf: offsets[6] + cues.ground[4] },
].map(({ name, gf }) => {
  let peakOn = 0;
  for (let i = gf * SPF; i < (gf + 2) * SPF; i++) {
    peakOn = Math.max(peakOn, Math.abs(mixRef.L[i]), Math.abs(mixRef.R[i]));
  }
  return {
    name,
    gf,
    sec: +(gf / fps).toFixed(3),
    peakDb: +(20 * Math.log10(peakOn || 1e-9)).toFixed(2),
  };
});

const v2Ffmpeg = measureWithFfmpeg("public/audio-v2/sfx.wav", "public/audio-v2/bgm.wav");
const v1Ffmpeg = measureWithFfmpeg("public/audio/sfx.wav", "public/audio/bgm.wav");

const hardPass =
  v2Ffmpeg.truePeakDbtp < -1.0 &&
  v2Ffmpeg.flatFactor === 0 &&
  v2Ffmpeg.samples === EXPECTED_SAMPLES &&
  bleepResults.every((b) => b.pass);

const report = {
  verifiedAt: new Date().toISOString(),
  expectedFrames: duration,
  expectedSeconds: +(duration / fps).toFixed(6),
  expectedSamples: EXPECTED_SAMPLES,
  hardPass,
  v2Mix: v2Ffmpeg,
  v1MixBaseline: v1Ffmpeg,
  sceneStats,
  bleepResults: bleepResults.map(({ window, ...rest }) => rest),
  bleepFramesDetail: bleepResults.map(({ label, window }) => ({
    label,
    keyFrames: window.filter((w) => [-3, -2, -1, 0, 1, 5, 24, 25, 26, 27].includes(w.df)),
  })),
  cueChecks,
};

mkdirSync("out/phaseE/audio", { recursive: true });
writeFileSync("out/phaseE/audio/qa-metrics.json", JSON.stringify(report, null, 2));

console.log("=== V2.6 AUDIO QA METRICS ===");
console.log(`V2.6 Mix: I=${v2Ffmpeg.integratedLufs} LUFS | LRA=${v2Ffmpeg.lraLu} LU | TruePeak=${v2Ffmpeg.truePeakDbtp} dBTP | Peak=${v2Ffmpeg.peakDb} dBFS | RMS=${v2Ffmpeg.rmsDb} dBFS | FlatFactor=${v2Ffmpeg.flatFactor} | Samples=${v2Ffmpeg.samples}`);
console.log(`V1   Mix: I=${v1Ffmpeg.integratedLufs} LUFS | LRA=${v1Ffmpeg.lraLu} LU | TruePeak=${v1Ffmpeg.truePeakDbtp} dBTP | Peak=${v1Ffmpeg.peakDb} dBFS | RMS=${v1Ffmpeg.rmsDb} dBFS | FlatFactor=${v1Ffmpeg.flatFactor} | Samples=${v1Ffmpeg.samples}`);
console.log("\nPer-Scene Levels:");
for (const s of sceneStats) {
  console.log(`  ${s.scene} (f=${s.globalStart}, len=${s.frames}): MixPeak=${s.mixPeakDb} dB | MixRMS=${s.mixRmsDb} dB | BgmRMS=${s.bgmRmsDb} dB`);
}
console.log("\n1000 Hz BLEEP Verification:");
for (const b of bleepResults) {
  console.log(
    `  ${b.label} @ ${b.globalFrame} (${b.timestampSec}s): preMax=${b.preMaxDb} dB | onset(f0)=${b.onsetDb} dB | steady=${b.steadyDb} dB | sidebandSup=${b.sidebandSuppressionDb} dB | postMax=${b.postMaxDb} dB | PASS=${b.pass}`,
  );
}
console.log("\nKey Impact / Brake Cue Peaks:");
for (const c of cueChecks) {
  console.log(`  ${c.name} @ ${c.gf} (${c.sec}s): ${c.peakDb} dBFS`);
}
console.log(`\nHARD CRITERIA PASS: ${hardPass}`);
if (!hardPass) process.exit(1);
