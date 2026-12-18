import { cloneElement, type ReactElement } from "react";
import { layers, Hand, type Gesture, type Surface } from "../src/v2/r11/Rig";
import { Player, body } from "../src/v2/r2/Player";
import { acting } from "../phaseC/face";
import { Contact } from "../phaseB/light";
import { add, joint, turn, type P } from "../phaseB/motion";
type Layer = ReactElement<any>;
type Role = "rui" | "dinda" | "abil" | "known" | "cop" | "friend" | "heavy";
export type Arm = {
  bend?: number;
  target?: P;
  angles?: P;
  angle?: number;
  pose?: Gesture;
  surface?: Surface;
  width?: number;
  handle?: boolean;
};
export type Actor = {
  role: Role;
  hip: P;
  lean: number;
  head: number;
  feet: P[];
  arms: Arm[];
  f: number;
  mirror?: boolean;
  quarter?: boolean;
  emotion?: number;
  lag?: number;
  bike?: boolean;
  frontGrip?: boolean;
};
export function solve(a: Actor) {
  const { role, hip, lean, quarter } = a;
  const [u, v] =
    role === "heavy"
      ? [98, 94]
      : role === "rui"
        ? [72, 71]
        : role === "dinda"
          ? [74, 66]
          : body[role].slice(3, 5);
  return a.feet.map((ankle, i) => {
    const k = i ? -1 : 1,
      leg =
        role === "dinda"
          ? i
            ? 76
            : 72
          : a.bike
            ? 87
            : quarter
              ? i
                ? 82
                : 77
              : role === "abil" || (a.mirror && role !== "cop")
                ? i
                  ? 84
                  : 79
                : 87;
    const root = add(hip, [k * (quarter ? 13 : 6), -4]),
      knee = joint(root, ankle, leg, leg, -1);
    const arm = a.arms[i],
      shoulder = add(
        hip,
        turn([k * (quarter ? (role === "known" ? 43 : 32) : 10), -115], lean),
      );
    const [A, B] = arm.angles || [k * 14, k * 6];
    const elbow = arm.target
      ? joint(shoulder, arm.target, u, v, arm.bend ?? 1)
      : add(shoulder, turn([0, u], -A));
    const wrist = arm.target || add(elbow, turn([0, v], -B));
    return {
      root,
      knee,
      ankle,
      shoulder,
      elbow,
      wrist,
      angle: arm.angle ?? 180 - B,
      u,
      v,
      leg,
    };
  });
}
function Glove({
  side,
  arm,
  reflected,
}: {
  reflected: boolean;
  side: "left" | "right";
  arm: Arm;
}) {
  const hand = Hand({
    side,
    reflected,
    pose: arm.pose || "relaxed",
    surface: arm.surface || "back",
    width: arm.width ?? 1,
  }) as Layer;
  if (!arm.handle) return hand;
  const [palm, , fingers] = hand.props.children;
  return (
    <g {...hand.props}>
      {palm}
      <path d="M-19 -13H20" strokeWidth="12" />
      <path d="M-20 -13H20" stroke="#778e9f" strokeWidth="6" />
      {fingers}
    </g>
  );
}
export function Figure({ a }: { a: Actor }) {
  const { role, hip, lean, head, f, quarter, emotion = 0, lag = 0 } = a,
    v = quarter ? "quarter" : "side";
  const d = role === "dinda",
    extra = ["known", "abil", "friend", "cop"].includes(role);
  const r = layers(
    role === "heavy" ? "heavy" : d ? "dinda" : "rui",
    0,
    v,
    false,
  );
  const src = extra ? (Player({ role: role as "cop", v, f }) as Layer) : null;
  const [far, near, left, torso, portrait, right] = src?.props.children || [
    r.farLeg,
    r.nearLeg,
    r.arms.left,
    r.body,
    r.head,
    r.arms.right,
  ];
  const chains = solve(a);
  function leg(i: number) {
    const [thigh, shin, shoe] = (i ? near : far).props.children;
    const { root, knee, ankle } = chains[i];
    return (
      <g>
        {cloneElement(thigh, { a: root, b: knee })}
        {cloneElement(shin, { a: knee, b: ankle })}
        {cloneElement(shoe, {
          transform: `translate(${ankle}) scale(${i ? 1 : 0.82} 1)`,
        })}
      </g>
    );
  }
  function arm(i: number) {
    const [upper, lower] = (i ? right : left).props.children;
    const { shoulder, elbow, wrist, angle } = chains[i];
    return (
      <g>
        {cloneElement(upper, { a: shoulder, b: elbow })}
        {cloneElement(lower, { a: elbow, b: wrist })}
        <g transform={`translate(${wrist}) rotate(${angle})`}>
          <Glove
            reflected={!!a.mirror}
            side={Boolean(i) !== Boolean(a.mirror) ? "right" : "left"}
            arm={a.arms[i]}
          />
        </g>
      </g>
    );
  }
  if (a.frontGrip)
    return (
      <g {...r.base.props} transform={a.mirror ? "scale(-1 1)" : "scale(1)"}>
        {arm(1)}
      </g>
    );
  return (
    <g {...r.base.props} transform={a.mirror ? "scale(-1 1)" : "scale(1)"}>
      {!a.bike &&
        chains.map(({ ankle }, i) => (
          <g
            key={i}
            opacity={Math.max(0.15, 1 - (142 + i * 10 - ankle[1]) / 50)}
          >
            <Contact x={ankle[0] + 8} y={162 + i * 10} />
          </g>
        ))}
      {leg(0)}
      {leg(1)}
      {arm(0)}
      <g transform={`translate(${hip}) rotate(${lean})`}>
        {cloneElement(torso, { transform: undefined })}
        <g
          transform={`translate(${quarter ? 5 : 12} ${d ? -182 : -190}) rotate(${head - lean})`}
        >
          {acting(a, portrait)}
        </g>
      </g>
      {arm(1)}
    </g>
  );
}
