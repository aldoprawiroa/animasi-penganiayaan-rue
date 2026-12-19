import { Word } from "../../phaseC2/story";
import { Moto, rider } from "../../phaseD4/scooter";
import { SetArt } from "../../phaseB/set";
import { ease as e, turn, add } from "../../phaseB/motion";
import { entry as t, cues } from "../../src/config/timeline";
import { At } from "../../phaseD/common";
const sin = Math.sin;
export function Entry({ f }: { f: number }) {
  const wait = f >= t.ambush,
    hold = f >= t.freeze && f < t.resume,
    run = Math.max(0, f - t.resume) / 90,
    go = Math.max(0, f - t.launch) / 30,
    x = 655 - 585 * (1 - e(f, 0, 96)) + 960 * run ** 2,
    z = 1.25 + 0.09 * e(f, 60, 220),
    travel = 560 * e(f, 0, 100) + 400 * run ** 2,
    clock = hold ? 100 : f < 100 ? f : f - 120;
  return (
    <>
      <SetArt s={0} x={wait ? 960 + 600 * go ** 2 : travel} />
      {wait ? (
        <>
          {[2, 1].map((k, i) => (
            <g
              key={k}
              transform={`translate(${(i ? 737 : 304) + (i ? 910 : 650) * go ** 2} ${i ? 1420 : 1090}) scale(${i ? 1.02 : 0.78})`}
            >
              <Moto
                k={k}
                f={f}
                d={(((i ? 910 : 650) + 600) * go ** 2) / (i ? 1.02 : 0.78)}
              />
            </g>
          ))}
          {f < t.launch - 36 && (
            <Word
              y={1570}
              lines={["Polisi Preman — Sudah menunggu"]}
              size={58}
            />
          )}
          {f >= t.shout && (
            <g opacity={1 - e(f, t.launch, t.launch + 9)}>
              <Word
                y={405}
                lines={["(!)   HEI! KEJAR!"]}
                color="#ff5555"
                size={104}
              />
            </g>
          )}
        </>
      ) : (
        <>
          <g transform={`translate(${x} 1340) scale(${z})`}>
            <Departure frame={f} f={clock} d={(travel + x - 70) / z} />
          </g>
          <Word
            y={1550}
            size={49}
            lines={["Perjalanan pulang — masuk gang komplek rumah"]}
          />
          {hold &&
            (["dinda", "rui", "abil"] as const).map((role, i) => {
              const a = rider(clock, role, i),
                [dx, dy] = add(
                  a.hip,
                  turn([12, role === "dinda" ? -182 : -190], a.lean),
                ),
                cx = [892, 540, 188][i],
                cy = i === 1 ? 298 : 501,
                c = ["#73dbc6", "#ffcf59", "#ffa479"][i];
              return (
                <g key={role}>
                  <path
                    d={`M${cx} ${cy} L${x + z * dx} ${1340 + z * (dy - 70)}`}
                    stroke={c}
                    strokeWidth="5"
                  />
                  <rect
                    x={cx - 166}
                    y={cy - 87}
                    width="332"
                    height={i === 1 ? 115 : 163}
                    fill="#0a1221"
                    stroke={c}
                    strokeWidth="4"
                  />
                  {[["Dinda", "Pasangan Rui"], ["Rui"], ["Abil", "Adik Rui"]][
                    i
                  ].map((l, j) => (
                    <text
                      key={j}
                      x={cx}
                      y={cy + j * 50}
                      fontFamily="Barlow Condensed"
                      fontSize={j ? 43 : 78}
                      fontWeight="900"
                      fill={j ? "#fff2da" : c}
                      textAnchor="middle"
                    >
                      {l}
                    </text>
                  ))}
                </g>
              );
            })}
        </>
      )}
    </>
  );
}
import { base, advance, fight } from "../../phaseC2/story";
import { Bubble } from "../Bubble";
import { Departure } from "../Faces";
export function Panels({ f }: { f: number }) {
  const hit = cues.panel[2],
    u = e(f, hit, 194),
    p = e(f, 151, hit) - e(f, 163, 181),
    step = advance(f, 54, 107, 127, false),
    second = advance(f, 107, 159, 127, false),
    back = advance(f, 369, 410, 106, true),
    q = e(f, 369, 390),
    w = sin(f * 0.13),
    { victim, guards } = fight(660);
  if (f >= 222)
    return (
      <>
        <SetArt s={2} x={0} />
        <At
          x={365 - back.travel * 1.55}
          s={1.55}
          a={{
            ...base("friend", f),
            quarter: true,
            feet: back.feet.map(([x, y]) => [-x, y]),
            hip: [0, 6 + back.bob + 9 * q],
            lean: 6 - 20 * q,
            head: -6 + 16 * q + 3 * w,
            arms: [
              {
                angles: [49, 135 - 80 * q],
                pose: "open",
                surface: "palm",
                angle: 20,
              },
              { angles: [-14, 102 - 63 * q], pose: "open", angle: 16 },
            ],
          }}
        />
        <At
          x={798}
          a={{
            ...base("cop", f),
            mirror: true,
            lean: 3 + 9 * q,
            head: 5 * q,
            arms: [{}, { angles: [15 + 66 * q, 7 + 88 * q], pose: "fist" }],
          }}
        />
        <Bubble
          speaker={f < 369 ? "friend" : "cop"}
          loud={f >= 369}
          x={
            f < 369
              ? 365 + 1.55 * (5 + 190 * sin((6 * Math.PI) / 180))
              : 798 - 1.6 * (12 + 190 * sin(((3 + 9 * q) * Math.PI) / 180))
          }
          y={420}
          lines={f < 369 ? ["Sudahi pemukulannya!"] : ["DIAM!!", "#!@%!"]}

          size={86}
        />
      </>
    );
  const shock = e(f, hit, 169),
    flash = f === hit || f === hit + 1;
  return (
    <>
      <SetArt s={2} x={0} />
      <svg y="150" width="1080" height="720" overflow="hidden">
        <g transform={`translate(213 ${1055 + 30 * shock}) scale(3.55)`}>
          <At
            x={0}
            y={0}
            s={1}
            a={{
              ...base("dinda", f),
              hip: [0, 16],
              quarter: true,
              emotion: 0.85 + 0.14 * w,
              head: 5 + 3 * w - 12 * shock,
              lag: 4 * w,
              arms: [
                { angles: [32, 150], pose: "open" },
                { angles: [-22, 153], pose: "open" },
              ],
            }}
          />
        </g>
        <g transform="translate(284 47) scale(.73)">
          <Bubble
            speaker="dinda"
            x={290 + 8 * shock}
            y={190}
            size={118}
            lines={["Rui tidak", "bersalah!!"]}
          />
        </g>
      </svg>
      <svg y="870" width="1080" height="1000" overflow="hidden">
        <rect
          width="1080"
          height="1000"
          fill={flash ? "#fff2da" : "#310f21"}
          opacity={flash ? 1 : 0.25}
        />
        <g
          transform={`translate(${9 * p * sin(f * 2)} ${60 * (1 - e(f, 0, 44))})`}
        >
          <g opacity=".76">
            {guards.map(({ a, x }, i) => (
              <At key={i} a={a} x={856 + x * 0.73} y={343} s={0.73} />
            ))}
            <At a={victim} x={856} y={343} s={0.73} />
          </g>
          <At
            x={122 + step.travel + second.travel - 56 * u}
            y={
              581 -
              73 * sin(Math.PI * u) +
              144 * u +
              (f < 107 ? step : second).bob
            }
            r={-61 * u}
            s={1.17}
            a={{
              ...base("abil", f),
              hip: [0, 8],
              feet: (f < 107 ? step : second).feet,
              lean: 6 - 9 * shock,
              head: 3 - 21 * shock,
              lag: 9 * shock,
              arms: [
                { angles: [37 + 85 * shock, 72 + 94 * shock], pose: "open" },
                { angles: [-26 - 50 * shock, 85 - 140 * shock], pose: "open" },
              ],
            }}
          />
          <At
            x={677}
            y={580}
            s={1.21}
            a={{
              ...base("cop", f),
              mirror: true,
              lean: 4 + 11 * p,
              head: -3,
              arms: [
                { angles: [12, 120], pose: "fist" },
                { angles: [30 + 79 * p, 148 - 51 * p], pose: "fist" },
              ],
            }}
          />
          {flash && (
            <path
              d="M379 239l31 76 9-92M320 310l61 24-52-51M454 300l55-61-32 72"
              fill="#ec3346"
            />
          )}
        </g>
      </svg>
      <path d="M0 885L1080 855" stroke="#080e19" strokeWidth="42" />
      <path d="M0 898L1080 868" stroke="#ec3346" strokeWidth="9" />
    </>
  );
}
