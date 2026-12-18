import { cloneElement, type ReactElement } from "react";
import { Portrait } from "../src/v2/r1/Portrait";
import type { Actor } from "./actor";
type Layer = ReactElement<any>;
export function acting(a: Actor, portrait: Layer) {
  const { role, lag = 0, f } = a,
    d = role === "dinda",
    extra = ["known", "abil", "friend", "cop"].includes(role);
  if (role === "heavy")
    return (
      <Portrait
        role="heavy"
        v={a.quarter ? "quarter" : "side"}
        f={f}
        m="mengancam"
        acting
      />
    );
  const node = portrait.props.children;
  const base: Layer = extra
    ? node.type(node.props)
    : Portrait({
        role: d ? "dinda" : "rui",
        v: a.quarter ? "quarter" : "side",
        acting: true,
        f,
        m: d ? "menangis" : "panik",
        t: a.emotion,
        fx: d,
      });
  const wrap = (piece: Layer) => <g transform={`rotate(${lag})`}>{piece}</g>;
  if (d)
    return cloneElement(
      base,
      {},
      wrap(base.props.children[0]),
      base.props.children[1],
    );
  const pivot = extra ? base.props.children : base.props.children[1];
  const pieces = [...pivot.props.children];
  const index = extra ? 2 : 1;
  pieces[index] = wrap(pieces[index]);
  return cloneElement(base, {}, cloneElement(pivot, {}, ...pieces));
}
