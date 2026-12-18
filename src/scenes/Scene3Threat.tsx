import { cues } from "../config/timeline";
import { useCurrentFrame } from "remotion";
import { Stickman, colors } from "../components/Stickman";
import { Motorcycle } from "../components/Motorcycle";
import { Say, Alley, Held, pulse } from "../components/Drama";
import { ramp, pop } from "../components/CameraRig";
import { Label, Type, red, black } from "../components/ComicUI";
import { VFX, Street } from "../components/VFX";

export function Scene3Threat() {
  const f = useCurrentFrame(),
    walk = ramp(f, 0, 62),
    arrive = ramp(f, 30, 87),
    off = ramp(f, 77, 103),
    hits = cues.punch;
  if (f < 104)
    return (
      <Alley>
        <Motorcycle
          familyBike
          x={318}
          s={0.71}
          y={1220}
          travel={0}
          riders={[]}
        />
        <Stickman role="abil" x={151} y={1054} panic />
        <Stickman role="dinda" x={391} y={1055} panic />
        <Stickman
          role="rui"
          x={230 + 585 * walk}
          y={1056 - 95 * Math.sin(walk * Math.PI)}
          pose={walk < 1 ? "run" : "hands"}
          flip={walk === 1}
          panic
        />
        <Motorcycle
          x={-338 + 603 * arrive}
          y={1480}
          s={0.78}
          travel={arrive * 700}
          riders={f < 77 ? ["heavy"] : []}
        />
        {f >= 77 && (
          <Stickman
            role="heavy"
            x={274 + 246 * off}
            y={1295 - off * 109}
            pose={off < 0.8 ? "run" : "aim"}
          />
        )}
      </Alley>
    );
  if (f < 443)
    return (
      <>
        <Alley zoom={1.13 + 0.06 * ramp(f, 104, 443)}>
          <Stickman role="heavy" x={267} y={1133} scale={1.23} pose="aim" />
          <Stickman
            role="rui"
            x={779}
            y={1132}
            scale={1.24}
            panic
            flip
            pose="hands"
          />
        </Alley>
        {f < 260 ? (
          <Say
            from={104}
            tip={801}
            lines={["Saya tidak bersalah!", "Kenapa saya ditangkap?!"]}
          />
        ) : (
          <Say
            from={260}
            tip={801}
            lines={["Saya cuma disuruh Ibu Nur", "pura-pura jadi tersangka!"]}
          />
        )}
      </>
    );
  if (f < 487)
    return (
      <Alley zoom={1.42 + 0.004 * (f - 443)}>
        <Stickman
          role="heavy"
          x={483}
          y={1376}
          scale={2.15}
          nod={-8}
          pose="stand"
        />
      </Alley>
    );
  if (f < 627)
    return (
      <>
        <Alley>
          {[0, 1, 2].map((i) => {
            const a = ramp(f, 487 + i * 9, 532 + i * 9);
            return (
              <Motorcycle
                key={i}
                x={-250 + (454 + i * 311) * a}
                s={0.44}
                y={1037}
                travel={830 * a}
                riders={i === 0 ? ["cop", "friend", "cop"] : ["cop", "cop"]}
              />
            );
          })}
          <Stickman role="heavy" x={338} y={1288} pose="point" scale={1.16} />
          <Stickman role="rui" x={792} y={1288} pose="hands" panic flip />
        </Alley>
        <g transform="translate(0 -66)">
          <Say from={487} tip={339} lines={["Dia melawan!"]} />
        </g>
      </>
    );
  return (
    <Alley hits={hits} zoom={1.14}>
      <Held time={627} hits={hits} />
    </Alley>
  );
}
