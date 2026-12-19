import { Portrait } from "../../src/v2/r1/Portrait";
import { Bubble } from "../Bubble";
import { Home } from "../Faces";
import { cloneElement, ReactElement } from "react";
import { base, Word, advance } from "../../phaseC2/story";
import { Actor, Figure, solve } from "../../phaseC2/actor";
import { rider } from "../../phaseC/ride";
import { Bike, radius } from "../../phaseD4/scooter";
import { SetArt } from "../../phaseB/set";
import { signal } from "../../phaseB/tests";
import { ease as e, mix, rad, P, turn } from "../../phaseB/motion";
import { Player } from "../../src/v2/r2/Player";
import { At } from "../../phaseD/common";
import { Down, Stomp } from "../B/scenes";
import { Neighbours } from "../../phaseD3/B/Neighbours";
const sin = Math.sin;
type Layer = ReactElement<any>;
// Retain the calibrated driver chains, replace the costume and helmet with R2 layers.
function Driver({ f }: { f: number }) {
  const a = rider(f, "cop", 0);
  a.head +=
    19 * Math.max(0, 1 - Math.abs(f - 360) / 6, 1 - Math.abs(f - 372) / 6);
  const rig = Figure({ a }) as Layer;
  const parts = [...rig.props.children],
    [, , , coat, helmet] = (Player({ role: "ojol", v: "side", f }) as Layer)
      .props.children;
  parts[4] = (
    <g transform={`translate(${a.hip}) rotate(${a.lean})`}>
      {cloneElement(coat, { transform: undefined })}
      <g transform={`translate(12 -190) rotate(${a.head - a.lean})`}>
        {helmet.props.children}
      </g>
    </g>
  );
  return cloneElement(rig, {}, ...parts);
}
type Trip = "escort" | "home" | "taxi";
function TripBike({
  x,
  y,
  z,
  d,
  f,
  trip,
}: {
  x: number;
  y: number;
  z: number;
  d: number;
  f: number;
  trip: Trip;
}) {
  const clock = f;
  return (
    <g transform={`translate(${x} ${y}) scale(${z})`}>
      <Bike family={trip === "home"} angle={d / z / radius / rad} />

      {trip === "taxi" ? (
        <Driver f={clock} />
      ) : trip === "home" ? (
        <Home f={clock} />
      ) : (
        <Figure a={rider(clock, "cop", 0)} />
      )}
      {trip === "escort" && (
        <>
          <Figure a={rider(clock, "rui", 1)} />
          <Figure a={rider(clock, "cop", 2)} />
        </>
      )}
    </g>
  );
}
export function officerX(f: number) {
  return (
    1074 -
    1.62 *
      (advance(f, 0, 34, 128, false).travel +
        advance(f, 223, 260, 66, false).travel)
  );
}
export function stopPose(f: number) {
  const t = Math.max(0, f - 198),
    a = signal(t)[0],
    arc = e(t, 25, 77),
    step = advance(
      f,
      f < 223 ? 0 : 223,
      f < 223 ? 34 : 260,
      f < 223 ? 128 : 66,
      false,
    );
  const lift = sin(Math.PI * e(f, 0, 34));
  a.mirror = true;
  a.f = f < 21 ? -1 : Math.min(105, f - 21);
  a.head = 15 - 11 * e(f, 21, 55) - 9 * arc + 2 * sin(f * 0.08);
  a.lean = 5 + 6 * lift - 7 * arc;
  a.feet = step.feet;
  const limit = Math.max(
    ...step.feet.map(
      ([x, y], i) =>
        y +
        4 -
        Math.sqrt(
          (a.quarter ? (i ? 164 : 154) : i ? 168 : 158) ** 2 -
            (x - (i ? -1 : 1) * (a.quarter ? 13 : 6)) ** 2,
        ),
    ),
  );
  a.hip = [
    0,
    Math.max(
      limit + 0.2,
      7 +
        step.bob -
        12 * (e(f, 18, 40) - e(f, 217, 232) + e(f, 246, 265)) +
        0.45 * sin(f * 0.075),
    ),
  ];
  const active = a.arms[1];
  active.angles = [
    9 + 55 * arc - 13 * lift,
    13 + 126 * e(t, 25, 68) - 10 * lift,
  ];
  active.angle = 172 - 175 * arc;
  a.arms = [
    active,
    {
      angles: [-14 - 10 * arc + 11 * lift, -6 - 12 * arc + 6 * lift],
      pose: "relaxed",
    },
  ];
  return a;
}
function Intervention({ f }: { f: number }) {
  const a = stopPose(f),
    node = Figure({ a }) as Layer,
    parts = [...node.props.children];
  // With the whole rig facing left, the right arm is the far chain.
  const arm = parts.splice(3, 1)[0];
  return (
    <g transform={`translate(${officerX(f)} 1165) scale(1.62)`}>
      {cloneElement(node, {}, ...parts.slice(0, 3), arm, ...parts.slice(3))}
    </g>
  );
}
function RememberedRui({ f }: { f: number }) {
  const a: Actor = {
    ...base("rui", f),
    quarter: true,
    head: -3 + 2 * sin(f * 0.075),
    arms: [{ angles: [20, 68], pose: "relaxed" }, {}],
  };
  const figure = Figure({ a }) as Layer,
    parts = [...figure.props.children],
    body = parts[4],
    [coat, head] = body.props.children;
  parts[4] = cloneElement(
    body,
    {},
    coat,
    cloneElement(
      head,
      {},
      <Portrait role="rui" v="quarter" f={f} m="tenang" acting />,
    ),
  );
  return cloneElement(figure, {}, ...parts);
}
function Memory({ f }: { f: number }) {
  const t = e(f, 70, 220);
  return (
    <g>
      <defs>
        <clipPath id="school">
          <rect x="54" y="169" width="972" height="331" rx="69" />
        </clipPath>
      </defs>
      <rect
        x="40"
        y="155"
        width="1000"
        height="493"
        rx="84"
        fill="#fff4db"
        stroke="#151826"
        strokeWidth="8"
      />
      <g clipPath="url(#school)">
        <g
          transform={`translate(${-23 * t} 0) scale(${1 + 0.04 * t})`}
          stroke="#392e38"
          strokeWidth="10"
          fill="#bf7852"
        >
          <path fill="#f3c789" d="M0 145H1080V510H0Z" />
          <circle cx="823" cy="270" r="76" fill="#ffdf9e" stroke="none" />
          <path d="M0 313H1080V510H0Z" />
          <path fill="#41404a" d="M0 339L127 254H952L1080 339Z" />
          <path fill="#ad6850" d="M432 480V291H641V480" />
          <path
            fill="#465357"
            d="M417 298Q420 250 487 229L536 195L585 229Q648 250 655 298Z"
          />
          <path d="M536 198V170" />
          {[89, 228, 365, 537, 709, 846, 983].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 0)`}
              fill="#433a43"
              d="M-44 475V390Q-44 360 0 342Q44 360 44 390V475Z"
            />
          ))}
          <path stroke="#ffc781" strokeWidth="17" d="M0 470H1080" />
        </g>
        <g transform={`translate(${365 - 12 * t} 379) scale(.62)`}>
          <RememberedRui f={f} />
        </g>
        <g transform={`translate(${706 + 10 * t} 379) scale(-.62 .62)`}>
          <Player role="local" v="quarter" />
          <g transform="translate(-23 16) rotate(5 0 -225)">
            <path
              d="M-56 -224L-51 -264Q4 -286 58 -262L62 -220Q6 -240 -56 -224Z"
              fill="#172337"
              stroke="#091122"
              strokeWidth="6"
            />
            <path d="M-50 -264Q4 -281 56 -262Q4 -249 -50 -264" fill="#455064" />
          </g>
        </g>
      </g>
      {["Teman keponakan — dulu", "di Pondok Pesantren"].map((l, i) => (
        <text
          key={l}
          x={540}
          y={558 + i * 62}
          fontFamily="Barlow Condensed"
          fontWeight="900"
          fontSize={61}
          textAnchor="middle"
          fill="#142239"
        >
          {l}
        </text>
      ))}
      <circle cx="773" cy="671" r="18" fill="#fff4db" />
      <circle cx="810" cy="707" r="10" fill="#fff4db" />
    </g>
  );
}
export function Stop({ f }: { f: number }) {
  const leave = Math.max(0, f - 393) / 72,
    step = e(f, 223, 260),
    focus = e(f, 5, 45);
  if (f >= 393)
    return (
      <>
        <SetArt s={1} x={700 * leave ** 2} />
        <TripBike
          x={531 + 158 * leave ** 2}
          y={1320}
          z={1.16}
          d={858 * leave ** 2}
          f={f}
          trip="escort"
        />
      </>
    );
  return (
    <>
      <SetArt s={2} x={0} />
      <g transform={`translate(${-105 - 60 * step} 55) scale(.94)`}>
        <g opacity={0.67 - 0.38 * focus}>
          <Neighbours f={534 + f} />
        </g>
        <Down f={534 + f} />
        <g transform={`translate(${-105 * (1 - step)} 0)`}>
          <Stomp
            f={534 + f}
            retreat={step}
            lift={Math.max(0, 1 - Math.abs((f % 46) - 24) / 19) * (1 - step)}
          />
        </g>
      </g>
      <Intervention f={f} />
      {f >= 21 && f < 70 && (
        <text x="701" y="434" fill="#ff5254" fontSize="131" fontWeight="900">
          (!)
        </text>
      )}
      {f >= 70 && f < 229 && <Memory f={f} />}
      {f >= 229 && (
        <Bubble
          speaker="known"
          loud
          x={officerX(f) - 30}
          y={345}
          lines={["CUKUP! Bawa aja ke kantor,", "jangan dipukuli lagi!"]}
        />
      )}
    </>
  );
}
function Wallet() {
  return (
    <>
      <rect
        x="-107"
        y="-61"
        width="214"
        height="126"
        rx="18"
        fill="#794734"
        stroke="#091425"
        strokeWidth="9"
      />
      <text x="-95" y="24" fontSize="61" fill="#fff2da" fontWeight="900">
        Rp
      </text>
      <path d="M11 -35L82 36M82 -35L11 36" stroke="#ff5052" strokeWidth="19" />
    </>
  );
}
export function journey(f: number) {
  const t = Math.min(1, Math.max(0, (f - 178) / 48)),
    road = 15 * (Math.min(f, 178) + 48 * (t - (t * t) / 2)),
    go = Math.max(0, f - 325) / 57,
    arrival = 1 - (1 - Math.max(0, Math.min(1, (f - 441) / 59))) ** 2,
    home = Math.min(1, Math.max(0, f - 632) / 108) ** 2,
    bx = 411 + 195 * (2 * t - t * t) + 920 * go * go,
    ox = 631 + 127 * arrival - 110 * home,
    oy = 1140 + 175 * arrival - 131 * home,
    oz = 0.24 + 0.76 * arrival - 0.34 * home,
    rideHome = f < 300,
    seat = rideHome ? 1 - e(f, 226, 246) : e(f, 611, 632),
    walk = e(f, 226, 253),
    mount = e(f, 598, 631),
    x = rideHome
      ? Math.min(606, bx) - 171 - 157 * walk
      : 278 + (ox - 182 * oz - 278) * mount,
    y = rideHome ? 1149 + 26 * walk : 1175 + (oy - 204 * oz - 1175) * mount,
    z = rideHome ? 0.94 + 0.06 * walk : 1 + (oz - 1) * mount;
  return { seat, road, home, bx, ox, oy, oz, x, y, z, arrival };
}
export function passenger(f: number): Actor {
  const { seat } = journey(f),
    wave = e(f, 479, 499) - e(f, 593, 612),
    pocket = e(f, 369, 389) - e(f, 461, 479),
    stepping =
      f < 300
        ? advance(f, 226, 253, 147, true)
        : advance(f, 598, 631, 151, false),
    w = sin(f * 0.09);
  const pose: Actor = {
    ...base("dinda", f),
    bike: seat > 0,
    hip: [0, (16 + stepping.bob) * (1 - seat)],
    lean: 4 + seat * 10 + 1.6 * w,
    head: 13 + 6 * sin(f * 0.047) - 15 * wave + 8 * e(f, 650, 720),
    emotion: 0.88 + 0.1 * w,
    lag: 2 * sin(f * 0.12) - 6 * seat,
    feet: stepping.feet.map(([x, y], i) =>
      mix([f < 300 ? -x : x, y], [i ? 54 : 70, i ? 126 : 111], seat),
    ),
    arms: [
      { angles: [19 + seat * 15, 8 + seat * 116], pose: "embrace" },
      {
        angles: [
          -9 + seat * 29 + 79 * wave - 24 * pocket,
          12 + seat * 80 + 110 * wave + 49 * pocket,
        ],
        angle: 165 - 85 * seat - 143 * wave + 6 * wave * sin(f * 0.16),
        pose: wave > 0.25 ? "open" : "embrace",
        surface: wave > 0.25 ? "palm" : "back",
      },
    ],
  };
  if (f >= 615) {
    const old = solve(pose),
      u = e(f, 615, 632);
    pose.arms = old.map(({ wrist, angle }, i) => ({
      target: mix(wrist, jacket(f, i), u),
      pose: "embrace",
      angle: angle + (79 - angle) * u,
    }));
  }
  return pose;
}
// Wrist is offset from the centre of the palm in the driver's torso space.
export function jacket(f: number, i: number): P {
  const driver = rider(f * 0.6, "cop", 0),
    [x, y] = turn(i ? [-19, -54] : [-17, -91], driver.lean);
  return [135 + x - 14, y + 3];
}
export function Ending({ f }: { f: number }) {
  const { road, home, bx, ox, oy, oz, x, y, z, arrival } = journey(f);
  return (
    <>
      <SetArt s={3} x={road * 0.195 + 810 * home} />
      {f >= 621 && (
        <g transform={`translate(${1520 - 747 * home} 832)`}>
          <path d="M-257 335V-70L0 -288 252 -70V335Z" fill="#0d1931" />
          <path
            d="M-306 -42L0 -317 301 -42"
            fill="none"
            stroke="#080f20"
            strokeWidth="41"
          />
          <path d="M-186 327V35H-58V327M33 50H183V175H33Z" fill="#ffe495" />
          <path d="M105 42V182M27 108H188" stroke="#080f20" strokeWidth="14" />
        </g>
      )}
      {f >= 632 && (
        <g opacity={0.55 * home}>
          <ellipse
            cx={773}
            cy={1165}
            rx="320"
            ry="42"
            fill="#ffd79c"
            opacity=".27"
          />
          <path
            d="M587 1159L715 1159L908 1540L329 1540Z"
            fill="#ffcf83"
            opacity=".16"
          />
        </g>
      )}
      {f < 178 && (
        <TripBike
          x={685 + 717 * e(f, 45, 178) ** 2}
          y={1034}
          z={0.71}
          d={road * 1.2}
          f={f}
          trip="escort"
        />
      )}
      {f < 382 && (
        <TripBike
          x={bx}
          y={1341}
          z={0.94}
          d={road + bx - 411}
          f={f}
          trip="home"
        />
      )}
      {f >= 441 && (
        <g opacity={e(f, 441, 455)}>
          <TripBike
            x={ox}
            y={oy}
            z={oz}
            d={811 * arrival + 700 * home}
            f={f * 0.6}
            trip="taxi"
          />
        </g>
      )}
      <At x={x} y={y} s={z} a={passenger(f)} />
      <rect width="1080" height="1920" fill="#7196b3" opacity=".14" />
      {f < 178 ? (
        <>
          <Bubble
            speaker="abil"
            thought
            x={bx + 32}
            y={329}
            lines={["Takut kakak", "diapa-apakan lagi..."]}
          />
        </>
      ) : f < 369 ? (
        <>
          <Word
            y={324}
            size={57}
            lines={[
              "Abil diam-diam turunkan Dinda agar",
              "segera lapor ke rumah & menyusul",
            ]}
          />
          {f >= 253 && (
            <g transform="translate(104 669) scale(.34)">
              <Word y={0} size={149} lines={["Dinda"]} color="#ff99be" />
            </g>
          )}
        </>
      ) : f < 482 ? (
        <>
          <g transform="translate(337 362)">
            <Wallet />
          </g>
          <Word y={580} lines={["Tidak bawa uang"]} />
        </>
      ) : f >= 489 && f < 632 ? (
        <g transform="translate(540 441)">
          <rect
            x="-451"
            y="-147"
            width="902"
            height="278"
            rx="91"
            fill="#fff2da"
          />
          <path
            d="M-339 60V-35L-272 -96 -205 -35V60H-252V0H-294V60Z"
            fill="#29648d"
          />
          <Wallet />
          {[-1, 1].map((k) => (
            <g key={k}>
              <text x={k * 150 - 21} y={21} fontSize="70">
                +
              </text>
              <path
                transform={`translate(274 0) scale(${k} 1)`}
                d="M4 -61Q21 -75 24 -41L40 6L80 39L49 71L5 35Z"
                fill="#ffbe54"
                stroke="#080f20"
                strokeWidth="7"
              />
            </g>
          ))}
        </g>
      ) : null}
      <rect width="1080" height="1920" opacity={e(f, 725, 779)} />
    </>
  );
}
