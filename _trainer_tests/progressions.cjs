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
          assert(
            h.ns.some((n) => mod(n - h.root) === 0),
            msg + " missing root",
          );
          assert.equal(mod(h.ns[0]), mod(before.ns[0]), msg);
          assert.deepEqual(h.ns, sorted(unique(h.ns)), msg);
          if (before.symbol === "m7b5") {
            if (extensions === "Core") assert.equal(h.symbol, "m7b5", msg);
            if (extensions === "Extended")
              assert(["ø9", "ø7add11", "ø11"].includes(h.symbol), msg);
          }
          if (extensions === "Off") {
            assert(!/[9]|11|13/.test(h.symbol), msg);
            assert(
              h.ns.every((n) => before.ns.some((x) => mod(x - n) === 0)),
              msg,
            );
            assert(!h.color, msg);
            continue;
          }
          const limit =
            extensions === "Core"
              ? 1
              : extensions === "Extended"
                ? 2
                : Infinity;
          if (!h.symbol.endsWith("+6")) {
            const sounding = qualities[h.symbol].ds.filter(
              (d) =>
                isTension(d) &&
                h.ns.some((n) => mod(n - h.root) === mod(semitone(d))),
            );
            assert(sounding.length <= limit, msg + " tension limit");
            if (h.color) assert.deepEqual(sounding, h.color.tensions, msg);
          }
          if (!h.color) {
            assert.equal(pcs(h.ns), pcs(before.ns), msg);
            continue;
          }
          assert(extensions !== "As written");
          added++;
          const q = qualities[h.symbol];
          const omitted = q.ds.filter(
            (d) => !h.ns.some((n) => mod(n - h.root) === mod(semitone(d))),
          );
          assert(
            omitted.every((d) => optionalDegrees(q).includes(d)),
            msg + " dropped required tone",
          );
          assert(
            h.ns.every((n) => q.notes.some((t) => mod(n - h.root) === mod(t))),
            msg + " extra tone",
          );
          assert(
            qualities[before.symbol].ds
              .filter((d) => !isTension(d) && d !== "5")
              .every((d) => q.ds.includes(d)),
            msg + " changed structure",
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
  for (const [symbol, scale, expected] of [
    ["13", "Mixolydian", ["1", "3", "b7", "13"]],
    ["m11", "Dorian", ["1", "b3", "b7", "11"]],
    ["maj13", "Ionian", ["1", "3", "7", "13"]],
  ]) {
    assert.deepEqual(colorVoicing(symbol, scale, 1, 1), expected);
  }
  for (const [symbol, scale, total] of [
    ["9#11b13", "Whole tone", 3],
    ["maj9#5#11", "Lydian augmented", 2],
    ["7b9#9#11b13", "Altered", 4],
  ]) {
    const ds = colorVoicing(symbol, scale, Infinity, 3);
    assert.equal(ds.filter(isTension).length, total);
    assert(!ds.includes("5"));
    assert.equal(colorVoicing(symbol, scale, total - 1, 3), undefined);
  }
  for (const tensions of ["1", "2", "3", "Unrestricted"]) {
    for (const c of progressions) {
      const a = exercise(c, {
        key: 0,
        octave: 0,
        beats: 2,
        extensions: "Specialist",
        tensions,
      });
      for (const h of a.hs) {
        if (h.color)
          assert(h.color.tensions.length <= tensionLimit(3, tensions), h.label);
        if (!h.symbol.endsWith("+6") && tensions === "1")
          assert(
            qualities[h.symbol].ds.filter(
              (d) =>
                isTension(d) &&
                h.ns.some((n) => mod(n - h.root) === mod(semitone(d))),
            ).length <= 1,
            h.label,
          );
      }
    }
  }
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
