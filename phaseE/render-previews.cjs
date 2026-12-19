// Renders 5 targeted 540x960 60fps H.264 + AAC 256k AV previews for V2.6 Audio Overhaul
// Writes exclusively to out/phaseE/audio/
const { bundle } = require("@remotion/bundler");
const { openBrowser, getCompositions, renderMedia } = require("@remotion/renderer");
const fs = require("node:fs");
const path = require("node:path");

const CLIPS = [
  { name: "chase-brake", start: 1110, end: 1379 }, // S2 low chase + JALAN BUNTU brake & skid
  { name: "impacts", start: 2030, end: 2330 }, // S3 punch/kick + S4 Abil hit & fall
  { name: "sensor5", start: 3215, end: 3545 }, // S5 gun zoom, heartbeat & BLEEP 1 (3462)
  { name: "sensor6", start: 3640, end: 4040 }, // S6 drag, fall, 4 stomps, crowd & BLEEP 2 (3969)
  { name: "ending", start: 4365, end: 5383 }, // S7 STOP -> escort -> S8 melancholic BGM & ojol
];

(async () => {
  const outDir = path.resolve("out/phaseE/audio");
  fs.mkdirSync(outDir, { recursive: true });

  const requested = process.argv.slice(2);
  const targets = requested.length
    ? CLIPS.filter((c) => requested.includes(c.name))
    : CLIPS;

  if (!targets.length) {
    throw new Error("No matching clip names: " + requested.join(", "));
  }

  console.log("Bundling phaseE/index.tsx...");
  const serveUrl = await bundle({
    entryPoint: path.resolve("phaseE/index.tsx"),
    publicDir: path.resolve("public"),
  });

  const puppeteerInstance = await openBrowser("chrome");
  try {
    const comps = await getCompositions(serveUrl, { puppeteerInstance });
    const composition = comps.find((c) => c.id === "PhaseE-Audio");
    if (!composition) throw new Error("Composition PhaseE-Audio not found");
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
