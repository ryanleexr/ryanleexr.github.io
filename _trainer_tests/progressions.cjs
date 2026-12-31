const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");
const source = ["catalog", "changes", "engine"]
  .map((n) => readFileSync(join(__dirname, "../trainer", n + ".js"), "utf8"))
  .join("\n");
new Function("assert", source + "\n(" + test.toString() + ")()")(assert);
function test() {
  const progressions = catalog.filter((c) => c.track === "Progressions");
  let smooth = 0,
    plain = 0,
    added = 0;
  function cost(hs) {
    return hs.slice(1).reduce((s, h, i) => s + movement(hs[i].ns, h.ns), 0);
  }
  for (const c of progressions)
    for (let key = 0; key < 12; key++) {
      const opts = { key, octave: 0, beats: 2, extensions: "As written" };
      const raw = exercise(c, { ...opts, voicing: 0 }).hs;
      const led = exercise(c, opts).hs;
      plain += cost(raw);
      smooth += cost(led);
      assert.deepEqual(
        led.map((h) => h.label),
        raw.map((h) => h.label),
      );
      for (const extensions of [
        "Off",
        "As written",
        "Core",
        "Extended",
        "Specialist",
      ]) {
        const hs = exercise(c, { ...opts, extensions }).hs;
        for (const [i, h] of hs.entries()) {
          const before = raw[i];
          const msg = c.name + " " + h.label;
          assert.equal(mod(h.ns[0]), mod(before.ns[0]), msg);
          assert.deepEqual(h.ns, sorted(unique(h.ns)), msg);
          if (extensions === "Off") {
            assert(!/[9]|11|13/.test(h.symbol), msg);
            assert(
              h.ns.every((n) => before.ns.some((x) => mod(x - n) === 0)),
              msg,
            );
            assert(!h.color, msg);
            continue;
          }
          assert(
            before.ns.every((n) => h.ns.some((x) => mod(x - n) === 0)),
            msg,
          );
          if (!h.color) {
            assert.equal(pcs(h.ns), pcs(before.ns), msg);
            continue;
          }
          assert(extensions !== "As written");
          added++;
          assert.equal(
            pcs(h.ns),
            pcs(qualities[h.symbol].notes.map((n) => n + h.root)),
            msg,
          );
          assert(
            h.ns.every((n) =>
              scales[h.color.scale].notes.includes(mod(n - h.root)),
            ),
            msg,
          );
        }
      }
    }
  assert(smooth < plain);
  for (const [name, i, expected] of [
    ["Backdoor", 1, "Lydian dominant"],
    ["Substitute dominant", 1, "Lydian dominant"],
    ["Minor primary chords", 2, "Phrygian dominant"],
    ["Pivot to dominant", 3, "Ionian"],
    ["Deceptive", 1, "Mixolydian"],
    ["Major", 0, "Dorian"],
  ]) {
    const c = progressions.find((c) => c.name === name);
    assert.equal(
      exercise(c, { key: 0, octave: 0, extensions: "Extended" }).hs[i].color
        .scale,
      expected,
      name,
    );
  }
  console.log(
    progressions.length,
    "progressions × 12 keys × 5 extension settings;",
    added,
    "added chords",
  );
}
