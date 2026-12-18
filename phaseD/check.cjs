const mod = { exports: {} };
new Function(
  "require",
  "module",
  require("esbuild").buildSync({
    entryPoints: ["phaseD/C/scenes.tsx"],
    platform: "node",
    bundle: true,
    packages: "external",
    write: false,
    jsx: "automatic",
  }).outputFiles[0].text,
)(require, mod);
const html = (x) =>
  require("react-dom/server").renderToStaticMarkup(
    require("react").createElement("svg", {}, x),
  );
for (const [name, n] of Object.entries({ Stop: 465, Ending: 780 })) {
  for (let f = 0; f < n; f++)
    try {
      let a = html(mod.exports[name]({ f }));
      if (
        /NaN|Infinity/.test(a) ||
        (f % 60 === 0 && a !== html(mod.exports[name]({ f })))
      )
        throw Error(name);
    } catch (e) {
      console.log(name, f);
      throw e;
    }
  console.log(name, n);
}
