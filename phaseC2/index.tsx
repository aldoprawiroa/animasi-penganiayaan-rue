import { Paired } from "../phaseC/evidence";
import { Composition, registerRoot, useCurrentFrame } from "remotion";
import "@fontsource/barlow-condensed/latin-900.css";
import { ASPECT_MODE, duration, fps } from "../src/config/timeline";
import { Hook, Chase, Threat } from "./story";
import { Cal } from "../phaseC/ride";
const v = ASPECT_MODE === "portrait";
function Film() {
  const n = useCurrentFrame();
  return (
    <svg
      width="100%"
      height="100%"
      viewBox={v ? "0 0 1080 1920" : "-900 150 2880 1620"}
      style={{ background: "#091329" }}
    >
      <radialGradient id="alarmC">
        <stop offset=".45" stopColor="#ef1c25" stopOpacity="0" />
        <stop offset="1" stopColor="#9e1422" />
      </radialGradient>
      {n < 180 ? (
        <Hook f={n} />
      ) : n >= 720 && n < 1380 ? (
        <Chase f={n - 720} />
      ) : n >= 1380 && n < 2120 ? (
        <Threat f={n - 1380} />
      ) : null}
    </svg>
  );
}
registerRoot(() => (
  <>
    <Composition
      id="C24Revision"
      width={v ? 1080 : 1920}
      height={v ? 1920 : 1080}
      fps={fps}
      durationInFrames={duration}
      component={Film}
    />
    <Composition
      id="Calibration"
      width={1080}
      height={1920}
      fps={60}
      durationInFrames={2}
      component={Proof}
    />
  </>
));
function Proof() {
  return (
    <svg width="1080" height="1920">
      {useCurrentFrame() ? <Paired /> : <Cal />}
    </svg>
  );
}
