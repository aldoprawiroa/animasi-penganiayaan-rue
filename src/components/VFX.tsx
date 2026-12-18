import { random, useCurrentFrame } from "remotion";
export function Defs() {
  return (
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#091329" />
        <stop offset=".46" stopColor="#38719a" />
        <stop offset=".67" stopColor="#99ccce" />
        <stop offset="1" stopColor="#486281" />
      </linearGradient>
      <linearGradient id="beam">
        <stop stopColor="#fff2ac" stopOpacity=".66" />
        <stop offset="1" stopColor="#ffe889" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="shade">
        <stop offset=".41" stopOpacity="0" />
        <stop offset="1" stopColor="#020516" stopOpacity=".88" />
      </radialGradient>
      <pattern
        id="grain"
        width="167"
        height="173"
        patternUnits="userSpaceOnUse"
      >
        {Array.from({ length: 330 }, (_, i) => (
          <rect
            key={i}
            x={random(i) * 167}
            y={random(i + 444) * 173}
            width="2"
            height="3"
            fill={i % 2 ? "white" : "black"}
          />
        ))}
      </pattern>
      <pattern id="brick" width="180" height="94" patternUnits="userSpaceOnUse">
        <rect width="180" height="94" fill="#434456" />
        <path
          d="M0 0H180M0 47H180M90 0V47M0 47V94"
          stroke="#27273a"
          strokeWidth="6"
        />
      </pattern>
    </defs>
  );
}
export function Street({
  travel: d = 0,
  wall,
}: {
  travel?: number;
  wall?: number;
}) {
  return (
    <>
      <rect x="-3000" y="-500" width="7200" height="2450" fill="url(#sky)" />
      <circle
        cx={757 - ((d * 0.018) % 410)}
        cy="479"
        r="124"
        fill="#d6fafa"
        opacity=".76"
      />
      {Array.from({ length: 17 }, (_, i) => (
        <g
          key={i}
          transform={`translate(${(i - 8) * 414 - ((d * 0.33) % 414)} 0)`}
        >
          <path d="M0 1180V739L196 564 414 722V1180" fill="#224064" />
          <path
            d="M-15 750L196 564 425 727"
            stroke="#152945"
            fill="none"
            strokeWidth="32"
          />
          <path
            d="M35 797H345"
            stroke="#112740"
            strokeDasharray="60 34"
            strokeWidth="117"
          />
          <path d="M137 779h49" stroke="#ffd38c" strokeWidth="74" />
          <path d="M42 779h290" stroke="#19344d" strokeWidth="9" />
        </g>
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <g
          key={i}
          transform={`translate(${(i - 4) * 890 - ((d * 0.68) % 890)} 0)`}
          stroke="#0d1b33"
          fill="none"
        >
          <path
            d="M70 1100V274M16 330H131M28 386H113M70 529l134 -65h55"
            strokeWidth="23"
          />
          <path
            d="M16 330Q400 621 906 330M114 386Q600 550 1004 386M70 298Q427 465 960 298"
            strokeWidth="6"
          />
          <path
            d="M230 476L-80 1140H596Z"
            fill="#ffedb0"
            opacity=".12"
            stroke="none"
          />
          <path d="M198 477h68" stroke="#ffe297" strokeWidth="15" />
          <path d="M0 1094H891" strokeWidth="135" />
          <path d="M0 981H891" strokeWidth="266" strokeDasharray="14 30" />
          <path d="M0 885H891" strokeWidth="16" />
        </g>
      ))}
      <path d="M-3000 1136H4000V2600H-3000Z" fill="#243853" />
      <path d="M-3000 1144H4000" stroke="#80a8b9" strokeWidth="13" />
      {[1190, 1360, 1570, 1830].map((y, i) => (
        <path
          key={y}
          d={"M-3000 " + y + "h7000"}
          stroke={i === 1 ? "#a2b7bd" : "#172639"}
          strokeWidth={i === 1 ? 21 : 9}
          strokeDasharray="370 244"
          strokeDashoffset={d * (1 + i * 0.22)}
        />
      ))}
      {wall !== undefined && (
        <g transform={"translate(" + wall + " 0)"}>
          <path
            d="M0 291L2200 53V1920L0 1390Z"
            stroke="#13182b"
            strokeWidth="25"
            fill="url(#brick)"
          />
          <path
            d="M24 365V1330"
            stroke="#c46053"
            strokeWidth="15"
            strokeDasharray="80 40"
          />
        </g>
      )}
    </>
  );
}
export function VFX({
  speed = 0,
  red = 0,
  impact = -10,
  contact = [540, 1080],
}: {
  speed?: number;
  red?: number;
  impact?: number;
  contact?: [number, number];
}) {
  const f = useCurrentFrame();
  return (
    <g pointerEvents="none">
      {speed > 0 && (
        <g opacity={speed}>
          {Array.from({ length: 46 }, (_, i) => (
            <path
              key={i}
              d={`M${1950 - ((random(i) * 3300 + f * (39 + i)) % 3300)} ${310 + random(i + 66) * 1270}l${-60 - random(i + 30) * 530} 0`}
              stroke="#d1f7ff"
              strokeWidth={(i % 5) + 1}
              opacity=".64"
            />
          ))}
        </g>
      )}
      <rect x="-1000" width="3200" height="1920" fill="#ff132e" opacity={red} />
      <rect
        x="-900"
        width="2880"
        height="1920"
        fill="url(#shade)"
        opacity={0.79 + red * 0.5}
      />
      <rect
        x={-1200 + ((f * 39) % 167)}
        width="3400"
        height="1920"
        fill="url(#grain)"
        opacity=".11"
      />
      {f >= impact && f < impact + 2 && (
        <g opacity=".72">
          <Burst x={contact[0]} y={contact[1]} phase={f - impact} />
        </g>
      )}
    </g>
  );
}

export function Burst({
  x,
  y,
  phase,
}: {
  x: number;
  y: number;
  phase: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${phase * 6})`}>
      {Array.from({ length: 48 }, (_, i) => {
        const gap = 94 + random(i + 43) * 220 + phase * 39;
        return (
          <path
            key={i}
            transform={"rotate(" + i * 7.5 + ")"}
            d={"M" + gap + " 0L1270 -41V27Z"}
            fill={i % 3 ? "#fff" : "#040509"}
          />
        );
      })}
      <polygon
        points={Array.from({ length: 32 }, (_, i) => {
          const a = (i * Math.PI) / 16,
            r = i % 2 ? 35 : 86 + random(i) * 82;
          return [r * Math.cos(a), r * Math.sin(a)].join(",");
        }).join(" ")}
        fill="white"
        stroke="black"
        strokeWidth="6"
      />
    </g>
  );
}
