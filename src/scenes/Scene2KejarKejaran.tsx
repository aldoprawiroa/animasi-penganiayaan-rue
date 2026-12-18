import { useCurrentFrame } from "remotion";
import { chase as t } from "../config/timeline";
import { Street, VFX } from "../components/VFX";
import { CameraRig, ramp, pop } from "../components/CameraRig";
import { Caption, Label, Type, red, black } from "../components/ComicUI";
import { colors, Role } from "../components/Stickman";
import { Motorcycle, family } from "../components/Motorcycle";
function Overhead({ x, y, people }: { x: number; y: number; people: Role[] }) {
  const f = useCurrentFrame();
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
        fill="#65758c"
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
function MapView({ f }: { f: number }) {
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
      <Overhead x={540} y={1347} people={["cop", "friend", "cop"]} />
      <ellipse
        cx="540"
        cy="1440"
        rx={81 + 6 * Math.sin(f * 0.15)}
        ry={63 + 8 * Math.sin(f * 0.15)}
        fill="none"
        stroke={colors.friend}
        strokeWidth="5"
      />
      <VFX />
      <Label
        delay={t.map + 0}
        x={258}
        y={451}
        w={322}
        title="Motor Rui"
        to={[496, 380]}
        color={colors.rui}
      />
      <Label
        delay={t.map + 13}
        x={831}
        y={659}
        w={366}
        title="Polisi Gemuk"
        sub="(Sendirian)"
        to={[608, 716]}
      />
      <path
        opacity={ramp(f, t.map + 26, t.map + 35)}
        d="M540 876L679 976l-26 -2M679 976l-14 -24"
        stroke="#fff4df"
        strokeWidth="6"
        fill="none"
      />
      <Label
        delay={t.map + 26}
        x={540}
        y={870}
        w={496}
        title="Masing-masing 2 Polisi"
        to={[403, 979]}
      />
      <Label
        delay={t.map + 39}
        x={257}
        y={1353}
        w={433}
        title="Teman Rui — Pengadu/Cepu"
        sub="(BUKAN POLISI)"
        to={[491, 1443]}
        color={colors.friend}
      />
      <g opacity={ramp(f, t.map + 39, t.map + 53)}>
        <Type x={251} y={1492} size={32}>
          (Tugas: memancing Rui datang)
        </Type>
      </g>
    </>
  );
}
export function Scene2KejarKejaran() {
  const f = useCurrentFrame(),
    end = f >= t.street,
    b = ramp(f, t.brake, t.stop),
    braking = f >= t.brake;
  if (f >= t.map && !end) return <MapView f={f} />;
  const distance =
    19 * (Math.min(f, t.brake) + (t.stop - t.brake) * (b - (b * b) / 2));
  return (
    <>
      <CameraRig
        rotation={end ? 2 : -6}
        zoom={end ? 1 : 0.94}
        shakeIntensity={braking ? 20 * (1 - ramp(f, t.brake, t.brake + 18)) : 3}
      >
        <Street
          travel={distance}
          wall={
            f >= t.wall
              ? 835 + 900 * (1 - ramp(f, t.wall, t.brake)) ** 2
              : undefined
          }
        />
        {!end && (
          <>
            <Motorcycle
              x={49 + f * 0.65}
              y={1100}
              travel={distance}
              s={0.8}
              riders={["heavy"]}
            />
            <Motorcycle
              x={22 + f * 0.89}
              y={1450}
              travel={distance}
              s={0.78}
              riders={["cop", "cop"]}
            />
          </>
        )}
        <g
          transform={`rotate(${braking ? 11 * Math.sin(Math.PI * Math.sqrt(b)) : 0} 682 1250)`}
        >
          <Motorcycle
            x={end ? 396 + 100 * b : 667 + 17 * Math.sin(f * 0.04)}
            travel={distance}
            panic
            brake={braking}
            s={end ? 0.94 : 1.06}
          />
        </g>
      </CameraRig>
      <VFX speed={0.84 * (1 - b)} red={0.26 * Math.sin(b * Math.PI)} />
      {end && <Caption>Gang perumahan sepi penghuni</Caption>}
      {braking && (
        <g
          transform={`translate(540 553) rotate(-8) scale(${pop(f - t.brake)})`}
        >
          <rect
            x="-427"
            y="-92"
            width="854"
            height="176"
            fill={black}
            stroke={red}
            strokeWidth="13"
          />
          <Type x={0} y={45} color={red} size={140}>
            JALAN BUNTU
          </Type>
        </g>
      )}
    </>
  );
}
