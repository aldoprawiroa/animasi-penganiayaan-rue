import { Bike, radius } from "./bike";
import { Actor, Figure } from "./actor";
import { ride } from "../phaseB/vehicle";
import { add, rad, ease } from "../phaseB/motion";
export const crews: Actor["role"][][] = [
  ["dinda", "rui", "abil"],
  ["heavy"],
  ["cop", "cop"],
  ["cop", "friend", "cop"],
];
export function rider(f: number, role: Actor["role"], i: number): Actor {
  const { load, dip, bars } = ride(Math.max(46, 46 + ((f - 556) * 54) / 49)),
    x = -47 - i * 135,
    y = -204 + dip * (0.5 + x / 350);
  return {
    role,
    hip: [x, y],
    bike: true,
    lean: (i ? 14 : 23) + load * (i ? 15 : 10) + 2 * Math.sin(f * 0.11 - i),
    head: 7 + 14 * load + 4 * Math.sin(f * 0.07 - i),
    lag: -6 * load,
    emotion: 0.84,
    f,
    feet: [
      [x + 70, y + 111],
      [x + 54, y + 126],
    ],
    arms: bars.map((b, j) =>
      i
        ? {
            target: [x + 125 - j * 12, y - 78 + j * 36],
            angle: 79,
            pose: "embrace",
          }
        : { target: add(b, [-13, 0]), pose: "fist", angle: 90, handle: true },
    ),
  };
}
export function Moto({
  f,
  k = 0,
  d = 0,
  empty = false,
}: {
  f: number;
  k?: number;
  d?: number;
  empty?: boolean;
}) {
  const { dip, bars } = ride(Math.max(46, 46 + ((f - 556) * 54) / 49));
  return (
    <>
      <Bike family={!k} angle={d / radius / rad} dip={dip} />
      <path
        stroke="#101524"
        strokeWidth="10"
        d={"M" + bars[0] + "L" + bars[1]}
      />
      {!empty && crews[k].map((r, i) => <Figure key={i} a={rider(f, r, i)} />)}
    </>
  );
}
export function Cal() {
  return (
    <>
      <rect width="1080" height="1920" fill="#677888" />
      {[540, 1150, 1780].map((y, i) => (
        <g key={i} transform={"translate(645 " + y + ") scale(1.19)"}>
          <path stroke="white" d="M-600 0H400" />
          <Moto f={i === 2 ? 590 : 556} empty={!i} />
          <g transform="translate(-430 -170)">
            <Figure
              a={{
                role: "rui",
                f: 1,
                lean: 0,
                head: 0,
                hip: [0, 0],
                arms: [{}, {}],
                feet: [
                  [42, 145],
                  [-38, 152],
                ],
              }}
            />
          </g>
        </g>
      ))}
    </>
  );
}
