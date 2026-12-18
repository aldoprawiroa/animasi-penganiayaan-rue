import { useCurrentFrame } from "remotion";
import { Stickman, colors } from "../components/Stickman";
import { Motorcycle } from "../components/Motorcycle";
import { Say, Alley, Held, pulse } from "../components/Drama";
import { ramp, pop } from "../components/CameraRig";
import { Label, Type, red, black } from "../components/ComicUI";
import { VFX, Street } from "../components/VFX";

import { Fallen } from "./Scene6Crowd";
export function Scene7Stop() {
  const f = useCurrentFrame(),
    step = ramp(f, 223, 260),
    leave = ramp(f, 393, 465);
  if (f >= 393)
    return (
      <>
        <Street travel={leave * leave * 700} />
        <Motorcycle
          x={462 + 201 * leave}
          travel={leave * leave * 890}
          riders={["cop", "rui", "cop"]}
        />
        <VFX />
      </>
    );
  return (
    <>
      <Alley zoom={f < 70 ? 1.13 : 1.04} heat={0.14 - 0.1 * step}>
        <g transform={f < 70 ? "translate(-118 0)" : "translate(0 0)"}>
          <Fallen />
        </g>
        {f >= 70 && (
          <Stickman
            role="cop"
            x={342 - step * 195}
            y={993 + step * 144}
            pose={step ? "stand" : "stomp"}
            action={pulse(f % 46, 24, 19)}
          />
        )}
        <Stickman
          role="known"
          x={f < 70 ? 794 : 904 - 73 * step}
          y={f < 70 ? 1098 : 1143}
          scale={f < 70 ? 1.61 : 1.14}
          flip
          nod={f < 70 ? 22 : 0}
          pose={step ? "stop" : "stand"}
        />
      </Alley>
      {f >= 21 && f < 70 && (
        <Type x={800} y={436} size={140} color={red}>
          (!)
        </Type>
      )}
      {f >= 70 && f < 229 && (
        <g transform="translate(0 -46)">
          <Say
            kind="thought"
            from={70}
            tip={830}
            lines={["Teman keponakan — dulu", "di Pondok Pesantren"]}
          >
            <g transform="translate(0 -12)">
              <path
                fill="#53788d"
                d="M-126 0V-34H-91Q-128 -94 0 -160Q128 -94 91 -34H126V0Z"
              />
              <path d="M0 -195v61" stroke={black} strokeWidth="7" />
              <Stickman role="rui" x={-182} y={-65} scale={0.42} />
              <Stickman role="local" x={182} y={-65} flip scale={0.44} />
              <path d="M151 -167v-26h62v26Z" fill={black} />
            </g>
          </Say>
        </g>
      )}
      {f >= 229 && (
        <Say
          from={229}
          tip={835}
          lines={["CUKUP! Bawa aja ke kantor,", "jangan dipukuli lagi!"]}
        />
      )}
    </>
  );
}
