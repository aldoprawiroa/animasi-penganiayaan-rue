import {
  isValidElement,
  Children,
  cloneElement,
  type ReactElement,
} from "react";
import { Study, motion } from "../r1/Study";
import { Portrait, type Trio } from "../r1/Portrait";
import { ink, paper, type Point, type View } from "../Face";

export type Side = "right" | "left";
export type Surface = "palm" | "back" | "side";
export type Gesture = "open" | "relaxed" | "fist" | "grip" | "embrace";
type Spec = {
  side: Side;
  surface: Surface;
  pose: Gesture;
  reflected?: boolean;
  width?: number;
};
export const roles: Trio[] = ["rui", "heavy", "dinda"];
export const sides: Side[] = ["right", "left"];
// The first line reaches the thumb, the middle finger defines the longitudinal axis.
const contours = {
  open: "M-9 0L-23 -21Q-24 -28 -17 -24L-11 -17L-14 -40Q-12 -46 -8 -41L-4 -26L-4 -48Q-1 -52 2 -47L3 -27L6 -43Q10 -47 12 -41L10 -23L15 -34Q20 -36 19 -29L13 -7L6 1Z",
  relaxed:
    "M-9 0L-16 -18Q-16 -24 -12 -23L-9 -18L-9 -32Q-6 -36 -4 -32L-3 -36Q0 -39 2 -34L6 -33L10 -26L10 -9L6 1Z",
  embrace:
    "M-9 0L-18 -17Q-19 -24 -14 -22L-10 -17L-12 -35Q-10 -40 -6 -36L-4 -39Q0 -43 2 -37L7 -36L12 -29L11 -9L6 1Z",
  fist: "M-10 0L-16 -15L-12 -24L-5 -27L2 -28L10 -25L14 -19L11 -4L5 1Z",
  grip: "M-10 0L-16 -15L-12 -24L-5 -27L2 -28L10 -25L14 -19L11 -4L5 1Z",
};
export function Hand({
  side,
  surface,
  pose,
  reflected = false,
  width = 1,
}: Spec) {
  const mirror =
    (side === "right" ? -1 : 1) *
    (surface === "back" ? -1 : 1) *
    (reflected ? -1 : 1);
  const fist = pose === "grip" || pose === "fist",
    edge = surface === "side";
  const matrix = `scale(${mirror * width} 1)`;
  return (
    <g
      data-hand={side}
      data-view={surface}
      data-pose={pose}
      stroke={ink}
      fill={paper}
      strokeWidth="3.2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g transform={matrix}>
        <path
          data-outline="1"
          d={
            edge
              ? "M-5 0L-8 -23L-4 -44Q0 -49 3 -43L7 -22L5 -2Z"
              : contours[pose]
          }
        />
        <path
          stroke="none"
          fill="#c6a8a0"
          d={edge ? "M-4 -3L-5 -20L1 -9Z" : "M-9 -3L-11 -14L-4 -9L6 -3Z"}
        />
      </g>
      {pose === "grip" && (
        <g data-prop="1" transform="translate(0 -12)" strokeWidth="5">
          <path
            fill="#4d5c72"
            d="M-10 -31H90V-9H36Q35 12 12 11L8 22H-11L-5 -9H-10Z"
          />
          <path fill="#1c273a" d="M14 -8H28Q27 4 13 4Z" />
          <path stroke="#a0b4c1" strokeWidth="3" d="M-4 -25H84" />
          <path d="M72 -29V-11" />
        </g>
      )}
      <g transform={matrix}>
        {edge ? (
          <path d="M-6 -10L-9 -26L-5 -27L0 -14" />
        ) : fist ? (
          <g transform="translate(0 -12)">
            <path d="M-11 -8L8 -6Q17 -5 12 1Q15 5 10 8Q11 14 4 14L-9 12L-14 6Z" />
            <path strokeWidth="2" d="M2 0L12 1M1 6L10 8" />
            <path d="M-15 3L-15 -9L-9 -13L7 -11Q11 -7 6 -5L-5 -5L-7 1" />
          </g>
        ) : (
          <>
            {pose !== "open" && (
              <path
                fill="none"
                strokeWidth="1.7"
                d="M-4 -31L-3 -20M2 -33L2 -20M7 -28L6 -19"
              />
            )}
            <path
              data-detail={surface}
              fill="none"
              strokeWidth="2"
              d={
                surface === "palm"
                  ? "M-10 -17Q-1 -15 -2 -6M-1 -20L8 -18"
                  : "M-7 -19L-4 -21M-1 -20L2 -21M5 -19L8 -20"
              }
            />
          </>
        )}
      </g>
    </g>
  );
}

export const lengths = { rui: [72, 71], heavy: [98, 94], dinda: [74, 66] };
function tip(p: Point, len: number, degrees: number): Point {
  const a = (degrees * Math.PI) / 180;
  return [p[0] + len * Math.sin(a), p[1] + len * Math.cos(a)];
}
// Local pose arcs. Both segments pivot about the previous endpoint.
export function chain(role: Trio, side: Side, f: number) {
  const { chest, first, second, breath, head } = motion(role, f);
  const right = side === "right",
    k = right ? -1 : 1,
    p = right ? first : second;
  const h = role === "heavy",
    d = role === "dinda",
    w = h ? 78 : d ? 35 : 38;
  const x = h ? 14 * chest : d ? 8 * head : -15 * chest;
  const y =
    (h ? -104 : d ? -103 : -117) + breath - (h ? 4 : d ? 9 : 15) * chest;
  const shoulder: Point = [
    x + k * w * (right ? 1 : 0.72),
    y + (h && right ? 5 * p : 0),
  ];
  const upper = h
    ? right
      ? -13 + 86 * p
      : 20 + 17 * p
    : d
      ? k * (12 + (right ? 14 : 40) * p)
      : k * (13 + 41 * p - 60 * p * (1 - p));
  const lower = h
    ? right
      ? 7 + 98 * p
      : -8 - 15 * p
    : d
      ? -k * (3 + (right ? 128 : 87) * p)
      : k * (4 + (right ? 163 : 149) * p);
  // Officer turns his near arm from a foreshortened rest into the picture plane.
  const projection = h ? (right ? 0.72 + 0.28 * p : 0.71 - 0.05 * p) : 1;
  const [l1, l2] = lengths[role];
  const elbow = tip(shoulder, l1 * projection, upper),
    wrist = tip(elbow, l2 * projection, lower);
  const pose: Gesture = h ? (right ? "grip" : "fist") : d ? "embrace" : "open";
  const surface: Surface = h
    ? "back"
    : d
      ? "back"
      : p < 0.24
        ? "back"
        : p < 0.38
          ? "side"
          : "palm";
  const width =
    h || d ? 1 : Math.min(1, 0.45 + Math.max(0, Math.abs(p - 0.31) - 0.07) * 4);
  const angle = h ? (right ? 64 * (1 - p) : 168) : k * 180 - lower;
  return {
    side,
    shoulder,
    elbow,
    wrist,
    projection,
    pose,
    surface,
    angle,
    width,
  };
}
// R1 Study is a pure SVG factory. Keep its body, portrait, leg artwork and tapered
// bone primitives intact. Fail closed if the frozen source layer contract changes.
type Layer = ReactElement<any>;
export function layers(
  role: Trio,
  f: number,
  v: View = "quarter",
  acting = true,
) {
  const base = Study({ role, f, v, acting }) as Layer;
  const [farLeg, nearLeg, farArm, body, head, frontArm, nearArm] = base.props
    .children as Layer[];
  if (!nearArm?.props.children[2] || !head?.props.transform)
    throw Error("Unexpected R1 layers");
  return {
    base,
    farLeg,
    nearLeg,
    body,
    head,
    arms: { right: nearArm, left: farArm || frontArm },
  };
}
export function Rig({
  role,
  f = 0,
  v = "quarter",
  acting = true,
}: {
  role: Trio;
  f?: number;
  v?: View;
  acting?: boolean;
}) {
  const { base, farLeg, nearLeg, body, head, arms } = layers(
    role,
    f,
    v,
    acting,
  );
  const back = v === "back",
    d = role === "dinda",
    h = role === "heavy";
  function arm(side: Side) {
    const [upper, lower] = arms[
      back ? (side === "right" ? "left" : "right") : side
    ].props.children as Layer[];
    const spec = chain(role, side, f);
    const { shoulder, elbow, wrist, pose, surface, angle, width } = spec;
    const end = acting ? wrist : lower.props.b;
    return (
      <g data-chain={side}>
        {acting ? cloneElement(upper, { a: shoulder, b: elbow }) : upper}
        {acting ? cloneElement(lower, { a: elbow, b: wrist }) : lower}
        <g
          transform={`translate(${end}) rotate(${acting ? angle : 180}) scale(${h ? 1.12 : 0.92})`}
        >
          <Hand
            side={side}
            surface={
              acting ? surface : v === "side" ? "side" : back ? "palm" : "back"
            }
            pose={acting ? pose : "relaxed"}
            width={acting && surface !== "side" ? width : 1}
          />
        </g>
      </g>
    );
  }
  function leg(source: Layer, far: boolean) {
    const [thigh, shin, shoe] = source.props.children as Layer[];
    const ankle = shin.props.b as Point;
    // Separate the planted shoes where the original soles intersected.
    if (!d || v === "front") return source;
    const next: Point = [ankle[0] + (far ? 8 : -8), ankle[1]];
    return (
      <g>
        {thigh}
        {cloneElement(shin, { b: next })}
        {cloneElement(shoe, {
          transform: shoe.props.transform.replace(
            "translate(" + ankle + ")",
            "translate(" + next + ")",
          ),
        })}
      </g>
    );
  }
  const far = arm(back ? "right" : "left"),
    near = arm(back ? "left" : "right");
  return (
    <g {...base.props}>
      {leg(farLeg, true)}
      {leg(nearLeg, false)}
      {!(acting && d) && far}
      {body}
      {head}
      {acting && d && far}
      {near}
    </g>
  );
}
export function Anxiety() {
  // Widen the searching eye slightly, press the lips and lift both inner brows.
  function soften(node: any): any {
    if (!isValidElement<any>(node)) return node;
    if (node.type === "path" && node.props.d?.startsWith("M-12 1Q-1 "))
      return cloneElement(node, { d: "M-12 2Q-3 -6 10 0L9 2Q-3 -1 -12 2Z" });
    if (
      node.type === "g" &&
      node.props.transform?.startsWith("translate(34 3)")
    )
      return cloneElement(
        node,
        { transform: "translate(34 3) scale(.69 1.26)" },
        Children.map(node.props.children, soften),
      );
    if (node.type === "ellipse")
      return cloneElement(node, { cx: -1.7, cy: 0.9, rx: 3.4 });
    if (
      node.type === "path" &&
      node.props.strokeWidth === "1.5" &&
      node.props.transform?.startsWith("scale(")
    ) {
      return cloneElement(node, {
        d: node.props.transform.includes("-1")
          ? "M-13 -20L-7 -24L8 -16L14 -10L5 -13Z"
          : "M-13 -15L-7 -19L8 -12L14 -8L5 -10Z",
      });
    }
    return node.props.children
      ? cloneElement(node, {}, Children.map(node.props.children, soften))
      : node;
  }
  return soften(Portrait({ role: "rui", m: "cemas", t: 0.42 }));
}
