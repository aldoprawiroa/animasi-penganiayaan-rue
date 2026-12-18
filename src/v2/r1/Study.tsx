import { cast } from "../Character";
import { ink, paper, type Point, type View, type Mood } from "../Face";
import { colors } from "../../components/Stickman";
import { ease, Portrait, type Trio } from "./Portrait";
const navy = "#29364b";
function Bone({ a, b, r, c }: { a: Point; b: Point; r: number; c: string }) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    h = Math.hypot(x, y);
  return (
    <g
      transform={`translate(${a}) rotate(${(Math.atan2(-x, y) * 180) / Math.PI})`}
    >
      <path
        fill={c}
        d={`M${-r} 0Q0 ${-1.65 * r} ${r} 0L${r * 0.68} ${h}Q0 ${h + r} ${-r * 0.68} ${h}Z`}
      />
      <path
        fill={ink}
        opacity=".45"
        stroke="none"
        d={`M${-r + 2} 0L${r * 0.15} ${h * 0.45}L${-r * 0.33} ${h}Z`}
      />
    </g>
  );
}
export function Palm({
  open = false,
  grip = false,
}: {
  open?: boolean;
  grip?: boolean;
}) {
  return (
    <g
      stroke={ink}
      strokeWidth="3.5"
      fill={paper}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {open ? (
        <>
          <path d="M-10 11L-22 -9Q-22 -16 -15 -11L-10 -5L-14 -28Q-12 -34 -8 -29L-4 -14L-4 -36Q-1 -40 2 -35L3 -15L6 -31Q10 -35 12 -29L10 -11L15 -22Q20 -24 19 -17L13 5L6 14Z" />
          <path fill="none" strokeWidth="2" d="M-10 -5Q-1 -3 -2 6M-1 -8L9 -6" />
        </>
      ) : (
        <>
          <path d="M-16 -5L-12 -14L6 -13L12 8L0 15L-14 10Z" />
          {grip && (
            <g strokeWidth="5">
              <path
                fill="#4d5c72"
                d="M-10 -31H90V-9H36Q35 12 12 11L8 22H-11L-5 -9H-10Z"
              />
              <path fill="#1c273a" d="M14 -8H28Q27 4 13 4Z" />
              <path stroke="#a0b4c1" strokeWidth="3" d="M-4 -25H84" />
              <path d="M72 -29V-11" />
            </g>
          )}
          <path d="M-11 -8L8 -6Q17 -5 12 1Q15 5 10 8Q11 14 4 14L-9 12L-14 6Z" />
          <path strokeWidth="2" d="M2 0L12 1M1 6L10 8" />
          <path d="M-15 3L-15 -9L-9 -13L7 -11Q11 -7 6 -5L-5 -5L-7 1" />
        </>
      )}
    </g>
  );
}
export const motion = (r: Trio, f: number) => {
  const h = r === "heavy",
    d = r === "dinda";
  const chest = h
    ? ease(f, 24, 85)
    : d
      ? ease(f, 106, 119) - 0.56 * ease(f, 119, 143)
      : ease(f, 23, 42);
  const first = h ? ease(f, 33, 95) : d ? ease(f, 57, 98) : ease(f, 29, 61);
  const second = h ? ease(f, 21, 67) : d ? ease(f, 77, 112) : ease(f, 46, 84);
  const breath =
    Math.sin(f * (d ? 0.15 : h ? 0.055 : 0.19)) * (h ? 1 : d ? 1.6 : 2);
  const head = h ? ease(f, 15, 59) : d ? ease(f, 49, 87) : ease(f, 14, 29);
  return { chest, first, second, breath, head };
};
export function Study({
  role: r,
  v = "quarter",
  f = 0,
  acting = false,
  fx = false,
  prop = true,
}: {
  role: Trio;
  v?: View;
  f?: number;
  acting?: boolean;
  fx?: boolean;
  prop?: boolean;
}) {
  const d = r === "dinda",
    h = r === "heavy",
    side = v === "side",
    back = v === "back",
    front = v === "front";
  const { chest, first, second, breath, head } = motion(r, acting ? f : 0);
  const w = (h ? 78 : d ? 35 : 38) * (side ? 0.69 : back ? 0.86 : 1),
    u = (h ? 64 : d ? 28 : 24) * (side ? 0.82 : back ? 0.84 : 1),
    c = colors[r];
  const shift = h ? 14 * chest : d ? 8 * head : -15 * chest,
    lift = breath - (h ? 4 : d ? 9 : 15) * chest;
  const top = (h ? -120 : d ? -119 : -133) + lift,
    seam = front ? 0 : side ? w * 0.68 : w * 0.4;
  const m: Mood = !acting
    ? "tenang"
    : d
      ? "menangis"
      : h
        ? "mengancam"
        : "panik";
  const t = acting ? ease(f, d ? 28 : h ? 4 : 12, d ? 65 : h ? 50 : 41) : 0;
  const leg = (k: number) => {
    const bias = front ? 0 : side ? 14 : back ? -10 : 9;
    const a: Point = [k * (side ? 6 : u * 0.56), -4],
      b: Point = [k * (h ? 55 : d ? 17 : 28) + bias, 81 + (d ? -7 : 0)];
    const p: Point = [
      k * (h ? 75 : d ? 22 : 44) * (side ? 0.73 : 1) +
        (front ? 0 : d ? -6 : h ? 9 : -6),
      (d ? 145 : 165) - (!front && !acting && k === 1 ? 12 : 0),
    ];
    return (
      <g key={k}>
        <Bone a={a} b={b} r={h ? 20 : 13} c={navy} />
        <Bone a={b} b={p} r={h ? 16 : 10} c={navy} />
        <g
          transform={`translate(${p}) scale(${front ? k : back ? (k < 0 ? -0.59 : 0.48) : !acting && !side && k === 1 ? 0.68 : 1} 1)`}
        >
          <path fill={navy} d="M-12 -5H10L18 5Q36 7 34 20H-14Z" />
          <path stroke="#9aabba" strokeWidth="3" d="M-10 14H28M7 3L14 1" />
        </g>
      </g>
    );
  };
  function arm(k: number) {
    const near = k === -1,
      p = near ? first : second,
      arc = 4 * p * (1 - p);
    const a: Point = [
      shift + k * w * (side ? 0.27 : front ? 0.94 : near ? 1 : 0.72),
      top + 16 + (h && near ? first * 5 : 0),
    ];
    const rest: Point = [
      k * (side ? 24 : back ? (h ? 85 : 48) : h ? 99 : d ? 48 : 56),
      d ? 29 : h ? 22 : 16,
    ];
    const dest: Point = h
      ? near
        ? [143, -100 + breath]
        : [105, -18]
      : d
        ? near
          ? [-5, -86 + lift]
          : [22, -65 + lift]
        : near
          ? [-92, -148 + lift]
          : [63, -106 + lift];
    const end: Point = h
      ? near
        ? [61, -83 + lift]
        : [127, -55]
      : d
        ? near
          ? [-54, -25]
          : [61, -26]
        : near
          ? [-101, -62]
          : [84, -48];
    const b: Point = [
      k * (side ? 17 : w + 18) * (1 - p) +
        end[0] * p +
        (h && near ? 4 : 9 * k) * arc,
      -40 * (1 - p) + end[1] * p + arc * 10,
    ];
    const hand: Point = [
      rest[0] * (1 - p) +
        dest[0] * p +
        arc * (h && near ? 59 : d ? -10 * k : 57 * k),
      rest[1] * (1 - p) +
        dest[1] * p +
        (h && near ? 26 : 0) * arc +
        (acting && !h ? Math.sin(f * 0.43 + k) * p : 0),
    ];
    const open = acting && !d && !h;
    return (
      <g>
        <Bone a={a} b={b} r={h ? 23 : d ? 12 : 13} c={c} />
        <Bone a={b} b={hand} r={h ? 16 : 10} c={d || h ? c : navy} />
        <g
          transform={`translate(${hand}) rotate(${open ? k * (164 - 145 * p) : h && near && acting ? 64 * (1 - p) : d ? k * 30 * p : 0}) scale(${h ? 1.12 : 0.92})`}
        >
          <Palm open={open} grip={h && near && acting && prop} />
        </g>
      </g>
    );
  }
  return (
    <g
      transform={`scale(${cast[r][1]})`}
      stroke={ink}
      strokeWidth="6"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      {leg(1)}
      {leg(-1)}
      {!(acting && d) && arm(1)}
      <g transform={`translate(${shift} ${lift}) skewX(${-shift * 0.44})`}>
        <path
          fill={c}
          d={
            h
              ? `M${-w} -95L${-w + 9} -115L-24 -140H26L${w} -112L${w - 3} -76Q${w + 22} -40 ${u} 5L0 13L${-u} 5Q${-w - 12} -31 ${-w + 3} -69Z`
              : `M${-w} -109L-15 ${d ? -134 : -147}H16L${w} -115L${u} -35L${u + (d ? 13 : 5)} ${d ? 22 : 1}L0 ${d ? 29 : 8}L${-u - 5} 3L${-u} -41Z`
          }
        />
        <path
          fill={ink}
          opacity=".42"
          stroke="none"
          d={`M${-w + 3} -104L${-u + 16} -74L${-u + 4} -45L${u * 0.55} -27L${-u + 14} -30L${-u + 24} 3H${-u}Z`}
        />
        {back ? (
          <path
            stroke="#151e32"
            strokeWidth="4"
            d={`M${-w + 7} -93Q0 -72 ${w - 7} -93M-12 -81L-17 -44`}
          />
        ) : (
          <g transform={`translate(${seam} 0)`} strokeWidth="4">
            {h ? (
              <>
                <path
                  fill={navy}
                  d="M-32 -132L-40 -105L-18 -101L0 -70L23 -111L13 -134Z"
                />
                <path d="M0 -70V-7M-52 -38L-29 -32M-35 -61H-9V-79H-37Z" />
                <path fill="#87828c" stroke="none" d="M-34 -75H-12V-71H-34Z" />
              </>
            ) : (
              !d && (
                <>
                  <path fill={navy} d="M-23 -130L0 -103L16 -132Z" />
                  <path
                    stroke="#daecff"
                    strokeWidth="3"
                    d="M-6 -115L-8 -88M4 -114L5 -92"
                  />
                  <path d="M-13 -36L8 -29M-12 -26L0 -22" />
                </>
              )
            )}
          </g>
        )}
        {h && (
          <>
            <path fill="#171d2a" d={`M${-u} -15H${u}V4H${-u}Z`} />
            {!back && (
              <rect
                x={seam - 11}
                y="-15"
                width="22"
                height="18"
                fill="#aea295"
              />
            )}
          </>
        )}
      </g>
      <g
        transform={`translate(${shift + (front ? 0 : side ? 12 : back ? 8 : 5) + head * (h ? 10 : d ? 9 : -12)} ${top - (h ? 45 : d ? 63 : 58) + head * (d ? 12 : h ? 2 : 10)})`}
      >
        <Portrait role={r} v={v} m={m} t={t} acting={acting} f={f} fx={fx} />
      </g>
      {acting && d && arm(1)}
      {arm(-1)}
    </g>
  );
}
