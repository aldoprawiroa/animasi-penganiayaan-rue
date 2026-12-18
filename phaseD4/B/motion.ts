import { base } from "../../phaseC2/story";
import { Actor } from "../../phaseC2/actor";
import { ease as e, turn, mix, P } from "../../phaseB/motion";
const pi = Math.PI,
  sin = Math.sin;
// Continuous approach, heel catch, pull and loss of balance.
export function distance(f: number) {
  const u = Math.min(1, Math.max(0, (f - 34) / 10));
  return (
    328 +
    (405 * (Math.min(34, Math.max(0, f)) + 10 * (u - (u * u) / 2))) / 39 -
    286 * e(f, 44, 75)
  );
}
function separation(f: number) {
  const strain = e(f, 42, 56) - e(f, 57, 81);
  return 176 + 76 * strain + 8 * (1 - e(f, 20, 39)) - 21 * e(f, 75, 100);
}
function stepLeg(f: number, i: number, delay: number): P {
  const times = [-18, -8, 3, 14, 25, 36, 46, 56, 66, 76, 86, 96];
  const t = f - delay;
  const position = (t: number) => distance(t) - (delay ? separation(t) : 0);
  const place = (j: number) => position(times[j] + 5 + delay) + (i ? -6 : 6);
  for (let j = i; j + 2 < times.length; j += 2) {
    const a = times[j],
      b = times[j + 1],
      c = times[j + 2];
    if (t >= a && t < c) {
      const u = e(t, b, c),
        lift = sin(pi * u);
      return [
        (place(j) * (1 - u) + place(j + 2) * u - position(f)) / 1.415,
        (i ? 152 : 142) - (t < 44 ? 48 : 32) * lift,
      ];
    }
  }
  return [i ? -46 : 40, i ? 152 : 142];
}
export function drag(f: number) {
  const recover = e(f, 100, 123),
    pull = e(f, 44, 75),
    fall = e(f, 76, 100),
    strain = e(f, 42, 56) - e(f, 57, 81),
    sprint = 1 - e(f, 35, 48),
    swing = sin(((f - 4) * pi) / 11),
    brace = e(f, 45, 60) - e(f, 64, 83),
    x = distance(f),
    y = 1120 + 165 * fall,
    r = 14 + 4 * sprint - 36 * strain + 76 * fall + 5 * swing * sprint,
    bob = 8 - 9 * swing * swing * sprint + 17 * brace - 8 * fall,
    anchor = turn([-16, -129 + bob], r),
    lean = 18 - 23 * strain + 33 * fall - 42 * recover,
    cx = x - separation(f) + 202 * fall,
    cy = 1090 + 32 * fall - 62 * recover,
    catchUp = e(f, 21, 37),
    grip: P = [(x - cx) / 1.415 + anchor[0] - 12, (y - cy) / 1.415 + anchor[1]],
    target = mix(
      mix([38 + 44 * swing, -47 - 18 * swing], grip, catchUp),
      [-34, 9],
      recover,
    ),
    settle = e(f, 67, 78);
  const cop: Actor = {
    ...base("cop", f),
    lean,
    head: lean * 0.48 + 7 * fall,
    feet: [0, 1].map((i) =>
      mix(
        stepLeg(Math.min(f, 76), i, 4),
        i
          ? [-46 - 7 * fall, 152 - 23 * fall + 23 * recover]
          : [40 + 28 * fall, 142 - 28 * fall - 65 * recover],
        settle,
      ),
    ),
    hip: [
      0,
      7 +
        5 * sin(f * 0.55) * sprint +
        16 * strain +
        66 * fall * (1 - recover) -
        7 * recover,
    ],
    arms: [
      {
        angles: [
          -20 - 35 * swing * sprint - 26 * strain + 49 * recover,
          38 - 39 * swing * sprint + 34 * strain + 63 * recover,
        ],
      },
      { target, pose: f < 35 ? "open" : "fist", angle: 90 + recover * 91 },
    ],
  };
  const feet = [0, 1].map((i) =>
    mix(stepLeg(Math.min(f, 76), i, 0), i ? [-46, 152] : [40, 142], settle),
  );
  const victim: Actor = {
    ...base("rui", f),
    bike: true,
    lean: r,
    head: r * 0.65 - 16 * strain + 9 * sin(f * 0.28) * (1 - fall),
    hip: [0, 0],
    emotion: 0.95,
    arms: [{}, {}],
  };
  const reach = e(f, 40, 53) - e(f, 64, 86),
    catchFall = e(f, 68, 94),
    flail = e(f, 45, 59) - e(f, 58, 80);
  victim.arms = [
    {
      angles: [
        18 + 46 * swing * sprint + 73 * reach + 45 * catchFall,
        69 + 43 * swing * sprint + 58 * reach + 55 * catchFall,
      ],
      pose: "open",
    },
    {
      angles: [
        -13 - 47 * swing * sprint - 64 * flail - 47 * catchFall,
        66 - 42 * swing * sprint - 96 * flail + 46 * catchFall,
      ],
      pose: "open",
    },
  ];
  return { x, y, r, cx, cy, cop, step: { feet, bob }, pull, fall, victim };
}
