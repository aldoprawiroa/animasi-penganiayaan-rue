import { useCurrentFrame } from "remotion";
import { Stickman, Role } from "./Stickman";
export const family: Role[] = ["dinda", "rui", "abil"];
export function Motorcycle({
  x,
  y = 1260,
  s = 1,
  riders = family,
  familyBike = riders === family,
  travel,
  cry = false,
  nod = 0,
  panic = false,
  brake = false,
}: {
  x: number;
  y?: number;
  s?: number;
  riders?: Role[];
  familyBike?: boolean;
  travel: number;
  cry?: boolean;
  nod?: number;
  panic?: boolean;
  brake?: boolean;
}) {
  const f = useCurrentFrame(),
    paint = familyBike ? "#1d93af" : "#823848";
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      stroke="#080e19"
      strokeWidth="11"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cy="5" rx="380" ry="24" fill="#050918" opacity=".7" />
      {riders.length > 0 &&
        riders[0] !== "ojol" &&
        Array.from({ length: 10 }, (_, i) => {
          const t = ((brake ? f * 2 : travel / 5) + i * 8) % 80;
          return (
            <circle
              key={i}
              cx={-292 - t * 3}
              cy={brake ? -15 - t : -127 - t * 0.52}
              r={7 + t * (brake ? 1.45 : 0.4)}
              fill="#d9ecff"
              stroke="none"
              opacity={(1 - t / 80) * 0.47}
            />
          );
        })}
      {[-245, 245].map((a) => (
        <g key={a} transform={`translate(${a} -92) rotate(${travel * 0.62})`}>
          <circle r="91" fill="#101829" />
          <circle r="67" fill="#283852" stroke="#a4b8c2" strokeWidth="6" />
          {[0, 60, 120].map((b) => (
            <path
              key={b}
              transform={"rotate(" + b + ")"}
              d="M-62 0H62"
              strokeWidth="12"
            />
          ))}
          <circle r="21" fill="#bccdda" />
        </g>
      ))}
      <path
        d="M-245 -92L-12 -88 176 -197 245 -92"
        fill="none"
        strokeWidth="27"
      />
      <g
        transform={`translate(0 ${Math.sin(travel * 0.04) * 4 + Math.sin(f * 0.83) * 2})`}
      >
        <path
          d="M-338 -215L-160 -99H79L222 -237 165 -258 70 -158H-20L-30 -212Z"
          fill={paint}
        />
        <path d="M-312 -222H65" strokeWidth="33" />
        <path d="M-324 -203l37 10" stroke="#ff4647" strokeWidth="17" />
        <path d="M-302 -91L-111 -75" strokeWidth="44" />
        <path d="M-300 -98L-128 -84" stroke="#98a4ba" strokeWidth="11" />
        <path d="M171 -198L215 -322H178" fill="none" strokeWidth="18" />
        <path
          d="M240 -314L1190 -460V35L242 -272Z"
          fill="url(#beam)"
          stroke="none"
        />
        <path d="M185 -315L252 -325 278 -263 177 -155 144 -180Z" fill={paint} />
        <path
          d="M216 -307L254 -310 266 -270 235 -275Z"
          fill="#fff9bc"
          strokeWidth="5"
        />
        <path d="M177 -326l-14 -54 -25 -6" fill="none" />
        <ellipse cx="141" cy="-386" rx="24" ry="13" fill="#92bfd4" />
        {riders.map((role, i) => (
          <Stickman
            key={i}
            role={role}
            x={12 - i * 157}
            y={-233}
            pose={i ? "passenger" : "ride"}
            panic={panic}
            tears={cry && (role === "abil" || role === "dinda")}
            nod={i === 0 ? nod : 0}
          />
        ))}
      </g>
    </g>
  );
}
