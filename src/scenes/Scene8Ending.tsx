import { useCurrentFrame } from "remotion";
import { Stickman, colors } from "../components/Stickman";
import { Motorcycle } from "../components/Motorcycle";
import { Say, Alley, Held, pulse } from "../components/Drama";
import { ramp, pop } from "../components/CameraRig";
import { Label, Type, red, black } from "../components/ComicUI";
import { VFX, Street } from "../components/VFX";

export function Scene8Ending() {
  const f = useCurrentFrame(),
    stop = ramp(f, 178, 231),
    go = ramp(f, 325, 382),
    oj = 1 - (1 - ramp(f, 441, 500)) ** 2,
    home = ramp(f, 632, 740),
    d =
      15 *
      (Math.min(f, 178) +
        53 * (stop - (stop * stop) / 2) +
        100 * (home - (home * home) / 2));
  return (
    <>
      <g style={{ filter: "saturate(.58)" }}>
        <Street travel={d} />
        {f >= 621 && (
          <g transform={`translate(${1520 - 747 * home} 832)`}>
            <path d="M-257 335V-70L0 -288 252 -70V335Z" fill="#0d1931" />
            <path
              d="M-306 -42L0 -317 301 -42"
              fill="none"
              stroke="#080f20"
              strokeWidth="41"
            />
            <path d="M-186 327V35H-58V327M33 50H183V175H33Z" fill="#ffe495" />
            <path d="M105 42V182M27 108H188" stroke={black} strokeWidth="14" />
          </g>
        )}
      </g>
      {f < 178 && (
        <Motorcycle
          x={685 + 717 * ramp(f, 45, 178) ** 2}
          y={1034}
          s={0.71}
          riders={["cop", "rui", "cop"]}
          travel={d * 1.2}
        />
      )}
      {f < 382 && (
        <Motorcycle
          familyBike
          x={411 + 195 * stop + 872 * go * go}
          y={1341}
          s={0.94}
          travel={d + go * go * 966}
          riders={f < 226 ? ["abil", "dinda"] : ["abil"]}
          cry
        />
      )}
      {f >= 441 && (
        <g opacity={ramp(f, 441, 455)}>
          <Motorcycle
            x={f < 632 ? 480 + 248 * oj : 728 - 110 * home}
            y={1140 + 175 * oj - 131 * home}
            s={0.24 + 0.66 * oj - 0.34 * home}
            travel={oj * 811 + d}
            cry
            riders={f < 632 ? ["ojol"] : ["ojol", "dinda"]}
            nod={22 * pulse(f, 600, 11) + 20 * pulse(f, 620, 10)}
          />
        </g>
      )}
      {f >= 226 && f < 632 && (
        <Stickman
          role="dinda"
          tears
          x={462 - 184 * ramp(f, 226, 253) + 298 * ramp(f, 613, 632)}
          y={1121 + 22 * ramp(f, 226, 253) - 38 * ramp(f, 613, 632)}
          pose={
            f >= 613 ? "run" : f < 369 ? "stand" : f < 479 ? "pocket" : "wave"
          }
        />
      )}
      <rect x="-1000" width="3200" height="1920" fill="#7196b3" opacity=".19" />
      <VFX />
      {f < 178 ? (
        <Say
          kind="thought"
          tip={411}
          lines={["Takut kakak", "diapa-apakan lagi..."]}
        />
      ) : f < 369 ? (
        <>
          <rect
            x="45"
            y="260"
            width="990"
            height="204"
            fill={black}
            opacity=".91"
          />
          <Type y={344} size={53}>
            Abil diam-diam turunkan Dinda agar
          </Type>
          <Type y={415} size={53}>
            segera lapor ke rumah &amp; menyusul
          </Type>
          {f >= 253 && (
            <Label
              x={303}
              y={666}
              w={256}
              to={[274, 933]}
              title="Dinda"
              color={colors.dinda}
            />
          )}
        </>
      ) : f < 482 ? (
        <Say from={369} kind="normal" tip={272} lines={["Tidak bawa uang"]}>
          <Wallet />
        </Say>
      ) : f < 632 ? (
        <Say
          from={489}
          kind="normal"
          tip={266 + 298 * ramp(f, 613, 632)}
          lines={[]}
        >
          <path
            d="M-339 60V-35L-272 -96 -205 -35V60H-252V0H-294V60Z"
            fill="#29648d"
          />
          <Type x={-156} y={21} color={black}>
            +
          </Type>
          <g transform="translate(0 74)">
            <Wallet />
          </g>
          <Type x={153} y={21} color={black}>
            +
          </Type>
          {[-1, 1].map((k) => (
            <path
              key={k}
              transform={"translate(274 0) scale(" + k + " 1)"}
              d="M4 -61Q21 -75 24 -41L40 6L80 39L49 71L5 35Z"
              fill="#ffbe54"
              stroke={black}
              strokeWidth="7"
            />
          ))}
        </Say>
      ) : null}
      <rect x="-1000" width="3200" height="1920" opacity={ramp(f, 725, 779)} />
    </>
  );
}
function Wallet() {
  return (
    <g transform="translate(0 -85)">
      <rect
        x="-107"
        y="-61"
        width="214"
        height="126"
        rx="18"
        fill="#794734"
        stroke={black}
        strokeWidth="9"
      />
      <Type x={-44} y={22} size={72}>
        Rp
      </Type>
      <path d="M11 -35L82 36M82 -35L11 36" stroke={red} strokeWidth="19" />
    </g>
  );
}
