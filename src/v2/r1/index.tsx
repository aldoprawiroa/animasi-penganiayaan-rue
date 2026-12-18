import { Composition, registerRoot, useCurrentFrame } from "remotion";
import "@fontsource/barlow-condensed/900.css";
import { cast, Character } from "../Character";
import { paper, emotions, type Mood, type View } from "../Face";
import { Portrait, type Trio } from "./Portrait";
import { Study, Palm } from "./Study";
const trio: Trio[] = ["rui", "heavy", "dinda"];
const views: View[] = ["front", "quarter", "side", "back"];
const moods = Object.keys(emotions) as Mood[];
const order = moods
  .map((_, i) => i)
  .sort((a, b) => Math.sin(14 * a + 8) - Math.sin(14 * b + 8));
const names = [
  "before-after",
  "lineup",
  "silhouettes",
  ...trio,
  "expressions",
  "blind-test",
  "details",
  "hands",
  "effects",
  "pilot",
];
const label = (x: number, y: number, title: string, s = 40, c = paper) => (
  <text
    x={x}
    y={y}
    fill={c}
    textAnchor="middle"
    fontFamily="Barlow Condensed"
    fontWeight="900"
    fontSize={s}
  >
    {title.toUpperCase()}
  </text>
);
const pose = (r: Trio, f = 133, prop = true) => (
  <Study role={r} acting f={f} prop={prop} />
);
function Sheet({ name }: { name: string }) {
  const role = trio.find((r) => r === name),
    blind = name === "blind-test",
    sil = name === "silhouettes",
    pilot = name === "pilot";
  const title = role
    ? cast[role][0]
    : (
        {
          "before-after": "V2.1     /     R1",
          lineup: "Netral     /     Respons",
          expressions: "Ekspresi",
          hands: "Tangan",
          details: "Hijab dan genggaman",
          effects: "Tanpa efek     /     Dengan efek",
        } as Record<string, string>
      )[name];
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <rect width="1080" height="1920" fill={sil ? "#101825" : "#344055"} />
      {!sil && <path fill="#29344a" d="M0 0L1080 0V395L0 1170Z" />}
      {title && (
        <>
          {label(
            540,
            194,
            "RUI     /     STUDI KARAKTER     +     R1",
            32,
            "#ffa98f",
          )}
          {label(540, 274, title, 72)}
          <path stroke="#ff856a" strokeWidth="5" d="M92 307H988" />
        </>
      )}
      {role &&
        views.map((v, i) => (
          <g
            key={v}
            transform={`translate(${285 + (i % 2) * 510} ${665 + 660 * Math.floor(i / 2)}) scale(1.21)`}
          >
            <Study role={role} v={v} />
          </g>
        ))}
      {name === "before-after" &&
        trio.map((r, i) => (
          <g key={r} transform={`translate(0 ${618 + i * 463})`}>
            <g transform="translate(300 0) scale(.97)">
              <Character role={r} mood="tenang" />
            </g>
            <g transform="translate(780 0) scale(.97)">
              <Study role={r} />
            </g>
          </g>
        ))}
      {(name === "lineup" || sil) &&
        [0, 1].map((row) => (
          <g key={row} style={sil ? { filter: "brightness(0) invert(1)" } : {}}>
            {trio.map((r, i) => (
              <g
                key={r}
                transform={`translate(${181 + i * 357} ${(sil ? 715 : 905) + row * 648 - (r === "dinda" ? 165 : 185) * cast[r][1] * 1.14}) scale(1.14)`}
              >
                {row ? pose(r, 133, false) : <Study role={r} v="front" />}
              </g>
            ))}
          </g>
        ))}
      {(blind || name === "expressions" || pilot) && (
        <>
          {(pilot
            ? (["takut", "cemas", "memohon"] as Mood[])
            : blind
              ? order.map((i) => moods[i])
              : moods
          ).map((m, i) => (
            <g
              key={m}
              transform={`translate(${202 + (i % 3) * 338} ${(blind ? 436 : 488) + Math.floor(i / 3) * (blind ? 510 : 322)})`}
            >
              <g transform={blind ? "scale(2.25)" : "scale(1.82)"}>
                <Portrait role="rui" m={m} />
              </g>
              {!blind && !pilot && label(0, 152, m, 37)}
            </g>
          ))}
          {!blind &&
            !pilot &&
            (["dinda", "heavy"] as const).map((r, j) =>
              [0.22, 0.6, 1].map((t, i) => (
                <g
                  key={r + i}
                  transform={`translate(${200 + i * 340} ${1372 + j * 284}) scale(1.34)`}
                >
                  <Portrait role={r} m={j ? "mengancam" : "menangis"} t={t} />
                </g>
              )),
            )}
        </>
      )}
      {(pilot || name === "details") && (
        <>
          {(["side", "back"] as const).map((v, i) => (
            <g
              key={v}
              transform={`translate(${285 + 520 * i} ${pilot ? 860 : 600}) scale(2.42)`}
            >
              <Portrait role="dinda" v={v} />
            </g>
          ))}
          {pilot ? (
            <g transform="translate(424 1530) scale(1.58)">{pose("heavy")}</g>
          ) : (
            [26, 64, 116].map((f, i) => (
              <g
                key={f}
                transform={`translate(${176 + i * 348} 1350) scale(1.78) rotate(${[64, 32, 0][i]}) translate(-34 0) scale(1.12)`}
              >
                <Palm grip />
              </g>
            ))
          )}
        </>
      )}
      {name === "hands" &&
        trio.map((r, i) => (
          <g key={r} transform={`translate(500 ${560 + i * 500}) scale(2.35)`}>
            <g transform={`translate(-100 0) scale(${i === 1 ? 1.12 : 0.92})`}>
              <Palm open={i === 0} />
            </g>
            <g transform={`translate(35 0) scale(${i === 1 ? 1.12 : 0.92})`}>
              <Palm grip={i === 1} />
            </g>
          </g>
        ))}
      {name === "effects" &&
        (["rui", "dinda"] as const).map((r, j) =>
          [0, 1].map((i) => (
            <g
              key={r + i}
              transform={`translate(${290 + i * 515} ${650 + j * 680}) scale(2.85)`}
            >
              <Portrait
                role={r}
                m={j ? "menangis" : "panik"}
                f={140}
                fx={!!i}
              />
            </g>
          )),
        )}
      {name === "effects" &&
        [74, 94, 110, 137].map((f, i) => (
          <g key={f} transform={`translate(${155 + i * 257} 1775) scale(1.16)`}>
            <Portrait role="dinda" acting f={f} t={1} m="menangis" fx />
          </g>
        ))}
    </svg>
  );
}
function Clip() {
  const n = useCurrentFrame(),
    role = trio[Math.floor(n / 150)];
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <rect width="1080" height="1920" fill="#344055" />
      <g
        transform={`translate(${role === "heavy" ? 380 : 540} 1130) scale(2.54)`}
      >
        {pose(role, n % 150)}
      </g>
    </svg>
  );
}
function Root() {
  return (
    <>
      <Composition
        id="ActingR1"
        component={Clip}
        width={1080}
        height={1920}
        fps={60}
        durationInFrames={450}
      />
      {names.map((name) => (
        <Composition
          key={name}
          id={"R1-" + name}
          width={1080}
          height={1920}
          fps={60}
          durationInFrames={1}
          component={Sheet}
          defaultProps={{ name }}
        />
      ))}
    </>
  );
}
registerRoot(Root);
