const { bundle } = require("@remotion/bundler");
const {
  openBrowser,
  getCompositions,
  renderStill,
  renderMedia,
} = require("@remotion/renderer");
const fs = require("fs"),
  path = require("path");
async function main() {
  const out = "out/v2/characters-r1-1/",
    args = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const serveUrl = await bundle({
    entryPoint: path.resolve("src/v2/r11/index.tsx"),
    publicDir: null,
    enableCaching: false,
  });
  const puppeteerInstance = await openBrowser("chrome");
  try {
    const opts = { serveUrl, puppeteerInstance };
    const [clip, ...sheets] = await getCompositions(serveUrl, {
      puppeteerInstance,
    });
    for (const composition of sheets) {
      const id = composition.id.slice(4);
      if (!args.length || args.includes(id))
        await renderStill({ ...opts, composition, output: out + id + ".png" });
    }
    if (!args.length || args.includes("check")) {
      for (const f of [100, 214, 440])
        await renderStill({
          ...opts,
          composition: clip,
          frame: f,
          output: out + "frame-" + f + ".png",
        });
    }
    if (!args.length || args.includes("video")) {
      await renderStill({
        ...opts,
        composition: clip,
        frame: 100,
        output: out + "repeat.png",
      });
      if (
        !fs
          .readFileSync(out + "frame-100.png")
          .equals(fs.readFileSync(out + "repeat.png"))
      )
        throw Error("f100 mismatch");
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
