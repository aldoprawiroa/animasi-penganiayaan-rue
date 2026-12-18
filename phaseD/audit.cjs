const fs = require("fs"),
  assert = require("node:assert/strict"),
  React = require("react"),
  { renderToStaticMarkup } = require("react-dom/server");
async function audit() {
  const mod = { exports: {} },
    stats = {};
  let n = 0,
    count = 0,
    grip = 0,
    jump = 0,
    margin = Infinity,
    seatError = 0,
    first = null;
  function record(a, chains) {
    for (const [i, c] of chains.entries()) {
      const key = a.role + "-" + (a.mirror ? "mirror" : "normal") + "-" + i;
      for (const [p, q, len] of [
        ["root", "knee", c.leg],
        ["knee", "ankle", c.leg],
        ["shoulder", "elbow", c.u],
        ["elbow", "wrist", c.v],
      ]) {
        const value = Math.hypot(c[p][0] - c[q][0], c[p][1] - c[q][1]);
        const k = key + "-" + q + "-" + len;
        let row = (stats[k] ??= { min: Infinity, max: 0, error: 0, frame: n });
        row.min = Math.min(row.min, value);
        row.max = Math.max(row.max, value);
        if (Math.abs(value - len) > row.error) {
          row.error = Math.abs(value - len);
          row.frame = n;
        }
        assert(row.error < 0.001, k);
        count++;
      }
    }
  }
  const out = await require("esbuild").build({
    entryPoints: ["phaseD/timeline.ts"],
    bundle: true,
    packages: "external",
    platform: "node",
    jsx: "automatic",
    write: false,
    plugins: [
      {
        name: "measure",
        setup(build) {
          build.onLoad({ filter: /phaseC2?[\\/]actor\.tsx$/ }, ({ path }) => ({
            loader: "tsx",
            contents: fs
              .readFileSync(path, "utf8")
              .replace(
                "const chains = solve(a);",
                "const chains = solve(a); record(a,chains);",
              ),
          }));
        },
      },
    ],
  });
  new Function("require", "module", "record", out.outputFiles[0].text)(
    require,
    mod,
    record,
  );
  const {
    frames,
    fps,
    offsets,
    scenes,
    duration,
    locate,
    drag,
    solve,
    turn,
    journey,
    stopPose,
  } = mod.exports;
  assert.equal(duration, 5384);
  assert.equal(fps, 60);
  assert.deepEqual(offsets, [0, 180, 720, 1380, 2120, 2630, 3604, 4139, 4604]);
  for (; n < duration; n++) {
    const { Scene, f } = locate(n),
      i = scenes.indexOf(Scene);
    assert(f >= 0 && f < frames[i]);
    if ([0, 2, 3].includes(i) && f !== 0 && f !== frames[i] - 1) continue;
    const html = () =>
      renderToStaticMarkup(
        React.createElement("svg", {}, React.createElement(Scene, { f })),
      );
    const result = html();
    assert(!/NaN|Infinity/.test(result));
    if (f % 60 === 0) assert.equal(result, html());
    assert.equal(
      result.includes("[SENSOR]"),
      (i === 5 && f >= 831) || (i === 6 && f >= 364),
    );
    if (i === 6 && f <= 100) {
      const { x, y, r, cop, cx, cy, step } = drag(f),
        [u, v] = solve(cop)[1].wrist,
        [a, b] = turn([-16, -129 + step.bob], r);
      grip = Math.max(
        grip,
        Math.hypot(
          cx + (u + 12) * 1.415 - x - 1.415 * a,
          cy + v * 1.415 - y - 1.415 * b,
        ),
      );
    }
    if (i === 7 && f >= 275 && f < 393) {
      const a = stopPose(f);
      assert(a.mirror && a.arms[1].surface === "palm");
      const [u, v] = solve(a)[1].wrist;
      margin = Math.min(
        margin,
        801 - u * 1.92 - 115,
        1080 - (801 - u * 1.92) - 115,
        1150 + v * 1.92 - 115,
      );
    }
    if (i === 8) {
      const j = journey(f),
        p = journey(f - 1);
      if (f) jump = Math.max(jump, Math.hypot(j.x - p.x, j.y - p.y));
      if (f >= 500 && f <= 632)
        assert(j.ox === 758 && j.oy === 1315 && j.oz === 1);
      if (f >= 632) {
        const err = Math.abs(j.x - j.ox + 182 * j.z);
        if (err > 1e-6 && first === null) first = f;
        seatError = Math.max(err, seatError);
        assert(j.seat === 1);
      }
    }
  }
  assert(grip < 0.001 && jump < 16 && margin > 0 && count > 10000);
  console.log({ first, seatError, count, grip, jump, margin });
  fs.writeFileSync(
    "out/phaseD/metrics.json",
    JSON.stringify(
      { first, seatError, count, grip, jump, margin, stats },
      null,
      2,
    ),
    { flag: "w" },
  );
  assert(seatError < 1e-6, "seat anchor");
}
audit();
