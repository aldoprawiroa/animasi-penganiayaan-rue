const fs = require("fs"),
  assert = require("assert/strict");
const code = require("esbuild").buildSync({
  stdin: {
    contents: ["actor", "vehicle", "tests", "motion", "camera"]
      .map((n) => "export * from './phaseB/" + n + "'")
      .join(";"),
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
const { solve, stride, signal, pair, driver, gait, ride, camera, add } =
  api.exports;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const { renderToStaticMarkup } = require("react-dom/server");
const { createElement } = require("react");
const { Figure, turn } = api.exports;
function checkMirror(actor) {
  for (const mirror of [false, true]) {
    const markup = renderToStaticMarkup(
      createElement(Figure, { a: { ...actor, mirror } }),
    );
    const hands = [
      ...markup.matchAll(
        /data-hand="(.*?)" data-view="(.*?)"[^>]*><g transform="scale\(([-.\d]+) 1\)"/g,
      ),
    ];
    assert.equal(hands.length, 2);
    for (const [, side, surface, scale] of hands) {
      assert(+scale !== 0);
      assert.equal(
        Math.sign(+scale) * (mirror ? -1 : 1),
        (side === "right" ? -1 : 1) * (surface === "back" ? -1 : 1),
      );
    }
  }
}
let stats = {},
  errors = {},
  prev = {};
function measure(n, v, f) {
  if (!stats[n] || stats[n].max < v)
    stats[n] = { ...stats[n], max: v, frame: f };
  stats[n].min = Math.min(stats[n].min ?? Infinity, v);
}
for (let f = 0; f < 180; f++) {
  const g = gait(f),
    p = pair(f, false),
    h = pair(f, true),
    r = ride(f);
  const actors = [
    stride(f),
    ...signal(f),
    p.sender,
    p.victim,
    driver(f),
    h.sender,
    h.victim,
  ];
  actors.forEach((a, i) => {
    if (f >= 150 && i) return;
    if ([0, 38, 49, 52, 56, 65, 80, 82, 100, 130, 149].includes(f))
      checkMirror(a);
    try {
      solve(a).forEach(
        ({ shoulder, elbow, wrist, root, knee, ankle, u, v, leg }, j) => {
          const id = i + "-" + j;
          for (const [k, x, y, len] of [
            ["upper", shoulder, elbow, u],
            ["lower", elbow, wrist, v],
            ["thigh", root, knee, leg],
            ["shin", knee, ankle, leg],
          ]) {
            measure(id + k, dist(x, y), f);
            measure("error", Math.abs(dist(x, y) - len), f);
          }
          if (prev[id]) {
            measure("wrist" + i, dist(wrist, prev[id].wrist), f);
            if (i !== 5 && (i || (g.feet[j].stance && prev[id].stance)))
              measure("slide", dist(ankle, prev[id].ankle), f);
          }
          prev[id] = { ankle, wrist, stance: g.feet[j].stance };
          if (i === 5) measure("grip", dist(add(wrist, [13, 0]), r.bars[j]), f);
          if (j && [3, 6].includes(i)) {
            const t = i === 3 ? p : h;
            if (t.force === 1)
              measure(
                "touch",
                dist(add(wrist, [i === 3 ? 13 : 26, 0]), t.anchor),
                f,
              );
          }
        },
      );
    } catch (e) {
      errors[i] ??= [f, e.message];
      errors[i][2] = f;
    }
  });
  if (f > 0) {
    const previous = ride(f - 1);
    if (f > 46 && f <= 100)
      assert(
        r.distance - previous.distance <=
          previous.distance - ride(f - 2).distance + 1e-6,
      );
    measure("brakeTrack", 1.84 * (r.distance - previous.distance), f);
    measure("forkStep", Math.abs(r.dip - previous.dip), f);
    measure(
      "zoomStep",
      Math.abs(camera("push", f).zoom - camera("push", f - 1).zoom),
      f,
    );
    for (const t of [h, p]) {
      const head = (a) => add(a.hip, turn([12, -190], a.lean));
      measure("headSpacing", t.gap - head(t.sender)[0] - head(t.victim)[0], f);
    }
    const delta = r.distance - ride(f - 1).distance;
    measure("speed", delta, f);
    measure("dip", r.dip, f);
    if (f > 100) measure("stopped", delta, f);
    measure(
      "wheel",
      Math.abs(delta - (r.distance / 76 - ride(f - 1).distance / 76) * 76),
      f,
    );
    for (const mode of [
      "push",
      "impact",
      "pan",
      "tracking",
      "static",
      "reveal",
    ]) {
      const c = camera(mode, f, g.x * 2),
        b = camera(mode, f - 1, gait(f - 1).x * 2);
      measure(
        "camera" + mode,
        Math.hypot(c.x - b.x + c.dx - b.dx, c.dy - b.dy),
        f,
      );
    }
  }
}
console.log(
  errors,
  Object.fromEntries(Object.entries(stats).filter(([k]) => !k.includes("-"))),
);
if (Object.keys(errors).length) process.exit(1);
for (const n of ["error", "slide", "touch", "grip", "stopped", "wheel"])
  assert(stats[n].max < 0.001);
assert(stats.headSpacing.min > 100);
assert(stats.forkStep.max < 3 && stats.zoomStep.max < 0.002);
if (process.argv[2])
  fs.writeFileSync(
    "out/phaseB/" + process.argv[2] + "/qa.json",
    JSON.stringify(stats, null, 2),
  );
