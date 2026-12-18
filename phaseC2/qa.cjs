const mod = { exports: {} };
new Function(
  "require",
  "module",
  require("esbuild").buildSync({
    entryPoints: ["phaseC2/story.tsx"],
    platform: "node",
    bundle: true,
    packages: "external",
    write: false,
    jsx: "automatic",
  }).outputFiles[0].text,
)(require, mod);
const { renderToStaticMarkup: html } = require("react-dom/server"),
  { Hook, Chase, Threat } = mod.exports,
  errs = {};
for (const [scene, n] of [
  [Hook, 180],
  [Chase, 660],
  [Threat, 740],
])
  for (let f = 0; f < n; f++)
    try {
      const s = html(scene({ f }));
      if (/NaN|Infinity|textLength/.test(s)) throw Error("invalid");
    } catch (e) {
      const key = scene.name + e.message.split(" ")[0];
      errs[key] ??= [f, e.message];
      errs[key][2] = f;
    }
console.log(errs);
process.exitCode = Object.keys(errs).length ? 1 : 0;
