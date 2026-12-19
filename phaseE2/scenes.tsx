import { cloneElement } from "react";
import { Portrait } from "../src/v2/r1/Portrait";
import { Player } from "../src/v2/r2/Player";
import { entry as t } from "../src/config/timeline";
import { SetArt } from "../phaseB/set";
import { ease as e, rad, turn, add } from "../phaseB/motion";
import { rider as baseRider } from "../phaseC/ride";
import { Actor, Figure } from "../phaseC2/actor";
import { base, Word } from "../phaseC2/story";
import { At } from "../phaseD/common";
import { Neighbours } from "../phaseD3/B/Neighbours";
import { Bubble } from "../phaseD5/Bubble";
import { Departure as RawDeparture, Home } from "../phaseD5/Faces";
import { Down, Stomp } from "../phaseD5/B/scenes";
import {
  officerX,
  stopPose as rawStopPose,
  journey,
  passenger,
  jacket,
} from "../phaseD5/C/scenes";
import { Bike, Moto, radius, rider, splitFigure, type Layer } from "./bike";

export { officerX, journey, passenger, jacket };

const sin = Math.sin;

/**
 * S1 Departure with far-leg occlusion behind the cyan scooter.
 * Reuses PhaseD5 Departure read-only for exact facial expressions & data-departure.
 */
function Departure({ frame, f, d }: { frame: number; f: number; d: number }) {
  const dep = RawDeparture({ frame, f, d }) as Layer;
  const [, riderNodes] = dep.props.children as [Layer, Layer[]];
  const split = riderNodes.map((node, i) => splitFigure(node, `dep-${i}`));
  return (
    <g data-departure={dep.props["data-departure"]}>
      {split.map((s) => s.back)}
      <Moto empty f={f} d={d} />
      {split.map((s) => s.front)}
    </g>
  );
}

/**
 * S1 Entry:
 * - Far-leg occlusion on both family Departure and ambush police Moto
 * - Unified red comic shout bubble for "(!) HEI! KEJAR!" (safe area preserved)
 */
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
          {f >= t.shout && f < t.launch + 9 && (
            <g opacity={1 - e(f, t.launch, t.launch + 9)}>
              <Bubble
                speaker="cop"
                loud
                x={737 + 910 * go ** 2}
                y={405}
                size={96}
                tail={140}
                lines={["(!) HEI! KEJAR!"]}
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

// Retain calibrated ojol driver chains, replace costume and helmet with R2 layers.
function Driver({ f }: { f: number }) {
  const a = baseRider(f, "cop", 0);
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
  const riders: Layer[] =
    trip === "taxi"
      ? [Driver({ f: clock }) as Layer]
      : trip === "home"
        ? [Home({ f: clock }) as Layer]
        : [
            Figure({ a: baseRider(clock, "cop", 0) }) as Layer,
            Figure({ a: baseRider(clock, "rui", 1) }) as Layer,
            Figure({ a: baseRider(clock, "cop", 2) }) as Layer,
          ];
  const split = riders.map((rig, i) => splitFigure(rig, `${trip}-${i}`));
  return (
    <g transform={`translate(${x} ${y}) scale(${z})`}>
      {split.map((s) => s.back)}
      <Bike family={trip === "home"} angle={d / z / radius / rad} />
      {split.map((s) => s.front)}
    </g>
  );
}

/**
 * S7 stopPose: smooth mid-arc elbow lift during f=223..270 (t=25..72)
 * so the raising STOP hand keeps clean clearance from Dinda's hijab at f4386 (local 247),
 * while remaining bit-for-bit identical during the full STOP hold (f >= 275).
 */
export function stopPose(f: number) {
  const a = rawStopPose(f);
  const tLocal = Math.max(0, f - 198);
  const mid = sin(Math.PI * e(tLocal, 25, 72));
  if (mid > 0) {
    const active = { ...a.arms[0] };
    if (active.angles) {
      active.angles = [
        active.angles[0] - 18 * mid,
        active.angles[1] + 35 * mid,
      ];
    }
    if (active.angle !== undefined) {
      active.angle -= 35 * mid;
    }
    a.arms = [active, a.arms[1]];
  }
  return a;
}

function Intervention({ f }: { f: number }) {
  const a = stopPose(f),
    node = Figure({ a }) as Layer,
    parts = [...node.props.children];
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

/**
 * S8 Ending:
 * - Fix Wajib 1: far-leg occlusion on TripBike (escort, home, taxi) AND passenger(f) when seat > 0
 * - Fix Wajib 2: red escort bike grounded at y=1178 (upper road lane below Set D threshold y≈1165)
 */
export function Ending({ f }: { f: number }) {
  const { road, home, bx, ox, oy, oz, x, y, z, arrival } = journey(f);
  const dindaActor = passenger(f);
  const dindaSplit = dindaActor.bike
    ? splitFigure(Figure({ a: dindaActor }) as Layer, "dinda")
    : null;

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
          y={1178}
          z={0.71}
          d={road * 1.2}
          f={f}
          trip="escort"
        />
      )}
      {dindaSplit && f < 300 && (
        <g transform={`translate(${x} ${y}) scale(${z})`}>{dindaSplit.back}</g>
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
      {dindaSplit && f >= 300 && (
        <g
          opacity={e(f, 441, 455)}
          transform={`translate(${x} ${y}) scale(${z})`}
        >
          {dindaSplit.back}
        </g>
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
      {dindaSplit ? (
        <g transform={`translate(${x} ${y}) scale(${z})`}>{dindaSplit.front}</g>
      ) : (
        <At x={x} y={y} s={z} a={dindaActor} />
      )}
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
