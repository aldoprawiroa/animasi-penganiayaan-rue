// Run the frozen suite in memory with only its output directory redirected.
// Share the same transform and path assertions instead of copying the harness.
const source = require("fs").readFileSync("scripts/r11/test.cjs", "utf8");
if (source.split("out/v2/characters-r1-1/").length !== 2)
  throw Error("R11 output contract");
const suite = source
  .replace("out/v2/characters-r1-1/", "out/v2/characters-r2/")
  .replace(
    "export * from './src/v2/r11/Rig'",
    "export * from './src/v2/r2/Player'; export * from './src/v2/r11/Rig'",
  );
new Function("require", suite + "\n(" + extend.toString() + ")()")(require);
function extend() {
  const { Player, extras, body } = api.exports;
  const report = {};
  let maxStep = 0,
    maxTurn = 0;
  for (const role of [...roles, ...extras]) {
    const trio = roles.includes(role);
    for (const v of ["front", "quarter", "side", "back", "clip"]) {
      if (trio && v === "clip") continue;
      const active = v === "clip",
        prev = {};
      for (let f = active ? 0 : -1; f < (active ? 120 : 0); f++) {
        const frame = extras.indexOf(role) * 120 + f;
        const rig = trio
          ? Rig({ role, v, acting: false })
          : Player({ role, v: active ? "quarter" : v, f });
        const items = rig.props.children;
        for (const side of sides) {
          const far = (side === "left") !== (v === "back");
          const id = [role, v, side].join("/");
          const [hip, shin, shoe] = items[far ? 0 : 1].props.children.map(
            (x) => x.props,
          );
          assert.deepEqual(hip.b, shin.a);
          assert(hip.a[1] < shin.a[1] && shin.a[1] < shin.b[1]);
          const stack = [shoe.transform],
            heel = project([-14, 20], stack),
            toe = project([34, 20], stack);
          assert.deepEqual(shin.b, project([0, 0], stack));
          assert.equal(
            heel[1],
            (role === "dinda" ? 165 : 185) - (far && v !== "front" ? 12 : 0),
          );
          assert.equal(toe[1], heel[1]);
          assert.equal(
            Math.sign(toe[0] - heel[0]),
            !far && ["front", "back"].includes(v) ? -1 : 1,
          );
          const leg = [hip.a, shin.a, shin.b, heel, toe];
          report[id] ??= leg;
          assert.deepEqual(report[id], leg);
          const arm = items.find((x) => x?.props?.["data-chain"] === side);
          const [a, b, h] = arm.props.children.map((x) => x.props);
          assert.deepEqual(a.b, b.a);
          assert(dist(b.b, project([0, 0], [h.transform])) < 1e-6);
          const spec = h.children.props;
          assert.equal(spec.side, side);
          check({ ...spec, role, frame }, h.children, [h.transform]);
          if (trio) continue;
          const angle = nums(h.transform)[2];
          for (const [i, seg] of [a, b].entries()) {
            const ref = body[role][3 + i],
              value = dist(seg.a, seg.b);
            sample(id + "/" + i, value, ref, frame);
            assert(Math.abs(value - ref) < 0.001);
          }
          if (prev[side]) {
            const step = dist(b.b, prev[side].w),
              turn = Math.abs(angle - prev[side].angle);
            maxStep = Math.max(step, maxStep);
            maxTurn = Math.max(turn, maxTurn);
            assert(step < 16 && turn < 12, id);
          }
          prev[side] = { angle, w: b.b };
          if (role === "known" && active && f >= 65 && side === "right") {
            assert.equal(spec.surface, "palm");
            assert.equal(spec.pose, "open");
            assert(Math.abs(angle) < 26);
            assert(b.b[0] < -95);
          }
        }
      }
    }
  }
  fs.writeFileSync(
    out + "nine.json",
    JSON.stringify({ report, stats, count, edges, maxStep, maxTurn }, null, 2),
  );
  console.log({ count, edges, maxStep, maxTurn });
}
