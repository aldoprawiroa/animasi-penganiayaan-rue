import { colors, type Role } from "../components/Stickman";
import { Head, ink, paper, type Mood, type Point, type View } from "./Face";
export const cast = {
  rui: ["Rui", 1.06, 39, 24],
  dinda: ["Dinda", 0.95, 37, 25],
  abil: ["Abil", 0.91, 41, 26],
  friend: ["Teman Rui", 1.17, 45, 28],
  heavy: ["Polisi Gemuk", 1.04, 81, 61],
  cop: ["Polisi preman", 1.08, 53, 33],
  known: ["Polisi kenalan Rui", 1.08, 50, 34],
  local: ["Warga", 0.98, 39, 29],
  ojol: ["Ojol", 1, 45, 31],
} as const;
export const roles = Object.keys(cast) as Role[];
export const moods: Record<Role, Mood> = {
  rui: "panik",
  dinda: "menangis",
  abil: "cemas",
  friend: "takut",
  heavy: "mengancam",
  cop: "berteriak",
  known: "berteriak",
  local: "cemas",
  ojol: "tenang",
};
type Action = "rest" | "stop" | "guard" | "grip" | "plead";
type Props = {
  role: Role;
  view?: View;
  mood?: Mood;
  amount?: number;
  action?: Action;
  pose?: number;
  target?: Point;
  gaze?: Point;
  blink?: number;
  time?: number;
  nod?: number;
  rise?: number;
};
const dark = "#202a40";
function Segment({
  a,
  b,
  size,
  color,
}: {
  a: Point;
  b: Point;
  size: number;
  color: string;
}) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    l = Math.hypot(x, y),
    t = size * 0.72;
  return (
    <g
      transform={`translate(${a}) rotate(${(Math.atan2(-x, y) * 180) / Math.PI})`}
    >
      <path
        fill={color}
        d={`M${-size} 0Q0 ${-size * 1.6} ${size} 0L${t} ${l}Q0 ${l + t * 1.5} ${-t} ${l}Z`}
      />
      <path
        fill={ink}
        opacity=".42"
        stroke="none"
        d={`M${-size + 2} 2L0 ${l}H${-t + 2}Z`}
      />
    </g>
  );
}
function Hand({ action }: { action: Action }) {
  if (action === "stop" || action === "guard")
    return (
      <g strokeWidth="4" fill={paper}>
        <path d="M-11 10L-25 -9Q-25 -17 -17 -12L-12 -8L-15 -31Q-13 -39 -8 -31L-5 -15L-5 -37Q-1 -45 3 -37L3 -16L6 -34Q11 -39 13 -31L11 -13L16 -25Q23 -29 22 -20L16 4Q10 21 -11 10Z" />
        <path d="M-10 -6Q0 -5 1 4" strokeWidth="3" fill="none" />
      </g>
    );
  return (
    <g strokeWidth="4" fill={paper}>
      {action === "grip" && (
        <g strokeWidth="6">
          <path
            fill="#586982"
            d="M-9 -30H104V-5H42Q40 17 16 14L9 32H-13L-4 -5H-9Z"
          />
          <path stroke="#adbeca" strokeWidth="4" d="M2 -22H95" />
          <path d="M84 -28V-9M14 0L11 12" />
        </g>
      )}
      <path d="M-14 -7L-3 -15L13 -10L15 6L6 15L-9 12Z" />
      <path d="M-9 -8L3 -2L11 -4M3 5L11 4" fill="none" strokeWidth="3" />
    </g>
  );
}
// Coordinates are local to the pelvis, before cast scale. Target is the near palm centre.
export function Character({
  role: r,
  view = "quarter",
  mood = moods[r],
  amount = 1,
  action = "rest",
  pose = 1,
  target,
  gaze = [200, -180],
  blink,
  time,
  nod = 0,
  rise = 0,
}: Props) {
  const [, scale, width, waist] = cast[r],
    c = colors[r],
    fat = r === "heavy",
    side = view === "side",
    back = view === "back",
    front = view === "front";
  const w = width * (side && !fat ? 0.69 : 1),
    u = waist * (side ? 0.8 : 1),
    seam = side ? w * 0.44 : front ? 0 : back ? -w * 0.37 : w * 0.34;
  const headY = (fat ? -164 : -180) + rise,
    headX = side ? 11 : back ? 12 : 0,
    angle = (-nod * Math.PI) / 180;
  const dx = gaze[0] - headX,
    dy = gaze[1] - headY;
  const leg = (k: number) => {
    const hip: Point = [k * (side ? 7 : u * 0.55), 0],
      knee: Point = [k * (fat ? 49 : 26) + (side ? 16 : 0), 82],
      foot: Point = [k * (fat ? 67 : 36), 159];
    return (
      <g key={k}>
        <Segment a={hip} b={knee} size={fat ? 20 : 14} color={dark} />
        <Segment a={knee} b={foot} size={fat ? 16 : 12} color="#354058" />
        <g transform={`translate(${foot}) scale(${front || back ? k : 1} 1)`}>
          <path fill={dark} d="M-12 -5H10L19 5Q39 6 34 21H-14Z" />
          <path stroke="#8490a1" strokeWidth="3" d="M-9 15H28M7 3L14 1" />
        </g>
      </g>
    );
  };
  function arm(k: number) {
    const near = k === -1,
      a: Point = [
        k * w * (side ? 0.23 : front ? 0.92 : k === 1 ? 0.74 : 0.97),
        -111 + rise,
      ];
    let b: Point = [k * (w + (r === "cop" ? 22 : r === "local" ? 7 : 13)), -34],
      p: Point = [k * (w + (r === "cop" ? 17 : 6)), 32];
    if (side) {
      b = [k * 18, -35];
      p = [k * 26, 32];
    }
    const act = near
      ? action
      : action === "guard" || action === "plead"
        ? action
        : "rest";
    if (act !== "rest" || (near && target)) {
      const dest: Point =
        near && target
          ? target
          : act === "stop"
            ? [-121, -192]
            : act === "grip"
              ? [140, -109]
              : act === "plead"
                ? [k * 17, -89]
                : [k * 91, -141];
      p = [p[0] + (dest[0] - p[0]) * pose, p[1] + (dest[1] - p[1]) * pose];
      // Keep the elbow on its anatomical side even as the wrist crosses the shoulder.
      const arc = 4 * pose * (1 - pose);
      const end: Point =
        act === "plead"
          ? [k * 56, -39]
          : act === "stop"
            ? [-120, -116]
            : act === "guard"
              ? [k * 96, -64]
              : [(a[0] + dest[0]) / 2, (a[1] + dest[1]) / 2 + 15];
      b = [
        b[0] + (end[0] - b[0]) * pose + (act === "grip" ? 0 : k * 13) * arc,
        b[1] + (end[1] - b[1]) * pose + 10 * arc,
      ];
      // Draw an outward wrist arc for an open palm, inward for clasped hands.
      p[0] += (act === "grip" ? 24 : act === "plead" ? -10 * k : 73 * k) * arc;
    }
    return (
      <g>
        <Segment a={a} b={b} size={fat ? 21 : 15} color={c} />
        <Segment
          a={b}
          b={p}
          size={fat ? 16 : 12}
          color={r === "rui" || r === "abil" ? dark : c}
        />
        <g
          transform={`translate(${p}) rotate(${act === "guard" ? k * (166 - 151 * pose) : act === "stop" ? -160 * (1 - pose) : act === "grip" ? 53 * (1 - pose) : 0})`}
        >
          <Hand action={act} />
        </g>
      </g>
    );
  }
  return (
    <g
      transform={`scale(${scale})`}
      fill="none"
      stroke={ink}
      strokeWidth="6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {leg(1)}
      {leg(-1)}
      {action !== "plead" && arm(1)}
      <g transform={`translate(0 ${rise})`}>
        <path
          fill={c}
          d={
            fat
              ? "M-77 -109Q-61 -136 -24 -134H26Q64 -132 77 -107L73 -76Q97 -35 64 4L31 12H-47L-71 3Q-90 -23 -75 -77Z"
              : `M${-w} -110L-21 -134H21L${w} -110L${u} -31L${u + 4} 2Q0 13 ${-u - 4} 2L${-u} -27Z`
          }
        />
        <path
          stroke="none"
          fill={ink}
          opacity=".45"
          d={`M${-w + 3} -108L${-u + 11} -83L${-u + 6} -37L${u * 0.7} -21L${-u + 12} -20L${-u + 28} 4H${-u}Z`}
        />
        <path
          stroke="#fff"
          opacity=".36"
          strokeWidth="4"
          d={`M${w - 6} -105L${w - 14} -74`}
        />
        <g transform={`translate(${seam} 0)`} strokeWidth="4">
          {!back &&
            (r === "rui" ||
              r === "abil" ||
              r === "local" ||
              r === "friend") && (
              <g>
                <path fill={dark} d="M-19 -124Q0 -88 19 -124Z" />
                {r === "rui" && (
                  <path
                    stroke={paper}
                    strokeWidth="3"
                    d="M-8 -106L-9 -84M7 -107L6 -89"
                  />
                )}
                {r === "friend" && <path d="M-18 -84H5V-67L-7 -63L-18 -67Z" />}
                {r === "abil" && (
                  <path
                    stroke={paper}
                    strokeWidth="5"
                    d="M-22 -82L-2 -75L14 -82"
                  />
                )}
              </g>
            )}
          {!back && !["rui", "abil", "local", "friend"].includes(r) && (
            <>
              <path fill={dark} d="M-23 -131L0 -86L22 -131Z" />
              <path
                fill={c}
                d="M-20 -134L-31 -108L-13 -104L0 -86L-8 -118ZM20 -134L27 -108L10 -103L0 -86L8 -118Z"
              />
              <path d="M0 -86V0" />
              {(fat || r === "cop" || r === "known") && (
                <path fill={dark} d="M-28 -79H-6V-55L-16 -51L-28 -55Z" />
              )}
            </>
          )}
          {fat && (
            <>
              <path d="M-43 -41L-15 -34M-38 -30L-28 -26M15 -42L38 -49" />
              <path
                transform={`translate(${-seam} 0)`}
                fill={dark}
                d="M-64 -8H64V6H-64Z"
              />
              {!back && (
                <rect x="-10" y="-9" width="21" height="16" fill="#9a968e" />
              )}
            </>
          )}
        </g>
        {back && <path d={`M${-w + 8} -99Q0 -72 ${w - 8} -99`} />}
        {r === "ojol" && <path stroke={paper} d={`M${-u} -64H${u}`} />}
      </g>
      <g transform={`translate(${headX} ${headY}) rotate(${nod})`}>
        <Head
          role={r}
          view={view}
          mood={mood}
          amount={amount}
          blink={blink}
          time={time}
          gaze={[
            dx * Math.cos(angle) - dy * Math.sin(angle),
            dx * Math.sin(angle) + dy * Math.cos(angle),
          ]}
        />
      </g>
      {action === "plead" && arm(1)}
      {arm(-1)}
    </g>
  );
}
