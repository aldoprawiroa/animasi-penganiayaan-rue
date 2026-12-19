type Props = {
  speaker: "cop" | "heavy" | "rui" | "abil" | "friend" | "known" | "dinda";
  x: number;
  y: number;
  lines: string[];
  size?: number;
  loud?: boolean;
  thought?: boolean;
  tail?: number;
};
export function Bubble({
  speaker,
  x,
  y,
  lines,
  size = 76,
  loud,
  thought,
  tail = 116,
}: Props) {
  const h = lines.length * size * 0.54 + 26,
    w = Math.min(
      500,
      Math.max(
        265,
        Math.max(...lines.map((l) => l.length)) * size * 0.218 + 60,
      ),
    ),
    left = 540 - w,
    right = 540 + w,
    top = y - h,
    bottom = y + h,
    anchor = Math.max(
      left + 75,
      Math.min(right - 75, x + (x < 540 ? 85 : -85)),
    ),
    ink = "#0c1728",
    paper = "#fff4df",
    edge = loud ? "#c52a36" : ink;
  return (
    <g
      data-speaker={speaker}
      data-safe={[top, bottom].join(",")}
      strokeLinejoin="round"
      stroke={edge}
      strokeWidth="10"
      fill={paper}
    >
      {loud ? (
        <path
          d={`M${left} ${top + 17} L${right - 37} ${top} l37 38 -10 ${2 * h - 38} H${left + 26}Z`}
        />
      ) : (
        <rect
          x={left}
          y={top}
          width={2 * w}
          height={2 * h}
          rx={thought ? h : 65}
        />
      )}
      {thought ? (
        [1, 2, 3, 4, 5].map((i) => (
          <circle
            key={i} data-thought={i}
            cx={x - 110 + 6 * i * i - 9 * i}
            cy={bottom + i * 83}
            r={33 - i * 4}
            strokeWidth="5"
          />
        ))
      ) : (
        <path data-tail={x}
          d={`M${anchor - 37} ${bottom - 9} L${x} ${bottom + tail} L${anchor + 37} ${bottom - 9}`}
        />
      )}
      {lines.map((line, i) => (
        <text
          key={i}
          x="540"
          y={y + size * (0.33 + 1.08 * (i - (lines.length - 1) / 2))}
          fontFamily="Barlow Condensed"
          textAnchor="middle"
          fontWeight="900"
          fontSize={size}
          fill={ink}
          stroke="none"
        >
          {line}
        </text>
      ))}
    </g>
  );
}
