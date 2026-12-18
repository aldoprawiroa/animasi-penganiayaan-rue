import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { Portrait } from "../r1/Portrait";
import {
  Anxiety,
  Hand,
  Rig,
  roles,
  sides,
  type Gesture,
  type Surface,
} from "./Rig";
import { type View } from "../Face";
const poses: [Surface, Gesture][] = [
  ["palm", "open"],
  ["back", "open"],
  ["side", "open"],
  ["back", "fist"],
  ["back", "relaxed"],
  ["back", "grip"],
  ["back", "embrace"],
];
function Sheet({ name }: { name: string }) {
  const role = roles.find((x) => x === name);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <rect width="1080" height="1920" fill="#344055" />
      {name === "hand-anatomy" &&
        poses.map(([surface, pose], i) => (
          <g key={i} transform={`translate(0 ${245 + i * 247})`}>
            <path stroke="#52627a" strokeWidth="2" d="M72 61H1008" />
            {sides.map((side, j) => (
              <g
                key={side}
                transform={`translate(${(pose === "grip" ? 155 : 300) + j * 480} 0) scale(4)`}
              >
                <Hand side={side} surface={surface} pose={pose} />
              </g>
            ))}
          </g>
        ))}
      {role &&
        (["front", "quarter", "side", "back"] as View[]).map((v, i) => (
          <g
            key={v}
            transform={`translate(${285 + (i % 2) * 510} ${665 + 660 * Math.floor(i / 2)}) scale(1.21)`}
          >
            <Rig role={role} v={v} acting={false} />
          </g>
        ))}
      {name === "anxiety-test" &&
        [
          <Portrait role="rui" m="memohon" />,
          <Anxiety />,
          <Portrait role="rui" m="takut" />,
          <Portrait role="rui" m="cemas" />,
        ].map((e, i) => (
          <g
            key={i}
            transform={`translate(${285 + (i % 2) * 520} ${612 + 690 * Math.floor(i / 2)}) scale(3.44)`}
          >
            {e}
          </g>
        ))}
      {name === "cross" &&
        sides.map((side, i) => (
          <g key={side} transform={`translate(540 ${475 + i * 850}) scale(4)`}>
            {sides.map((s, j) => (
              <g key={s} transform={`scale(${i ? -1 : 1} 1)`}>
                <path
                  d={`M${j ? 78 : -78} 90L${j ? -58 : 58} -12`}
                  stroke="#161e2d"
                  strokeWidth="20"
                />
                <g
                  transform={`translate(${j ? -58 : 58} -12) rotate(${j ? -47 : 47})`}
                >
                  <Hand side={s} pose="open" surface="palm" reflected={!!i} />
                </g>
              </g>
            ))}
          </g>
        ))}
    </svg>
  );
}
function Clip() {
  const n = useCurrentFrame(),
    role = roles[Math.floor(n / 150)];
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <rect width="1080" height="1920" fill="#344055" />
      <g
        transform={`translate(${role === "heavy" ? 380 : 540} 1130) scale(2.54)`}
      >
        <Rig role={role} f={n % 150} />
      </g>
    </svg>
  );
}
const spec = { width: 1080, height: 1920, fps: 60 };
function Root() {
  return (
    <>
      <Composition
        {...spec}
        id="Acting11"
        durationInFrames={450}
        component={Clip}
      />
      {["hand-anatomy", "anxiety-test", "cross", ...roles].map((name) => (
        <Composition
          {...spec}
          key={name}
          id={"R11-" + name}
          durationInFrames={1}
          component={Sheet}
          defaultProps={{ name }}
        />
      ))}
    </>
  );
}
registerRoot(Root);
