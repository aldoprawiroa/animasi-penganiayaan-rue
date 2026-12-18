const mod = { exports: {} },
  assert = require("assert/strict");
new Function(
  "module",
  "require",
  require("esbuild").buildSync({
    stdin: {
      contents: ["actor", "ride", "story", "../phaseB/vehicle"]
        .map((x) => "export * from './phaseC/" + x + "'")
        .join(";"),
      resolveDir: process.cwd(),
    },
    bundle: true,
    platform: "node",
    packages: "external",
    jsx: "automatic",
    write: false,
  }).outputFiles[0].text,
)(mod, require);
const { fight, solve, crews, rider, ride, road } = mod.exports;
let max = 0,
  grip = 0,
  count = 0,
  stats = {};
function measure(a, f) {
  const chains = solve(a);
  for (const c of chains)
    for (const [p, q, n] of [
      ["root", "knee", "leg"],
      ["knee", "ankle", "leg"],
      ["shoulder", "elbow", "u"],
      ["elbow", "wrist", "v"],
    ]) {
      const d = Math.hypot(...c[p].map((x, i) => x - c[q][i])),
        dev = Math.abs(d - c[n]),
        k = p + "-" + q;
      const s = (stats[k] ??= { min: Infinity, max: 0, error: -1 });
      s.min = Math.min(d, s.min);
      s.max = Math.max(d, s.max);
      if (dev > s.error) {
        s.error = dev;
        s.frame = f;
      }
      max = Math.max(max, dev);
      count++;
    }
  return chains;
}
for (let f = 0; f < 660; f++) {
  const { bars } = ride(Math.max(46, 46 + ((f - 556) * 54) / 49));
  for (const crew of crews)
    crew.forEach((role, i) =>
      measure(rider(f, role, i), f).forEach(({ wrist }, j) => {
        if (!i)
          grip = Math.max(
            grip,
            Math.hypot(wrist[0] + 13 - bars[j][0], wrist[1] - bars[j][1]),
          );
      }),
    );
  if (f >= 605) assert.equal(road(f), road(605));
}
for (let f = 627; f < 740; f++) {
  const { victim, guards, attacker } = fight(f);
  for (const a of [victim, attacker, ...guards.map((g) => g.a)]) measure(a, f);
}
assert(max < 1e-7 && grip < 1e-7);
console.log({ count, max, stats, grip, stop: road(659) - road(605) });
