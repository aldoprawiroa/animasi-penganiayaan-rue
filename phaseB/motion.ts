export type P = [number, number];
export const ease = (f: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const mix = (a: P, b: P, t: number): P => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
export const rad = Math.PI / 180;
export function turn([x, y]: P, a: number): P {
  return [
    x * Math.cos(a * rad) - y * Math.sin(a * rad),
    x * Math.sin(a * rad) + y * Math.cos(a * rad),
  ];
}
export function joint(a: P, b: P, u: number, v: number, sign: number): P {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    d = Math.hypot(x, y),
    h = (u * u - v * v + d * d) / (2 * d),
    w = sign * Math.sqrt(Math.max(0, u * u - h * h));
  if (d > u + v + 0.001 || d < Math.abs(u - v))
    throw Error("reach " + [a, b, u, v, d]);
  return add(a, [(x * h - y * w) / d, (y * h + x * w) / d]);
}
// Integrate the changing stride rate continuously. Swing between fixed world plants.
export function gait(f: number) {
  const a = Math.max(0, Math.min(30, f - 55)),
    b = Math.max(0, f - 85);
  const cycle = (f - b) / 60 + (a * a) / 3600 + b / 30,
    run = ease(f, 55, 85);
  const distance = (t: number) =>
    202 * t + 35 * (Math.max(0, t - 1) ** 2 - Math.max(0, t - 2) ** 2);
  const x = distance(cycle);
  function foot(far: boolean) {
    const z = cycle + (far ? 0.5 : 0),
      phase = z - Math.floor(z),
      start = cycle - phase;
    const pos = (t: number) => distance(t) + 49;
    const plant = start > 1.499 ? 0.36 : 0.5,
      u = ease(phase, plant, 1);
    const lift =
      Math.sin(Math.PI * Math.max(0, (phase - plant) / (1 - plant))) ** 2;
    const ankle: P = [
      pos(start) + (pos(start + 1) - pos(start)) * u,
      (far ? 142 : 152) - (36 + run * 33) * lift,
    ];
    return { ankle, stance: phase <= plant, lift };
  }
  return {
    x,
    y: 6 + run * 5 + (4 + run * 6) * Math.sin(cycle * 4 * Math.PI),
    cycle,
    run,
    feet: [foot(true), foot(false)],
  };
}
