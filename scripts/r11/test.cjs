// Node test harness for the same JSX factories used by Remotion. No browser or build output.
const fs = require("fs"),
  assert = require("node:assert/strict"),
  esbuild = require("esbuild");
const { buildSync } = esbuild;
const code = buildSync({
  stdin: {
    contents:
      "export * from './src/v2/r11/Rig'; export {Palm} from './src/v2/r1/Study'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "cjs",
  jsx: "automatic",
  packages: "external",
}).outputFiles[0].text;
const api = { exports: {} };
new Function("module", "require", code)(api, require);
const { Hand, chain, roles, sides, layers, lengths, Rig, Palm } = api.exports;
const out = "out/v2/characters-r1-1/";
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nums = (s) => s.match(/-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/gi).map(Number);
function project(point, stack) {
  let [x, y] = point;
  for (const tr of [...stack].reverse()) {
    for (const op of [
      ...tr.matchAll(/(translate|scale|rotate)\(([^)]+)\)/g),
    ].reverse()) {
      const [a, b] = nums(op[2]),
        t = (a * Math.PI) / 180;
      if (op[1] === "translate") {
        x += a;
        y += b ?? 0;
      }
      if (op[1] === "scale") {
        x *= a;
        y *= b ?? a;
      }
      if (op[1] === "rotate")
        [x, y] = [
          x * Math.cos(t) - y * Math.sin(t),
          x * Math.sin(t) + y * Math.cos(t),
        ];
    }
  }
  return [x, y];
}
function paths(el, stack = [], acc = []) {
  if (!el) return acc;
  if (Array.isArray(el)) {
    for (const e of el) paths(e, stack, acc);
    return acc;
  }
  if (typeof el.type === "function")
    return paths(el.type(el.props), stack, acc);
  const p = el.props;
  if (p.transform) stack = [...stack, p.transform];
  if (p.d) acc.push({ p, stack });
  paths(p.children, stack, acc);
  return acc;
}
let count = 0,
  edges = 0;
function check(context, element, stack, old = false) {
  const { role, side, frame, pose, surface } = context;
  const items = paths(element, stack),
    outline = old ? items[0] : items.find((o) => o.p["data-outline"]);
  assert(outline);
  const a = nums(outline.p.d),
    world = (x, y) => project([x, y], outline.stack);
  const wrist = world(0, 0);
  assert(dist(wrist, project([0, 0], stack)) < 1e-6);
  if (surface === "side") {
    edges++;
    return true;
  }
  // Signed area relative to the transformed metacarpal axis. In screen coordinates
  // a positive cross product points to the viewer's right when fingers point up.
  const thumb = world(a[2], a[3]);
  const axis =
    pose === "open"
      ? world((a[18] + a[22]) / 2, (a[19] + a[23]) / 2)
      : world(0, -23);
  const sign = ([x, y]) =>
    Math.sign(
      (axis[0] - wrist[0]) * (y - wrist[1]) -
        (axis[1] - wrist[1]) * (x - wrist[0]),
    );
  const expected = {
      right: { palm: 1, back: -1 },
      left: { palm: -1, back: 1 },
    }[side][surface],
    actual = sign(thumb);
  const msg = JSON.stringify({
    role,
    side,
    pose,
    surface,
    frame,
    expected,
    actual,
  });
  if (old) {
    console.log("R1", actual === expected ? "PASS" : "FAIL", msg);
    return actual === expected;
  }
  assert.equal(actual, expected, msg);
  if (role === "rui" && frame === 100 && surface === "palm") {
    assert(
      axis[1] < wrist[1] &&
        (side === "right" ? thumb[0] > wrist[0] : thumb[0] < wrist[0]),
      msg,
    );
    console.log("R1.1 PASS", msg);
  }
  if (pose === "open") {
    // Radial index and ulnar pinky from actual outline vertices.
    assert.equal(sign(world(a[10], a[11])), expected, msg);
    assert.equal(sign(world(a[34], a[35])), -expected, msg);
    assert(
      items.some((o) => o.p["data-detail"] === surface),
      msg,
    );
  }
  if (pose === "grip") {
    const barrel = items.find((o) => o.p.fill === "#4d5c72");
    assert(
      barrel &&
        items.indexOf(barrel) > items.indexOf(outline) &&
        items.indexOf(barrel) < items.length - 2,
      msg,
    );
    for (const local of [
      [0, -12],
      [90, -31],
    ])
      assert(
        dist(
          project(local, barrel.stack),
          project([local[0], local[1] - 12], stack),
        ) < 1e-6,
        msg,
      );
  }
  count++;
  return true;
}
const old = layers("rui", 100);
const negative = sides.map((side) => {
  const hand = old.arms[side].props.children[2];
  return check(
    { role: "rui", side, frame: 100, pose: "open", surface: "palm" },
    hand.props.children,
    [hand.props.transform],
    true,
  );
});
assert.deepEqual(negative, [false, true]);
if (process.argv.includes("--negative")) process.exit(1);
for (const side of sides)
  for (const pose of ["open", "fist", "relaxed", "grip", "embrace"])
    for (const surface of ["palm", "back", "side"])
      for (const reflected of [true, false])
        for (const angle of [0, 180, 57, -132]) {
          const spec = { side, pose, surface, reflected };
          const crossed = angle === 57;
          const shift = (side === "left" ? 1 : -1) * (crossed ? -70 : 70);
          check(
            { ...spec, role: "fixture", frame: angle === 180 ? 0 : 100 },
            Hand(spec),
            [
              reflected ? "scale(-1 1)" : "scale(1 1)",
              "translate(" + shift + " 10) rotate(" + angle + ")",
            ],
            false,
          );
        }
const stats = {},
  previous = {},
  feet = {};
function sample(key, value, ref, frame) {
  const err = Math.abs(value / ref - 1) * 100;
  if (!stats[key]) stats[key] = { min: value, max: value, worst: -1, frame };
  const s = stats[key];
  s.min = Math.min(s.min, value);
  s.max = Math.max(s.max, value);
  if (err > s.worst) Object.assign(s, { worst: err, frame });
}
for (let n = 0; n < 450; n++) {
  const role = roles[Math.floor(n / 150)],
    f = n % 150;
  const rig = Rig({ role, f }),
    old = layers(role, f);
  const children = rig.props.children;
  for (const side of sides) {
    const arm = children.find((e) => e?.props?.["data-chain"] === side);
    const [upper, lower, hand] = arm.props.children;
    const joints = [upper.props.a, upper.props.b, lower.props.b];
    const data = chain(role, side, f),
      id = role + "/" + side;
    if (n === 100) {
      assert.equal(hand.props.children.props.surface, "palm");
      assert.equal(hand.props.children.props.pose, "open");
    }
    const phase = Math.max(
      0,
      Math.min(1, side === "right" ? (f - 33) / 62 : (f - 21) / 46),
    );
    const progress = phase * phase * (3 - 2 * phase);
    const intended =
      role !== "heavy"
        ? 1
        : side === "right"
          ? 0.72 + 0.28 * progress
          : 0.71 - 0.05 * progress;
    assert(Math.abs(data.projection - intended) < 1e-9, id);
    assert.deepEqual(upper.props.b, lower.props.a);
    assert(dist(joints[2], project([0, 0], [hand.props.transform])) < 1e-6, id);
    check(
      { role, side, frame: n, pose: data.pose, surface: data.surface },
      hand.props.children,
      [hand.props.transform],
    );
    const prev = previous[id];
    if (prev) {
      const step = dist(joints[2], prev.wrist);
      assert(step < 16, JSON.stringify({ id, n, step }));
      assert(Math.abs(data.angle - prev.angle) < 12, id);
    }
    previous[id] = data;
    const leg = children[side === "right" ? 1 : 0].props.children;
    assert.deepEqual(leg[0].props.b, leg[1].props.a);
    const foot = project([0, 20], [leg[2].props.transform]);
    feet[id] ??= foot;
    assert.deepEqual(foot, feet[id]);
    for (let i = 0; i < 2; i++) {
      const key = id + "/" + (i ? "lower" : "upper"),
        ref = lengths[role][i];
      const legacy = old.arms[side].props.children[i].props;
      sample("R1/" + key, dist(legacy.a, legacy.b), ref, n);
      const value = dist(joints[i], joints[i + 1]);
      sample("R11/" + key, value, ref * data.projection, n);
      assert(
        Math.abs(value / (ref * data.projection) - 1) < 0.001,
        key + " f" + n,
      );
    }
  }
}
const stance = {};
for (const role of roles)
  for (const v of ["front", "quarter", "side", "back"]) {
    const rig = Rig({ role, v, acting: false });
    for (const side of sides) {
      const far = (side === "left") !== (v === "back");
      const [hip, shin, shoe] = rig.props.children[far ? 0 : 1].props.children;
      const key = [role, v, side].join("/");
      const stack = [shoe.props.transform];
      assert.deepEqual(hip.props.b, shin.props.a, key);
      assert.deepEqual(shin.props.b, project([0, 0], stack), key);
      const heel = project([-14, 20], stack),
        toe = project([34, 20], stack);
      assert.equal(heel[1], toe[1], key);
      assert.equal(
        heel[1],
        (role === "dinda" ? 165 : 185) - (far && v !== "front" ? 12 : 0),
        key,
      );
      assert.equal(
        Math.sign(toe[0] - heel[0]),
        (v === "front" || v === "back") && !far ? -1 : 1,
        key,
      );
      stance[key] = { heel, toe };
    }
  }
const summary = { negative, count, edges, feet, stance, stats };
fs.writeFileSync(
  out + "anatomy.json",
  JSON.stringify(
    summary,
    (k, v) => (typeof v === "number" ? +v.toFixed(6) : v),
    2,
  ),
);
console.log(
  "PASS",
  count,
  "orientation cases,",
  edges,
  "edge-on excluded, 450 frames",
);
