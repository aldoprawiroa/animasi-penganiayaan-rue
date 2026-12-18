import { cloneElement, ReactElement } from "react";
import { base, Word, advance } from "../../phaseC2/story";
import { Actor, Figure, solve } from "../../phaseC2/actor";
import { rider } from "../../phaseC/ride";
import { Bike, radius } from "../../phaseC/bike";
import { SetArt } from "../../phaseB/set";
import { signal } from "../../phaseB/tests";
import { ease as e, mix, rad, P, turn } from "../../phaseB/motion";
import { Player } from "../../src/v2/r2/Player";
import { At } from "../../phaseD/common";
import { Down, Stomp } from "../B/scenes";
import { Neighbours } from "../B/Neighbours";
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
      <path d="M105 -288L64 -268" stroke="#101524" strokeWidth="10" />
      {trip === "taxi" ? (
        <Driver f={clock} />
      ) : (
        <Figure a={rider(clock, trip === "home" ? "abil" : "cop", 0)} />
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
export function stopPose(f: number) {
  const t = Math.max(0, f - 198),
    a = signal(t)[0];
  const arc = e(t, 25, 77),
    enter = advance(f, 0, 35, 110, true);
  a.f = f < 21 ? -1 : Math.min(105, f - 21);
  a.head = 14 * (1 - e(f, 21, 59)) - 6 * arc;
  a.lean = -6 + 9 * arc;
  a.feet = enter.feet.map(([x, y]) => [-x, y]);
  a.hip = [0, 8 + enter.bob];
  a.arms[0] = { angles: [27 + 8 * arc, 15 + 11 * arc], pose: "relaxed" };
  a.arms[1].angles = [-17 - 47 * arc, -9 - 128 * e(t, 25, 67)];
  a.arms[1].angle = -170 + 173 * arc;
  return a;
}
// Look left without reflecting the anatomical right arm.
function Intervention({ f }: { f: number }) {
  const a = stopPose(f),
    node = Figure({ a }) as Layer,
    parts = [...node.props.children],
    body = parts[4],
    [coat, face] = body.props.children;
  parts[4] = cloneElement(
    body,
    {},
    coat,
    cloneElement(face, { transform: face.props.transform + " scale(-1 1)" }),
  );
  const step = e(f, 223, 260),
    z = 1.52 + 0.24 * step,
    x = 1035 - 110 * z * e(f, 0, 35) - 57 * step;
  return (
    <g transform={`translate(${x} ${1450 - 172 * z}) scale(${z})`}>
      {cloneElement(node, {}, ...parts)}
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
      {f >= 70 && f < 229 && (
        <>
          <rect
            x="41"
            y="161"
            width="998"
            height="444"
            rx="161"
            fill="#fff2da"
          />
          <circle cx="749" cy="627" r="19" fill="#fff2da" />
          <circle cx="792" cy="665" r="11" fill="#fff2da" />
          <g transform="translate(537 376)">
            <path
              fill="#53788d"
              d="M-126 0V-34H-91Q-128 -94 0 -160Q128 -94 91 -34H126V0Z"
            />
            <path d="M0 -195v61" stroke="black" strokeWidth="7" />
            <At a={base("rui", 0)} x={-190} y={-75} s={0.46} />
            <g transform="translate(187 -75) scale(-.46 .46)">
              <Player role="local" />
              <path d="M-62 -272h119v48H-62Z" />
            </g>
          </g>
          {["Teman keponakan — dulu", "di Pondok Pesantren"].map((line, i) => (
            <text
              key={i}
              x="540"
              y={469 + 73 * i}
              fontSize="66"
              textAnchor="middle"
              fontFamily="Barlow Condensed"
              fontWeight="900"
            >
              {line}
            </text>
          ))}
        </>
      )}
      {f >= 229 && (
        <Word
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
          <Word y={329} lines={["Takut kakak", "diapa-apakan lagi..."]} />
          <circle cx="329" cy="480" r="21" fill="#fff2da" />
          <circle cx="273" cy="535" r="12" fill="#fff2da" />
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
