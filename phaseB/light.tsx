export function LightDefs() {
  return (
    <defs>
      {Object.entries({
        sky: ["#060d23", "#53738a"],
        road: ["#425468", "#080f20"],
        beam: ["#ffe1a5", "#ffcb92"],
        wall: ["#344458", "#13192a"],
      }).map(([id, c]) => (
        <linearGradient key={id} id={id} x2="0" y2="1">
          <stop stopColor={c[0]} stopOpacity={id === "beam" ? 0.46 : 1} />
          <stop
            offset="1"
            stopColor={c[1]}
            stopOpacity={id === "beam" ? 0 : 1}
          />
        </linearGradient>
      ))}
      <radialGradient id="halo">
        <stop stopColor="#ffdb98" stopOpacity=".48" />
        <stop offset="1" stopColor="#ffbe82" stopOpacity="0" />
      </radialGradient>
      <pattern id="inkdots" width="9" height="9" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.6" fill="#06091b" />
      </pattern>
    </defs>
  );
}
export function Pool({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-32 0H32L500 ${1550 - y}H-500Z`} fill="url(#beam)" />
      <circle r="194" fill="url(#halo)" />
      <path fill="#fff2c5" d="M-40 -6H40L27 12H-26Z" />
      <ellipse
        cy={1390 - y}
        rx="456"
        ry="126"
        fill="url(#halo)"
        opacity=".49"
      />
    </g>
  );
}
export function Contact({
  x,
  y,
  w = 29,
}: {
  x: number;
  y: number;
  w?: number;
}) {
  return (
    <ellipse stroke="none" cx={x} cy={y} rx={w} ry={w * 0.21} fill="#060b19" />
  );
}
export function Sweep({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} opacity=".45">
      <path fill="url(#beam)" d="M-56 1190H48L735 1510H-495Z" />
      <ellipse cy="1450" rx="488" ry="93" fill="url(#halo)" />
    </g>
  );
}
