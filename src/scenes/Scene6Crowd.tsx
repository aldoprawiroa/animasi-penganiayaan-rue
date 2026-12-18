import { cues } from "../config/timeline";
import { useCurrentFrame } from "remotion";
import { Stickman, colors } from "../components/Stickman";
import { Motorcycle } from "../components/Motorcycle";
import { Say, Alley, Held, pulse } from "../components/Drama";
import { ramp, pop } from "../components/CameraRig";
import { Label, Type, red, black } from "../components/ComicUI";
import { VFX, Street } from "../components/VFX";

export function Fallen({ hug = true }: { hug?: boolean }) {
  return (
    <>
      <path
        d="M660 1350l105 31 35 -5 92 30M664 1350l-39 49 -59 19M660 1350l117 -31 104 8"
        stroke="#080f1e"
        strokeWidth="9"
        fill="none"
      />
      <Stickman role="rui" x={447} y={1285} pose="down" panic />
      {hug && (
        <Stickman role="dinda" x={403} y={1212} pose="hug" tilt={73} tears />
      )}
    </>
  );
}
export function Scene6Crowd() {
  const f = useCurrentFrame(),
    pull = ramp(f, 44, 75),
    drop = ramp(f, 78, 100),
    x = 328 + 405 * ramp(f, 0, 44) - 286 * pull,
    enter = ramp(f, 151, 207),
    back = ramp(f, 420, 467),
    step = ramp(f, 281, 353) - back,
    wide = ramp(f, 229, 282),
    hits = cues.ground;
  const angle = ((16 + 74 * drop) * Math.PI) / 180;
  const bounce = 12 * Math.abs(Math.sin(f * 0.29));
  const lift = Math.max(...hits.slice(1).map((n) => pulse(f, n - 12, 12)));
  return (
    <>
      <Alley
        hits={hits}
        contact={f < 120 ? [674, 1357] : f < 207 ? [610, 1280] : [471, 1190]}
        zoom={1.22 - 0.25 * wide}
        heat={0.21}
        speed={f < 75 ? 0.64 : 0}
      >
        {f > 228 && (
          <g opacity={wide}>
            {Array.from({ length: 11 }, (_, i) => (
              <Stickman
                key={i}
                role="local"
                x={65 + i * 94 + (i < 3 ? step * 43 : 0)}
                y={947 + 38 * (i % 2) + (i < 3 ? step * 110 : 0)}
                scale={0.64}
                pose={i < 3 && step > 0 && step < 1 ? "run" : "stand"}
                panic={f > 417}
              />
            ))}
          </g>
        )}
        {f < 100 ? (
          <>
            <Stickman
              role="rui"
              x={x}
              y={1120 + drop * 165}
              tilt={74 * drop}
              pose="run"
              panic
            />
            <Stickman
              role="cop"
              x={x - 153 + drop * 240}
              target={[
                (153 - 240 * drop + 244 * Math.sin(angle)) / 1.08,
                (44 + 119 * drop - bounce - 244 * Math.cos(angle)) / 1.08,
              ]}
              y={1076 + drop * 46}
              pose={f < 37 ? "run" : "grab"}
              tilt={0}
            />
          </>
        ) : (
          <Fallen hug={f >= 207} />
        )}
        {f >= 100 && (
          <Stickman
            role="cop"
            x={f < 207 ? 496 : 363 - 241 * ramp(f, 264, 310)}
            y={f < 207 ? 1081 : 995 + 135 * ramp(f, 264, 310)}
            pose={f < 281 ? "stomp" : "stand"}
            action={lift}
          />
        )}
        {f >= 151 && f < 207 && (
          <Stickman
            role="dinda"
            x={-90 + 493 * enter}
            y={1126 + 86 * enter}
            pose={enter > 0.75 ? "hug" : "run"}
            tilt={73 * ramp(f, 192, 207)}
            tears
          />
        )}
        {f >= 258 && (
          <Stickman
            role="cop"
            x={826}
            y={1165}
            pose={f >= 357 ? "point" : "stand"}
            flip={f >= 357}
          />
        )}
      </Alley>
      {f >= 277 && f < cues.censor6 && (
        <Label
          x={540}
          y={494}
          w={550}
          title="Banyak warga menonton"
          to={[532, 828]}
        />
      )}
      {/* Kata asli 'ngentotin/rudapaksa' ditutup blok [SENSOR]. */}
      {f >= cues.censor6 && (
        <Say
          from={cues.censor6}
          tip={858}
          tag="FITNAH POLISI"
          lines={["Ini orang [SENSOR] anak kecil!!"]}
        />
      )}
      {f > 417 &&
        [235, 405, 567, 695, 968].map((a, i) => (
          <Type key={a} x={a} y={760 + 8 * Math.sin(f * 0.18 + i)} size={89}>
            ?
          </Type>
        ))}
    </>
  );
}
