import { useCurrentFrame } from "remotion";
import { Street, VFX } from "./VFX";
import { Stickman } from "./Stickman";
import { pop, ramp } from "./CameraRig";
import { Type, black, red } from "./ComicUI";
export function Say({
  from = 0,
  lines,
  tip = 300,
  kind = "shout",
  tag,
  children,
}: {
  from?: number;
  lines: string[];
  tip?: number;
  kind?: "shout" | "thought" | "normal";
  tag?: string;
  children?: React.ReactNode;
}) {
  const f = useCurrentFrame(),
    l = f - from,
    angry = kind === "shout",
    thought = kind === "thought",
    h = lines.length * 80 + (children ? 220 : 0) + 105,
    y = 485,
    dx = tip - 540;
  return (
    <g transform={`translate(540 ${y}) scale(${Math.min(1.04, pop(l))})`}>
      <g stroke={angry ? red : black} strokeWidth="11" fill="#fff9ec">
        {thought ? (
          <>
            {[0, 1, 2].map((i) => (
              <circle
                key={i}
                cx={dx * (0.55 + 0.21 * i)}
                cy={h / 2 + 20 + i * 46}
                r={30 - i * 9}
              />
            ))}
          </>
        ) : (
          <path
            d={`M${dx * 0.46 - 65} 30L${dx} ${h / 2 + 115}L${dx * 0.46 + 65} 30`}
          />
        )}
        {angry ? (
          <polygon
            points={Array.from({ length: 52 }, (_, i) => {
              const a = (i * Math.PI) / 26,
                t = i % 2 ? 0.86 : 1,
                q = (x: number) => Math.sign(x) * Math.abs(x) ** 0.53;
              return [
                t * 490 * q(Math.cos(a)),
                t * (h / 2 + 37) * q(Math.sin(a)),
              ].join(",");
            }).join(" ")}
          />
        ) : (
          <rect
            x="-458"
            y={-h / 2}
            width="916"
            height={h}
            rx={thought ? 140 : 68}
          />
        )}
      </g>
      {tag && (
        <>
          <rect
            x="-210"
            y={-h / 2 - 139}
            width="420"
            height="76"
            fill="#c10f30"
          />
          <Type y={-h / 2 - 83} x={0} size={54}>
            {tag}
          </Type>
        </>
      )}
      {children}
      {lines.map((line, i) => {
        const yy =
            (i - (lines.length - 1) / 2) * 80 + 24 + (children ? 110 : 0),
          [a, b] = line.split("[SENSOR]");
        return (
          <g
            key={i}
            transform={`translate(${angry ? Math.sin(f * 1.65) * 2 : 0} ${yy})`}
          >
            {b === undefined ? (
              <Type
                color={black}
                x={0}
                y={0}
                size={Math.min(86, 1460 / line.length)}
              >
                {line}
              </Type>
            ) : (
              <>
                <Type x={-237} y={-5} color={black} size={49}>
                  {a}
                </Type>
                <Type x={b === "!!" ? 145 : 257} y={-5} size={48} color={black}>
                  {b}
                </Type>
                <g transform={"translate(" + 5 * Math.sin(f * 3) + " 0)"}>
                  <rect x="-119" y="-62" width="238" height="79" fill={black} />
                  <Type x={0} y={-5} color={red} size={57}>
                    [SENSOR]
                  </Type>
                  <path
                    d={"M-125 " + (-60 + ((f * 7) % 72)) + "h257"}
                    stroke={red}
                    strokeWidth="5"
                  />
                </g>
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}
export function Alley({
  children,
  hits = [],
  zoom = 1,
  heat = 0.12,
  speed = 0,
  tremor = 0,
  contact,
}: {
  children: React.ReactNode;
  hits?: number[];
  zoom?: number;
  heat?: number;
  speed?: number;
  tremor?: number;
  contact?: [number, number];
}) {
  const f = useCurrentFrame(),
    hit = Math.max(-100, ...hits.filter((n) => n <= f)),
    s = tremor + 21 * (1 - ramp(f, hit, hit + 16)),
    z = zoom + (tremor ? 0.003 : 0.018) * Math.sin(f * 0.038);
  return (
    <>
      <g
        style={
          f - hit < 2
            ? { filter: "grayscale(1) brightness(2.1) contrast(5)" }
            : undefined
        }
        transform={`translate(${540 + s * Math.cos(f * 2)} ${1080 + s * Math.sin(f * 1.8)}) scale(${z}) translate(-540 -1080)`}
      >
        <Street wall={1036} />
        <rect
          x="-1000"
          width="3200"
          height="1920"
          fill="#0d0b21"
          opacity=".38"
        />
        {children}
      </g>
      <VFX
        red={heat * (0.7 + 0.28 * Math.sin(f * 0.12))}
        impact={hit}
        contact={contact}
        speed={speed}
      />
    </>
  );
}
export const pulse = (f: number, n: number, d = 12) =>
  Math.max(0, 1 - Math.abs(f - n) / d);
export function Held({ time, hits = [] }: { time: number; hits?: number[] }) {
  const f = useCurrentFrame(),
    a = 1 - ramp(f, time, time + 29),
    x = 540 + 9 * Math.sin(f * 0.5),
    p = Math.max(0, ...hits.map((n) => pulse(f, n)));
  return (
    <>
      <Stickman
        role="rui"
        x={x}
        y={1130}
        pose="hands"
        nod={time === -50 ? 25 * ramp(f, 0, 32) : 0}
        tilt={p * 10}
        panic
      />
      {[-1, 1].map((k) => (
        <Stickman
          key={k}
          role="cop"
          x={540 + k * (295 + 260 * a)}
          y={1100}
          flip={k > 0}
          target={[
            (174 - k * (x - 540 + 43 * p)) / 1.08,
            (-216 + k * 21 * p) / 1.08,
          ]}
          pose={a ? "run" : "grab"}
        />
      ))}
      {hits.length > 0 && f >= time + 28 && (
        <Stickman
          role="cop"
          x={302}
          y={1190}
          pose={f < hits[0] + 19 ? "punch" : "kick"}
          action={p}
        />
      )}
    </>
  );
}
