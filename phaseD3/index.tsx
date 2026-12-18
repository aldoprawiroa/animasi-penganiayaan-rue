import { Composition, registerRoot, useCurrentFrame } from "remotion";
import "@fontsource/barlow-condensed/latin-900.css";
import { ASPECT_MODE, duration, fps } from "../src/config/timeline";
import { locate } from "./timeline";
import { Audio, staticFile, getStaticFiles } from "remotion";
const v = ASPECT_MODE === "portrait";
function Film() {
  const { Scene, f } = locate(useCurrentFrame());
  const files = getStaticFiles(),
    custom = files.some((file) => file.name === "audio/bgm.mp3");
  return (
    <>
      {files.some((file) => file.name === "audio/sfx.wav") && (
        <>
          <Audio src={staticFile("audio/sfx.wav")} />
          <Audio
            src={staticFile(custom ? "audio/bgm.mp3" : "audio/bgm.wav")}
            volume={0.16}
            loop={custom}
          />
        </>
      )}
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
        <Scene f={f} />
      </svg>
    </>
  );
}
registerRoot(() => (
  <>
    <Composition
      id="PhaseD3"
      width={v ? 1080 : 1920}
      height={v ? 1920 : 1080}
      fps={fps}
      durationInFrames={duration}
      component={Film}
    />
  </>
));
