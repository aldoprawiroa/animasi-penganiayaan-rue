import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const RATE = 48000;
export const TAU = 2 * Math.PI;

export function createRng(initialSeed = 202605) {
  let s = initialSeed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2147483648 - 1;
  };
}

export function createStereo(length) {
  return {
    L: new Float64Array(length),
    R: new Float64Array(length),
    length,
  };
}

export function panGains(pan = 0) {
  // Constant-power pan law, pan in [-1, 1]
  const p = Math.max(-1, Math.min(1, pan));
  const angle = (p + 1) * 0.25 * Math.PI;
  return [Math.cos(angle), Math.sin(angle)];
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function smoothstep(x) {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}

export function ease(f, a, b) {
  return smoothstep((f - a) / (b - a));
}

export function easeDeriv(f, a, b) {
  const t = (f - a) / (b - a);
  if (t <= 0 || t >= 1) return 0;
  return (6 * t * (1 - t)) / (b - a);
}

export function midiHz(m) {
  return 440 * 2 ** ((m - 69) / 12);
}

export function softClip(x, drive = 1) {
  const y = x * drive;
  return Math.tanh(y) / Math.tanh(drive);
}

export class Biquad {
  constructor() {
    this.b0 = 1;
    this.b1 = 0;
    this.b2 = 0;
    this.a1 = 0;
    this.a2 = 0;
    this.x1 = 0;
    this.x2 = 0;
    this.y1 = 0;
    this.y2 = 0;
  }

  setLowpass(freq, q = 0.7071) {
    const f = clamp(freq, 20, RATE * 0.45);
    const w0 = (TAU * f) / RATE;
    const c = Math.cos(w0);
    const s = Math.sin(w0);
    const alpha = s / (2 * Math.max(0.1, q));
    const a0 = 1 + alpha;
    this.b0 = ((1 - c) * 0.5) / a0;
    this.b1 = (1 - c) / a0;
    this.b2 = ((1 - c) * 0.5) / a0;
    this.a1 = (-2 * c) / a0;
    this.a2 = (1 - alpha) / a0;
    return this;
  }

  setHighpass(freq, q = 0.7071) {
    const f = clamp(freq, 15, RATE * 0.45);
    const w0 = (TAU * f) / RATE;
    const c = Math.cos(w0);
    const s = Math.sin(w0);
    const alpha = s / (2 * Math.max(0.1, q));
    const a0 = 1 + alpha;
    this.b0 = ((1 + c) * 0.5) / a0;
    this.b1 = -(1 + c) / a0;
    this.b2 = ((1 + c) * 0.5) / a0;
    this.a1 = (-2 * c) / a0;
    this.a2 = (1 - alpha) / a0;
    return this;
  }

  setBandpass(freq, q = 1.2) {
    const f = clamp(freq, 30, RATE * 0.45);
    const w0 = (TAU * f) / RATE;
    const c = Math.cos(w0);
    const s = Math.sin(w0);
    const alpha = s / (2 * Math.max(0.1, q));
    const a0 = 1 + alpha;
    this.b0 = alpha / a0;
    this.b1 = 0;
    this.b2 = -alpha / a0;
    this.a1 = (-2 * c) / a0;
    this.a2 = (1 - alpha) / a0;
    return this;
  }

  setPeaking(freq, q = 1.0, gainDb = 0) {
    const f = clamp(freq, 30, RATE * 0.45);
    const A = 10 ** (gainDb / 40);
    const w0 = (TAU * f) / RATE;
    const c = Math.cos(w0);
    const s = Math.sin(w0);
    const alpha = s / (2 * Math.max(0.1, q));
    const a0 = 1 + alpha / A;
    this.b0 = (1 + alpha * A) / a0;
    this.b1 = (-2 * c) / a0;
    this.b2 = (1 - alpha * A) / a0;
    this.a1 = (-2 * c) / a0;
    this.a2 = (1 - alpha / A) / a0;
    return this;
  }

  process(x) {
    const y =
      this.b0 * x +
      this.b1 * this.x1 +
      this.b2 * this.x2 -
      this.a1 * this.y1 -
      this.a2 * this.y2;
    this.x2 = this.x1;
    this.x1 = x;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}

export function applyBiquadStereo(buf, configureFn) {
  const fL = configureFn(new Biquad());
  const fR = configureFn(new Biquad());
  for (let i = 0; i < buf.length; i++) {
    buf.L[i] = fL.process(buf.L[i]);
    buf.R[i] = fR.process(buf.R[i]);
  }
}

// Compact stereo Schroeder/Freeverb-style room reverb tailored for tight concrete alley or warm score space.
export function addReverb(src, dst, opts = {}) {
  const {
    wet = 0.16,
    room = 0.62,
    damp = 0.48,
    preDelayMs = 11,
    highpassHz = 140,
    lowpassHz = 4200,
  } = opts;
  const N = src.length;
  const preDelay = Math.round((preDelayMs / 1000) * RATE);
  const combDelaysL = [1187, 1361, 1559, 1747];
  const combDelaysR = [1213, 1399, 1583, 1783];
  const apDelaysL = [223, 541];
  const apDelaysR = [241, 563];

  const mkCombs = (delays) =>
    delays.map((d) => ({
      buf: new Float64Array(d),
      idx: 0,
      lp: 0,
      fb: clamp(room, 0.2, 0.88),
    }));
  const mkAps = (delays) =>
    delays.map((d) => ({
      buf: new Float64Array(d),
      idx: 0,
      g: 0.5,
    }));

  const combsL = mkCombs(combDelaysL);
  const combsR = mkCombs(combDelaysR);
  const apsL = mkAps(apDelaysL);
  const apsR = mkAps(apDelaysR);
  const hpfL = new Biquad().setHighpass(highpassHz, 0.707);
  const hpfR = new Biquad().setHighpass(highpassHz, 0.707);
  const lpfL = new Biquad().setLowpass(lowpassHz, 0.707);
  const lpfR = new Biquad().setLowpass(lowpassHz, 0.707);

  for (let i = 0; i < N; i++) {
    const srcIdx = i - preDelay;
    const inL = srcIdx >= 0 ? src.L[srcIdx] : 0;
    const inR = srcIdx >= 0 ? src.R[srcIdx] : 0;
    const monoIn = 0.5 * (inL + inR);
    const feedL = 0.72 * monoIn + 0.28 * inL;
    const feedR = 0.72 * monoIn + 0.28 * inR;

    let sumL = 0;
    for (const c of combsL) {
      const y = c.buf[c.idx];
      c.lp = y * (1 - damp) + c.lp * damp;
      c.buf[c.idx] = feedL + c.lp * c.fb;
      c.idx = (c.idx + 1) % c.buf.length;
      sumL += y;
    }
    let sumR = 0;
    for (const c of combsR) {
      const y = c.buf[c.idx];
      c.lp = y * (1 - damp) + c.lp * damp;
      c.buf[c.idx] = feedR + c.lp * c.fb;
      c.idx = (c.idx + 1) % c.buf.length;
      sumR += y;
    }

    let outL = sumL * 0.25;
    for (const a of apsL) {
      const delayed = a.buf[a.idx];
      const y = -a.g * outL + delayed;
      a.buf[a.idx] = outL + a.g * delayed;
      a.idx = (a.idx + 1) % a.buf.length;
      outL = y;
    }
    let outR = sumR * 0.25;
    for (const a of apsR) {
      const delayed = a.buf[a.idx];
      const y = -a.g * outR + delayed;
      a.buf[a.idx] = outR + a.g * delayed;
      a.idx = (a.idx + 1) % a.buf.length;
      outR = y;
    }

    dst.L[i] += wet * lpfL.process(hpfL.process(outL));
    dst.R[i] += wet * lpfR.process(hpfR.process(outR));
  }
}

// Smooth stereo bus compressor preserving punchy attacks
export function compressStereo(buf, opts = {}) {
  const {
    threshold = 0.35,
    ratio = 2.6,
    attackMs = 4,
    releaseMs = 140,
    makeup = 1.0,
  } = opts;
  const att = Math.exp(-1 / ((attackMs / 1000) * RATE));
  const rel = Math.exp(-1 / ((releaseMs / 1000) * RATE));
  let env = 0;
  for (let i = 0; i < buf.length; i++) {
    const level = Math.max(Math.abs(buf.L[i]), Math.abs(buf.R[i]));
    env = level > env ? att * env + (1 - att) * level : rel * env + (1 - rel) * level;
    let gain = 1;
    if (env > threshold) {
      const overDb = 20 * Math.log10(env / threshold);
      const reducedDb = overDb * (1 - 1 / ratio);
      gain = 10 ** (-reducedDb / 20);
    }
    buf.L[i] *= gain * makeup;
    buf.R[i] *= gain * makeup;
  }
}

// Lookahead stereo brickwall peak limiter to guarantee clean True Peak headroom (< ceiling)
export function limitStereo(buf, ceiling = 0.78, lookaheadMs = 3, releaseMs = 65) {
  const N = buf.length;
  const la = Math.max(1, Math.round((lookaheadMs / 1000) * RATE));
  const rel = Math.exp(-1 / ((releaseMs / 1000) * RATE));
  const reqGain = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const p = Math.max(Math.abs(buf.L[i]), Math.abs(buf.R[i]));
    reqGain[i] = p > ceiling ? ceiling / p : 1.0;
  }
  // Backward lookahead minimum window (O(N) monotonic deque)
  const minGain = new Float64Array(N);
  const dq = new Int32Array(N);
  let head = 0;
  let tail = 0;
  for (let i = N - 1; i >= 0; i--) {
    while (head < tail && dq[head] > i + la) head++;
    while (head < tail && reqGain[dq[tail - 1]] >= reqGain[i]) tail--;
    dq[tail++] = i;
    minGain[i] = reqGain[dq[head]];
  }
  // Forward smooth release
  let g = 1.0;
  for (let i = 0; i < N; i++) {
    if (minGain[i] < g) {
      g = minGain[i];
    } else {
      g = rel * g + (1 - rel) * minGain[i];
      if (g > minGain[i]) g = minGain[i];
    }
    buf.L[i] *= g;
    buf.R[i] *= g;
  }
}

export function measureStereo(buf) {
  let peak = 0;
  let sumSq = 0;
  for (let i = 0; i < buf.length; i++) {
    const l = buf.L[i];
    const r = buf.R[i];
    const a = Math.max(Math.abs(l), Math.abs(r));
    if (a > peak) peak = a;
    sumSq += 0.5 * (l * l + r * r);
  }
  const rms = Math.sqrt(sumSq / buf.length);
  return {
    peak,
    peakDb: peak > 0 ? 20 * Math.log10(peak) : -Infinity,
    rms,
    rmsDb: rms > 0 ? 20 * Math.log10(rms) : -Infinity,
  };
}

export function writeStereoWav(filePath, buf) {
  mkdirSync(dirname(filePath), { recursive: true });
  const N = buf.length;
  const channels = 2;
  const bytesPerSample = 2;
  const dataSize = N * channels * bytesPerSample;
  const out = Buffer.alloc(44 + dataSize);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + dataSize, 4);
  out.write("WAVE", 8);
  out.write("fmt ", 12);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20); // PCM
  out.writeUInt16LE(channels, 22);
  out.writeUInt32LE(RATE, 24);
  out.writeUInt32LE(RATE * channels * bytesPerSample, 28);
  out.writeUInt16LE(channels * bytesPerSample, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(dataSize, 40);
  let off = 44;
  for (let i = 0; i < N; i++) {
    const l = Math.round(clamp(buf.L[i], -1, 1) * 32767);
    const r = Math.round(clamp(buf.R[i], -1, 1) * 32767);
    out.writeInt16LE(l, off);
    out.writeInt16LE(r, off + 2);
    off += 4;
  }
  writeFileSync(filePath, out);
  return measureStereo(buf);
}

// Goertzel single-frequency magnitude (in dBFS relative to full-scale sine) for exact frame-window FFT checks
export function goertzelDb(samples, startIdx, count, targetHz = 1000) {
  const k = Math.round((count * targetHz) / RATE);
  const w = (TAU * k) / count;
  const coeff = 2 * Math.cos(w);
  let s0 = 0;
  let s1 = 0;
  let s2 = 0;
  for (let i = 0; i < count; i++) {
    const idx = startIdx + i;
    const x = idx >= 0 && idx < samples.length ? samples[idx] : 0;
    s0 = x + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  const power = s1 * s1 + s2 * s2 - coeff * s1 * s2;
  const mag = (2 * Math.sqrt(Math.max(0, power))) / count;
  return mag > 1e-9 ? 20 * Math.log10(mag) : -180;
}
