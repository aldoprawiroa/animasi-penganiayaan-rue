const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = process.cwd();
const isCI = process.argv.includes("--ci");

function fail(msg) {
  console.error("HANDOFF VERIFY FAILED:", msg);
  process.exit(1);
}

// 1. Verify SHA-256 baseline hashes from phaseB/baseline.csv
const csvPath = path.join(ROOT, "phaseB", "baseline.csv");
if (!fs.existsSync(csvPath)) fail("Missing phaseB/baseline.csv");

const rawCsv = fs.readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "");
const lines = rawCsv.trim().split(/\r?\n/).slice(1);

let checkedHashes = 0;
let skippedCiHashes = 0;

for (const line of lines) {
  if (!line.trim()) continue;
  const match = line.match(/^"([^"]+)","([^"]+)","([^"]+)"$/);
  if (!match) fail("Malformed CSV line: " + line);
  const [, algo, expectedHash, winPath] = match;
  if (algo !== "SHA256") fail("Unexpected hash algorithm: " + algo);

  const rel = winPath
    .replace(/^[A-Za-z]:\\PROJEK\\Animasi\\animasi-penganiayaan-rui\\/i, "")
    .split("\\")
    .join(path.sep);

  if (isCI && (rel.startsWith("build" + path.sep) || rel.startsWith("out" + path.sep))) {
    skippedCiHashes++;
    continue;
  }

  const fullPath = path.join(ROOT, rel);
  if (!fs.existsSync(fullPath)) {
    fail("Missing protected baseline file: " + rel);
  }

  const actualHash = crypto
    .createHash("sha256")
    .update(fs.readFileSync(fullPath))
    .digest("hex")
    .toUpperCase();

  if (actualHash !== expectedHash.toUpperCase()) {
    const raw = fs.readFileSync(fullPath);
    const utf8 = raw.toString("utf8");
    const isText = !/\.(?:wav|png|jpe?g|mp4)$/i.test(rel) && !raw.includes(0) && Buffer.from(utf8, "utf8").equals(raw);
    const normalizedHash = isCI && isText ? crypto.createHash("sha256").update(utf8.replace(/\r?\n/g, "\r\n")).digest("hex").toUpperCase() : "";
    if (normalizedHash !== expectedHash.toUpperCase()) fail(`SHA-256 mismatch on ${rel}: expected ${expectedHash}, got ${actualHash}`);
  }
  checkedHashes++;
}

// 2. Verify local markdown links in core governance docs
const coreDocs = ["AGENTS.md", "HANDOFF.md", "V2_PROGRESS.md"];
let checkedLinks = 0;

for (const docName of coreDocs) {
  const docPath = path.join(ROOT, docName);
  if (!fs.existsSync(docPath)) fail("Missing core document: " + docName);
  const content = fs.readFileSync(docPath, "utf8");
  const linkRegex = /\[[^\]]+\]\(([^)]+)\)/g;
  let m;
  while ((m = linkRegex.exec(content)) !== null) {
    const rawTarget = m[1].trim().split("#")[0];
    if (
      !rawTarget ||
      /^(https?:|mailto:|thread:|conversation:|file:)/i.test(rawTarget)
    ) {
      continue;
    }
    const targetRel = rawTarget.split("/").join(path.sep);
    if (
      isCI &&
      (targetRel.startsWith("out" + path.sep) ||
        targetRel === ".github" + path.sep + "workflows" + path.sep + "render-v2.yml")
    ) {
      continue;
    }
    const resolved = path.resolve(path.dirname(docPath), targetRel);
    if (!fs.existsSync(resolved)) {
      fail(`Broken link in ${docName} -> ${rawTarget}`);
    }
    checkedLinks++;
  }
}

// 3. Extract and verify Active Entry & Gate Status alignment
const handoffText = fs.readFileSync(path.join(ROOT, "HANDOFF.md"), "utf8");
const progressText = fs.readFileSync(path.join(ROOT, "V2_PROGRESS.md"), "utf8");

const entryMatch = handoffText.match(/\*\*Active Entry\*\*:\s*\[([^\]]+)\]/);
if (!entryMatch) fail("Could not parse Active Entry in HANDOFF.md");
const activeEntry = entryMatch[1];
if (!fs.existsSync(path.join(ROOT, activeEntry))) {
  fail("Active Entry file does not exist: " + activeEntry);
}

const id = handoffText.match(/\*\*Active Composition ID\*\*:\s*`([^`]+)`/)?.[1];
const source = fs.readFileSync(activeEntry, "utf8");
const workflow = fs.readFileSync(".github/workflows/render-v2.yml", "utf8");
if (!id || !source.includes('id="' + id + '"') ||
    !source.includes('from "./timeline"') ||
    require("../package.json").scripts["v2:studio"] !== "remotion studio " + activeEntry ||
    ![activeEntry,id].every(value => workflow.includes('default: "' + value + '"')) ||
    !handoffText.includes("](" + activeEntry + ")") ||
    !fs.existsSync(path.join(path.dirname(activeEntry), "regression.cjs")))
  fail("Active entry/composition drift");
if (checkedHashes + skippedCiHashes !== 483) fail("Expected 483 baseline entries");
const handoffGate = handoffText.match(/\*\*Gate Status\*\*:\s*`([^`]+)`/);
const progressGate = progressText.match(/\*\*Status\*\*:\s*`([^`]+)`/);
if (!handoffGate || !progressGate) {
  fail("Could not parse Gate Status in HANDOFF.md or V2_PROGRESS.md");
}
if (handoffGate[1] !== progressGate[1]) {
  fail(
    `Gate Status drift: HANDOFF.md has '${handoffGate[1]}' vs V2_PROGRESS.md '${progressGate[1]}'`,
  );
}

console.log(
  `HANDOFF VERIFY OK | Baseline SHA-256: ${checkedHashes}/${lines.length}${
    isCI ? ` (${skippedCiHashes} gitignored skipped in CI)` : ""
  } | Links: ${checkedLinks} valid | Active Entry: ${activeEntry} | Gate: ${handoffGate[1]}`,
);
