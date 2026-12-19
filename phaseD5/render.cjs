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
      entryPoint: require("path").resolve(
        process.argv[2] === "before"
          ? "phaseD4/index.tsx"
          : "phaseD5/index.tsx",
      ),
    }),
    puppeteerInstance = await openBrowser("chrome");
  try {
    const composition = (
        await getCompositions(serveUrl, { puppeteerInstance })
      )[0],
      opts = { composition, serveUrl, puppeteerInstance };
    for (const arg of process.argv.slice(
      process.argv[2] === "before" ? 3 : 2,
    )) {
      const [name, a, b] = arg.split(","),
        path = "out/phaseD5/" + name,
        start = Date.now();
      if (!/^[a-z0-9-]+$/i.test(name) || (b && +b - +a > 400)) throw Error(arg);
      if (fs.existsSync(path + (b ? ".mp4" : ".png"))) throw Error(path);
      if (
        composition.id !==
          (process.argv[2] === "before" ? "PhaseD4" : "PhaseD5") ||
        composition.durationInFrames !== 5384 ||
        composition.fps !== 60
      )
        throw Error("composition");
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
        "out/phaseD5/time.txt",
        arg + " " + (Date.now() - start) + "ms\n",
      );
    }
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
})();
