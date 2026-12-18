import { Composition, registerRoot, useCurrentFrame } from "remotion";
import "@fontsource/barlow-condensed/900.css";
import { colors, Stickman } from "../components/Stickman";
import { Character, cast, roles } from "./Character";
import { Head, emotions, paper, type Mood, type View } from "./Face";
const red = "#ff594d",
  gray = "#a4b3c7";
const label = (
  x: number,
  y: number,
  t: string,
  size = 36,
  color = paper,
  anchor: "start" | "middle" | "end" = "middle",
) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fill={color}
    textAnchor={anchor}
    fontFamily="Barlow Condensed"
    fontWeight="900"
  >
    {t}
  </text>
);
const views: View[] = ["front", "quarter", "side", "back"];
const expressions = Object.keys(emotions) as Mood[];
const titles = [
  "DAFTAR TOKOH",
  "WAJAH RUI",
  "EVOLUSI BENTUK",
  "PERBANDINGAN TINGGI",
  "UJI SILUET",
];
export const sheets = [
  "characters",
  "expressions",
  "before-after",
  "lineup",
  "silhouettes",
  ...roles,
];
function Sheet({ id }: { id: number }) {
  const wide = id === 3 || id === 4,
    W = wide ? 2560 : 1080,
    H = wide ? 1200 : 1920,
    role = roles[id - 5],
    title = titles[id] ?? cast[role][0].toUpperCase();
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <rect width={W} height={H} fill="#121b2c" />
      <path fill="#192538" d={`M0 0H${W * 0.65}L0 ${H}Z`} />
      {label(
        62,
        190,
        "RUI    /    STUDI KARAKTER     +     02.1",
        32,
        red,
        "start",
      )}
      {label(58, 282, title, 94, paper, "start")}
      {label(
        W - 62,
        190,
        String(id + 1).padStart(2, "0") + "   /   14",
        32,
        gray,
        "end",
      )}
      <path d={`M60 316H${W - 60}`} stroke={red} strokeWidth="5" />
      {wide ? (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <path
              key={i}
              d={`M66 ${930 - 100 * i}H2494`}
              stroke="#435069"
              strokeDasharray="12 10"
            />
          ))}
          {roles.map((r, i) => (
            <g key={r} transform={`translate(${180 + i * 275} 0)`}>
              <g
                transform={`translate(0 ${930 - 180 * cast[r][1]})`}
                style={id === 4 ? { filter: "brightness(0) invert(1)" } : {}}
              >
                <Character role={r} view="front" mood="tenang" />
              </g>
              {label(
                0,
                1010,
                cast[r][0],
                34,
                colors[r] === "#494351" || r === "cop" ? paper : colors[r],
              )}
            </g>
          ))}
        </>
      ) : id >= 5 ? (
        views.map((v, i) => (
          <g
            key={v}
            transform={`translate(${292 + 495 * (i % 2)} ${635 + 646 * Math.floor(i / 2)})`}
          >
            <path d="M-208 230H208" stroke="#51617b" strokeWidth="2" />
            <g
              transform={`translate(0 ${230 - 180 * 1.04 * cast[role][1]}) scale(1.04)`}
            >
              <Character role={role} view={v} />
            </g>
            {label(
              0,
              291,
              ["DEPAN", "¾ DEPAN", "SAMPING", "¾ BELAKANG"][i],
              40,
            )}
          </g>
        ))
      ) : (
        roles.map((r, i) => (
          <g
            key={r}
            transform={`translate(${202 + (i % 3) * 338} ${534 + 436 * Math.floor(i / 3)})`}
          >
            <path d="M-146 150H146" stroke="#495877" strokeWidth="2" />
            {id === 1 ? (
              <g transform="scale(1.96)">
                <Head
                  role="rui"
                  mood={expressions[i]}
                  view="quarter"
                  gaze={[160, -20]}
                />
              </g>
            ) : id === 2 ? (
              <>
                <g transform="translate(-78 9) scale(.48)">
                  <Stickman role={r} />
                </g>
                <g transform="translate(74 4) scale(.52)">
                  <Character role={r} mood="tenang" />
                </g>
                {label(-78, -146, "V1", 27, gray)}
                {label(74, -146, "V2", 27, red)}
              </>
            ) : (
              <g
                transform={`translate(0 ${148 - 180 * 0.635 * cast[r][1]}) scale(.635)`}
              >
                <Character role={r} />
              </g>
            )}
            {label(
              0,
              206,
              (id === 1 ? expressions[i] : cast[r][0]).toUpperCase(),
              37,
            )}
            {id === 0 && (
              <rect x="-32" y="225" width="64" height="7" fill={colors[r]} />
            )}
          </g>
        ))
      )}
    </svg>
  );
}
const ease = (f: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function Preview() {
  const frame = useCurrentFrame(),
    i = Math.floor(frame / 120),
    f = frame % 120;
  const role = (["rui", "heavy", "dinda", "known"] as const)[i],
    action = (["guard", "grip", "plead", "stop"] as const)[i];
  const amount = ease(f, 18, 51),
    pose = ease(f, 28, 64),
    look = ease(f, 7, 20),
    breath = Math.sin(f * 0.093);
  const zoom = 2.62 + 0.28 * ease(f, 0, 119),
    x = [540, 345, 540, 645][i],
    y = 1230 + 35 * ease(f, 12, 90);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <radialGradient id="pool">
          <stop stopColor="#455572" />
          <stop offset="1" stopColor="#111928" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#pool)" />
      <path
        fill={colors[role]}
        opacity=".28"
        d="M0 590L1080 370V1160L0 1380Z"
      />
      {label(
        65,
        205,
        "RUI    /    UJI EKSPRESI  /  0" + (i + 1) + "   /   04",
        36,
        paper,
        "start",
      )}
      {label(61, 304, cast[role][0].toUpperCase(), 92, paper, "start")}
      <g transform={`translate(${x} ${y}) scale(${zoom})`}>
        <Character
          role={role}
          view={i === 1 ? "side" : i === 3 ? "front" : "quarter"}
          action={action}
          pose={pose}
          amount={amount}
          time={f}
          target={i === 1 ? [125, -97 + breath * 2] : undefined}
          blink={ease(f, 12, 16) - ease(f, 16, 20)}
          gaze={[
            -200 + look * (i === 3 ? 0 : 450),
            -170 + look * (i === 2 ? 110 : -50),
          ]}
          rise={breath * 2 + amount * (i === 2 ? 8 : -4)}
          nod={amount * [-9, 5, 12, -6][i] + breath}
        />
      </g>
      <path d="M0 1490L1080 1440V1920H0Z" fill="#0a101c" />
      {label(
        66,
        1605,
        ["PANIK", "MENGANCAM", "MENANGIS", "BERTERIAK"][i],
        74,
        paper,
        "start",
      )}
      <rect
        x="68"
        y="1625"
        height="8"
        width={(944 * (f + 1)) / 120}
        fill={red}
      />
    </svg>
  );
}
function Root() {
  return (
    <>
      <Composition
        id="Acting"
        width={1080}
        height={1920}
        fps={60}
        durationInFrames={480}
        component={Preview}
      />
      {sheets.map((name, id) => (
        <Composition
          key={name}
          id={"Sheet-" + name}
          width={id === 3 || id === 4 ? 2560 : 1080}
          height={id === 3 || id === 4 ? 1200 : 1920}
          durationInFrames={1}
          fps={60}
          component={Sheet}
          defaultProps={{ id }}
        />
      ))}
    </>
  );
}
registerRoot(Root);
