import {
  Audio,
  Composition,
  getStaticFiles,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import "@fontsource/barlow-condensed/latin-900.css";
import { ASPECT_MODE, duration, fps } from "../src/config/timeline";
import { locate } from "./timeline";

const v = ASPECT_MODE === "portrait";

function Film() {
  const { Scene, f } = locate(useCurrentFrame());
  const files = getStaticFiles();
  const hasCustomBgm = files.some((file) => file.name === "audio/bgm.mp3");
  const hasV2Sfx = files.some((file) => file.name === "audio-v2/sfx.wav");
  const hasV2Bgm = files.some((file) => file.name === "audio-v2/bgm.wav");

  return (
    <>
      {hasV2Sfx && <Audio src={staticFile("audio-v2/sfx.wav")} volume={1} />}
      {(hasCustomBgm || hasV2Bgm) && (
        <Audio
          src={staticFile(hasCustomBgm ? "audio/bgm.mp3" : "audio-v2/bgm.wav")}
          volume={0.16}
          loop={hasCustomBgm}
        />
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
      id="PhaseE2-Final"
      width={v ? 1080 : 1920}
      height={v ? 1920 : 1080}
      fps={fps}
      durationInFrames={duration}
      component={Film}
    />
  </>
));
