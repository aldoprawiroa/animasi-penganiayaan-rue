import {
  Children,
  cloneElement,
  isValidElement,
  ReactElement,
  ReactNode,
} from "react";
import { Bike as Chassis, radius } from "../phaseC/bike";
import { Moto as Original, crews, rider as calibrated } from "../phaseC/ride";
import { Figure } from "../phaseC2/actor";
import { Chase as Early } from "../phaseC/story";
import { Chase as ChaseShot, Threat as ThreatShot } from "../phaseC2/story";
import { ride } from "../phaseB/vehicle";
import { rad, P } from "../phaseB/motion";
export { radius };
export function rider(...args: Parameters<typeof calibrated>) {
  const a = calibrated(...args);
  if (a.role === "dinda" && args[2] === 0)
    a.lean -= Math.max(0, (a.lean - 25) * 0.68);
  return a;
}
// Same two axles and suspension as the chase. Fork and controls share the two hand targets.
export function Bike({
  family = true,
  angle = 0,
  dip = 0,
  bars = [
    [105, -288],
    [64, -268],
  ],
}: {
  family?: boolean;
  angle?: number;
  dip?: number;
  bars?: P[];
}) {
  const wheels = Chassis({ angle }) as ReactElement<any>,
    paint = family ? "#1d93af" : "#91394b",
    trim = family ? "#80e4ec" : "#ec8d73",
    ink = "#091322";
  return (
    <g
      stroke={ink}
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeWidth="7"
    >
      {wheels.props.children[0]}
      {[-278, 177].map((x) => (
        <g key={x} transform={`translate(${x} -76)`}>
          <circle r="27" fill="#8897a6" strokeWidth="4" />
          <circle r="13" fill="#212f43" strokeWidth="4" />
          <path
            d="M-41 -43A59 59 0 0 1 34 -48"
            fill="none"
            stroke="#f5d9ac"
            strokeWidth="3"
          />
        </g>
      ))}
      <path
        d={`M177 -76L124 ${-242 + dip} M-278 -76L-136 -92`}
        strokeWidth="19"
      />
      <path d={`M177 -76L124 ${-242 + dip}`} stroke="#8aa0af" strokeWidth="8" />
      <path d="M100 -118Q165 -203 246 -134Q176 -160 121 -102Z" fill={paint} />
      <path
        d="M-295 -81L-256 -174M-273 -78L-220 -175"
        stroke="#424f62"
        strokeWidth="12"
      />
      <g
        transform={`translate(0 ${dip * 0.5}) skewY(${Math.atan(dip / 350) / rad})`}
      >
        <path
          d="M-378 -196L-329 -201L-275 -188L-339 -145L-367 -114Z"
          fill="#243142"
        />
        <path d="M-367 -186L-312 -173L-325 -155L-358 -165Z" fill="#ff574b" />
        <path
          d="M-354 -191Q-245 -170 -65 -187Q-28 -180 -14 -134L4 -100H73L115 -223L139 -269Q166 -250 178 -201L115 -75Q104 -57 78 -57H-83L-134 -113L-313 -142Z"
          fill={paint}
        />
        <path
          d="M-355 -196Q-359 -213 -316 -209L-85 -207Q-25 -208 -18 -185Q-46 -170 -130 -176L-335 -183Z"
          fill="#203044"
        />
        <path
          d="M-330 -196L-82 -195Q-50 -195 -39 -189"
          stroke="#647687"
          strokeWidth="4"
          fill="none"
        />
        <path
          d="M-304 -168L-63 -163L-114 -130L-256 -149Z"
          fill="#122338"
          strokeWidth="4"
        />
        <path
          d="M-288 -166L-113 -159L-175 -151Z M107 -116L143 -229L157 -200Z"
          stroke="none"
          fill={trim}
        />
        <path
          d="M-207 -103Q-175 -127 -106 -108L-53 -67L-73 -44H-191Z"
          fill="#2a3846"
        />
        <path d="M-303 -91L-169 -84L-147 -56L-282 -63Z" fill="#425162" />
        <path
          d="M-275 -78L-185 -71M-41 -65H86"
          stroke="#9ba9af"
          strokeWidth="5"
        />
        <path
          d="M-38 -92H78L116 -240L122 -272L137 -247L105 -98L89 -76H-32Z"
          fill="#172235"
        />
        <path
          d="M112 -265L113 -295Q155 -322 184 -268L159 -236L127 -242Z"
          fill={paint}
        />
        <path
          d="M142 -286L174 -285L185 -262L151 -251Z"
          fill="#fff0bf"
          strokeWidth="5"
        />
        <path d="M139 -296L122 -338L139 -361" fill="none" strokeWidth="6" />
        <path
          d="M131 -367Q163 -385 167 -357L138 -348Z"
          fill="#536276"
          strokeWidth="5"
        />
      </g>
      {bars.map(([x, y], i) => (
        <g key={i}>
          <path
            d={`M137 ${-268 + dip * 0.88} L${x + 25} ${y + 8} L${x} ${y}`}
            fill="none"
            strokeWidth="16"
          />
          <path
            d={`M136 ${-270 + dip * 0.88} L${x + 25} ${y + 6} L${x} ${y}`}
            fill="none"
            stroke="#8598aa"
            strokeWidth="5"
          />
          <path d={`M${x} ${y - 19}v38`} strokeWidth="12" />
          <path
            d={`M${x + 15} ${y + 3}l7 28 -9 7`}
            fill="none"
            strokeWidth="5"
          />
        </g>
      ))}
    </g>
  );
}
export function Moto({
  f,
  k = 0,
  d = 0,
  empty = false,
}: Parameters<typeof Original>[0]) {
  const { dip, bars } = ride(Math.max(46, 46 + ((f - 556) * 54) / 49));
  return (
    <>
      <Bike family={!k} angle={d / radius / rad} dip={dip} bars={bars} />
      {!empty &&
        crews[k].map((role, i) => <Figure key={i} a={rider(f, role, i)} />)}
    </>
  );
}
// Substitute only the vehicle slots in the immutable R4 scene trees.
function vehicles(tree: ReactNode): ReactNode {
  return Children.map(tree, (item) => {
    if (!isValidElement<any>(item)) return item;
    const props = (item as ReactElement<any>).props;
    if (item.type === Original) return <Moto {...props} />;
    return props.children
      ? cloneElement(item, {}, vehicles(props.children))
      : item;
  });
}
export function Chase({ f }: { f: number }) {
  return <>{vehicles(f < 390 ? Early({ f }) : ChaseShot({ f }))}</>;
}
export function Threat({ f }: { f: number }) {
  return <>{vehicles(ThreatShot({ f }))}</>;
}
