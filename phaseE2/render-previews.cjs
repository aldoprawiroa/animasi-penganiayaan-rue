// Renders 540x960 60fps H.264 + AAC 256k AV previews for V2.7 audio & motion audit
// Writes exclusively to out/phaseE2/preview/
const { bundle } = require("@remotion/bundler");
const { openBrowser, getCompositions, renderMedia } = require("@remotion/renderer");
const fs = require("node:fs");
const path = require("node:path");

const CLIPS = [
  { name: "s0-s1-entry", start: 0, end: 719 }, // S0 hook+rewind 135 + S1 gang, ambush, shout, launch
  { name: "s2-map-chase", start: 720, end: 1130 }, // S2 4-bike chase + formation map (180-390) + low chase
  { name: "s3-start", start: 1380, end: 2030 }, // S3 heavy dismount, pistol, OTS, 3 police bikes
  { name: "s5-insert", start: 2630, end: 3230 }, // S5 Rui/Abil/Heavy + HP hide insert (447-597)
  { name: "s7-flashback-stop", start: 4139, end: 4650 }, // S7 pesantren flashback (70-228), STOP (229), escort + S8 cut
];

(async () => {
  const outDir = path.resolve("out/phaseE2/preview");
  fs.mkdirSync(outDir, { recursive: true });

  const requested = process.argv.slice(2);
  const targets = requested.length
    ? CLIPS.filter((c) => requested.includes(c.name))
    : CLIPS;

  if (!targets.length) {
    throw new Error("No matching clip names: " + requested.join(", "));
  }

  console.log("Bundling phaseE2/index.tsx...");
  const serveUrl = await bundle({
    entryPoint: path.resolve("phaseE2/index.tsx"),
    publicDir: path.resolve("public"),
  });

  const puppeteerInstance = await openBrowser("chrome");
  try {
    const comps = await getCompositions(serveUrl, { puppeteerInstance });
    const composition = comps.find((c) => c.id === "PhaseE2-Final");
    if (!composition) throw new Error("Composition PhaseE2-Final not found");
    if (composition.durationInFrames !== 5384 || composition.fps !== 60) {
      throw new Error(
        `Unexpected composition metadata: ${composition.durationInFrames}f @ ${composition.fps}fps`,
      );
    }

    for (const clip of targets) {
      const outPath = path.join(outDir, `${clip.name}.mp4`);
      const t0 = Date.now();
      console.log(
        `Rendering ${clip.name}.mp4 (global ${clip.start}..${clip.end}, ${clip.end - clip.start + 1} frames)...`,
      );
      await renderMedia({
        composition,
        serveUrl,
        puppeteerInstance,
        frameRange: [clip.start, clip.end],
        scale: 0.5, // 540x960
        codec: "h264",
        crf: 18,
        pixelFormat: "yuv420p",
        audioCodec: "aac",
        audioBitrate: "256k",
        concurrency: 3,
        outputLocation: outPath,
      });
      const ms = Date.now() - t0;
      console.log(`Done ${clip.name}.mp4 in ${(ms / 1000).toFixed(1)}s`);
      fs.appendFileSync(
        path.join(outDir, "render-log.txt"),
        `${new Date().toISOString()} ${clip.name} ${clip.start}-${clip.end} ${ms}ms\n`,
      );
    }
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
})();
