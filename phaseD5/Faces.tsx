import { cloneElement, ReactElement } from "react";
import { Figure, Actor } from "../phaseC2/actor";
import { Portrait } from "../src/v2/r1/Portrait";
import { Moto, rider } from "../phaseD4/scooter";
import { crews } from "../phaseC/ride";
import { ease } from "../phaseB/motion";
type Layer = ReactElement<any>;
// Change the portrait inside the calibrated head transform only.
function face(a: Actor, home: boolean, t: number) {
  const node = Figure({ a }) as Layer,
    parts = [...node.props.children],
    body = parts[4],
    [coat, head] = body.props.children;
  let portrait = head.props.children;
  if (a.role === "abil") {
    const pivot = portrait.props.children,
      pieces = [...pivot.props.children];
    const mood = Portrait({
      role: "rui",
      v: "side",
      m: home ? "sedih" : "takut",
      t,
      f: a.f,
    }) as Layer;
    pieces[4] = mood.props.children[1].props.children[3];
    portrait = cloneElement(
      portrait,
      {},
      cloneElement(
        pivot,
        { transform: mood.props.children[1].props.transform },
        ...pieces,
        home && (
          <path
            data-tear="abil"
            d={`M26 8 Q24 19 21 ${17 + t * 9} q4 9 8 0 L31 8Z`}
            stroke="#325876"
            strokeWidth="2"
            fill="#66d5fa"
          />
        ),
      ),
    );
  } else
    portrait = (
      <Portrait
        role={a.role === "rui" ? "rui" : "dinda"}
        v="side"
        m="takut"
        t={t}
        f={a.f}
      />
    );
  parts[4] = cloneElement(body, {}, coat, cloneElement(head, {}, portrait));
  return cloneElement(node, { key: a.role }, ...parts);
}
export function Home({ f }: { f: number }) {
  return face(rider(f, "abil", 0), true, 0.74 + 0.22 * ease(f, 0, 130));
}
export function Departure({
  frame,
  f,
  d,
}: {
  frame: number;
  f: number;
  d: number;
}) {
  const t = 0.04 + 0.38 * ease(frame, 220, 263);
  return (
    <g data-departure={t}>
      <Moto empty f={f} d={d} />
      {crews[0].map((r, i) => {
        const a = rider(f, r, i);
        return face({ ...a, head: a.head - 5 * t }, false, t);
      })}
    </g>
  );
}
