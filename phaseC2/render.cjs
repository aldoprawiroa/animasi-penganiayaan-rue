const { bundle } = require("@remotion/bundler"),
  {
    openBrowser,
    getCompositions,
    renderStill,
    renderMedia,
  } = require("@remotion/renderer"),
  fs = require("fs");
(async () => {
  const serveUrl = await bundle({
      entryPoint: require("path").resolve("phaseC2/index.tsx"),
      publicDir: null,
    }),
    puppeteerInstance = await openBrowser("chrome");
  try {
    const composition = (
        await getCompositions(serveUrl, { puppeteerInstance })
      )[process.argv[2].startsWith("paired") ? 1 : 0],
      opts = { composition, serveUrl, puppeteerInstance };
    for (const arg of process.argv.slice(2)) {
      const [name, a, b] = arg.split(","),
        path = "out/C2/" + name,
        start = Date.now();
      if (b)
        await renderMedia({
          ...opts,
          frameRange: [+a, +b],
          scale: 0.5,
          codec: "h264",
          muted: true,
          crf: 15,
          concurrency: 3,
          outputLocation: path + ".mp4",
        });
      else await renderStill({ ...opts, frame: +a, output: path + ".png" });
      fs.appendFileSync(
        "out/C2/time.txt",
        arg + " " + (Date.now() - start) + "ms\n",
      );
    }
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
})();
