const { bundle } = require("@remotion/bundler");
const {
  openBrowser,
  getCompositions,
  renderStill,
  renderMedia,
} = require("@remotion/renderer");
const path = require("path");
async function main() {
  const args = process.argv.slice(2),
    out = "out/v2/characters-r1/";
  require("fs").mkdirSync(out, { recursive: true });
  const serveUrl = await bundle({
    entryPoint: path.resolve("src/v2/r1/index.tsx"),
    publicDir: null,
  });
  const puppeteerInstance = await openBrowser("chrome");
  try {
    const opts = { serveUrl, puppeteerInstance };
    const [clip, ...stills] = await getCompositions(serveUrl, {
      puppeteerInstance,
    });
    for (const composition of stills) {
      const name = composition.id.slice(3);
      if (args.length ? !args.includes(name) : name === "pilot") continue;
      await renderStill({ ...opts, composition, output: out + name + ".png" });
      console.log(name);
    }
    if (!args.length || args.includes("video")) {
      for (const suffix of ["a", "b"])
        await renderStill({
          ...opts,
          composition: clip,
          frame: 214,
          output: out + "check-" + suffix + ".png",
        });
      await renderMedia({
        ...opts,
        composition: clip,
        outputLocation: out + "acting.mp4",
        codec: "h264",
        scale: 0.5,
        crf: 16,
        muted: true,
        concurrency: 3,
      });
    }
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
