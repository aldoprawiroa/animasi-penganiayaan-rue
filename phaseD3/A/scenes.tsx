import { Word } from "../../phaseC2/story";
import { Moto, rider } from "../../phaseC/ride";
import { SetArt } from "../../phaseB/set";
import { ease as e, turn, add } from "../../phaseB/motion";
import { entry as t } from "../../src/config/timeline";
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
            <Moto f={clock} d={(travel + x - 70) / z} />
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
export { Panels } from "../../phaseD/A/scenes";
