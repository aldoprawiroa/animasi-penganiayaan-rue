import { cloneElement, type ReactElement } from "react";
import { cast, moods } from "../Character";
import { ink, paper, type Point, type View } from "../Face";
import { colors } from "../../components/Stickman";
import {
  Hand,
  layers,
  type Side,
  type Gesture,
  type Surface,
} from "../r11/Rig";
import { Portrait, ease } from "../r1/Portrait";
export const extras = [
  "abil",
  "friend",
  "cop",
  "known",
  "local",
  "ojol",
] as const;
type Extra = (typeof extras)[number];
type Layer = ReactElement<any>;
const dark = "#202c40";
// lean, head cant, stance, upper and lower length, right/left angle targets
export const body = {
  abil: [19, 9, 39, 69, 68, 32, 109, 52, 72],
  friend: [-9, -6, 45, 76, 76, -41, -143, 22, 117],
  cop: [13, 5, 65, 78, 74, -24, 72, 45, 104],
  known: [0, 0, 54, 77, 76, -59, -171, 33, 71],
  local: [-13, -10, 34, 68, 65, -12, 137, 19, 6],
  ojol: [6, 4, 49, 74, 70, -62, -85, 32, 139],
};
const crowns = {
  abil: "M-53 12L-60 -26Q-47 -65 6 -61Q38 -61 50 -32L65 -17L30 -23L15 -16L-12 -31L-33 -15L-39 10Z",
  friend:
    "M-49 11Q-72 -30 -43 -50L-53 -68L-19 -61Q21 -92 55 -69L42 -58L64 -53Q49 -24 15 -31L-17 -27L-33 -8L-40 18Z",
  cop: "M-52 10L-55 -44L-34 -60L35 -58L52 -41L51 -21L26 -32L-25 -30L-36 5Z",
  known: "M-52 8Q-70 -44 -22 -58Q20 -74 52 -38L48 -22L10 -41L-23 -27L-39 8Z",
  local:
    "M-51 19Q-70 -5 -51 -30Q-43 -57 -16 -52Q9 -68 26 -49Q55 -49 53 -19L34 -30L21 -23L7 -33L-18 -21L-30 6Z",
  ojol: "M-61 20Q-75 -68 -5 -71Q53 -75 61 -22L35 -30L-12 -30L-37 -13L-41 23Z",
};
function Head({ r, v, f, t }: { r: Extra; v: View; f: number; t: number }) {
  const rear = v === "back",
    profile = v === "side",
    x = profile ? 30 : v === "quarter" ? 14 : 0;
  const base = Portrait({
    role: "rui",
    v,
    m:
      f < 0
        ? "tenang"
        : r === "cop"
          ? "mengancam"
          : r === "ojol"
            ? "cemas"
            : moods[r],
    t,
    acting: f >= 0,
    f: f - extras.indexOf(r) * 2,
  }) as Layer;
  const pivot = base.props.children[1] as Layer;
  const [skin, hair, , face] = pivot.props.children;
  if (!hair.props.children[1].props.d.startsWith("M-52 16"))
    throw Error("Portrait contract");
  return cloneElement(
    base,
    {},
    cloneElement(
      pivot,
      {},
      skin,
      hair.props.children[0],
      <g fill={ink}>
        <path d={crowns[r]} />
        {r === "abil" && (
          <path fill="#36465b" d="M-51 -31Q-37 -56 12 -54L32 -40L-9 -45Z" />
        )}
        {r === "friend" && (
          <path
            fill="#40506b"
            d="M-40 -48L-16 -49Q19 -75 39 -66L8 -52L31 -53L-4 -41Z"
          />
        )}
        {r === "known" && (
          <path fill="#8590a1" d="M-48 -6L-48 -30L-17 -46L-36 -26Z" />
        )}
        {r === "local" && (
          <>
            <circle cx="-53" cy="-34" r="23" />
            <path fill="#576278" d="M-65 -36Q-52 -59 -40 -42L-54 -40Z" />
          </>
        )}
      </g>,
      hair.props.children[3],
      face,
      !rear && r === "cop" && (
        <path
          transform={"translate(" + x + " 0)"}
          d="M-17 25L-4 18L11 19L18 25L1 22Z"
          fill={ink}
          strokeWidth="2"
        />
      ),
      r === "ojol" && (
        <g fill={colors.ojol}>
          <path
            d={
              rear
                ? "M-61 28Q-79 -72 0 -72Q74 -71 59 28L28 49H-39Z"
                : profile
                  ? "M-63 30Q-78 -76 -2 -71Q44 -71 60 -27L15 -25L-1 8L2 44L-41 43Z"
                  : "M-63 26Q-78 -76 -2 -71Q64 -72 62 16L53 32L43 -22L-25 -24L-38 16L-35 40L-55 38Z"
            }
          />
          <path stroke={paper} fill="none" d="M-54 -24Q-44 -54 -9 -59" />
          {!rear && (
            <>
              <path
                fill={dark}
                d="M-44 -14Q-14 -48 55 -36L72 -22L29 -24L-23 -19Z"
              />
              <circle cx={profile ? -16 : -44} cy="1" r="11" fill="#728597" />
            </>
          )}
        </g>
      ),
    ),
  );
}
export function Player({
  role: r,
  v = "quarter",
  f = -1,
  variant = 0,
}: {
  role: Extra;
  v?: View;
  f?: number;
  variant?: number;
}) {
  const { base, nearLeg, farLeg, arms } = layers("rui", 0, v, false);
  const [lean, tilt, stance, a, b, ru, rl, lu, ll] = body[r];
  const [, size, W, U] = cast[r],
    c = colors[r],
    back = v === "back",
    side = v === "side",
    front = v === "front";
  const w = W * (side ? 0.65 : back ? 0.86 : 1),
    u = U * (side ? 0.8 : 1);
  const index = extras.indexOf(r),
    start = 17 + (index % 3) * 3;
  const pulse = (delay: number) =>
    ease(f, start + delay, 65 + delay) -
    0.14 * ease(f, 82 + delay, 112 + delay);
  const t = ease(f, 11, 45) - 0.25 * ease(f, 83, 116),
    p = pulse(0);
  const dx =
    (front ? 0 : lean) +
    (r === "local" ? variant * 10 : 0) +
    (r === "friend" ? -10 : 9) * (p - 0.36 * ease(f, 6, 20));
  const dy = f < 0 ? 0 : 4 * ease(f, 5, 21) - 8 * p + 2 * Math.sin(f * 0.084);
  const seam = front ? 0 : w * (side ? 0.59 : 0.27);
  const jacket = r === "cop" || r === "known" || r === "ojol";
  function leg(source: Layer, k: number) {
    const [thigh, shin, shoe] = source.props.children;
    const ankle: Point = [
      k * Math.max(31, stance * (side ? 0.74 : 1)) + (front ? 0 : -5),
      165 - (k === 1 && !front ? 12 : 0),
    ];
    const knee: Point = [
      k * stance * 0.62 + (front ? 0 : back ? -8 : side ? 16 : 8),
      81,
    ];
    return (
      <g>
        {cloneElement(thigh, {
          a: [k * (side ? 6 : u * 0.55), -4],
          b: knee,
          r: jacket ? 16 : 13,
        })}
        {cloneElement(shin, { a: knee, b: ankle, r: jacket ? 12 : 10 })}
        {cloneElement(shoe, {
          transform: shoe.props.transform.replace(
            /^translate\([^)]+\)/,
            "translate(" + ankle + ")",
          ),
        })}
      </g>
    );
  }
  function arm(id: Side) {
    const right = id === "right",
      k = (right ? -1 : 1) * (back ? -1 : 1);
    const [upper, lower] = arms[k < 0 ? "right" : "left"].props.children;
    const z = pulse(right ? 0 : r === "abil" ? 5 : 13);
    const A = k * (side ? 10 : 14) * (1 - z) + (right ? ru : lu) * z,
      B = k * 5 * (1 - z) + (right ? rl : ll) * z;
    const point = (q: Point, n: number, d: number): Point => [
      q[0] + n * Math.sin((d * Math.PI) / 180),
      q[1] + n * Math.cos((d * Math.PI) / 180),
    ];
    const sh: Point = [
      dx + k * w * (side ? 0.31 : front ? 0.93 : k < 0 ? 1 : 0.74),
      -116 + dy,
    ];
    const el = point(sh, a, A),
      wr = point(el, b, B);
    const stop = r === "known" && right;
    const pose: Gesture =
      f < 0
        ? "relaxed"
        : r === "cop" || r === "abil"
          ? "fist"
          : stop || r === "friend" || (r === "ojol" && right)
            ? "open"
            : "relaxed";
    const surface: Surface = side
      ? "side"
      : back
        ? "palm"
        : (stop || r === "friend") && z > 0.24
          ? z < 0.39
            ? "side"
            : "palm"
          : "back";
    const angle = k * 180 - B + (stop ? 9 * z : 0);
    return (
      <g data-chain={id}>
        {cloneElement(upper, { a: sh, b: el, c, r: jacket ? 17 : 14 })}
        {cloneElement(lower, {
          a: el,
          b: wr,
          c: jacket ? c : dark,
          r: jacket ? 12 : 10,
        })}
        <g
          transform={`translate(${wr}) rotate(${angle}) scale(${stop ? 1 + 0.34 * z : 0.95})`}
        >
          <Hand
            side={id}
            pose={pose}
            surface={surface}
            width={
              surface === "side" || !(stop || r === "friend")
                ? 1
                : Math.min(1, 0.42 + 4 * Math.abs(z - 0.31))
            }
          />
        </g>
      </g>
    );
  }
  return (
    <g {...base.props} transform={`scale(${size * (1 + variant * 0.065)})`}>
      {leg(farLeg, 1)}
      {leg(nearLeg, -1)}
      {arm(back ? "right" : "left")}
      <g
        transform={`translate(0 ${dy}) skewX(${(-Math.atan(dx / 116) * 180) / Math.PI})`}
      >
        <path
          fill={c}
          d={`M${-w} -115L-18 -142H17L${w} -117L${u} -38L${u + 6} 3L0 ${r === "local" ? 22 : 8}L${-u - 6} 3L${-u} -37Z`}
        />
        <path
          stroke="none"
          fill={ink}
          opacity=".42"
          d={`M${-w} -111L-5 -58L${-u + 6} -66L8 -24L-10 -28L-6 4L${-u - 5} 1L${-u} -38Z`}
        />
        <g strokeWidth="4" transform={`translate(${back ? 0 : seam} 0)`}>
          {back ? (
            <path d="M-24 -96Q0 -81 24 -96M-12 -68L0 -54" />
          ) : jacket ? (
            <>
              <path
                fill={dark}
                d={
                  r === "cop"
                    ? "M-37 -137L-24 -85L-13 -91L0 -54L19 -114L14 -136Z"
                    : "M-28 -137L0 -84L17 -134L0 -108Z"
                }
              />
              <path d="M0 -85V0M-29 -80H-6V-61L-17 -57L-29 -62Z" />
              {r === "known" && <path stroke={paper} d="M-25 -74H-11" />}
            </>
          ) : r === "friend" ? (
            <path d="M-26 -129Q0 -83 18 -129M-26 -85H-6V-65L-16 -60L-26 -65Z" />
          ) : r === "local" ? (
            <path fill={dark} d="M-28 -130L-9 -87L20 -128L-5 -109Z" />
          ) : (
            <path stroke={paper} d="M-22 -124L0 -105L13 -126M-22 -97L-6 -87" />
          )}
        </g>
        {r === "abil" && (
          <path
            fill={dark}
            d={`M${back ? w - 9 : -w + 5} -121L${back ? -u : u} -31L${back ? -u : u} -13L${back ? w : -w} -105Z`}
          />
        )}
        {r === "ojol" && (
          <path
            stroke={paper}
            strokeWidth="9"
            d={`M${-u - 3} -47L0 -39L${u + 3} -47`}
          />
        )}
        {(r === "known" || r === "cop") && (
          <path fill={dark} d={`M${-u} -18H${u}V-3H${-u}Z`} />
        )}
      </g>
      <g
        transform={`translate(${dx * 1.4 + (front ? 0 : side ? 13 : 6)} ${-188 + dy + 4 * t}) rotate(${tilt + variant * 12 + 4 * p})`}
      >
        <Head r={r} v={v} f={f} t={f < 0 ? 0.55 : t} />
      </g>
      {arm(back ? "left" : "right")}
    </g>
  );
}
