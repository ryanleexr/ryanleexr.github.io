const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(
      require("node:url").pathToFileURL(
        require("node:path").resolve(__dirname, "../trainer/index.html"),
      ).href,
    );
    await p.evaluate(() => {
      const initial = sets[0];
      const a6 = catalog.filter((c) => c.id === "A6" && defaultConcept(c));
      if (
        !a6.length ||
        a6.some((c) => ["rootless", "guides"].includes(c.style))
      )
        throw Error("A6 default roots");
      for (const [i, id, allowed] of [
        [0, "A1", ["maj", "dim"]],
        [1, "B2", ["Ionian", "Dorian"]],
      ]) {
        const previous = sets[i];
        track = i;
        sets[i] = new Set(
          catalog.filter((c) => c.id === id && allowed.includes(c.name)),
        );
        start();
        const shown = Array.from($("quality").options)
          .slice(1)
          .map((o) => o.value);
        if (
          shown.length !== allowed.length ||
          shown.some((x) => !allowed.includes(x))
        )
          throw Error("Filtered choices " + shown);
        if (!i && $("base").children.length !== 2)
          throw Error("builder choices");
        sets[i] = previous;
      }
      track = 0;
      start();
    });
    await p.evaluate(() => {
      if (
        $("spread").value !== "Open" ||
        sets.some((s) => [...s].some((c) => c.tier === 2))
      )
        throw Error("defaults");
      $("practice").click();
      document.querySelector('summary input[data-level="A1"]').click();
      if ([...draft].some((c) => c.tier === 2))
        throw Error("unexpected specialist");
      document
        .querySelector('strong input[data-level="A1"][data-tier="2"]')
        .click();
      if (![...draft].some((c) => c.tier === 2))
        throw Error("specialist opt in");
      $("drawer").close();
      active = exercise(
        catalog.find((c) => c.symbol === "mMaj9#11"),
        { key: 2, octave: 0, inv: 0, spread: true, beats: 2 },
      );
      start(true);
      finish(true);
      if (
        !$("detail").textContent.includes("A harmonic major") ||
        !$("compare") ||
        active.h.comparison.ns.length !== 4
      )
        throw Error("comparison");
    });
    await p.click("#compare");
    await p.click("[data-scale]");
    await p.evaluate(() => {
      for (const name of Object.keys(scaleUses))
        for (let key = 0; key < 12; key++) {
          const text = scaleExplanation(name, key, scales[name].context);
          if (!text.includes("data-example") || text.includes("NaN"))
            throw Error(name);
        }
      active = exercise(
        catalog.find((c) => c.id === "B4J" && c.name === "Lydian dominant"),
        { key: 2, octave: 0, pattern: "Ascending" },
      );
      start(true);
      finish(true);
      const labels = [...document.querySelectorAll("[data-example]")].map(
        (b) => b.textContent,
      );
      if (labels.join() !== "▶ D7♯11,▶ D♭maj7,▶ Emaj7")
        throw Error(labels.join());
    });
    await p.locator("[data-example]").first().click();
    const base = p.url();
    await p.goto(base + "?level=B4C&key=C&include=B4C%3APhrygian+dominant");
    await p.evaluate(() => {
      if (
        !$("quality").options[1].textContent.includes(
          "Phrygian dominant (Mixo ♭9 ♭13)",
        )
      )
        throw Error("scale dropdown");
      for (const [key, label] of [
        ["Mixolydian b2", "Mixolydian ♭9"],
        ["Mixolydian b6", "Mixolydian ♭13"],
        ["Dorian #4", "Dorian ♯11"],
        ["Locrian ♮2", "Locrian ♮9"],
        ["Lydian #2", "Lydian ♯9"],
      ]) {
        if (
          !scaleLabel(key).startsWith(label) ||
          !scaleAnswer("C " + label, 0, [key]) ||
          !scaleAnswer("C " + key, 0, [key])
        )
          throw Error(scaleLabel(key));
      }
      if (
        !scaleAnswer("C Mixob2b6", 0, ["Phrygian dominant"]) ||
        scaleAnswer("C Mixob9", 0, ["Phrygian dominant"])
      )
        throw Error("Mixo alterations");
      for (const [key, aliases] of Object.entries(scaleAliases)) {
        for (const text of [key, ...aliases, scaleLabel(key)]) {
          if (
            !scaleAnswer("D♭ " + text, 1, [key]) ||
            scaleAnswer("C " + text, 1, [key])
          )
            throw Error(text);
        }
      }
      for (const name of [
        "C Mixo b9 b13",
        "C Mixolydian ♭9 ♭13",
        "C Mixob9b13",
        "C Phrygian dominant",
      ]) {
        start(true);
        $("entry").value = name;
        finish(false);
        if (
          !$("feedback").textContent.includes("Correct") ||
          !$("feedback").textContent.includes("Mixo ♭9 ♭13")
        )
          throw Error(name);
      }
      if (scaleAnswer("C Mixo b9", 0, ["Phrygian dominant"]))
        throw Error("missing b13");
    });
    await p.goto(base);
    await p.goto(
      base +
        "?level=A4J&tiers=extended&include=A4J%3Am9add13&chordMode=Rootless&anchor=Play+root+first",
    );
    await p.evaluate(() => {
      if (
        active.h.symbol !== "m13" ||
        !active.h.omitted.includes("1") ||
        active.events.length !== 2
      )
        throw Error("legacy practice link and anchor");
      if (!practiceLink().includes("chordMode=Rootless"))
        throw Error("mode link");
    });
    await p.goto(base + "?level=A4J&include=A4J%3Am13&chordMode=Complete");
    await p.evaluate(() => {
      if (active.h.ns.length !== 7) throw Error("complete voicing");
    });
    for (const mode of ["Off", "As written"]) {
      await p.goto(
        base +
          "?level=C4J&tiers=all&include=C4J%3AMajor+sixth+target&key=C&extensions=" +
          encodeURIComponent(mode),
      );
      await p.evaluate((mode) => {
        const off = mode === "Off";
        const expected = off ? ["Dm7", "G7", "C6"] : ["Dm9", "G13", "C6"];
        if (active.events.map((e) => e.caption).join() !== expected.join())
          throw Error("chart " + mode);
        if (active.events[0].ns.length !== (off ? 4 : 5))
          throw Error("playback " + mode);
        if (!$("h0").placeholder.includes("ii7")) throw Error("example");
        $("center").value = "C";
        const answers = off ? ["ii7", "G7", "I6"] : ["Dm9", "V13", "C6"];
        answers.forEach((s, i) => ($("h" + i).value = s));
        finish(false);
        if (
          !$("feedback").textContent.includes("Correct") ||
          !$("score").querySelector("svg")
        )
          throw Error("grading " + mode);
      }, mode);
    }
    async function visit(i, id) {
      await p.locator("nav button").nth(i).click();
      const actual = await p.evaluate(() => active.c.id);
      if (actual !== id) throw Error("Expected " + id + " but saw " + actual);
    }
    async function choose(from, to) {
      await p.click("#practice");
      for (const id of [from, to])
        await p.locator('summary input[data-level="' + id + '"]').click();
      await p.click("#apply");
    }
    await p.goto(base);
    await visit(2, "C4J");
    await choose("C4J", "C7");
    await visit(3, "D7");
    await choose("D7", "D8");
    await visit(0, "A8");
    await visit(2, "C7");
    await visit(1, "B8");
    await visit(3, "D8");
    await p.goto(base + "?level=A4C");
    await visit(1, "B4C");
    await visit(3, "D4");
    await choose("D4", "D9");
    await visit(0, "A4C");
    await visit(2, "C8");
    await p.evaluate(() => {
      for (const q of Object.keys(qualities).filter((s) =>
        s.startsWith("dim"),
      )) {
        if (!matches("Ab" + q.replace("dim", "o"), ["Ab" + q])) throw Error(q);
      }
    });
    await p.goto(
      base +
        "?level=C5J&tiers=specialist&include=C5J%3ADescending+diminished&key=F%23",
    );
    await p.evaluate(() => {
      if (
        !matches("Ao7", ["Adim7"]) ||
        !matches("F#o7", ["F#dim7"]) ||
        matches("Ao7", ["Am7b5"])
      )
        throw Error("diminished shorthand");
      const [, , third, last] = active.events;
      if (!last.ns.slice(1).every((n, i) => Math.abs(n - third.ns[i + 1]) <= 2))
        throw Error("upper voice jump");
      if (!$("scope").textContent.includes("Smooth voice leading"))
        throw Error("mode indicator");
      $("center").value = "F#";
      ["Bbm7", "Ao7", "Abm7", "Db7"].forEach((s, i) => ($("h" + i).value = s));
      finish(false);
      if (!$("feedback").textContent.includes("Correct"))
        throw Error("diminished progression");
    });
    await p.goto(base + "?level=C5J&extensions=Extended&key=C");
    await p.evaluate(() => {
      if (
        saved.voicing !== "Smooth voice leading" ||
        saved.extensions !== "Extended"
      )
        throw Error("progression settings");
      const c = catalog.find((c) => c.name === "Backdoor" && c.id === "C5J");
      sets[track] = new Set([c]);
      start();
      if (active.hs[1].color.scale !== "Lydian dominant")
        throw Error("backdoor");
    });
    await p.click("#reveal");
    await p.click("#originalHarmony");
    await p.click("#settings");
    await p.selectOption("#voicing", "As written");
    await p.selectOption("#extensions", "Specialist");
    await p.click("#options details summary");
    await p.selectOption("#tensions", "1");
    await p.click("#save");
    const link = await p.evaluate(() => practiceLink());
    await p.goto(link);
    await p.evaluate(() => {
      if (
        saved.voicing !== "As written" ||
        saved.extensions !== "Specialist" ||
        saved.tensions !== "1" ||
        active.hs.some((h) => h.color?.tensions.length > 1) ||
        active.c.name !== "Backdoor"
      )
        throw Error("progression link");
      $("center").value = "C";
      active.hs.forEach((h, i) => ($("h" + i).value = h.label));
      finish(false);
      if (!$("feedback").textContent.includes("Correct"))
        throw Error("extended answer");
    });
    await p.goto(base);
    await p.goto(base + "?level=A5J&tiers=core&bpm=80&key=F%23&spread=Close");
    const custom = await p.evaluate(() => {
      if (
        active.c.id !== "A5J" ||
        active.c.tier !== 0 ||
        $("tempo").value !== "80" ||
        saved.key !== "F#" ||
        saved.spread !== "Close"
      )
        throw Error("link defaults");
      sets[0] = new Set(
        catalog.filter((c) => ["aug", "7#9#5"].includes(c.symbol) && !c.style),
      );
      return practiceLink();
    });
    await p.goto(custom);
    await p.evaluate(() => {
      if (
        sets[0].size !== 2 ||
        ![...sets[0]].every((c) => ["aug", "7#9#5"].includes(c.symbol))
      )
        throw Error("custom link");
    });
    await p.goto(base + "?level=C5J&length=8&bpm=-10");
    await p.evaluate(() => {
      if (track !== 2 || !active.hs || $("tempo").value !== "96")
        throw Error("link fallback");
    });
    await p.goto(base);
    for (let i = 0; i < 4; i++) {
      await p.locator("nav button").nth(i).click();
      console.log(await p.textContent("#scope"));
      await p.click("#practice");
      await p.locator("#filter input").first().check();
      await p.locator('#filter input[data-tier="2"]').check();
      await p.click("#apply");
      await p.click("#play");
      await p.click("#reveal");
      await p.click("#next");
    }
    await p.locator("nav button").nth(2).click();
    await p.click("#settings");
    await p.selectOption("#analysis", "Include segments");
    await p.click("#save");
    await p.click("#add");
    await p.click("#play");
    await p.click("#reveal");
    console.log(
      await p.evaluate(() => {
        let errs = [],
          count = 0;
        for (const c of catalog) {
          try {
            active = exercise(c, {
              key: 1,
              octave: 0,
              inv: 0,
              beats: 2,
              pattern: "Ascending",
            });
            start(true);
            if (active.hs) {
              $("center").value = note(active.root);
              $("mode").value = c.minor ? "minor" : "major";
              tags = active.c.tags;
              active.extras?.forEach((x, i) => ($("extra" + i).value = x));
              active.hs.forEach((h, i) => ($("h" + i).value = h.label));
            } else $("entry").value = active.answer;
            finish(false);
            if (c.symbol && !$("compare")) throw Error("Missing comparison");
            if (
              !$("score").querySelector("svg") ||
              !$("feedback").textContent.includes("Correct")
            )
              throw Error("failed " + active.answer);
            count++;
          } catch (e) {
            errs.push([c.name, e.message]);
          }
        }
        if (errs.length) throw Error(JSON.stringify(errs.slice(0, 6)));
        return count;
      }),
    );
    await p.evaluate(() => {
      function assert(x, msg) {
        if (!x) throw Error(msg);
      }
      function load(name, id = "A4J", inv = 0) {
        const c = catalog.find((c) => c.name === name && c.id === id);
        active = exercise(c, {
          key: 0,
          octave: 0,
          inv,
          beats: 2,
          pattern: "Ascending",
        });
        start(true);
      }
      function check(answer, expected = true) {
        $("entry").value = answer;
        finish(false);
        assert(
          $("feedback").textContent.includes("Correct") === expected,
          answer,
        );
      }
      for (const [raw, display] of [
        ["aug", "+"],
        ["7#5", "+7"],
        ["maj7#5", "+maj7"],
        ["7b9#5", "+7b9"],
        ["maj9#5#11", "+maj9#11"],
      ]) {
        assert(chordNotation(raw) === display, raw);
        assert(matches("C" + display, ["C" + raw]), display);
      }
      assert(matches("C7+", ["C7#5"]), "suffix");
      assert(!matches("C7", ["C+7"]), "plain dominant");
      active = exercise(
        catalog.find((c) => c.symbol === "maj9#5"),
        { key: 11, octave: 0, inv: 0, spread: true, beats: 2 },
      );
      start(true);
      finish(true);
      assert(
        $("compare").textContent.includes("Bmaj9 → B+maj9"),
        "B augmented major ninth",
      );
      $("compare").click();
      load("7#5", "A2");
      $("quality").value = "+7";
      document.querySelector(".chips button").click();
      assert($("entry").value === "C+7", "augmented menu");
      check("C+7");
      assert($("feedback").textContent.includes("C+7"), "augmented feedback");
      for (const [answer, symbol] of [
        ["CM", "C"],
        ["CM7", "Cmaj7"],
        ["C#M9", "C#maj9"],
        ["CmM7", "CmMaj7"],
        ["CM13#11", "Cmaj13#11"],
        ["C+M7", "C+maj7"],
        ["IM7", "Cmaj7"],
      ])
        assert(chordAnswer(answer, [symbol], 0), answer);
      assert(!matches("Cm7", ["CM7"]), "minor case");
      const omit = (symbol, ds, typed, expected = true) => {
        const c = catalog.find((x) => !x.style && x.symbol === symbol);
        active = exercise(c, {
          key: 0,
          octave: 0,
          inv: 0,
          beats: 2,
          chordMode: "Complete",
        });
        active.h.ns = active.h.ns.filter((n) => !ds.includes(mod(n)));
        active.events[0].ns = active.h.ns;
        active.alts = alternatives(active.h);
        start(true);
        check(typed, expected);
      };
      omit("7#11", [7], "C7b5");
      omit("7#11", [], "C7b5", false);
      omit("7b5", [], "C7#11");
      omit("7#9b13", [7], "C+7#9");
      omit("7#9b13", [], "C+7#9", false);
      omit("maj7#11", [7], "CM7b5");
      omit("m13", [5], "Cm9add13");
      omit("m13", [5], "Cm13(no11)");
      omit("m13", [], "Cm13(no11)", false);
      omit("m13", [], "Cm9add13", false);
      omit("ø11", [2], "Cø7add11");
      omit("m13", [5, 7], "Cm9add13");
      load("6", "A3");
      check("Am7/C");
      load("maj9 · rootless", "A6");
      check("Em7");
      load("maj9 · rootless", "A6");
      check("F7", false);
      load("Lydian dominant", "B4J");
      check("C Mixo#11");
      load("7b9#11", "A5J");
      document.querySelector(".chips button").click();
      for (const x of ["7", "b9", "#11"])
        Array.from(document.querySelectorAll(".builder button"))
          .find((b) => b.textContent === pretty(x))
          .click();
      assert($("entry").value === "C7b9#11", "builder");
      assert(!document.getElementById("notation"), "no notation switch");
      assert(chordAnswer("ii7", ["Fm7"], 3), "relative minor seventh");
      assert(!chordAnswer("II7", ["Fm7"], 3), "Roman case");
      assert(chordAnswer("iiø7", ["Dm7b5"], 0), "half diminished");
      assert(chordAnswer("viio7", ["Bdim7"], 0), "diminished");
      assert(chordAnswer("I/III", ["C/E"], 0), "slash bass");
      assert(chordAnswer("bII7", ["Db7"], 0), "flat second");
      assert(chordAnswer("V7/ii", ["A7"], 0), "applied dominant");
      load("maj9", "A4J");
      check("Imaj9");
      load("Substitute dominant", "C5J");
      $("center").value = "C";
      ["ii7", "subV7/I", "Cmaj7"].forEach((x, i) => ($("h" + i).value = x));
      tags = active.c.tags;
      finish(false);
      assert($("feedback").textContent.includes("Correct"), "numerals");
    });
    await p.setViewportSize({ width: 380, height: 840 });
    await p.click("#next");
    if (await p.evaluate(() => document.body.scrollWidth > innerWidth))
      throw Error("Mobile overflow");
    if (errors.length) throw Error(errors.join(" "));
  } finally {
    await b.close();
  }
})();
