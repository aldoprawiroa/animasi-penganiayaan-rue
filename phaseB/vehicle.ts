import { ease, type P } from "./motion";
export function ride(f: number) {
  const a = Math.min(46, f),
    b = Math.max(0, Math.min(54, f - 46));
  const distance = 4 * a + (6 * a * a) / 92 + 10 * b - (5 * b * b) / 54;
  const dip =
    -5 * ease(f, 0, 19) +
    5 * ease(f, 24, 46) +
    21 * ease(f, 46, 72) -
    25 * ease(f, 97, 115) +
    4 * ease(f, 115, 139);
  const load =
    ease(f, 50, 84) - 1.14 * ease(f, 99, 122) + 0.14 * ease(f, 122, 146);
  const chassis = (x: number, y: number): P => [x, y + dip * (0.5 + x / 350)];
  return {
    distance,
    dip,
    load,
    seat: chassis(-47, -201),
    bars: [chassis(105, -288), chassis(64, -268)],
    peg: chassis(39, -83),
  };
}
