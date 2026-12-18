import { cues } from "../config/timeline";
import { useCurrentFrame } from "remotion";
import { Stickman, colors } from "../components/Stickman";
import { Motorcycle } from "../components/Motorcycle";
import { Say, Alley, Held, pulse } from "../components/Drama";
import { ramp, pop } from "../components/CameraRig";
import { Label, Type, red, black } from "../components/ComicUI";
import { VFX, Street, Burst } from "../components/VFX";

export function Scene4Panels() {
  const f = useCurrentFrame(),
    fall = ramp(f, cues.panel[2], 194),
    retreat = ramp(f, 369, 410);
  if (f < 222)
    return (
      <>
        <rect x="-1000" width="3200" height="1920" fill={black} />
        <svg x={0} y={163} width={1080} height={697}>
          <g transform="translate(0 -445)">
            <Street travel={f * 1.8} />
            <Stickman
              role="dinda"
              x={236}
              y={1262}
              pose="cry"
              scale={1.9}
              tilt={Math.sin(f * 0.15) * 3}
            />
          </g>
          <g transform="translate(341 30) scale(.65)">
            <Say
              from={f < 139 ? 0 : 139}
              tip={145}
              lines={["Rui tidak", "bersalah!!"]}
            />
          </g>
          <path d="M0 688L1080 642" stroke={black} strokeWidth="42" />
        </svg>
        <svg x={0} y={877} width={1080} height={980}>
          <g
            transform={`translate(${14 * pulse(f, cues.panel[2]) * Math.cos(f * 2)} -663)`}
          >
            {f === cues.panel[2] || f === cues.panel[2] + 1 ? (
              <rect x="-48" y="620" width="1176" height="1100" fill="white" />
            ) : (
              <Street travel={f * 3} />
            )}
            <g
              style={
                f === cues.panel[2] || f === cues.panel[2] + 1
                  ? { filter: "brightness(0)" }
                  : undefined
              }
            >
              <g transform="translate(498 292) scale(.57)">
                <Held time={-44} hits={cues.panel} />
              </g>
              <Stickman
                role="cop"
                x={582}
                y={1330}
                flip
                pose="punch"
                action={pulse(f, cues.panel[2], 19)}
              />
              <Stickman
                role="abil"
                x={107 + 265 * ramp(f, 54, 160) - 121 * fall}
                y={1340 - 127 * Math.sin(fall * Math.PI) + 103 * fall}
                pose={fall ? "hands" : f > 54 ? "run" : "stand"}
                tilt={-64 * fall}
                panic
              />
            </g>
            {(f === cues.panel[2] || f === cues.panel[2] + 1) && (
              <Burst x={365} y={1154} phase={f - cues.panel[2]} />
            )}
          </g>
          <path d="M0 61L1080 12" stroke={red} strokeWidth="20" />
        </svg>
        <VFX
          red={f === cues.panel[2] || f === cues.panel[2] + 1 ? 0 : 0.1}
          speed={
            f === cues.panel[2] || f === cues.panel[2] + 1
              ? 0
              : pulse(f, cues.panel[2], 26)
          }
        />
      </>
    );
  return (
    <>
      <Alley heat={retreat ? 0.32 : 0.1} zoom={1.11}>
        <Stickman
          role="friend"
          x={378 - 157 * retreat}
          y={1125 + 75 * retreat}
          pose={retreat ? "crouch" : "wave"}
          tears
          panic
        />
        <Stickman
          role="cop"
          x={760 - retreat * 75}
          y={1140}
          flip
          pose={retreat ? "point" : "stand"}
        />
      </Alley>
      {f < 369 ? (
        <Say from={222} tip={354} lines={["Sudahi pemukulannya!"]} />
      ) : (
        <Say from={369} tip={732} lines={["DIAM!!", "#!@%!"]} />
      )}
    </>
  );
}
