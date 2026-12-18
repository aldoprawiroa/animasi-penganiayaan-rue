import { base, Word, advance, fight } from "../../phaseC2/story";
import { Actor } from "../../phaseC2/actor";
import { SetArt } from "../../phaseB/set";
import { ease as e, turn, add, P } from "../../phaseB/motion";
import { Player } from "../../src/v2/r2/Player";
import { cues } from "../../src/config/timeline";
import { At } from "../common";
const sin = Math.sin;
function Censor({ f, six = false }: { f: number; six?: boolean }) {
  return (
    <g transform={`translate(${4 * sin(f * 3)} 0)`}>
      <Word
        y={320}
        size={six ? 68 : 84}
        lines={
          six
            ? ["FITNAH POLISI", "Ini orang [SENSOR]", "anak kecil!!"]
            : ["Bapak kau [SENSOR]!!"]
        }
      />
      <path
        d={`M${six ? 535 : 521} ${(six ? 338 : 255) + ((f * 7) % 55)}h${six ? 235 : 273}`}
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
            x={-39 + walk.travel * 2.04}
            s={2.04}
            a={{
              ...base("heavy", f),
              feet: walk.feet,
              hip: [0, walk.bob],
              lean: 6 + 6 * u,
              head: 7 + 3 * w,
              arms: [
                {},
                ask
                  ? {
                      angles: [36, 114],
                      pose: "open",
                      surface: "palm",
                      angle: 50,
                    }
                  : { angles: [62 + 8 * u, 96 + w * 4], pose: "fist" },
              ],
            }}
          />
          <At
            x={822}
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
        <Word y={390} lines={["Telfon papa Bil,", "telfon cepat!!"]} />
      ) : f < 162 ? null : f < 311 ? (
        <Word y={390} lines={["Coba aja telfon", "kalau berani!"]} />
      ) : ask ? (
        <>
          <Word y={390} lines={["Tidak bawa HP"]} />
          <g transform="translate(321 604) scale(.4)">
            <Word y={0} size={155} lines={["HP?"]} />
          </g>
        </>
      ) : f < 831 ? (
        <Word
          y={321}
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
export function drag(f: number) {
  const recover = e(f, 100, 123),
    fall = e(f, 78, 100),
    pull = e(f, 44, 75),
    a = advance(f, 0, 22, 143, false),
    b = advance(f, 22, 44, 143, false),
    c = advance(f, 44, 60, 101, true),
    d = advance(f, 60, 75, 101, true),
    step =
      f < 22
        ? a
        : f < 44
          ? b
          : {
              ...(f < 60 ? c : d),
              feet: (f < 60 ? c : d).feet.map(([x, y]): P => [-x, y]),
            },
    x = 328 + 1.415 * (a.travel + b.travel - c.travel - d.travel),
    y = 1120 + 165 * fall,
    r = 16 + 74 * fall,
    anchor = turn([-16, -129 + step.bob], r),
    lean = 13 + 38 * fall - 42 * recover,
    cx = x - 155 + 202 * fall,
    cy = 1090 + 32 * fall - 62 * recover,
    target: P = [
      ((x - cx) / 1.415 + anchor[0] - 12) * (1 - recover) - 34 * recover,
      ((y - cy) / 1.415 + anchor[1]) * (1 - recover) + 9 * recover,
    ];
  const cop: Actor = {
    ...base("cop", f),
    lean,
    head: lean * 0.64,
    feet: fall
      ? [
          [40 + 28 * fall, 142 - 28 * fall - 65 * recover],
          [-46 - 7 * fall, 152 - 23 * fall + 23 * recover],
        ]
      : step.feet,
    hip: [0, step.bob + 73 * fall * (1 - recover)],
    arms: [
      { angles: [-27 + 56 * recover, 23 + 78 * recover] },
      { target, pose: "fist", angle: 90 + recover * 91 },
    ],
  };
  return { x, y, r, cx, cy, cop, step, pull, fall };
}
export function Down({ f }: { f: number }) {
  const { x, y, r, cx, cy, cop, step, fall } = drag(f),
    enter = e(f, 151, 207),
    hug = e(f, 192, 207),
    hit = Math.max(...cues.ground.map((n) => e(f, n - 2, n) - e(f, n, n + 9)));
  return (
    <>
      {f < 123 && <At x={cx} y={cy} s={1.415} a={cop} />}
      <At
        x={x}
        y={y + hit * 9 * e(f, 115, 120)}
        r={r}
        s={1.415}
        a={{
          ...base("rui", f),
          bike: fall > 0,
          hip: [0, step.bob],
          feet: step.feet.map((v) => turn(v, -16 * (1 - fall))),
          head: 9 * hit - 8 * fall,
          emotion: 0.95,
          arms: [
            { angles: [29, 66 + fall * 58], pose: "open" },
            { angles: [-32, 61 + fall * 51], pose: "open" },
          ],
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
    step = e(f, 281, 353) - e(f, 420, 467),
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
        {f > 228 &&
          Array.from({ length: 11 }, (_, i) => {
            const scale = 0.57 + 0.064 * (i % 3);
            return (
              <g
                key={i}
                opacity={e(f, 229 + i * 3, 250 + i * 3) * 0.85}
                transform={`translate(${52 + i * 96 + (i < 3 ? 43 * step : 0)} ${874 + 35 * (i % 2) + (i < 3 ? 81 * step : 0)}) scale(${i < 5 ? scale : -scale} ${scale})`}
              >
                <Player
                  role="local"
                  variant={(i % 3) - 1}
                  v={i % 3 === 1 ? "side" : "quarter"}
                  f={f - 228 - i * 4}
                />
              </g>
            );
          })}
        <Down f={f} />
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
            y={650 + 8 * sin(f * 0.18 + i)}
            fontSize="84"
            fill="#ffedcb"
            fontWeight="900"
          >
            ?
          </text>
        ))}
    </>
  );
}
