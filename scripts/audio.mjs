// Node 22.18+ supports the project's type-only TS syntax.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
const src = readFileSync("src/config/timeline.ts", "utf8");
const { fps, frames, duration, cues, entry } = await import(
  "data:text/javascript," + encodeURIComponent(stripTypeScriptTypes(src))
);
const rate = 48000,
  spf = rate / fps,
  N = duration * spf;
const start = frames.map((_, i) =>
  frames.slice(0, i).reduce((a, b) => a + b, 0),
);
const music = new Float64Array(N),
  fx = new Float64Array(N);
const { sin, exp, PI, min, max } = Math,
  tau = 2 * PI;
let seed = 819;
function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}
function add(track, frame, len, fn, attack = 0.008, release = 0.05) {
  const pos = frame * spf,
    count = min(N - pos, Math.round(len * rate));
  for (let i = 0; i < count; i++) {
    const t = i / rate,
      u = i / count,
      env = min(1, t / attack, (count - 1 - i) / (release * rate));
    track[pos + i] += fn(t, u) * env;
  }
}
function thump(frame, power = 1) {
  let low = 0;
  add(
    fx,
    frame,
    0.46,
    (t) => {
      low += 0.36 * (noise() - low);
      return (
        power *
        (0.54 * sin(tau * (61 * t + 2.6 * (1 - exp(-58 * t)))) * exp(-15 * t) +
          0.63 * low * exp(-33 * t) +
          0.16 * sin(tau * 152 * t) * exp(-26 * t))
      );
    },
    0.00075,
  );
}
function motor(scene, local, end, base, rise, gain) {
  let phase = 0,
    wind = 0,
    road = 0;
  add(
    fx,
    start[scene] + local,
    (end - local) / fps,
    (t, u) => {
      const rpm =
        base + rise * u + 4 * sin(t * 4) + 1.7 * sin(t * 13) + 0.8 * noise();
      phase += (tau * rpm) / rate;
      wind += 0.029 * (noise() - wind);
      road += 0.28 * (noise() - road);
      return (
        gain *
        (0.34 * sin(phase) +
          0.22 * sin(phase * 2 + 0.4) +
          0.13 * sin(phase * 3) +
          0.06 * sin(phase * 6) +
          0.18 * road +
          wind * 1.1) *
        (1 + 0.09 * sin(t * 7))
      );
    },
    0.11,
    0.18,
  );
}
motor(1, 0, entry.ambush, 65, 29, 0.25);
motor(1, entry.ambush, entry.launch + 8, 46, 6, 0.13);
motor(1, entry.launch, frames[1] + cues.brake + 12, 83, 67, 0.34);
motor(2, 41, cues.brake, 100, 18, 0.17);
motor(3, 20, 104, 99, -57, 0.2);
motor(3, 484, 561, 112, -60, 0.18);
motor(7, 393, frames[7] + 212, 73, 19, 0.21);
motor(8, 0, 247, 77, -29, 0.17);
motor(8, 316, 385, 58, 81, 0.21);
motor(8, 441, 517, 89, -46, 0.14);
motor(8, 628, 755, 55, 24, 0.16);
const brake = start[2] + cues.brake;
let tire = 0;
add(
  fx,
  brake,
  0.78,
  (t, u) => {
    tire += (tau * (1140 - 580 * u + 48 * sin(44 * t) + 43 * noise())) / rate;
    return (
      (0.125 * sin(tire) + 0.044 * sin(2 * tire) + 0.061 * noise()) *
      (1 - u) ** 0.58
    );
  },
  0.012,
  0.1,
);
thump(brake, 0.85);
function sweep(frame, len, reverse = false) {
  let p = 0,
    w = 0;
  add(fx, frame, len, (t, u) => {
    p += (tau * (180 + 1120 * (reverse ? 1 - u : u) ** 2)) / rate;
    w += (0.015 + 0.25 * sin(PI * u) ** 2) * (noise() - w);
    return (
      sin(PI * u) *
      (0.36 * w + (reverse ? 0.081 : 0.022) * sin(p) * (1 + 0.36 * sin(91 * t)))
    );
  });
}
sweep(cues.rewind, 0.72, true);
sweep(start[5] + cues.insert, 0.43);
sweep(start[2] + 180, 0.31);
sweep(start[2] + 390, 0.26);
for (const [scene, list, level] of [
  [3, cues.punch, 1],
  [4, cues.panel, 0.55],
  [5, cues.threat, 0.43],
  [6, cues.ground, 0.92],
]) {
  for (const n of list) {
    const frame = start[scene] + n;
    thump(frame, scene === 4 && n === 161 ? 1 : level);
    if (level > 0.7 || n === 161) sweep(frame - 7, 0.13);
  }
}
for (const [scene, a, b, beat] of [
  [0, 0, 135, 44],
  [3, 89, 450, 48],
  [5, 149, 443, 42],
  [5, 597, 968, 36],
]) {
  for (let i = a; i < b - 15; i += beat) {
    for (const d of [0, 10])
      add(
        fx,
        start[scene] + i + d,
        0.25,
        (t) =>
          (d ? 0.085 : 0.149) *
          sin(tau * ((d ? 68 : 54) * t + 0.65 * (1 - exp(-52 * t)))) *
          exp(-17 * t),
        0.005,
      );
  }
}
for (const frame of [
  start[5] + cues.censor5 + 1,
  start[6] + cues.censor6 + 1,
]) {
  console.log("1000 Hz", frame, frame / fps, "s");
  add(fx, frame, 0.42, (t) => 0.071 * sin(tau * 1000 * t), 0.009, 0.017);
}
// Sparse minor ostinato, bowed fifths, then a quieter felt-key coda.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function pad(frame, n, len, gain) {
  const h = hz(n);
  add(
    music,
    frame,
    len,
    (t) =>
      gain *
      (sin(tau * h * t + 0.19 * sin(t * 2)) +
        0.45 * sin(tau * h * 1.004 * t) +
        0.31 * sin(tau * h * 2 * t)),
    0.55,
    0.94,
  );
}
function key(frame, n, gain) {
  const h = hz(n);
  add(
    music,
    frame,
    2.85,
    (t) =>
      gain *
      (sin(tau * h * t) * exp(-1.51 * t) +
        0.39 * sin(tau * h * 2.002 * t) * exp(-3 * t) +
        0.12 * sin(tau * h * 3.014 * t) * exp(-5 * t)),
    0.007,
    0.42,
  );
}
const end = start[8];
for (let frame = 0, j = 0; frame < end; frame += 192, j++) {
  const root = [38, 38, 34, 33, 38, 41, 34, 36][j % 8],
    len = min(4.32, (end - frame) / fps + 0.45);
  pad(frame, root, len, 0.27);
  pad(frame, root + 19, len, 0.12);
  if (frame + 45 < end) key(frame + 21, root + 24, 0.23);
  if (frame + 135 < end) key(frame + 118, root + (j % 2 ? 25 : 31), 0.16);
  if (frame >= start[1] && frame < start[3])
    for (let i = 0; i < 8; i++)
      key(frame + i * 24, root + 12 + (i % 3 === 2 ? 7 : 0), 0.14);
}
for (const [i, chord] of [
  [0, [34, 41, 50]],
  [180, [36, 43, 52]],
  [360, [33, 40, 48]],
  [540, [38, 45, 53]],
]) {
  chord.forEach((n) => pad(end + i, n, 4.1, 0.117));
}
[65, 69, 72, 69, 67, 64, 62, 60, 64, 69, 67, 64, 65, 62].forEach((m, i) =>
  key(end + 12 + 48 * i, m, 0.38),
);
function peak(a) {
  let p = 0;
  for (const v of a) p = max(p, Math.abs(v));
  return p;
}
function normalize(a, level) {
  const k = level / peak(a);
  for (let i = 0; i < N; i++) a[i] *= k;
}
// Gentle peak-following compression preserves the attack while bringing up quieter layers.
function compress(track, threshold) {
  let env = 0;
  const release = exp(-1 / (rate * 0.17));
  for (let i = 0; i < N; i++) {
    env = max(Math.abs(track[i]), env * release);
    track[i] /= Math.sqrt(1 + (env / threshold) ** 1.55);
  }
}
compress(music, 0.38);
compress(fx, 0.27);
normalize(music, 0.88);
normalize(fx, 0.69);
let mix = 0;
for (let i = 0; i < N; i++) {
  const fade = min(1, (N - 1 - i) / (rate * 0.9));
  fx[i] *= fade;
  music[i] *= fade;
  mix = max(mix, Math.abs(fx[i] + 0.16 * music[i]));
}
if (!(mix > 0 && mix < 0.9)) throw Error("Mix overload or invalid audio");
mkdirSync("public/audio", { recursive: true });
function wav(name, samples) {
  const out = Buffer.alloc(44 + N * 2);
  out.write("RIFF");
  out.writeUInt32LE(out.length - 8, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++)
    out.writeInt16LE(Math.round(samples[i] * 32767), 44 + 2 * i);
  writeFileSync("public/audio/" + name + ".wav", out);
  console.log(name, N, "samples, peak", peak(samples));
}
wav("sfx", fx);
wav("bgm", music);
console.log("mix peak dBFS", 20 * Math.log10(mix));
