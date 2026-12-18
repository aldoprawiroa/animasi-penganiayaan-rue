import { cues } from "../config/timeline";
import { useCurrentFrame } from "remotion";
import { Stickman, colors } from "../components/Stickman";
import { Motorcycle } from "../components/Motorcycle";
import { Say, Alley, Held, pulse } from "../components/Drama";
import { ramp, pop } from "../components/CameraRig";
import { Label, Type, red, black } from "../components/ComicUI";
import { VFX, Street } from "../components/VFX";

function Insert({ f }: { f: number }) {
  const d = ramp(f, 30, 115);
  return (
    <g transform={`translate(540 905) scale(${Math.min(1, pop(f))})`}>
      <rect
        x="-453"
        y="-529"
        width="906"
        height="1058"
        fill="#19334c"
        stroke="#ffefca"
        strokeWidth="12"
        strokeDasharray="30 17"
      />
      <Type x={0} y={-412} size={53}>
        SEBELUMNYA
      </Type>
      <Stickman role="abil" x={70} y={111} scale={1.69} nod={-15} />
      <g transform="translate(-62 69) rotate(-14)">
        <path
          d="M-15 23H241V195H-21Z"
          fill="#162239"
          stroke={black}
          strokeWidth="10"
        />
        <path
          d={`M112 -105 Q-128 -100 ${-129 + 158 * d} ${-105 + 212 * d}`}
          fill="none"
          stroke={black}
          strokeWidth="29"
        />
        <g transform={`translate(${-134 + 158 * d} ${-150 + 212 * d})`}>
          <rect
            width="75"
            height="132"
            rx="14"
            fill="#75d7fa"
            stroke={black}
            strokeWidth="12"
          />
          <circle cx="20" cy="23" r="9" />
          <path d="M20 106h35" stroke="#25445a" strokeWidth="7" />

          <circle
            cx="5"
            cy="45"
            r="22"
            fill="#fff2dc"
            stroke={black}
            strokeWidth="7"
          />
        </g>
        <path
          d="M-19 44H228V222H-19Z"
          fill="#314665"
          stroke={black}
          strokeWidth="9"
        />
        <path d="M-15 58H220" stroke="#96a5b2" strokeWidth="13" />
      </g>
      <Type x={0} y={390} size={55}>
        Disembunyikan agar tidak
      </Type>
      <Type x={0} y={458} size={55}>
        diambil polisi
      </Type>
    </g>
  );
}
export function Scene5Phone() {
  const f = useCurrentFrame(),
    walk = ramp(f, 139, 176),
    ask = f >= 311 && f < 597;
  if (f < 139)
    return (
      <>
        <Alley zoom={1.06}>
          <Held time={-50} hits={cues.threat} />
          <Stickman role="abil" x={903} y={1310} pose="crouch" flip panic />
        </Alley>
        <Say tip={540} lines={["Telfon papa Bil,", "telfon cepat!!"]} />
      </>
    );
  return (
    <>
      <Alley
        zoom={1 + 0.15 * ramp(f, 597, cues.censor5)}
        tremor={f >= 597 ? 1 + 2 * ramp(f, 597, cues.censor5) : 0}
        heat={ask ? 0.08 : 0.26}
      >
        <Stickman
          role="heavy"
          x={-130 + 392 * walk}
          y={1145}
          scale={1.26}
          pose={walk < 1 ? "run" : ask ? "ask" : "aim"}
        />
        <Stickman
          role="abil"
          x={811}
          y={1179}
          scale={1.31}
          flip
          panic
          nod={ask ? Math.sin(f * 0.35) * 13 : 0}
          pose={ask ? "stand" : "hands"}
        />
      </Alley>
      {f < 311 ? (
        <Say
          from={162}
          tip={240}
          lines={["Coba aja telfon", "kalau berani!"]}
        />
      ) : f < cues.insert ? (
        <>
          <Say from={311} kind="normal" tip={800} lines={["Tidak bawa HP"]} />
          <g transform="translate(492 929)">
            <rect x="-86" y="-70" width="172" height="91" fill={black} />
            <Type x={0} y={0} size={65}>
              HP?
            </Type>
          </g>
        </>
      ) : f < 597 ? (
        <Insert f={f - cues.insert} />
      ) : f < cues.censor5 ? (
        <Say
          from={597}
          tip={265}
          lines={[
            "Coba telfon bapak kau",
            "biar kutangkap sekalian!",
            "Mana bapak kau?!",
          ]}
        />
      ) : (
        // Kata asli 'anjing' ditutup blok [SENSOR].
        <Say from={cues.censor5} tip={265} lines={["Bapak kau [SENSOR]!!"]} />
      )}
    </>
  );
}
