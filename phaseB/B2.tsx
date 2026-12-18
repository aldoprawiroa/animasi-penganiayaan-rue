import { Pairs } from "./pairs";
import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { Figure } from "./actor";
import { SetArt } from "./set";
import { Bike, radius } from "./bike";
import { camera } from "./camera";
import { ride } from "./vehicle";
import { gait, rad } from "./motion";
import { names, durations, stride, signal, pair, driver } from "./tests";
export function Shot({
  i,
  f,
  shake = true,
}: {
  i: number;
  f: number;
  shake?: boolean;
}) {
  const { distance, dip, bars } = ride(f),
    travel = i === 0 ? gait(f).x * 2 : distance * 1.84;
  const cam = camera(
    (["tracking", "push", "pan", "tracking", "impact"] as const)[i],
    f,
    travel,
    shake,
  );
  const { sender, victim, gap } = pair(f, i === 4);
  return (
    <svg width="1080" height="1920">
      <g
        transform={`translate(${540 + cam.dx} ${960 + cam.dy}) scale(${cam.zoom}) translate(-540 -960)`}
      >
        <SetArt s={[1, 3, 0, 1, 2][i]} x={cam.x}>
          {i === 0 ? (
            <g transform="translate(477 1100) scale(2)">
              <Figure a={stride(f)} />
            </g>
          ) : i === 1 ? (
            signal(f).map((a, k) => (
              <g
                key={k}
                transform={`translate(${k ? 809 : 441} 1100) scale(${k ? 1.65 : 1.77})`}
              >
                <Figure a={a} />
              </g>
            ))
          ) : i === 3 ? (
            <g transform={`translate(${540 + travel} 1490) scale(1.84)`}>
              <Bike angle={distance / radius / rad} dip={dip} />
              <path
                d={`M${bars[0]}L${bars[1]}`}
                stroke="#0b1323"
                strokeWidth="11"
              />
              <Figure a={driver(f)} />
            </g>
          ) : (
            <g transform="translate(306 1110) scale(2.34)">
              <g transform={`translate(${gap} 0)`}>
                <Figure a={victim} />
              </g>
              <Figure a={sender} />
            </g>
          )}
        </SetArt>
      </g>
    </svg>
  );
}
const spec = { width: 1080, height: 1920, fps: 60 };
registerRoot(() => (
  <>
    {names.map((id, i) => (
      <Composition
        key={id}
        {...spec}
        id={id}
        durationInFrames={durations[i]}
        component={() => <Shot i={i} f={useCurrentFrame()} />}
      />
    ))}
    <Composition
      id="Pairs"
      width={2160}
      height={2400}
      fps={60}
      component={Pairs}
      durationInFrames={1}
    />
    <Composition
      {...spec}
      id="Locked"
      durationInFrames={1}
      component={() => <Shot i={4} f={64} shake={false} />}
    />
  </>
));
