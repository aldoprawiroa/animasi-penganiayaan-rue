const { bundle } = require("@remotion/bundler"),
  {
    openBrowser,
    getCompositions,
    renderStill,
    renderMedia,
  } = require("@remotion/renderer"),
  fs = require("fs");
async function main() {
  const [id, ...only] = process.argv.slice(2),
    out = "out/phaseB/" + id + "/";
  if (!/^B[12][a-zA-Z0-9_-]*$/.test(id) || fs.existsSync(out + "time.txt"))
    throw Error("Use a fresh B1 or B2 revision");
  fs.mkdirSync(out, { recursive: true });
  const serveUrl = await bundle({
    entryPoint: require("path").resolve("phaseB/" + id.slice(0, 2) + ".tsx"),
    publicDir: null,
    enableCaching: false,
  });
  const puppeteerInstance = await openBrowser("chrome");
  try {
    for (const composition of await getCompositions(serveUrl, {
      puppeteerInstance,
    })) {
      const { id: name, durationInFrames: n } = composition;
      if (only.length && !only.includes(name)) continue;
      const opts = { serveUrl, puppeteerInstance, composition },
        start = Date.now();
      const still = (frame, label) =>
        renderStill({ ...opts, frame, output: out + label + ".png" });
      if (n === 1) await still(0, name);
      else {
        const samples = {
          Stride: [29, 95, 108],
          Signal: [48, 80, 135],
          Hold: [49, 65, 94],
          Brake: [46, 82, 100, 115],
          Impact: [55, 56, 64],
          Light: [45, 135, 225, 315],
        }[name] || [Math.floor(n / 2)];
        for (const f of samples) await still(f, name + f);
        await still(samples[0], name + "repeat");
        if (
          !fs
            .readFileSync(out + name + "repeat.png")
            .equals(fs.readFileSync(out + name + samples[0] + ".png"))
        )
          throw Error("repeat");
        await renderMedia({
          ...opts,
          outputLocation: out + name + ".mp4",
          scale: 0.5,
          codec: "h264",
          muted: true,
          crf: 16,
          concurrency: 3,
        });
      }
      const log =
        name + " " + n + " frames incl stills " + (Date.now() - start) + "ms";
      console.log(log);
      fs.appendFileSync(out + "time.txt", log + "\n");
    }
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
