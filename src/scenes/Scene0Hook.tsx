import { useCurrentFrame } from "remotion";
import { hook } from "../config/timeline";
import { Street, VFX } from "../components/VFX";
import { CameraRig, ramp } from "../components/CameraRig";
import { Type, black, red } from "../components/ComicUI";
import { Stickman } from "../components/Stickman";
export function Scene0Hook() {
  const f = useCurrentFrame(),
    re = f - hook.rewind;
  return (
    <>
      <CameraRig
        zoom={1.15 + f * 0.0011}
        rotation={-8}
        panX={-1850 * ramp(re, 0, 10)}
        shakeIntensity={f < 25 ? 8 : 2}
      >
        <Street wall={923} />
        <Stickman role="heavy" x={275} y={1100} scale={1.32} pose="aim" />
        <Stickman
          role="rui"
          x={777}
          y={1084}
          scale={1.18}
          pose="hands"
          flip
          panic
        />
      </CameraRig>
      <radialGradient id="alarm">
        <stop offset=".5" stopColor="red" stopOpacity="0" />
        <stop offset="1" stopColor="#ff1023" />
      </radialGradient>
      <rect
        width="1080"
        height="1920"
        fill="url(#alarm)"
        opacity={0.23 + 0.15 * Math.cos(f * 0.16)}
      />
      <VFX
        red={0.06 + 0.14 * Math.pow(Math.cos(f * 0.083), 8)}
        speed={re > 0 ? 1 : 0.16}
      />
      {re < 0 ? (
        <g transform="rotate(-3 540 1300)">
          <rect x="54" y="1170" width="972" height="297" fill={black} />
          <path d="M54 1170H1026" stroke={red} strokeWidth="10" />
          <Type y={1259} size={87}>
            Niatnya cuma pulang...
          </Type>
          <Type y={1348} size={85} color={red}>
            malah disergap 4 motor
          </Type>
          <Type y={1437} size={88}>
            polisi preman.
          </Type>
        </g>
      ) : (
        <g>
          <rect x="-980" y="855" width="3100" height="200" fill={black} />
          <Type size={86} y={984}>
            ◀◀ 2 MENIT SEBELUMNYA
          </Type>
        </g>
      )}
    </>
  );
}
