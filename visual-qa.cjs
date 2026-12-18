const {
  openBrowser,
  selectComposition,
  renderStill,
} = require("@remotion/renderer");
const fs = require("fs"),
  path = require("path");
(async () => {
  const browser = await openBrowser("chrome");
  try {
    const serveUrl = path.resolve("build"),
      puppeteerInstance = browser,
      composition = await selectComposition({
        serveUrl,
        puppeteerInstance,
        id: "Rui",
      });
    console.log(composition.durationInFrames);
    fs.mkdirSync("out/qa", { recursive: true });
    const lengths = fs
      .readFileSync("src/config/timeline.ts", "utf8")
      .match(/frames = \[([^\]]+)/)[1]
      .split(",")
      .map(Number);
    let offset = 0;
    const shots = [];
    [
      [82],
      [155, 417, 518],
      [42, 203, 302, 574],
      [66, 195, 341, 554, 680, 681],
      [122, 160, 161, 162, 163, 181, 199, 284, 416],
      [65, 213, 380, 530, 606, 696, 820, 900],
      [61, 88, 97, 100, 101, 212, 333, 474],
      [49, 134, 315, 427],
      [89, 292, 428, 451, 476, 500, 610, 557, 631, 645, 718, 757],
    ].forEach((list, i) => {
      for (const n of list) shots.push([i + "-" + n, n + offset]);
      offset += lengths[i];
    });
    const filter = process.argv.slice(2);
    for (const [name, frame] of shots) {
      if (filter.length && !filter.includes(name)) continue;
      await renderStill({
        serveUrl,
        puppeteerInstance,
        composition,
        frame,
        scale: 0.25,
        output: "out/qa/" + name + ".png",
      });
      console.log(name);
    }
  } finally {
    await browser.close({ silent: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
