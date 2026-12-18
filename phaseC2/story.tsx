import { Actor, Figure, Arm } from "./actor";
import { Moto, rider } from "../phaseC/ride";
import { SetArt } from "../phaseB/set";
import { camera } from "../phaseB/camera";
import { ease as e, mix, P, turn, add } from "../phaseB/motion";
import { stride } from "../phaseB/tests";
import { Rig, Hand } from "../src/v2/r11/Rig";
import { Formation } from "../phaseC/map";
import { chase, cues } from "../src/config/timeline";
const cream = "#fff2da",
  red = "#ff5052";
export function Word({
  y,
  lines,
  size = 68,
  color = cream,
}: {
  y: number;
  lines: string[];
  size?: number;
  color?: string;
}) {
  return (
    <g transform={"translate(540 " + y + ")"}>
      <rect
        x="-508"
        y={-size - 15}
        width="1016"
        height={size * lines.length * 1.1 + 45}
        fill="#080e19"
      />
      <path
        d={"M-508 " + (-size - 15) + "h1016"}
        stroke={red}
        strokeWidth="8"
      />
      {lines.map((l, i) => (
        <text
          key={i}
          textAnchor="middle"
          y={i * size * 1.1}
          fontFamily="Barlow Condensed"
          fontWeight="900"
          fontSize={size}
          fill={i === 1 && lines.length === 3 ? red : color}
        >
          {l}
        </text>
      ))}
    </g>
  );
}
const sin = Math.sin;
export function base(role: Actor["role"], f: number): Actor {
  return {
    role,
    f,
    lean: 0,
    head: 0,
    hip: [0, 0],
    feet: [
      [44, 142],
      [-46, 152],
    ],
    arms: [{}, {}],
  };
}
function panic(f: number, ots = false): Actor {
  const t = e(f, 0, 41),
    w = sin(f * 0.09),
    b = sin(f * 0.19);
  return {
    ...base("rui", f),
    quarter: true,
    mirror: true,
    lean: -3 - 5 * t + 2 * w,
    head: -6 - 7 * t + 3 * b,
    lag: 3 * w,
    emotion: 0.58 + 0.36 * t + 0.06 * b,
    arms: [
      {
        target: [112 + 6 * w, -91 - 36 * t],
        angle: 13,
        pose: "open",
        surface: "palm",
      },
      {
        bend: ots ? -1 : 1,
        target: [-62 + 5 * w, -67 - 38 * t + 9 * b],
        angle: -17,
        pose: "open",
        surface: "palm",
      },
    ],
  };
}
function Place({
  x,
  y,
  s,
  a,
  dim = 1,
}: {
  x: number;
  y: number;
  s: number;
  a: Actor;
  dim?: number;
}) {
  return (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
      style={{
        filter: "brightness(" + dim + ") drop-shadow(1.6px -1.4px 0 #ffda91)",
      }}
    >
      <Figure a={a} />
    </g>
  );
}
function officer(f: number): Actor {
  return {
    ...base("heavy", f),
    quarter: true,
    lean: 6 + sin(f * 0.09),
    head: 5 + 2 * sin(f * 0.12),
    arms: [
      { target: [135, -122], angle: 79, pose: "fist" },
      { target: [153, -129 + 2 * sin(f * 0.11)], angle: 0, pose: "grip" },
    ],
  };
}
function Two({ f }: { f: number }) {
  return (
    <>
      <Place x={185} y={1110} s={1.66} a={officer(f)} dim={0.78} />
      <Place x={816} y={1110} s={1.63} a={panic(f)} />
    </>
  );
}
export function Hook({ f }: { f: number }) {
  const t = e(f, 12, 100),
    r = e(f, 135, 153),
    z = 4.2 - 3.07 * t;
  return (
    <>
      <g
        transform={
          "translate(" +
          (540 - 1750 * r) +
          " " +
          (755 + 172 * t) +
          ") rotate(" +
          (-11 + 7 * t) +
          ") scale(" +
          z +
          ") translate(" +
          (-789 + 249 * t) +
          " " +
          (-798 + 164 * -t) +
          ")"
        }
      >
        <SetArt s={2} x={0} />
        <Two f={f} />
      </g>
      <path
        fill="url(#alarmC)"
        opacity={0.6 + 0.24 * sin(f * 0.14)}
        d="M0 0H1080V1920H0Z"
      />
      {f < 135 ? (
        <Word
          y={1250}
          lines={[
            "Niatnya cuma pulang...",
            "malah disergap 4 motor",
            "polisi preman.",
          ]}
          size={82}
        />
      ) : (
        <>
          <path
            stroke="#943746"
            strokeWidth="20"
            d={Array.from(
              { length: 16 },
              (_, i) =>
                "M" +
                (1080 - ((f * 68 + i * 391) % 1650)) +
                " " +
                (125 + i * 110) +
                "h440",
            ).join("")}
          />
          <Word y={978} lines={["◀◀ 2 MENIT SEBELUMNYA"]} size={78} />
        </>
      )}
    </>
  );
}
export function road(f: number) {
  const b = Math.max(0, Math.min(49, f - chase.brake));
  return 11 * (Math.min(f, 556) + b - (b * b) / 98);
}
// Project a single road coordinate into two tracking shots.
export function track(f: number) {
  const low = f < 492,
    scale = low ? 1.64 : 1.31,
    origin = low ? 390 : 492;
  const x = low ? 616 - 84 * e(f, 390, 491) : 524 + 62 * e(f, 556, 605);
  const delta = scale * (road(f) - road(origin)) - (x - (low ? 616 : 524));
  const wall = x + scale * (280 + road(605) - road(f));
  return { x, scale, wall, delta, low };
}
export function Chase({ f }: { f: number }) {
  if (f < 390) return <OriginalChase f={f} />;
  const { x, scale, wall, delta, low } = track(f),
    d = road(f),
    ground = low ? 1480 : 1420;
  return (
    <>
      <g transform={low ? "translate(-100 -410) scale(1.22 1.34)" : "scale(1)"}>
        <SetArt s={1} x={camera("tracking", f, delta / (low ? 1.22 : 1)).x} />
      </g>
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          fill="#ded8b7"
          opacity=".58"
          d={
            "M" +
            (i * 520 - 520 - (delta % 520)) +
            " " +
            (ground + 38) +
            "h218l-37 13h-218Z"
          }
        />
      ))}
      {f >= 510 && (
        <g transform={"translate(" + wall + " 0)"}>
          <path
            fill="url(#wall)"
            stroke="#080e19"
            strokeWidth="13"
            d="M0 1450V574L260 355V1660Z"
          />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              stroke="#efbe6c"
              strokeWidth="23"
              d={"M13 " + (877 + 95 * i) + "l115 -107"}
            />
          ))}
          <path fill="#070d18" opacity=".66" d="M0 1450l-170 53h520Z" />
        </g>
      )}
      <g
        transform={"translate(" + x + " " + ground + ") scale(" + scale + ")"}
        style={{
          filter:
            "brightness(" +
            (0.92 + 0.15 * sin(d * 0.006)) +
            ") drop-shadow(2px -2px 0 #ffc97b)",
        }}
      >
        <Moto f={f} d={d} />
      </g>
      {low && (
        <path
          fill="#060b16"
          d={"M" + (1450 - 1.75 * delta) + " 1850v-392l53 -16v495Z"}
        />
      )}
      <Word y={1610} size={61} lines={["Gang perumahan sepi penghuni"]} />
      {f >= 556 && (
        <Word y={541} size={128} color={red} lines={["JALAN BUNTU"]} />
      )}
    </>
  );
}
import { Chase as OriginalChase } from "../phaseC/story";
export function advance(
  f: number,
  start: number,
  end: number,
  length: number,
  reverse: boolean,
) {
  const t = e(f, start, end),
    travel = length * t;
  const feet: P[] = [0, 1].map((i) => {
    const first = Boolean(i) !== reverse,
      u = first ? e(t, 0, 0.5) : e(t, 0.5, 1);
    return [
      (first ? -40 : 46) + length * u - travel,
      (i ? 152 : 142) - 37 * sin(Math.PI * u),
    ];
  });
  return {
    travel,
    feet,
    bob: 9 * Math.sin(Math.PI * t) ** 2 + 4 * Math.sin(2 * Math.PI * t) ** 2,
  };
}
export function exitPose(f: number) {
  const bike = -320 + 632 * e(f, 30, 87),
    start = rider(0, "heavy", 0),
    stand = e(f, 77, 87),
    step = e(f, 87, 103);
  const x = bike - 56.4 + stand * 37 + step * 98,
    y = 1510 - 204 * 1.2 + stand * 45 - 5 * sin(Math.PI * step);
  const target = officer(f);
  const feet: P[] = [
    [x + 84, y + 133.2],
    [x + 64.8, y + 151.2],
  ];
  const far = mix(feet[0], [457, 1480], step);
  far[1] -= 50 * sin(Math.PI * step);
  feet[0] = far;
  feet[1] = mix(feet[1], [335, 1492], stand);
  const draw = e(f, 84, 101);
  const a: Actor = {
    ...start,
    bike: false,
    hip: [0, 0],
    lean: 23 - 17 * stand + 6 * sin(Math.PI * step),
    head: 7 - 5 * stand + 4 * step,
    feet: feet.map(([px, py]) => [(px - x) / 1.2, (py - y) / 1.2]),
    arms: start.arms.map((arm, i) => ({
      target: mix(add(arm.target!, [47, 204]), target.arms[i].target!, draw),
      angle: 90 - (i ? 90 : 11) * draw,
      pose: i && draw > 0.35 ? "grip" : "fist",
      handle: f < 85,
    })),
  };
  return { a, x, y };
}
function Dismount({ f }: { f: number }) {
  const { a, x, y } = exitPose(f);
  return <Place a={a} x={x} y={y} s={1.2} />;
}

export function fight(f: number) {
  const [one, two] = cues.punch,
    hold = e(f, 627, 656),
    p = e(f, 673, one) - e(f, 683, 696),
    kick = e(f, 712, two) - e(f, 723, 738),
    wind = e(f, 661, 673) - e(f, 673, 681),
    r = e(f, 681, 687) - e(f, 687, 709),
    q = e(f, 721, 727) - e(f, 728, 749);
  const lean = -3 + 17 * r - 16 * q,
    hip: P = [9 * r + 7 * q, 6 * hold + 11 * q],
    arms: Arm[] = [1, -1].map((k, i) => ({
      bend: i ? -1 : 1,
      target: add(hip, [
        k * (85 + (i ? -11 : 16) * hold),
        -83 + 27 * hold - 23 * r - 15 * q + i * 12,
      ]),
      angle: 25 * k,
      pose: "open",
      surface: "palm",
    }));
  const victim: Actor = {
    ...base("rui", f),
    quarter: true,
    lean,
    hip,
    arms,
    head: -9 + 36 * r - 14 * q,
    emotion: 1,
    lag: -10 * r + 8 * q,
  };
  const guards = [-1, 1].map((k, i) => {
    const step = advance(f, 627, 656, 145, false),
      x = k * (311 - step.travel),
      w = arms[1 - i].target!;
    const a: Actor = {
      ...base("cop", f),
      mirror: k > 0,
      feet: step.feet,
      hip: [0, step.bob],
      lean: 11 * hold,
      head: 6,
      arms: [
        { angles: [26, 52] },
        {
          target: mix([52, -39], [Math.abs(x - w[0]) - 24, w[1] + 14], hold),
          angle: 55,
          pose: hold < 0.84 ? "open" : "fist",
        },
      ],
    };
    return { a, x };
  });
  const rush = advance(f, 655, 671, 156, true);
  const attacker: Actor = {
    ...base("cop", f),
    hip: [19 * p - 8 * wind + 9 * kick, rush.bob],
    lean: 9 + 14 * p - 14 * wind - 19 * kick,
    head: 5 + 7 * p,
    arms: [
      { target: [27, -57], angle: 18, pose: "fist" },
      {
        target: mix([42 - 31 * wind, -115], [162, -155], p),
        angle: 20,
        pose: "fist",
      },
    ],
    feet: f < 671 ? rush.feet : [[-40, 142], mix([46, 152], [163, -45], kick)],
  };
  return { victim, guards, attacker, ax: -347 + rush.travel };
}
function ContactScene({ f }: { f: number }) {
  const { victim, guards, attacker, ax } = fight(f);
  return (
    <g transform="translate(600 1120) scale(2.04)">
      {guards.map(({ a, x }) => (
        <Place key={x} x={x} y={0} s={1} a={a} dim={0.67} />
      ))}
      <Place x={0} y={0} s={1} a={victim} />
      {guards.map(({ a, x }, i) => (
        <Place
          key={i}
          x={x}
          y={0}
          s={1}
          a={{ ...a, frontGrip: true }}
          dim={0.78}
        />
      ))}
      {f >= 655 && <Place x={ax} y={22} s={1} a={attacker} dim={0.88} />}
    </g>
  );
}
export function Threat({ f }: { f: number }) {
  const zoom = camera("push", f - 104).zoom,
    t = e(f, 30, 87),
    u = e(f, 77, 103);
  return (
    <>
      <SetArt s={2} x={0} />
      {f < 104 ? (
        <>
          <Place x={125} y={1050} s={0.88} a={base("abil", f)} />
          <Place
            x={302}
            y={1050}
            s={0.9}
            a={{ ...base("dinda", f), hip: [0, 12] }}
          />
          <g transform="translate(303 1260) scale(.8)">
            <Moto f={0} empty />
          </g>
          <Place
            x={
              332 +
              1.32 * (stride(Math.min(f, 62) + 55).hip[0] - stride(55).hip[0])
            }
            y={1130}
            s={1.32}
            a={
              f < 62
                ? {
                    ...stride(f + 55),
                    feet: stride(f + 55).feet.map(([x, y]) => [
                      x - stride(f + 55).hip[0],
                      y,
                    ]),
                    hip: [0, stride(f + 55).hip[1]],
                  }
                : panic(f)
            }
          />
          <g transform={"translate(" + (-320 + 632 * t) + " 1510) scale(1.2)"}>
            <Moto f={0} k={1} empty={f >= 77} d={(632 / 1.2) * t} />
          </g>
          {f >= 77 && <Dismount f={f} />}
        </>
      ) : f < 443 ? (
        <>
          <g
            transform={
              "translate(675 867) scale(" + zoom + ") translate(-675 -867)"
            }
          >
            <Place x={618} y={1320} s={3.02} a={panic(f - 85, true)} />
            <g
              transform={
                "translate(-83 " + (1720 + 8 * sin(f * 0.08)) + ") scale(5.6)"
              }
              style={{ filter: "brightness(.42)" }}
            >
              <Rig role="heavy" v="back" acting={false} />
            </g>
            <g
              transform="translate(71 1516) scale(1.94) rotate(-10)"
              style={{ filter: "brightness(.72)" }}
            >
              <path
                d="M-12 -82L89 -68L153 -126"
                stroke="#070c18"
                strokeWidth="43"
                fill="none"
              />
              <path
                d="M-12 -82L89 -68L153 -126"
                stroke="#433a48"
                strokeWidth="31"
                fill="none"
              />
              <g transform={"translate(153 " + (-129 + 2 * sin(f * 0.1)) + ")"}>
                <Hand side="right" pose="grip" surface="back" />
              </g>
            </g>
          </g>
          <Word
            y={286}
            size={72}
            lines={
              f < 260
                ? ["Saya tidak bersalah!", "Kenapa saya ditangkap?!"]
                : ["Saya cuma disuruh Ibu Nur", "pura-pura jadi tersangka!"]
            }
          />
        </>
      ) : f < 487 ? (
        <Place
          x={437}
          y={1990}
          s={5.5 + 0.006 * (f - 443)}
          a={{ ...base("heavy", f), quarter: true, head: 9 * e(f, 443, 469) }}
        />
      ) : f < 627 ? (
        <>
          {[3, 2, 2].map((k, i) => {
            const dx = (510 + 335 * i) * e(f, 487 + i * 9, 532 + i * 9);
            return (
              <g
                key={i}
                transform={"translate(" + (-288 + dx) + " 1090) scale(.54)"}
              >
                <Moto f={0} k={k} d={dx / 0.54} />
              </g>
            );
          })}
          <Place
            x={274}
            y={1350}
            s={1.55}
            a={{
              ...officer(f),
              arms: [{}, { target: [154, -120], pose: "relaxed", angle: 83 }],
            }}
          />
          <Place x={811} y={1350} s={1.53} a={panic(f)} />
          <Word y={392} lines={["Dia melawan!"]} size={95} />
        </>
      ) : (
        <ContactScene f={f} />
      )}
    </>
  );
}
