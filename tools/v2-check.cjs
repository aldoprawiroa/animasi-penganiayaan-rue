const fs = require("fs");
const path = require("path");
const assert = require("node:assert/strict");
const { execFileSync } = require("child_process");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const esbuild = require("esbuild");

const ROOT = process.cwd();
const isCI = process.argv.includes("--ci");

async function runCheck() {
  // Dynamically detect active phase directory from HANDOFF.md
  const handoffText = fs.readFileSync(path.join(ROOT, "HANDOFF.md"), "utf8");
  const entryMatch = handoffText.match(/\*\*Active Entry\*\*:\s*\[([^\]]+)\]/);
  assert(entryMatch,"Missing Active Entry");
  const activeEntry = entryMatch[1];
  const activeDir = path.posix.dirname(activeEntry.replace(/\\/g, "/"));
  const activeTimeline = `${activeDir}/timeline.ts`;

  // 1. TypeScript check on active phase directory (read-only)
  const tscBin = path.join(
    ROOT,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "tsc.cmd" : "tsc",
  );
  execFileSync(tscBin, ["--noEmit", "-p", activeDir], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  // 2. In-memory SVG, IK segment, sensor, collar grip, STOP margin & seat anchor audit
  const mod = { exports: {} };
  let n = 0,
    count = 0,
    grip = 0,
    jump = 0,
    margin = Infinity,
    seatError = 0,
    hands = 0,
    tested = 0;

  function record(a, chains) {
    for (const c of chains) {
      for (const [p, q, len] of [
        ["root", "knee", c.leg],
        ["knee", "ankle", c.leg],
        ["shoulder", "elbow", c.u],
        ["elbow", "wrist", c.v],
      ]) {
        const value = Math.hypot(c[p][0] - c[q][0], c[p][1] - c[q][1]);
        assert(Math.abs(value - len) < 0.001, `${a.role}-${q}-${n}`);
        count++;
      }
    }
  }

  const out = await esbuild.build({
    entryPoints: [activeTimeline],
    bundle: true,
    loader: { ".png": "dataurl" },
    packages: "external",
    platform: "node",
    jsx: "automatic",
    write: false,
    plugins: [
      {
        name: "measure",
        setup(build) {
          build.onLoad({ filter: /phaseC2?[\\/]actor\.tsx$/ }, ({ path: p }) => ({
            loader: "tsx",
            contents: fs
              .readFileSync(p, "utf8")
              .replace(
                "const chains = solve(a);",
                "const chains = solve(a); record(a,chains);",
              ),
          }));
        },
      },
    ],
  });

  new Function("require", "module", "record", out.outputFiles[0].text)(
    require,
    mod,
    record,
  );

  const {
    frames,
    fps,
    offsets,
    scenes,
    duration,
    locate,
    drag,
    solve,
    turn,
    journey,
    stopPose,
    passenger,
    rider,
    officerX,
  } = mod.exports;

  assert.equal(duration, 5384);
  assert.equal(fps, 60);
  assert.deepEqual(offsets, [0, 180, 720, 1380, 2120, 2630, 3604, 4139, 4604]);

  const regression = require(path.join(ROOT,activeDir,"regression.cjs"));
  for (; n < duration; n++) {
    if(offsets.includes(n)) console.log("Checking",activeDir,n);
    const { Scene, f } = locate(n);
    const i = scenes.indexOf(Scene);
    assert(f >= 0 && f < frames[i]);
    if (i === 0 && f !== 0 && f !== frames[i] - 1) continue;

    const html = () =>
      renderToStaticMarkup(
        React.createElement("svg", {}, React.createElement(Scene, { f })),
      );
    const result = html();
    regression(i,f,result,mod.exports);
    assert(
      !/NaN|Infinity/.test(
        result.replace(/data:image\/png;base64,[A-Za-z0-9+/=]+/g, "bitmap"),
      ),
      `NaN/Infinity at global frame ${n}`,
    );
    if (f % 60 === 0) assert.equal(result, html(), `Non-deterministic at ${n}`);
    assert.equal(
      result.includes("[SENSOR]"),
      (i === 5 && f >= 831) || (i === 6 && f >= 364),
      `Sensor cue mismatch at global frame ${n}`,
    );

    if (i === 6 && f >= 37 && f <= 100) {
      const { x, y, r, cop, cx, cy, step } = drag(f);
      const [u, v] = solve(cop)[1].wrist;
      const [a, b] = turn([-16, -129 + step.bob], r);
      grip = Math.max(
        grip,
        Math.hypot(
          cx + (u + 12) * 1.415 - x - 1.415 * a,
          cy + v * 1.415 - y - 1.415 * b,
        ),
      );
    }

    if (i === 7 && f >= 275 && f < 393) {
      const a = stopPose(f);
      assert(a.mirror && a.arms[0].surface === "palm");
      const [u, v] = solve(a)[0].wrist;
      margin = Math.min(
        margin,
        officerX(f) - u * 1.62 - 115,
        1080 - (officerX(f) - u * 1.62) - 115,
        1165 + v * 1.62 - 115,
      );
    }

    if (i === 8) {
      const j = journey(f);
      const p = journey(f - 1);
      if (f) jump = Math.max(jump, Math.hypot(j.x - p.x, j.y - p.y));
      if (f >= 500 && f <= 632) {
        assert(j.ox === 758 && j.oy === 1315 && j.oz === 1);
      }
      if (f >= 632) {
        const err = Math.hypot(j.x - j.ox + 182 * j.z, j.y - j.oy + 204 * j.z);
        tested++;
        const driver = rider(f * 0.6, "cop", 0);
        solve(passenger(f)).forEach(({ wrist: [u, v] }, idx) => {
          const [dx, dy] = turn(idx ? [-19, -54] : [-17, -91], driver.lean);
          hands = Math.max(
            hands,
            Math.hypot(
              j.x + (u + 14) * j.z - j.ox - (dx - 47) * j.oz,
              j.y + (v - 3) * j.z - j.oy - (dy - 204) * j.oz,
            ),
          );
        });
        seatError = Math.max(err, seatError);
        assert(j.seat === 1);
      }
    }
  }

  assert(
    grip < 0.001 && jump < 16 && margin > 0 && count > 10000,
    "Motion/IK audit threshold failed",
  );
  assert(
    tested === 148 && hands < 1e-6 && seatError < 1e-6,
    "S8 seat/jacket anchor failed",
  );

  // 3. Dual handlebar grip & officer stance non-slip check (read-only)
  const plants = [[], []];
  for (let f = 0; f < 393; f++) {
    const a = stopPose(f);
    for (const [i, c] of solve(a).entries()) {
      if (c.ankle[1] === 142 + i * 10) {
        plants[i].push([f, officerX(f) - 1.62 * c.ankle[0]]);
      }
    }
  }
  for (const entries of plants) {
    for (let i = 1; i < entries.length; i++) {
      if (
        entries[i][0] === entries[i - 1][0] + 1 &&
        Math.abs(entries[i][1] - entries[i - 1][1]) > 0.0001
      ) {
        throw new Error("Officer foot slip detected");
      }
    }
  }

  const vehMod = { exports: {} };
  new Function(
    "require",
    "module",
    esbuild.buildSync({
      entryPoints: ["phaseB/vehicle.ts"],
      platform: "node",
      bundle: true,
      write: false,
    }).outputFiles[0].text,
  )(require, vehMod);
  const { ride } = vehMod.exports;

  let maxHandleErr = 0;
  let barCount = 0;
  for (let f = 0; f < 660; f++) {
    const a = rider(f, "dinda", 0);
    const { bars } = ride(Math.max(46, 46 + ((f - 556) * 54) / 49));
    solve(a).forEach(({ wrist, angle }, idx) => {
      const [dx, dy] = turn([0, -13], angle);
      assert(a.arms[idx].handle, "Missing handlebar flag");
      maxHandleErr = Math.max(
        maxHandleErr,
        Math.hypot(wrist[0] + dx - bars[idx][0], wrist[1] + dy - bars[idx][1]),
      );
      barCount++;
    });
  }
  assert(maxHandleErr <= 0.001, "Handlebar grip error exceeded threshold");

  console.log(
    `V2 CHECK OK | Segments: ${count} | S6 Grip Err: ${grip.toExponential(2)} | S8 Seat Err: ${seatError.toExponential(2)} | Handlebar (${barCount} pts) Err: ${maxHandleErr.toExponential(2)}`,
  );

  // 4. Handoff & baseline SHA-256 verification
  const verifyArgs = [path.join(ROOT, "tools", "handoff-verify.cjs")];
  if (isCI) verifyArgs.push("--ci");
  execFileSync(process.execPath, verifyArgs, { stdio: "inherit" });
}

runCheck().catch((err) => {
  console.error("V2 CHECK FAILED:", err);
  process.exit(1);
});
