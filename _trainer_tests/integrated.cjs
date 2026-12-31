const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");
const source = ["catalog", "changes", "engine"]
  .map((n) => readFileSync(join(__dirname, "../trainer", n + ".js"), "utf8"))
  .join("\n");
new Function("assert", source + "\n(" + test.toString() + ")()")(assert);
function test() {
  const entries = catalog.filter((c) => c.track === "Integrated" && c.chords);
  const cost = (hs) =>
    hs.slice(1).reduce((sum, h, i) => sum + movement(hs[i].ns, h.ns), 0);
  let before = 0,
    after = 0;
  for (const c of entries)
    for (let key = 0; key < 12; key++) {
      const options = { key, octave: 0, beats: 2 };
      const raw = exercise(c, { ...options, voicing: 0 });
      const smooth = exercise(c, { ...options, voicing: 1 });
      before += cost(raw.hs);
      after += cost(smooth.hs);
      for (const [i, h] of smooth.hs.entries()) {
        assert.equal(pcs(h.ns), pcs(raw.hs[i].ns), c.name);
        assert.equal(mod(h.ns[0]), mod(raw.hs[i].ns[0]), c.name);
      }
      for (const a of [smooth, exercise(c, { ...options, voicing: 2 })]) {
        let i = -1;
        const lines = [];
        for (const e of a.events) {
          if (e.caption) lines[++i] = [];
          const top = e.ns.at(-1);
          if (c.task !== "implied")
            assert(a.hs[i].ns.every((n) => e.ns.includes(n)));
          if (c.task === "outer" || c.task === "exact") {
            const expected = c.task === "outer" ? [e.ns[0], top] : e.ns;
            assert.equal(expected.map(pitch).join(" "), a.extras[i]);
          }
          if (c.task === "scales")
            assert(scales[a.extras[i]].notes.includes(mod(top - a.hs[i].root)));
          lines[i].push(top);
        }
        if (c.task === "overlay")
          assert.deepEqual(
            lines.map((line) => line.map(note).join(" ")),
            a.extras,
          );
        if (c.task === "implied")
          lines.forEach((line, i) => assert.equal(pcs(line), pcs(a.hs[i].ns)));
      }
    }
  assert(after < before);
  console.log(
    entries.length,
    "integrated templates across 12 centers. Movement score",
    Math.round(before),
    "to",
    Math.round(after),
  );
}
