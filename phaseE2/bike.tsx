import {
  Children,
  cloneElement,
  isValidElement,
  ReactElement,
  ReactNode,
} from "react";
import { Moto as Original, crews } from "../phaseC/ride";
import { Figure } from "../phaseC2/actor";
import { Chase as Early } from "../phaseC/story";
import { Chase as ChaseShot, Threat as ThreatShot } from "../phaseC2/story";
import { Bike, radius, rider } from "../phaseD4/scooter";
import { ride } from "../phaseB/vehicle";
import { rad } from "../phaseB/motion";

export type Layer = ReactElement<any>;
export { Bike, radius, rider };

/**
 * Splits a rendered Figure (<g> with [shadows, farLeg, nearLeg, farArm, body+head, nearArm])
 * into back (far leg / left leg when facing right) and front (everything else),
 * without altering solve() geometry or calling Figure twice.
 */
export function splitFigure(
  rig: Layer,
  keyPrefix?: string,
): { back: Layer; front: Layer } {
  const parts = [...rig.props.children];
  const back = cloneElement(
    rig,
    keyPrefix ? { key: `${keyPrefix}-back` } : {},
    parts[1],
  );
  const front = cloneElement(
    rig,
    keyPrefix ? { key: `${keyPrefix}-front` } : {},
    parts[0],
    ...parts.slice(2),
  );
  return { back, front };
}

/**
 * Motor wrapper with logical far-leg occlusion:
 * 1) Riders' far legs (parts[1]) behind <Bike>
 * 2) <Bike> chassis, seat, deck, muffler, wheels
 * 3) Riders' near legs, arms, torsos, and heads in front of <Bike>
 */
export function Moto({
  f,
  k = 0,
  d = 0,
  empty = false,
}: Parameters<typeof Original>[0]) {
  const { dip, bars } = ride(Math.max(46, 46 + ((f - 556) * 54) / 49));
  const split = empty
    ? []
    : crews[k].map((role, i) =>
        splitFigure(Figure({ a: rider(f, role, i) }) as Layer, `${role}-${i}`),
      );
  return (
    <>
      {split.map((s) => s.back)}
      <Bike family={!k} angle={d / radius / rad} dip={dip} bars={bars} />
      {split.map((s) => s.front)}
    </>
  );
}

// Substitute vehicle slots in immutable R4 scene trees with far-leg-occluded Moto.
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
