import { Bubble } from "../Bubble";
import { cloneElement, ReactElement } from "react";
import { Figure } from "../../phaseC2/actor";
import { base, Word, advance, fight } from "../../phaseC2/story";
import { Actor } from "../../phaseC2/actor";
import { SetArt } from "../../phaseB/set";
import { ease as e, turn, add, P } from "../../phaseB/motion";
import { Neighbours } from "../../phaseD3/B/Neighbours";
import { cues } from "../../src/config/timeline";
import { At } from "../../phaseD/common";
const sin = Math.sin;
const heavyX = (u: number) =>
  540 +
  (1 + 0.25 * u) *
    (-108 + 2.04 * (157 + 12 + 190 * sin(((6 + 6 * u) * Math.PI) / 180)) - 540);
function Censor({ f, six = false }: { f: number; six?: boolean }) {
  return (
    <g transform={`translate(${4 * sin(f * 3)} 0)`}>
      <Bubble
        speaker={six ? "cop" : "heavy"}
        loud
        x={six ? 837 : heavyX(1)}
        y={335}
        size={six ? 68 : 84}
        lines={
          six
            ? ["FITNAH POLISI", "Ini orang [SENSOR]", "anak kecil!!"]
            : ["Bapak kau [SENSOR]!!"]
        }
      />
      <path
        d={`M${six ? 535 : 521} ${(six ? 309 : 305) + ((f * 7) % 55)}h${six ? 235 : 273}`}
        stroke="#ed444c"
        strokeWidth="4"
      />
    </g>
  );
}
function Memory({ f }: { f: number }) {
  const u = e(f, 30, 115),
    wrist: P = [102 - 64 * u, -142 + 166 * u];
  return (
    <>
      <rect
        x="54"
        y="182"
        width="972"
        height="1400"
        fill="#253d54"
        stroke="#ffe3b1"
        strokeWidth="10"
        strokeDasharray="29 13"
      />
      <Word y={348} lines={["SEBELUMNYA"]} color="#ffc577" />
      <g transform="translate(397 1040) scale(2.35 2.35)">
        <g transform={`translate(${wrist}) rotate(8)`}>
          <rect
            y="-57"
            x="-13"
            width="47"
            height="87"
            rx="7"
            stroke="#071527"
            strokeWidth="5"
            fill="#82dbfa"
          />
          <circle cx="19" cy="-44" r="5" />
        </g>
        <At
          x={0}
          y={0}
          s={1}
          a={{
            ...base("abil", f),
            hip: [0, 9],
            lean: 6,
            head: 16,
            arms: [{}, { target: wrist, angle: 67, pose: "embrace" }],
          }}
        />
        <path
          d="M-28 -51H119V99H-28Z"
          fill="#354763"
          stroke="#0a162c"
          strokeWidth="8"
        />
        <path d="M-26 -45H117" stroke="#8ba7c2" strokeWidth="6" />
      </g>
      <Word y={1410} lines={["Disembunyikan agar tidak", "diambil polisi"]} />
    </>
  );
}
export function Phone({ f }: { f: number }) {
  const { victim, guards } = fight(660),
    walk = advance(f, 139, 176, 157, false),
    aim = (f >= 176 && f < 311) || f >= 597,
    ask = f >= 311 && f < 597,
    u = e(f, 597, 831),
    w = sin(f * 0.18);
  if (f >= 447 && f < 597) return <Memory f={f - cues.insert} />;
  return (
    <>
      <SetArt s={2} x={0} />
      {f < 139 ? (
        <>
          {guards.map(({ a, x }, i) => (
            <At key={i} x={348 + x * 1.23} a={a} s={1.23} />
          ))}
          <At
            x={348}
            s={1.23}
            a={{ ...victim, f, head: 6 + w * 4, emotion: 1 }}
          />
          <At
            x={873}
            y={1220}
            s={1.38}
            a={{
              ...base("abil", f),
              mirror: true,
              lean: 19,
              hip: [0, 64],
              head: -12 + 4 * w,
            }}
          />
        </>
      ) : (
        <g
          transform={`translate(540 1030) scale(${1 + 0.25 * u}) translate(-540 -1030)`}
        >
          <At
            x={-108 + walk.travel * 2.04}
            s={2.04}
            a={{
              ...base("heavy", f),
              feet: walk.feet,
              hip: [0, walk.bob],
              lean: 6 + 6 * u,
              head: 7 + 3 * w,
              arms: [
                { angles: [32 + 3 * w, 165 + 4 * u], pose: "fist" },
                ask
                  ? {
                      angles: [36, 114],
                      pose: "open",
                      surface: "palm",
                      angle: 50,
                    }
                  : aim
                    ? {
                        target: [105 + 24 * u, -125 + 2 * w],
                        angle: 0,
                        pose: "grip",
                        surface: "back",
                      }
                    : {
                        angles: [
                          12 + 4 * w + (30 - 4 * w) * e(f, 155, 176),
                          52 + 102 * e(f, 155, 176),
                        ],
                        pose: "fist",
                      },
              ],
            }}
          />
          <At
            x={862}
            y={1180}
            s={1.65}
            a={{
              ...base("abil", f),
              mirror: true,
              hip: [0, 9],
              lean: -6 - u * 4,
              head: -8 + (ask ? 12 : 3) * w,
              arms: ask
                ? [{}, {}]
                : [
                    { angles: [45, 142], pose: "open", angle: 15 },
                    { angles: [5, 136], pose: "open", angle: 30 },
                  ],
            }}
          />
        </g>
      )}
      {f < 139 ? (
        <Bubble
          speaker="rui"
          loud
          x={348}
          y={390}
          lines={["Telfon papa Bil,", "telfon cepat!!"]}
        />
      ) : f < 162 ? null : f < 311 ? (
        <Bubble
          speaker="heavy"
          loud
          x={-108 + 2.04 * (walk.travel + 32)}
          y={390}
          lines={["Coba aja telfon", "kalau berani!"]}
        />
      ) : ask ? (
        <>
          <Bubble speaker="abil" x={862} y={390} lines={["Tidak bawa HP"]} />
          <g transform="translate(300 593) scale(.32)">
            <Word y={0} size={155} lines={["HP?"]} />
          </g>
        </>
      ) : f < 831 ? (
        <Bubble
          speaker="heavy"
          loud
          x={heavyX(u)}
          tail={116 - 58 * u}
          y={355 - 40 * u}
          lines={[
            "Coba telfon bapak kau",
            "biar kutangkap sekalian!",
            "Mana bapak kau?!",
          ]}
        />
      ) : (
        <Censor f={f} />
      )}
    </>
  );
}
import { drag } from "../../phaseD4/B/motion";
export { drag };
// Keep soles level during the pull. The torso can recoil independently.
function Recoil({
  a,
  x,
  y,
  r,
  fall,
}: {
  a: Actor;
  x: number;
  y: number;
  r: number;
  fall: number;
}) {
  const figure = Figure({ a }) as ReactElement<any>,
    parts = [...figure.props.children];
  for (const i of [1, 2]) {
    const leg = parts[i],
      [thigh, shin, shoe] = leg.props.children;
    const ankle = a.feet[i - 1];
    parts[i] = cloneElement(
      leg,
      {},
      thigh,
      shin,
      cloneElement(shoe, {
        transform: `translate(${ankle}) rotate(${-r + 90 * fall}) scale(${i === 1 ? 0.82 : 1} 1)`,
      }),
    );
  }
  parts[0] = null;
  return (
    <g transform={`translate(${x} ${y}) scale(1.415)`}>
      <ellipse
        cx={-28 * fall}
        cy={166 - 135 * fall}
        rx={76 + 118 * fall}
        ry="12"
        opacity=".47"
        fill="#030814"
      />
      <g transform={`rotate(${r})`}>{cloneElement(figure, {}, ...parts)}</g>
    </g>
  );
}
export function Down({ f }: { f: number }) {
  const { x, y, r, cx, cy, cop, step, fall, victim } = drag(f),
    enter = e(f, 151, 207),
    hug = e(f, 192, 207),
    hit = Math.max(...cues.ground.map((n) => e(f, n - 2, n) - e(f, n, n + 9)));
  return (
    <>
      {f < 123 && <At x={cx} y={cy} s={1.415} a={cop} />}
      <Recoil
        x={x}
        y={y + hit * 9 * e(f, 115, 120)}
        r={r}
        fall={fall}
        a={{
          ...base("rui", f),
          bike: fall > 0,
          hip: [0, step.bob],
          feet: step.feet.map((v) => turn(v, -r + 90 * fall)),
          head: 9 * hit - 8 * fall + (victim.head - r) * (1 - fall),
          emotion: 0.95,
          arms: victim.arms,
        }}
      />
      {f < 112 && (
        <At x={cx} y={cy} s={1.415} a={{ ...cop, frontGrip: true }} />
      )}
      {f >= 151 && (
        <At
          x={-110 + 494 * enter}
          y={1110 + 70 * enter + 7 * hit}
          r={73 * hug}
          s={1.24}
          a={{
            ...base("dinda", f),
            feet: advance(f, 151, 179, 148, false).feet.map((v, i) =>
              f < 179 ? v : advance(f, 179, 207, 148, false).feet[i],
            ),
            hip: [0, 15],
            lean: 7,
            head: 6 + 3 * sin(f * 0.11),
            emotion: 1,
            arms: [
              { angles: [52, 119], pose: "open" },
              { angles: [44, 98], pose: "embrace" },
            ],
          }}
        />
      )}
    </>
  );
}
export function Stomp({
  f,
  retreat,
  lift,
}: {
  f: number;
  retreat: number;
  lift: number;
}) {
  return (
    <At
      x={494 - 238 * retreat - 104 * e(f, 183, 207) * (1 - retreat)}
      y={1060 + 88 * retreat}
      s={1.415}
      a={{
        ...base("cop", f),
        lean: 9 + 6 * lift,
        head: 18,
        feet: [
          [68, 46 + 67 * (1 - e(f, 190, 207)) - 77 * lift + 96 * retreat],
          [-53, 152],
        ],
        arms: [
          { angles: [29, 101], pose: "fist" },
          { angles: [-32, 20], pose: "fist" },
        ],
      }}
    />
  );
}
export function Crowd({ f }: { f: number }) {
  const wide = e(f, 229, 282),
    lift = Math.max(
      ...cues.ground
        .slice(1)
        .map((n) => e(f, n - 24, n - 12) - e(f, n - 12, n)),
    );
  return (
    <>
      <SetArt s={2} x={0} />
      <g
        transform={`translate(540 1100) scale(${1.14 - 0.14 * wide}) translate(-540 -1100)`}
      >
        {f > 228 && <Neighbours f={f} />}
        <g
          transform={`translate(${540 - 103 * (e(f, 15, 45) - e(f, 48, 81))} 1090) rotate(${-4 * (e(f, 34, 54) - e(f, 54, 85))}) scale(${1 + 0.16 * (e(f, 24, 51) - e(f, 67, 108))}) translate(-540 -1090)`}
        >
          <Down f={f} />
        </g>
        {f >= 123 && <Stomp f={f} lift={lift} retreat={e(f, 264, 310)} />}
        {f >= 258 && (
          <At
            x={865}
            y={1144}
            s={1.38}
            a={{
              ...base("cop", f),
              mirror: f >= 357,
              head: 5 * sin(f * 0.1),
              arms: [
                {},
                {
                  angles: [16 + 60 * e(f, 357, 373), 10 + 82 * e(f, 357, 373)],
                  pose: "fist",
                },
              ],
            }}
          />
        )}
      </g>
      {f >= 277 && f < 364 && (
        <Word y={400} lines={["Banyak warga menonton"]} />
      )}
      {f >= 364 && <Censor six f={f} />}
      {f > 417 &&
        [235, 405, 567, 695, 968].map((x, i) => (
          <text
            key={i}
            x={x}
            y={690 + 8 * sin(f * 0.18 + i)}
            fontSize="65"
            fill="#ffedcb"
            fontWeight="900"
          >
            ?
          </text>
        ))}
    </>
  );
}
