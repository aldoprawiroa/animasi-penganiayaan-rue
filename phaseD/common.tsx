import { Actor, Figure } from "../phaseC2/actor";
export function At({
  a,
  x,
  y = 1140,
  s = 1.6,
  r = 0,
}: {
  a: Actor;
  x: number;
  y?: number;
  s?: number;
  r?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <Figure a={a} />
    </g>
  );
}
