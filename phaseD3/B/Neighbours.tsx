import { cloneElement, ReactElement } from "react";
import { base } from "../../phaseC2/story";
import { Figure, Actor } from "../../phaseC2/actor";
import { ease as e } from "../../phaseB/motion";
type Layer = ReactElement<any>;
// X, ground line, scale, coat, haircut, reaction delay, gesture.
const cast: [number, number, number, string, number, number, number][] = [
  [84, 1108, 0.71, "#7d7161", 1, 13, 2],
  [264, 1090, 0.75, "#556e85", 4, 6, 0],
  [441, 1095, 0.7, "#886751", 2, 15, 1],
  [630, 1088, 0.74, "#59746a", 0, 3, 0],
  [805, 1100, 0.69, "#79667c", 3, 11, 2],
  [990, 1110, 0.74, "#79624e", 5, 20, 1],
  [154, 1180, 0.85, "#425f6f", 3, 4, 0],
  [365, 1162, 0.79, "#83604e", 5, 16, 2],
  [535, 1178, 0.91, "#48566d", 1, 0, 1],
  [727, 1168, 0.81, "#6f565d", 4, 8, 0],
  [921, 1190, 0.86, "#43655d", 2, 18, 2],
];
const hair = [
  "M-58 3Q-74 -81 9 -66L51 -48L58 -28L13 -42L-31 -22L-43 9Z",
  "M-59 4L-65 -54L-27 -43L-11 -73L66 -42L32 -29L6 -41L-28 -26L-42 5Z",
  "M-53 4Q-56 -57 -8 -59L-28 -34L-38 3Z",
  "M-63 38Q-87 -78 8 -69Q53 -70 61 -25L16 -46L-26 -27L-32 34Z",
  "M-68 53Q-90 -77 4 -72Q52 -72 65 -26L18 -44L-30 -19L-21 54Z",
  "M-58 23Q-75 -61 -21 -66Q45 -80 57 -35L13 -49L-23 -34L-46 18Z",
];
export function Neighbours({ f }: { f: number }) {
  return (
    <>
      {cast.map(([x, ground, s, color, h, delay, g], i) => {
        const faceLeft = x > 495,
          t = f - delay,
          alert =
            e(t, 235, 276) - 0.24 * e(t, 321, 350) + 0.22 * e(t, 373, 400),
          w = Math.sin(0.072 * t + i),
          flinch = e(t, 365, 385) - e(t, 395, 450),
          lean = 3 + alert * 6 - 9 * flinch + 2 * w;
        const a: Actor = {
          ...base("friend", f),
          mirror: faceLeft,
          quarter: true,
          hip: [0, 6 + 4 * flinch],
          lean,
          head: 12 + 8 * alert + 3 * w,
          arms: [
            {
              angles: [
                15 + alert * (g === 1 ? 34 : 6),
                14 + alert * (g === 1 ? 112 : 36),
              ],
              pose: "open",
            },
            {
              angles: [
                -9 + alert * (g === 0 ? 31 : g === 1 ? -22 : 7),
                20 + alert * (g === 0 ? 134 : g === 1 ? 60 : 102),
              ],
              pose: "open",
              angle: 166 - alert * (g === 0 ? 162 : g === 1 ? 52 : 123),
            },
          ],
        };
        const node = Figure({ a }) as Layer,
          parts = [...node.props.children];
        for (const k of [3, 5]) {
          const [sleeve, cuff, hand] = parts[k].props.children;
          parts[k] = cloneElement(
            parts[k],
            {},
            cloneElement(sleeve, { c: color }),
            cloneElement(cuff, { c: i % 2 ? color : "#26303f" }),
            hand,
          );
        }
        parts[4] = (
          <g
            transform={`translate(0 ${a.hip[1]}) rotate(${lean})`}
            stroke="#091322"
            strokeWidth="6"
            strokeLinejoin="round"
          >
            <path d="M-37 -119Q0 -141 37 -119L41 6H-39Z" fill={color} />
            <path
              d={
                i % 2
                  ? "M-20 -121L3 -92L21 -121M3 -92V0"
                  : "M-30 -84H33M-29 -73H34"
              }
              stroke="#becac5"
              strokeWidth="4"
              fill="none"
            />
            <g transform={`translate(8 -186) rotate(${a.head - lean})`}>
              <ellipse rx={h === 2 ? 57 : 53} ry="59" fill="#efe4d5" />
              {h === 4 && <circle cx="-52" cy="-53" r="26" fill="#111729" />}
              <path
                d={hair[h]}
                fill={h === 2 || i === 6 ? "#797b80" : "#131a29"}
              />
              <path
                d="M-19 -6L6 -17M23 -16L45 -8"
                fill="none"
                strokeLinecap="round"
              />
              {[-4, 33].map((u) => (
                <g key={u}>
                  {(i === 0 || i === 7) && (
                    <rect
                      x={u - 15}
                      y="-6"
                      width="31"
                      height="22"
                      rx="7"
                      strokeWidth="3"
                      fill="none"
                    />
                  )}
                  <ellipse
                    cx={u + 3}
                    cy="6"
                    rx="4"
                    ry={5 + flinch * 3}
                    stroke="none"
                    fill="#0a1222"
                  />
                </g>
              ))}
              <path
                d={`M3 34Q14 ${19 - 6 * alert} 30 32Q17 ${32 + 8 * flinch} 3 34Z`}
                fill="#4c2530"
                strokeWidth="4"
              />
              {(i === 2 || i === 8) && (
                <path d="M-26 30Q15 64 44 27Q35 68 -4 61Z" fill="#333847" />
              )}
            </g>
          </g>
        );
        return (
          <g
            key={i}
            opacity={0.94 * e(t, 229, 251)}
            transform={`translate(${x} ${ground - 172 * s}) scale(${s})`}
          >
            <ellipse cy="168" rx="112" ry="16" fill="#071123" opacity=".65" />
            {cloneElement(node, {}, ...parts)}
          </g>
        );
      })}
    </>
  );
}
