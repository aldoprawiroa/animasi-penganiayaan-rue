const assert = require("node:assert/strict");

function speaker(i, f) {
  if (i === 1 && f >= 372 && f < 519) return "cop";
  if (i === 4) return f < 222 ? "dinda" : f < 369 ? "friend" : "cop";
  if (i === 5)
    return f < 139
      ? "rui"
      : f < 162
        ? undefined
        : f < 311
          ? "heavy"
          : f < 447
            ? "abil"
            : f < 597
              ? undefined
              : "heavy";
  if (i === 6 && f >= 364) return "cop";
  if (i === 7 && f >= 229 && f < 393) return "known";
  if (i === 8 && f < 178) return "abil";
}

module.exports = (i, f, svg, api) => {
  const who = speaker(i, f);
  assert.deepEqual(
    [...svg.matchAll(/data-speaker="(\w+)"/g)].map((m) => m[1]),
    who ? [who] : [],
    `speaker S${i}/${f}`,
  );
  if (who) {
    const bounds = svg
      .match(/data-safe="([^"]+)"/)[1]
      .split(",")
      .map(Number);
    const [top, bottom] = bounds.map((y) =>
      who === "dinda" ? 197 + 0.73 * y : y,
    );
    assert(top >= 150 && bottom <= 1640, "speech safe area");
    if (i === 8) assert(svg.includes('data-thought="5"'));
    else {
      const x = Number(svg.match(/data-tail="([^"]+)"/)?.[1]);
      assert(
        x > 0 &&
          x < 1080 &&
          (["known", "cop", "abil"].includes(who) ? x > 540 : x < 540),
        "tail " + who + " " + f,
      );
    }
  }
  if (i === 5) {
    const aim = (f >= 176 && f <= 310) || f >= 597;
    assert.equal(
      (svg.match(/data-prop="1"/g) || []).length,
      Number(aim),
      `pistol ${f}`,
    );
    if (aim)
      assert.match(
        svg,
        /translate\((?:10[5-9]|11[0-9]|12[0-9])(?:\.\d+)?,-[\d.]+\) rotate\(0\)"><g data-hand="right" data-view="back" data-pose="grip"[^]*?data-prop="1" transform="translate\(0 -12\)"[^]*?M-10 -31H90/,
      );
    if (f >= 447 && f < 597)
      assert(svg.includes("SEBELUMNYA") && svg.includes("#82dbfa"));
  }
  if (i === 7) {
    assert.equal(
      svg.includes("Teman keponakan \u2014 dulu"),
      f >= 70 && f < 229,
    );
    if (f >= 275 && f < 393) {
      assert(api.stopPose(f).hip[1] < 0);
      assert.match(svg, /data-hand="right" data-view="palm" data-pose="open"/);
    }
  }
  if (i === 1 && f < 310) {
    assert(svg.includes("data-departure"));
    assert(!svg.includes("data-tear"));
  }
  if (i === 8) {
    assert.equal(svg.includes('data-tear="abil"'), f < 382);
    if (f < 178) {
      assert(
        svg.includes("1178) scale(0.71)"),
        `S8 escort bike should be grounded at y=1178 (f=${f})`,
      );
    }
  }
  assert.equal(api.cues.censor5, 831);
  assert.equal(api.cues.censor6, 364);
};
