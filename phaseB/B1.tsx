import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { Rig } from "../src/v2/r11/Rig";
import { SetArt, lamps } from "./set";
import { Contact } from "./light";
import { Bike } from "./bike";
export function stage(f: number, empty = false) {
  const s = Math.floor(f / 90),
    t = (f % 90) / 89,
    x = 90 * (2 * t * t * (3 - 2 * t) - 1),
    cx = s === 1 ? 300 : 535,
    k = 1.85 * 1.06,
    light = 1800 * t - 350;
  return (
    <svg width="1080" height="1920">
      <SetArt s={s} x={x} sweep={empty ? undefined : light}>
        {!empty && (
          <>
            {s === 1 && (
              <g transform="translate(726 1450) scale(1.18)">
                <Bike />
              </g>
            )}
            <g
              transform={`translate(${cx} 1490) scale(${k}) translate(0 -185)`}
            >
              <path
                fill="#070c1d"
                opacity=".6"
                d={`M-63 185L51 173L${(cx - lamps[s][0]) * 0.45 + 42} 248l-66 2Z`}
              />
              <Contact x={-41} y={185} />
              <Contact x={45} y={173} w={21} />
              <g transform="scale(0.9433962264)">
                <Rig role="rui" acting={false} />
              </g>
              <path
                d="M-37 -108L-30 -121L-18 -137"
                stroke="#a4e9ff"
                strokeWidth="3"
                fill="none"
                opacity={
                  0.35 + 0.6 * Math.max(0, 1 - Math.abs(light - cx) / 420)
                }
              />
            </g>
          </>
        )}
      </SetArt>
    </svg>
  );
}
function Light() {
  return stage(useCurrentFrame());
}
const spec = { width: 1080, height: 1920, fps: 60 };
registerRoot(() => (
  <>
    <Composition
      {...spec}
      id="Light"
      durationInFrames={360}
      component={Light}
    />
    {["Gate", "Chase", "Alley", "Home"].map((id, i) => (
      <Composition
        key={id}
        {...spec}
        id={id}
        durationInFrames={1}
        component={() => stage(i * 90 + 45, true)}
      />
    ))}
  </>
));
