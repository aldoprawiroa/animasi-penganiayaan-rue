import { Contact } from "../phaseB/light";
export const radius = 76;
export function Bike({
  family = true,
  angle = 0,
  dip = 0,
}: {
  family?: boolean;
  angle?: number;
  dip?: number;
}) {
  return (
    <g stroke="#080e19" strokeWidth="9" strokeLinejoin="round">
      {[-278, 177].map((x) => (
        <g key={x}>
          <Contact x={x} y={0} w={59} />
          <g transform={`translate(${x} -76) rotate(${angle})`}>
            <circle r="71.5" fill="#12182a" />
            <circle r="53" fill="#273449" stroke="#8a9fac" strokeWidth="5" />
            {[0, 60, 120].map((i) => (
              <path key={i} d="M-50 0H50" transform={`rotate(${i})`} />
            ))}
            <circle r="18" fill="#728696" />
          </g>
        </g>
      ))}
      <path
        d={`M-278 -76L0 ${-107 + dip / 2}M177 -76L122 ${-241 + dip}`}
        strokeWidth="19"
      />
      <g
        transform={`translate(0 ${dip * 0.5}) skewY(${(Math.atan(dip / 350) * 180) / Math.PI})`}
      >
        <path
          fill={family ? "#1d93af" : "#823848"}
          d="M-365 -183L-48 -175L26 -109H74L121 -245L185 -224L146 -157L115 -87L92 -63H-96L-124 -120L-339 -144Z"
        />
        <path
          fill="#202837"
          d="M-362 -203H-75L-20 -192L8 -169L-349 -176ZM-204 -97L-41 -120L-12 -71L-204 -54Z"
        />
        <path
          d="M-339 -157L-87 -139L-128 -156M88 -100L141 -197"
          stroke="#8ce5e8"
          strokeWidth="5"
        />
        <path d="M-363 -184H-329L-337 -157H-354Z" fill="#ff5250" />
        <path d="M122 -219L88 -274H52" fill="none" strokeWidth="14" />
        <path d="M120 -246L165 -259L185 -224L137 -219Z" fill="#ffe6ae" />
      </g>
    </g>
  );
}
