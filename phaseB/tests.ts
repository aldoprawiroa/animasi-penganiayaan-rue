import { add, ease, gait, mix, turn, type P } from "./motion";
import { ride } from "./vehicle";
import type { Actor, Arm } from "./actor";
export const names = ["Stride", "Signal", "Hold", "Brake", "Impact"];
export const durations = [180, 150, 150, 150, 150];
export const feet: P[] = [
  [42, 142],
  [-44, 152],
];
export function stride(f: number): Actor {
  const { x, y, cycle, feet, run } = gait(f),
    s = Math.cos(2 * Math.PI * (cycle + 0.045)),
    lean = 6 + run * 12;
  return {
    role: "rui",
    hip: [x, y],
    lean,
    head: lean * 0.44 + 2 * Math.sin(cycle * 4 * Math.PI - 0.8),
    feet: feet.map((p) => p.ankle),
    arms: [-1, 1].map((k) => ({
      angles: [
        k * s * (27 + run * 20) - 16,
        k * s * 36 + 24 + run * 39 + (k === 1 ? 7 : -7),
      ],
      pose: "fist",
    })),
    f,
    emotion: 0.65 * run,
    lag: s * 3,
  };
}
export function signal(f: number): Actor[] {
  const z = ease(f, 25, 77) - 0.12 * ease(f, 96, 132),
    p = ease(f, 40, 64),
    q = ease(f, 12, 30) - ease(f, 36, 90);
  const stop: Arm = {
    angles: [-14 - 33 * z, -10 - 161 * z],
    angle: -170 + 168 * z,
    pose: "open",
    surface: p < 0.35 ? "back" : p < 0.65 ? "side" : "palm",
    width: p < 0.35 || p > 0.65 ? 0.4 + 1.2 * Math.abs(p - 0.5) : 1,
  };
  return [
    {
      role: "known",
      hip: [5 * q - 8 * z, 3 + 5 * q - 3 * z],
      lean: 3 * q - 5 * z,
      head: -7 * z,
      feet,
      arms: [{ angles: [24, 6] }, stop],
      quarter: true,
      f,
    },
    {
      role: "dinda",
      hip: [-4 * q, 14 + 8 * ease(f, 46, 88)],
      lean: 3 + 6 * ease(f, 58, 89),
      head: -7 * q + 12 * ease(f, 66, 107),
      feet,
      arms: [
        { angles: [48, -46], pose: "embrace" },
        { angles: [-37, 125], pose: "embrace" },
      ],
      quarter: true,
      f,
      emotion: ease(f, 20, 76),
      lag: 5 * q,
    },
  ];
}
export function pair(f: number, hit: boolean) {
  const a = hit ? 46 : 20,
    b = hit ? 56 : 49;
  const reach = ease(f, a, b),
    pull =
      ease(f, b, b + 16) -
      1.45 * ease(f, b + 23, b + 46) +
      0.45 * ease(f, 108, 140);
  const shock =
    ease(f, 56, 64) - 1.24 * ease(f, 67, 95) + 0.24 * ease(f, 95, 126);
  const release = ease(f, hit ? 57 : 104, hit ? 86 : 138);
  const wind = ease(f, 5, a) - reach,
    move = hit ? shock : pull;
  const gap = 188;
  const victim: Actor = {
    role: "rui",
    mirror: true,
    hip: [-9 * move, 9 + 7 * move],
    feet,
    lean: -10 * move,
    head: -22 * move + 6 * Math.sin(f * 0.16) * move,
    arms: [
      { angles: [25 + 19 * move, 14] },
      { angles: [-18 - 15 * move, 10 + 23 * move] },
    ],
    f,
    emotion: 0.2 + 0.8 * ease(f, b, b + 9),
    lag: -5 * move,
  };
  const contact = add(victim.hip, turn([24, -110], victim.lean));
  const anchor: P = [gap - contact[0], contact[1]];
  const force = reach - release,
    lean = -8 * wind + 12 * force + (hit ? 0 : 7 * pull);
  const hip: P = [
    -9 * wind + 13 * force + (hit ? 0 : 11 * pull),
    11 + 7 * wind + 4 * force,
  ];
  const rest = add(hip, [45 - 48 * wind, -57 - 8 * wind]);
  const target = mix(rest, add(anchor, [hit ? -26 : -13, 0]), force);
  target[1] -= 17 * Math.sin(force * Math.PI);
  const sender: Actor = {
    role: "abil",
    hip,
    lean,
    head: lean * 0.18,
    feet,
    arms: [
      { angles: [-49 + 12 * wind, -12 - 9 * force], pose: "fist" },
      {
        target,
        pose: hit || force > 0.85 ? "fist" : "relaxed",
        width: hit ? 1 : 1 - 0.26 * Math.sin(force * Math.PI) ** 2,
        angle: 116 - 26 * force,
      },
    ],
    f,
    lag: wind * 4,
  };
  return { sender, victim, gap, anchor, force };
}
export function driver(f: number): Actor {
  const { load, seat, bars, peg } = ride(f);
  return {
    role: "abil",
    hip: seat,
    lean: 24 + 10 * load,
    head: 9 + 14 * load,
    feet: [add(peg, [15, -10]), peg],
    arms: bars.map((b) => ({
      target: add(b, [-13, 0]),
      pose: "fist",
      handle: true,
      angle: 90,
    })),
    bike: true,
    f,
    lag: -4 * load,
  };
}
