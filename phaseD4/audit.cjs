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
    first = null,
    hands = 0,
    tested = 0;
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
    entryPoints: ["phaseD4/timeline.ts"],
    bundle: true,
    loader: { ".png": "dataurl" },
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
    passenger,
    rider,
  } = mod.exports;
  assert.equal(duration, 5384);
  assert.equal(fps, 60);
  assert.deepEqual(offsets, [0, 180, 720, 1380, 2120, 2630, 3604, 4139, 4604]);
  for (; n < duration; n++) {
    const { Scene, f } = locate(n),
      i = scenes.indexOf(Scene);
    assert(f >= 0 && f < frames[i]);
    if ([0, 4, 5].includes(i) && f !== 0 && f !== frames[i] - 1) continue;
    const html = () =>
      renderToStaticMarkup(
        React.createElement("svg", {}, React.createElement(Scene, { f })),
      );
    const result = html();
    assert(!/NaN|Infinity/.test(result.replace(/data:image\/png;base64,[A-Za-z0-9+\/=]+/g,"bitmap")),String(n));
    if (f % 60 === 0) assert.equal(result, html());
    assert.equal(
      result.includes("[SENSOR]"),
      (i === 5 && f >= 831) || (i === 6 && f >= 364),
    );
    if (i === 6 && f >= 37 && f <= 100) {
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
      assert(a.mirror && a.arms[0].surface === "palm");
      const [u, v] = solve(a)[0].wrist;
      margin = Math.min(
        margin,
        mod.exports.officerX(f) - u * 1.62 - 115,
        1080 - (mod.exports.officerX(f) - u * 1.62) - 115,
        1165 + v * 1.62 - 115,
      );
    }
    if (i === 8) {
      const j = journey(f),
        p = journey(f - 1);
      if (f) jump = Math.max(jump, Math.hypot(j.x - p.x, j.y - p.y));
      if (f >= 500 && f <= 632)
        assert(j.ox === 758 && j.oy === 1315 && j.oz === 1);
      if (f >= 632) {
        const err = Math.hypot(j.x - j.ox + 182 * j.z, j.y - j.oy + 204 * j.z);
        tested++;
        const driver = rider(f * 0.6, "cop", 0);
        solve(passenger(f)).forEach(({ wrist: [u, v] }, i) => {
          const [dx, dy] = turn(i ? [-19, -54] : [-17, -91], driver.lean);
          hands = Math.max(
            hands,
            Math.hypot(
              j.x + (u + 14) * j.z - j.ox - (dx - 47) * j.oz,
              j.y + (v - 3) * j.z - j.oy - (dy - 204) * j.oz,
            ),
          );
        });
        if (err > 1e-6 && first === null) first = f;
        seatError = Math.max(err, seatError);
        assert(j.seat === 1);
      }
    }
  }
  assert(grip < 0.001 && jump < 16 && margin > 0 && count > 10000);
  console.log({ tested, hands, first, seatError, count, grip, jump, margin });
  fs.writeFileSync(
    "out/phaseD4/final-metrics.json",
    JSON.stringify(
      { tested, hands, first, seatError, count, grip, jump, margin, stats },
      null,
      2,
    ),
    { flag: "wx" },
  );
  assert(tested === 148 && hands < 1e-6 && seatError < 1e-6, "seat anchor");
}
audit();

