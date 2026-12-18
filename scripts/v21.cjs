const { bundle } = require("@remotion/bundler");
const {
  openBrowser,
  getCompositions,
  renderStill,
  renderMedia,
} = require("@remotion/renderer");
const path = require("path"),
  fs = require("fs");
async function render() {
  const out = "out/v2/characters";
  fs.mkdirSync(out, { recursive: true });
  const serveUrl = await bundle({
    entryPoint: path.resolve("src/v2/index.tsx"),
    publicDir: null,
  });
  const puppeteerInstance = await openBrowser("chrome");
  try {
    const opts = { serveUrl, puppeteerInstance };
    const comps = await getCompositions(serveUrl, { puppeteerInstance });
    const args = process.argv.slice(2);
    for (const composition of comps.slice(1)) {
      const name = composition.id.slice(6);
      if (args.length && !args.includes(name)) continue;
      await renderStill({
        ...opts,
        composition,
        output: out + "/" + name + ".png",
      });
      console.log(name);
    }
    if (!args.length || args.includes("video"))
      await renderMedia({
        ...opts,
        composition: comps[0],
        outputLocation: out + "/acting.mp4",
        codec: "h264",
        scale: 0.5,
        crf: 16,
        concurrency: 3,
        muted: true,
      });
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
}
render().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
