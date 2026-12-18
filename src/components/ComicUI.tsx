import { useCurrentFrame } from "remotion";
import { pop } from "./CameraRig";
export const red = "#ff4349",
  black = "#090e19",
  cream = "#fff4df";
export function Type({
  x = 540,
  y,
  size = 60,
  color = cream,
  children,
  width,
}: {
  x?: number;
  y: number;
  size?: number;
  color?: string;
  children: string;
  width?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      fontFamily="Barlow Condensed"
      fontWeight="900"
      fontSize={size}
      fill={color}
      textAnchor="middle"
      textLength={width}
      lengthAdjust="spacingAndGlyphs"
    >
      {children}
    </text>
  );
}
export function Caption({
  children,
  y = 320,
}: {
  children: string;
  y?: number;
}) {
  return (
    <g>
      <rect
        x="58"
        y={y - 66}
        width="964"
        height="97"
        fill={black}
        opacity=".91"
      />
      <rect x="58" y={y - 66} width="10" height="97" fill={red} />
      <text
        x="540"
        y={y}
        textAnchor="middle"
        fill="white"
        fontFamily="Barlow"
        fontSize="39"
        fontWeight="700"
      >
        {children}
      </text>
    </g>
  );
}
export function Label({
  delay,
  x,
  y,
  to,
  title,
  sub = "",
  color = cream,
  w = 320,
}: {
  x: number;
  y: number;
  delay?: number;
  to: [number, number];
  title: string;
  sub?: string;
  color?: string;
  w?: number;
}) {
  const frame = useCurrentFrame();
  const [a, b] = to,
    angle = (Math.atan2(b - y, a - x) * 180) / Math.PI;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${delay === undefined ? 1 : Math.min(1, pop(frame - delay))}) translate(${-x} ${-y})`}
    >
      <path d={"M" + [x, y] + "L" + to} stroke={color} strokeWidth="6" />
      <path
        transform={`translate(${a} ${b}) rotate(${angle})`}
        d="M0 0L-30 13V-13Z"
        fill={color}
      />
      <rect x={x - w / 2} y={y - 53} width={w} height="106" fill={black} />
      <path
        d={"M" + [x - w / 2, y - 53] + "h" + w}
        stroke={color}
        strokeWidth="7"
      />
      <Type
        x={x}
        y={y + (sub ? -4 : 16)}
        color={color}
        size={Math.min(45, (w - 34) / (title.length * 0.415))}
      >
        {title}
      </Type>
      {sub && (
        <Type x={x} y={y + 35} size={31}>
          {sub}
        </Type>
      )}
    </g>
  );
}
export function Bubble({
  lines,
  kind = "normal",
  x = 540,
  y = 480,
  w = 740,
  from = 0,
}: {
  lines: string[];
  kind?: "normal" | "shout" | "thought";
  x?: number;
  y?: number;
  w?: number;
  from?: number;
}) {
  const f = useCurrentFrame(),
    shout = kind === "shout",
    thought = kind === "thought",
    h = 115 + lines.length * 78;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f - from)})`}>
      <g fill="white" stroke={shout ? red : black} strokeWidth="12">
        {thought ? (
          <>
            <circle cx="-132" cy={h / 2 + 28} r="29" />
            <circle cx="-170" cy={h / 2 + 88} r="15" />
          </>
        ) : (
          <path d={`M-140 43l-62 ${h * 0.76} 158 -${h * 0.76}`} />
        )}
        {shout ? (
          <polygon
            points={Array.from({ length: 44 }, (_, i) => {
              const a = (i * Math.PI) / 22,
                t = i % 2 ? 0.8 : 1;
              return [
                (Math.cos(a) * w * t) / 2,
                Math.sin(a) * h * t * 0.83,
              ].join(",");
            }).join(" ")}
          />
        ) : (
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="90" />
        )}
      </g>
      {lines.map((line, i) => {
        const yy = 25 + (i - (lines.length - 1) / 2) * 78,
          parts = line.split("[SENSOR]");
        return parts.length === 1 ? (
          <Type
            key={i}
            x={shout ? Math.sin(f) * 4 : 0}
            y={yy}
            size={Math.min(86, (w * 1.32) / line.length)}
            color={black}
          >
            {line}
          </Type>
        ) : (
          <g key={i} transform={"translate(0 " + yy + ")"}>
            <Type x={-209} y={0} size={38} color={black}>
              {parts[0]}
            </Type>
            <rect x="-97" y="-43" width="194" height="54" fill={black} />
            <Type x={4 * Math.sin(f * 3)} y={0} size={42} color={red}>
              [SENSOR]
            </Type>
            <Type x={209} y={0} size={38} color={black}>
              {parts[1]}
            </Type>
          </g>
        );
      })}
    </g>
  );
}
