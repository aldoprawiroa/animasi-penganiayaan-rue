import { useCurrentFrame } from "remotion";
import { chase as t } from "../src/config/timeline";
import { Street, VFX } from "../src/components/VFX";
import { CameraRig, ramp, pop } from "../src/components/CameraRig";
import { Caption, Label, Type, red, black } from "../src/components/ComicUI";
import { colors, Role } from "../src/components/Stickman";
import { Motorcycle, family } from "../src/components/Motorcycle";
function Overhead({ x, y, people }: { x: number; y: number; people: Role[] }) {
  const f = 0;
  return (
    <g
      transform={`translate(${x + 2 * Math.sin(f * 0.6 + y)} ${y + 4 * Math.sin(f * 0.41 + x)})`}
      stroke={black}
      strokeWidth="8"
    >
      <path
        d="M-26 -57L-82 -196H82L26 -57"
        stroke="none"
        fill="#fdf2c0"
        opacity=".19"
      />
      <rect
        x="-36"
        y="-85"
        width="72"
        height={people.length * 97 + 83}
        rx="30"
        fill={people === family ? "#1d93af" : "#823848"}
      />
      <path d="M-71 -51H71M-23 -78H23" strokeWidth="16" />
      <path
        d={"M-25 " + (people.length * 97 - 10) + "h50"}
        stroke={red}
        strokeWidth="11"
      />
      {people.map((r, i) => (
        <g key={i} transform={"translate(0 " + i * 97 + ")"}>
          <ellipse
            rx={r === "heavy" ? 92 : 67}
            ry={r === "heavy" ? 66 : 40}
            fill={colors[r]}
          />
          <circle
            cy="-9"
            r={r === "friend" ? 46 : 36}
            fill={r === "dinda" ? colors.dinda : "#141c30"}
            stroke={r === "friend" ? colors.friend : black}
          />
          {(r === "friend" || r === "abil") &&
            Array.from({ length: 9 }, (_, j) => (
              <circle
                key={j}
                cx={Math.sin(j * 0.7) * 33}
                cy={Math.cos(j * 0.7) * 33 - 9}
                r="12"
                stroke="none"
                fill={black}
              />
            ))}
          <path d="M-19 -34Q0 -50 19 -34" stroke="#fff3db" fill="none" />
        </g>
      ))}
    </g>
  );
}
export function Formation({ f }: { f: number }) {
  return (
    <>
      <rect x="-990" width="3100" height="1920" fill="#0f1d30" />
      <rect x="208" width="664" height="1920" fill="#293d57" />
      <path d="M222 0V1920M858 0V1920" stroke="#8ca5b2" strokeWidth="8" />
      <path
        d="M540 0V1920"
        stroke="#879aad"
        strokeWidth="14"
        strokeDasharray="78 77"
        strokeDashoffset={-f * 18}
      />
      <Overhead x={540} y={278} people={family} />
      <Overhead x={540} y={730} people={["heavy"]} />
      {[382, 698].map((x) => (
        <Overhead key={x} x={x} y={999} people={["cop", "cop"]} />
      ))}
      <Overhead x={540} y={1280} people={["cop", "friend", "cop"]} />
      <ellipse
        cx="540"
        cy="1373"
        rx={81 + 6 * Math.sin(f * 0.15)}
        ry={63 + 8 * Math.sin(f * 0.15)}
        fill="none"
        stroke={colors.friend}
        strokeWidth="5"
      />
      {[
        ["Motor Rui"],
        ["Polisi Gemuk", "(Sendirian)"],
        ["Masing-masing 2 Polisi"],
        ["Teman Rui", "Pengadu/Cepu", "(BUKAN POLISI)"],
      ].map((lines, i) => (
        <g
          key={i}
          opacity={ramp(f, 180 + 13 * i, 190 + 13 * i)}
          transform={
            "translate(" +
            [235, 839, 540, 230][i] +
            " " +
            [397, 610, 866, 1280][i] +
            ")"
          }
        >
          <rect
            x={i === 2 ? -326 : -220}
            y="-65"
            width={i === 2 ? 652 : 440}
            height={lines.length * 64 + 20}
            fill="#070e1b"
          />
          {lines.map((l, j) => (
            <text
              key={j}
              y={j * 64}
              fontSize={i === 3 ? 54 : 60}
              fill={i === 3 ? "#ffce79" : "#fff6e4"}
              fontFamily="Barlow Condensed"
              fontWeight="900"
              textAnchor="middle"
            >
              {l}
            </text>
          ))}
        </g>
      ))}
      <rect
        x="95"
        y="1556"
        width="890"
        height="82"
        fill="#080e19"
        opacity={ramp(f, 219, 233)}
      />
      <text
        opacity={ramp(f, 219, 233)}
        x="540"
        y="1621"
        textAnchor="middle"
        fontSize="58"
        fontFamily="Barlow Condensed"
        fontWeight="900"
        fill="white"
      >
        (Tugas: memancing Rui datang)
      </text>
    </>
  );
}
