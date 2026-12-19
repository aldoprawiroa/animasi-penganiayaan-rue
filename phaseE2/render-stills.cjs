// Renders targeted 1080x1920 PNG stills for V2.7 Before/After visual verification
// Usage: node phaseE2/render-stills.cjs <entry> <compId> <outDir> <frame1,frame2,...>
const { bundle } = require("@remotion/bundler");
const { openBrowser, getCompositions, renderStill } = require("@remotion/renderer");
const fs = require("node:fs");
const path = require("node:path");

const [entry, compId, outDirRel, framesArg] = process.argv.slice(2);
if (!entry || !compId || !outDirRel || !framesArg) {
  console.error("Usage: node phaseE2/render-stills.cjs <entry> <compId> <outDir> <f1,f2,...>");
  process.exit(1);
}

const frames = framesArg.split(",").map((s) => Number(s.trim()));

(async () => {
  const outDir = path.resolve(outDirRel);
  fs.mkdirSync(outDir, { recursive: true });
  const serveUrl = await bundle({
    entryPoint: path.resolve(entry),
    publicDir: path.resolve("public"),
  });
  const puppeteerInstance = await openBrowser("chrome");
  try {
    const comps = await getCompositions(serveUrl, { puppeteerInstance });
    const composition = comps.find((c) => c.id === compId);
    if (!composition) throw new Error(`Composition ${compId} not found`);
    for (const f of frames) {
      const outPath = path.join(outDir, `f${String(f).padStart(4, "0")}.png`);
      await renderStill({
        composition,
        serveUrl,
        puppeteerInstance,
        frame: f,
        output: outPath,
      });
      console.log(`Rendered ${outPath}`);
    }
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
})();
