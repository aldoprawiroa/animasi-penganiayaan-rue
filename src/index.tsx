import {
  Audio,
  staticFile,
  getStaticFiles,
  Composition,
  registerRoot,
  Sequence,
} from "remotion";
import "@fontsource/barlow-condensed/latin-900.css";
import "@fontsource/barlow/latin-700.css";
import { ASPECT_MODE, duration, fps, frames } from "./config/timeline";
import { Defs } from "./components/VFX";
import { Scene0Hook } from "./scenes/Scene0Hook";
import { Scene1MasukGang } from "./scenes/Scene1MasukGang";
import { Scene2KejarKejaran } from "./scenes/Scene2KejarKejaran";
import { Scene3Threat } from "./scenes/Scene3Threat";
import { Scene4Panels } from "./scenes/Scene4Panels";
import { Scene5Phone } from "./scenes/Scene5Phone";
import { Scene6Crowd } from "./scenes/Scene6Crowd";
import { Scene7Stop } from "./scenes/Scene7Stop";
import { Scene8Ending } from "./scenes/Scene8Ending";
const vertical = ASPECT_MODE === "portrait";
function Film() {
  const custom = getStaticFiles().some((file) => file.name === "audio/bgm.mp3");
  return (
    <>
      <Audio src={staticFile("audio/sfx.wav")} />
      <Audio
        src={staticFile(custom ? "audio/bgm.mp3" : "audio/bgm.wav")}
        volume={0.16}
        loop={custom}
      />
      <svg
        width="100%"
        height="100%"
        viewBox={vertical ? "0 0 1080 1920" : "-900 150 2880 1620"}
        style={{ background: "#091329" }}
      >
        <Defs />
        {[
          Scene0Hook,
          Scene1MasukGang,
          Scene2KejarKejaran,
          Scene3Threat,
          Scene4Panels,
          Scene5Phone,
          Scene6Crowd,
          Scene7Stop,
          Scene8Ending,
        ].map((Scene, i) => (
          <Sequence
            key={i}
            name={Scene.name}
            layout="none"
            from={frames.slice(0, i).reduce((a, b) => a + b, 0)}
            durationInFrames={frames[i]}
          >
            <Scene />
          </Sequence>
        ))}
      </svg>
    </>
  );
}
registerRoot(() => (
  <Composition
    id="Rui"
    component={Film}
    fps={fps}
    durationInFrames={duration}
    width={vertical ? 1080 : 1920}
    height={vertical ? 1920 : 1080}
  />
));
