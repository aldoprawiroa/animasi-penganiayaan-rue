import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { Player, extras } from "./Player";
import { Rig } from "../r11/Rig";
import { cast, Character, roles } from "../Character";
import type { View } from "../Face";
const views: View[] = ["front", "quarter", "side", "back"];
const spec = { fps: 60, width: 1080, height: 1920 };
function Stage({ name }: { name: string }) {
  const n = useCurrentFrame(),
    clip = name === "acting",
    angles = name === "angles",
    mask = name === "silhouette",
    compare = name === "compare";
  const width = clip ? 1080 : angles ? 2880 : 2160,
    height = clip ? 1920 : angles ? 2160 : compare ? 1200 : 1620;
  if (name === "locals")
    return (
      <svg width="2160" height="1620" viewBox="0 0 1080 810">
        <rect width="1080" height="810" fill="#344055" />
        {[-1, 0, 1].map((variant, i) => (
          <g
            key={i}
            transform={`translate(${180 + i * 360} ${650 - 185 * 0.98 * (1 + 0.065 * variant)})`}
          >
            <Player role="local" variant={variant} f={i * 34} />
          </g>
        ))}
      </svg>
    );
  const list = clip ? [extras[Math.floor(n / 120)]] : compare ? extras : roles;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id="night" x2="0" y2="1">
          <stop stopColor="#121c30" />
          <stop offset=".57" stopColor="#485774" />
          <stop offset="1" stopColor="#162139" />
        </linearGradient>
        <filter id="black">
          <feFlood floodColor="#0a1120" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <rect
        width={width}
        height={height}
        fill={mask ? "#fff4df" : "url(#night)"}
      />
      {clip && (
        <>
          <path
            fill="#98aec9"
            opacity=".09"
            d="M0 350L1080 40V390L0 800Z M0 838L1080 430V475L0 890Z"
          />
          <path fill="#111b30" d="M0 1460H1080V1920H0Z" />
        </>
      )}
      {list.map((r, i) =>
        (angles
          ? views
          : compare
            ? views.slice(0, 2)
            : (["quarter"] as View[])
        ).map((v, j) => {
          const s = clip ? 2.05 : angles ? 0.82 : 0.78;
          const x = clip
            ? 540
            : angles
              ? 160 + i * 320
              : compare
                ? 180 + i * 360
                : 360 + (i % 3) * 720;
          const y = clip
            ? 1460
            : angles
              ? 465 + 540 * j
              : compare
                ? 532 + 600 * j
                : 465 + 540 * Math.floor(i / 3);
          const floor = (r === "dinda" ? 165 : 185) * cast[r][1];
          return (
            <g key={r + j} transform={`translate(${x} ${y}) scale(${s})`}>
              {!mask && (
                <ellipse rx="133" ry="12" fill="#080e1c" opacity=".68" />
              )}
              <g
                transform={`translate(0 ${-floor})`}
                filter={mask ? "url(#black)" : undefined}
              >
                {compare && !j ? (
                  <Character role={r} />
                ) : r === "rui" || r === "heavy" || r === "dinda" ? (
                  <Rig role={r} v={v} acting={!angles} f={110} />
                ) : (
                  <Player
                    role={r}
                    v={v}
                    f={clip ? n % 120 : angles ? -1 : 72}
                  />
                )}
              </g>
              {!clip && !mask && !compare && (
                <text
                  y="56"
                  fill="#fff4df"
                  fontFamily="Arial"
                  fontSize={angles ? 23 : 29}
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {cast[r][0]}
                </text>
              )}
            </g>
          );
        }),
      )}
    </svg>
  );
}
function Root() {
  return (
    <>
      {["acting", "lineup", "angles", "silhouette", "compare", "locals"].map(
        (name) => (
          <Composition
            {...spec}
            key={name}
            id={"R02-" + name}
            durationInFrames={name === "acting" ? 720 : 1}
            width={name === "acting" ? 1080 : name === "angles" ? 2880 : 2160}
            height={
              name === "acting"
                ? 1920
                : name === "angles"
                  ? 2160
                  : name === "compare"
                    ? 1200
                    : 1620
            }
            component={Stage}
            defaultProps={{ name }}
          />
        ),
      )}
    </>
  );
}
registerRoot(Root);
