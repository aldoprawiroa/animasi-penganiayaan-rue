const fs = require("fs"),
  assert = require("node:assert/strict"),
  out = "out/phaseB/regression/";
fs.mkdirSync(out, { recursive: true });
const old = fs.readFileSync("scripts/r11/test.cjs", "utf8");
assert.equal(old.split("out/v2/characters-r1-1/").length, 2);
const script = fs
  .readFileSync("scripts/r2/test.cjs", "utf8")
  .replaceAll("out/v2/characters-r2/", out);
assert(!script.includes("out/v2/characters-r2/"));
new Function("require", script)(require);
