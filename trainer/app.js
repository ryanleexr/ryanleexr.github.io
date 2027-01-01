const tiers = ["Core", "Extended", "Specialist"],
  tracks = ["Chords", "Scales", "Progressions", "Integrated"];
const opts = (a) => a.map((x) => "<option>" + x + "</option>").join("");
const select = (id, a) => '<select id="' + id + '">' + opts(a) + "</select>";
function displayAliases(name) {
  const seen = new Set([scaleKey(name)]);
  return (scaleAliases[name] || []).map(scaleDisplayName).filter((alias) => {
    const key = scaleKey(alias);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function scaleLabel(name, full = false) {
  const aliases = displayAliases(name);
  return pretty(
    scaleDisplayName(name) +
      (aliases.length
        ? " (" + (full ? aliases.join(", ") : aliases[0]) + ")"
        : ""),
  );
}
function scaleOptions(id, items) {
  const el = $(id);
  for (const option of el.options) {
    const name = option.value;
    if (!items[name]) continue;
    option.value = name;
    option.textContent = scaleLabel(name);
  }
}
function scaleKey(name) {
  return scaleDisplayName(
    name
      .trim()
      .toLowerCase()
      .replace(/natural\s+(?=\d)/g, "♮")
      .replace(/^(locrian|phrygian)\s*([26])$/, "$1♮$2"),
  )
    .replaceAll("♭", "b")
    .replaceAll("♯", "#")
    .replaceAll("♮", "")
    .replaceAll("natural ", "")
    .replaceAll("mixolydian", "mixo")
    .replace(/[\s(),–-]/g, "")
    .replace(/scale$/, "");
}
function scaleAnswer(input, root, names) {
  const value = input.trim().replaceAll("♭", "b").replaceAll("♯", "#");
  if (!/^[A-G]/i.test(value)) return false;
  const [tonic, text] = parseNote(value);
  if (tonic !== mod(root)) return false;
  return names.some((n) =>
    [n, ...(scaleAliases[n] || []), scaleLabel(n), scaleLabel(n, true)].some(
      (alias) => scaleKey(alias) === scaleKey(text),
    ),
  );
}
function rootlessDrill(c) {
  return ["rootless", "guides"].includes(c.style);
}
function defaultConcept(c) {
  return c.tier < 2 && !rootlessDrill(c);
}
const defaults = ["A4J", "B4J", "C4J", "D4"];
const sets = defaults.map(
  (id) => new Set(catalog.filter((c) => c.id === id && defaultConcept(c))),
);
// Visiting a tab is passive. Only an applied selection or a shared link
// pins that track's exact concepts for this page session.
const customized = new Set();
let branch = "J";
function applySelection(selection) {
  sets[track] = selection;
  customized.add(track);
  const id = [...selection].at(-1).id;
  const [, number, suffix] = id.match(/^.(\d+)([CJ]?)$/);
  if (suffix) branch = suffix;
  for (const [i, initial] of defaults.entries()) {
    if (customized.has(i)) continue;
    const prefix = initial[0];
    const level =
      prefix + (prefix === "D" ? number : Math.min(8, Number(number)));
    const target = catalog.some((c) => c.id === level) ? level : level + branch;
    const matches = catalog.filter((c) => c.id === target && defaultConcept(c));
    if (matches.length) sets[i] = new Set(matches);
  }
}
let track = 0,
  active,
  round = 0,
  total = 0,
  correct = 0,
  draft,
  tags = [],
  answered = false,
  rootChoice = "";
function setting(id, label, items, advanced = false) {
  $(advanced ? "advanced" : "controls").insertAdjacentHTML(
    "beforeend",
    "<label>" + label + select(id, items) + "</label>",
  );
}
setting("key", "Root / center", ["Random", ...names]);
setting("chordMode", "Chord voicing", ["Complete", "Practical", "Rootless"]);
$("chordMode").value = "Practical";
$("chordMode")
  .closest("label")
  .insertAdjacentHTML(
    "afterend",
    "<small>Isolated chords only. Practical varies optional fifths, ninths and elevenths. Rootless also drops the root on four-note and larger chords. Triads and dedicated voicing drills keep their structure.</small>",
  );
setting("beats", "Beats per chord", [2, 1, 4, 0.5]);
setting("sound", "Sound", ["Keys", "Triangle", "Pure"]);
setting("pattern", "Scale pattern", [
  "Ascending",
  "Descending",
  "Thirds",
  "Shuffle",
  "Motif",
  "Enclosure",
]);
setting("over", "Scale backing", ["None", "Chord"]);
setting("rhythm", "Phrase rhythm", ["Straight", "Swing", "Varied"], true);
setting("length", "Progression length", ["Any", 2, 3, 4, 5, 6, 7, 8]);
setting("extensions", "Progression extensions", [
  "Off",
  "As written",
  "Core",
  "Extended",
  "Specialist",
]);
setting(
  "tensions",
  "Maximum simultaneous tensions (progressions)",
  ["Automatic", "1", "2", "3", "Unrestricted"],
  true,
);
setting("reference", "Roman I for isolated chords", names, true);
setting("analysis", "Progression answer", [
  "Chords + center",
  "Include segments",
]);
setting(
  "inv",
  "Chord inversion",
  ["Root position", "Random", "First", "Second"],
  true,
);
setting("spread", "Chord spacing", ["Close", "Open"], true);
$("spread").value = "Open";
setting("octave", "Register", [0, -1, 1], true);
setting("attack", "Attack", ["Block", "Rolled"], true);
setting("tuning", "Concert A (Hz)", [440, 442, 432, 415], true);
setting(
  "anchor",
  "Rootless reference",
  ["None", "Play root first", "ii–V into root"],
  true,
);
setting("voicing", "Progression & Integrated voicings", [
  "As written",
  "Smooth voice leading",
  "Omit seventh-chord roots",
]);
$("voicing").selectedIndex = 1;
$("extensions")
  .closest("label")
  .insertAdjacentHTML(
    "afterend",
    "<small>Off removes 9ths, 11ths and 13ths, including alterations. As written keeps the original chords. Core allows one tension, including 9, 11 or 13. Extended allows two and adds common alterations. Specialist has no cap. Override the limit in Advanced settings.</small>",
  );
setting(
  "transcribe",
  "Isolated chords",
  ["Name only", "Name + exact pitches"],
  true,
);
setting("limit", "Replays", ["Unlimited", "One listen"], true);
let saved = {};
const controls = [...$("options").querySelectorAll("select")];
function snapshot() {
  return Object.fromEntries(controls.map((e) => [e.id, e.value]));
}
saved = snapshot();
function pool(set) {
  return [...set].filter(
    (c) =>
      !c.chords ||
      $("length").value === "Any" ||
      c.chords.length === +$("length").value,
  );
}
$("settings").onclick = () => $("options").showModal();
$("options").onclose = () =>
  controls.forEach((el) => (el.value = saved[el.id]));
$("save").onclick = () => {
  if (!pool(sets[track]).length)
    return alert(
      "No selected progressions have that length. Choose Any or expand the practice set.",
    );
  const reset = controls.some(
    (e) =>
      !["sound", "attack", "tuning"].includes(e.id) && saved[e.id] !== e.value,
  );
  saved = snapshot();
  $("options").close();
  if (reset) start();
};
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
function subset() {
  return catalog.filter((c) => c.track === tracks[track]);
}
function refresh() {
  for (const el of $("drawer").querySelectorAll("input")) {
    const matching = subset().filter((c) =>
      el.dataset.index != null
        ? c.index === +el.dataset.index
        : (!el.dataset.level || el.dataset.level === c.id) &&
          (!el.dataset.tier || +el.dataset.tier === c.tier),
    );
    const levelToggle = el.dataset.index == null && el.dataset.tier == null;
    const defaults = levelToggle
      ? matching.filter(defaultConcept)
      : el.dataset.index == null
        ? matching.filter((c) => !rootlessDrill(c))
        : matching;
    el.checked = defaults.length > 0 && defaults.every((c) => draft.has(c));
    el.indeterminate = !el.checked && matching.some((c) => draft.has(c));
    el.onchange = () => {
      (el.checked ? defaults : matching).forEach((c) =>
        el.checked ? draft.add(c) : draft.delete(c),
      );
      refresh();
    };
  }
  $("count").textContent =
    draft.size + " selected · " + pool(draft).length + " eligible";
  $("apply").disabled = !draft.size;
}
$("practice").onclick = () => {
  draft = new Set(sets[track]);
  $("filter").innerHTML =
    '<label><input type="checkbox"> All levels</label> ' +
    tiers
      .map(
        (t, i) =>
          '<label><input type="checkbox" data-tier="' +
          i +
          '">' +
          t +
          "</label>",
      )
      .join(" ");
  $("library").innerHTML = unique(subset().map((c) => c.id))
    .map((id) => {
      const cs = subset().filter((c) => c.id === id);
      return (
        "<details " +
        (cs.some((c) => draft.has(c)) ? "open" : "") +
        '><summary><input type="checkbox" data-level="' +
        id +
        '"> ' +
        id +
        " · " +
        cs[0].title +
        "</summary>" +
        (id === "A6"
          ? "<small>Select rootless and guide-tone drills individually to include them.</small>"
          : "") +
        tiers
          .map((t, i) => {
            const group = cs.filter((c) => c.tier === i);
            return group.length
              ? '<strong><input type="checkbox" data-level="' +
                  id +
                  '" data-tier="' +
                  i +
                  '">' +
                  t +
                  "</strong>" +
                  group
                    .map(
                      (c) =>
                        '<label><input type="checkbox" data-index="' +
                        c.index +
                        '">' +
                        pretty(
                          c.style === "guides"
                            ? "Dominant guide tones"
                            : c.style === "no5"
                              ? c.symbol + " · shell (no 5)"
                              : c.symbol
                                ? chordNotation(c.name)
                                : c.id.startsWith("B")
                                  ? scaleDisplayName(c.name)
                                  : c.name,
                        ) +
                        "</label>",
                    )
                    .join("")
              : "";
          })
          .join("") +
        "</details>"
      );
    })
    .join("");
  refresh();
  $("drawer").showModal();
  $("drawer").scrollTop = 0;
};
$("apply").onclick = () => {
  if (!pool(draft).length) {
    $("length").value = "Any";
    saved.length = "Any";
  }
  if (
    draft.size !== sets[track].size ||
    [...draft].some((c) => !sets[track].has(c))
  )
    applySelection(draft);
  $("drawer").close();
  start();
};
tracks.forEach((t, i) => {
  const b = document.createElement("button");
  b.textContent = t;
  b.onclick = () => {
    if (i === track) return;
    track = i;
    if (!pool(sets[i]).length) {
      $("length").value = "Any";
      saved.length = "Any";
    }
    start();
  };
  $("tracks").append(b);
});
$("wave").innerHTML = Array.from(
  { length: 132 },
  (_, i) =>
    '<i style="height:' +
    Math.round(
      8 +
        Math.pow(Math.sin(i * 0.087), 2) *
          Math.pow(Math.cos(i * 0.134), 2) *
          69 +
        Math.abs(Math.sin(i * 9.65)) * 17,
    ) +
    '%"></i>',
).join("");
function start(retry = false) {
  stopAudio();
  if (!retry) {
    const choices = pool(sets[track]);
    const c = pick(
      choices.length > 1 ? choices.filter((c) => c !== active?.c) : choices,
    );
    active = exercise(c, {
      chordMode: $("chordMode").value,
      voicing: $("voicing").selectedIndex,
      extensions: $("extensions").value,
      tensions: $("tensions").value,
      key: $("key").selectedIndex
        ? $("key").selectedIndex - 1
        : pick(names.map((_, i) => i)),
      beats: +$("beats").value,
      octave: +$("octave").value,
      pattern: $("pattern").value,
      over: $("over").selectedIndex,
      spread: $("spread").selectedIndex,
      inv: [
        0,
        Math.floor(Math.random() * (qualities[c.symbol]?.notes.length || 3)),
        1,
        2,
      ][$("inv").selectedIndex],
    });
    if ($("rhythm").selectedIndex && active.events.length > 1) {
      for (let i = 0; i < active.events.length - 1; i += 2) {
        const pair = active.events.slice(i, i + 2),
          length = pair[0].beats + pair[1].beats;
        const fraction =
          $("rhythm").selectedIndex === 1 ? 2 / 3 : pick([0.25, 0.5, 0.75]);
        pair[0].beats = length * fraction;
        pair[1].beats = length * (1 - fraction);
      }
    }
    if (
      $("anchor").selectedIndex &&
      ["rootless", "guides"].includes(active.h?.style)
    ) {
      const r = active.h.root;
      if ($("anchor").selectedIndex === 1)
        active.events.unshift({ ns: [r - 12], beats: 1 });
      else
        active.events.unshift(
          ...["Dm7", "G7"].map((token) => ({ ...realize(token, r), beats: 1 })),
        );
    }
    round++;
  }
  answered = false;
  tags = [];
  rootChoice = "";
  Array.from($("tracks").children).forEach((b, i) =>
    b.classList.toggle("active", track === i),
  );
  const ids = unique([...sets[track]].map((c) => c.id));
  $("scope").textContent =
    ids.length === 1
      ? ids[0] + " · " + active.c.title
      : "Custom practice · " + ids.length + " levels";
  if (
    active.h &&
    !active.c.style &&
    ["A1", "A2", "A3", "A4J", "A5J"].includes(active.c.id)
  )
    $("scope").textContent += " · " + $("chordMode").value;
  $("counter").textContent = "Exercise " + String(round).padStart(2, "0");
  $("solution").hidden = true;
  $("response").hidden = false;
  $("play").disabled = false;
  $("playHint").textContent =
    ["rootless", "guides"].includes(active.h?.style) &&
    $("anchor").selectedIndex
      ? "Identify the last voicing"
      : "Space to play";
  $("prompt").textContent = {
    Chord: "Name the chord",
    Scale: "Name the scale",
    Progression: "Identify the changes",
  }[active.kind];
  const enabled = pool(sets[tracks.indexOf(active.c.track)]);
  const symbols = unique(enabled.filter((c) => c.symbol).map((c) => c.symbol));
  const f = $("fields");
  if (active.hs) {
    $("scope").textContent +=
      " · " +
      ($("voicing").selectedIndex === 2 && active.c.task === "implied"
        ? "Smooth arpeggios"
        : $("voicing").value);
    if (active.c.track === "Progressions")
      $("scope").textContent +=
        " · Extensions " + $("extensions").value.toLowerCase();
    f.innerHTML =
      '<small>Home or starting center</small><div class="row">' +
      select("center", ["Key…", ...names]) +
      select("mode", ["major", "minor"]) +
      '</div><div class="answers">' +
      active.hs
        .map(
          (h, i) =>
            "<label>Chord " +
            (i + 1) +
            '<input autocomplete="off" placeholder="e.g. Dm7 or ii7" id="h' +
            i +
            '"></label>',
        )
        .join("") +
      '</div><small>Include slash bass notes. For augmented sixths use It+6, Fr+6, Ger+6 or Swiss+6.</small><div id="segments"></div>';
    f.querySelectorAll("small")[1].textContent =
      "Mix chord symbols and Roman numerals freely. Use the starting center and major-scale degrees, e.g. Dm7 or ii7 in C. Include slash bass notes (C/E or I/III). Applied labels such as V7/ii also work.";
    if (active.comparison)
      f.insertAdjacentHTML(
        "afterbegin",
        "<p>One chord differs from this chart. Enter what you hear.</p><b>" +
          active.comparison.map(chordNotation).join(" → ") +
          "</b>",
      );
    if (active.extras?.length) {
      const task = active.c.task;
      const label = {
        scales: "Scale per chord, without tonic",
        outer: "Bass and soprano with octaves, e.g. C3 E5",
        exact: "All pitches low to high, e.g. C3 E3 G3 E4",
        overlay: "Upper notes in order, e.g. D F A",
      }[task];
      f.insertAdjacentHTML(
        "beforeend",
        "<p>" +
          label +
          '</p><div class="answers">' +
          active.extras
            .map(
              (_, i) =>
                "<label>" +
                (i + 1) +
                (task === "scales"
                  ? select("extra" + i, [
                      "Scale…",
                      ...unique(
                        enabled
                          .filter((c) => c.task === "scales")
                          .flatMap((c) => c.scaleList),
                      ).sort(),
                    ])
                  : '<input id="extra' + i + '">') +
                "</label>",
            )
            .join("") +
          "</div>",
      );
    }
    if (active.c.task === "scales")
      active.extras.forEach((_, i) => scaleOptions("extra" + i, scales));
    if (active.c.task === "implied")
      $("prompt").textContent = "Infer the arpeggiated changes";
    if ($("analysis").selectedIndex) segments();
  } else {
    f.innerHTML =
      '<div class="chips">' +
      names.map((n) => "<button>" + pretty(n) + "</button>").join("") +
      '</div><div class="row"><input id="entry" autocomplete="off" aria-label="Answer" placeholder="' +
      (active.h
        ? "e.g. " + note($("reference").selectedIndex + 2) + "m7 or ii7"
        : "Tonic and scale, e.g. C Dorian") +
      '">' +
      select("quality", [
        "Choose " + (active.h ? "quality" : "scale") + "…",
        ...(active.h
          ? symbols.map(chordNotation)
          : unique(enabled.flatMap(scaleChoices)).sort()),
      ]) +
      "</div><small>" +
      (active.h
        ? "Roman I = " +
          $("reference").value +
          " (change in Advanced settings). Use the implied root for rootless chords. For layers, enter D over C7. For classical predominants, enter the key and type, e.g. C N6."
        : "Choose the tonal center and collection. For a side-slip, identify the home scale.") +
      "</small>";
    if (!active.h) scaleOptions("quality", scales);
    if (active.h) {
      f.insertAdjacentHTML(
        "beforeend",
        '<details><summary>Build a chord</summary><div class="builder" id="base"></div><div class="builder" id="alter"></div><small>Choose a root above. Add alterations in any order.</small></details>',
      );
      const groups = new Map();
      for (const symbol of symbols) {
        const suffix = symbol.match(/(?:b9|#9|#11|b13)+$/)?.[0] || "";
        const prefix = symbol.slice(0, symbol.length - suffix.length);
        const base = qualities[prefix] ? prefix : symbol;
        if (!groups.has(base)) groups.set(base, []);
        groups.get(base).push({
          symbol,
          tones: symbol.slice(base.length).match(/b9|#9|#11|b13/g) || [],
        });
      }
      function renderChoices(base, selected = []) {
        const variants = groups.get(base);
        const matches = variants.filter((v) =>
          selected.every((t) => v.tones.includes(t)),
        );
        const exact = matches.find((v) => v.tones.length === selected.length);
        $("quality").selectedIndex = 0;
        if (exact) $("quality").value = chordNotation(exact.symbol);
        update();
        $("alter").replaceChildren();
        for (const tone of unique(matches.flatMap((v) => v.tones))) {
          const b = document.createElement("button");
          b.textContent = pretty(tone);
          const on = selected.includes(tone);
          b.classList.toggle("active", on);
          b.onclick = () =>
            renderChoices(
              base,
              on ? selected.filter((x) => x !== tone) : [...selected, tone],
            );
          $("alter").append(b);
        }
      }
      for (const [base, variants] of groups) {
        const b = document.createElement("button");
        b.textContent = pretty(
          chordNotation(variants.length === 1 ? variants[0].symbol : base),
        );
        b.onclick = () => {
          for (const other of $("base").children)
            other.classList.toggle("active", other === b);
          renderChoices(base, variants.length === 1 ? variants[0].tones : []);
        };
        $("base").append(b);
      }
      if ($("transcribe").selectedIndex)
        f.insertAdjacentHTML(
          "beforeend",
          '<div class="row"><input id="pitches" placeholder="Low to high, e.g. C3 E3 G3"></div>',
        );
    }
    const update = () => {
      const q = $("quality").selectedIndex ? $("quality").value : "";
      $("entry").value =
        rootChoice +
        (active.h && !/\+6|N6/.test(q) ? "" : " ") +
        (active.h ? q : scaleDisplayName(q));
    };
    f.querySelectorAll(".chips button").forEach(
      (b, i) =>
        (b.onclick = () => {
          rootChoice = names[i];
          f.querySelectorAll(".chips button").forEach((x) =>
            x.classList.toggle("active", x === b),
          );
          update();
        }),
    );
    $("quality").onchange = () => {
      if (!rootChoice && /^[A-G]/i.test($("entry").value))
        rootChoice = note(parseNote($("entry").value)[0]);
      update();
    };
  }
}
function segments() {
  const positions = active.hs.map((_, i) => i + 1);
  $("segments").innerHTML =
    '<h3>Functional analysis</h3><small>Tag the whole phrase and any nested cadences. Ranges may overlap.</small><div class="segment">From ' +
    select("from", positions) +
    " to " +
    select("to", positions) +
    select("family", Object.keys(families)) +
    '<select id="variant"></select><button id="add">+ Tag</button></div><div id="tagList"></div>';
  $("to").value = positions.length;
  $("family").onchange = () =>
    ($("variant").innerHTML = opts(
      unique(
        catalog
          .flatMap((c) => c.tags || [])
          .filter((t) => t[2] === $("family").value)
          .map((t) => t[3]),
      ),
    ));
  $("family").onchange();
  function show() {
    $("tagList").innerHTML = tags
      .map((t) => "<button>" + t[0] + "–" + t[1] + " · " + t[3] + " ×</button>")
      .join("");
    Array.from($("tagList").children).forEach(
      (b, i) =>
        (b.onclick = () => {
          tags.splice(i, 1);
          show();
        }),
    );
  }
  $("add").onclick = () => {
    const tag = [
      +$("from").value,
      +$("to").value,
      $("family").value,
      $("variant").value,
    ];
    if (tag[0] < tag[1] && !tags.some((t) => String(t) === String(tag)))
      tags.push(tag);
    show();
  };
}
function normalize(s) {
  return s
    .trim()
    .replaceAll("♭", "b")
    .replaceAll("♯", "#")
    .replaceAll("Δ", "maj")
    .replaceAll("°", "dim")
    .replace(/(^| over )([A-G][#b]?)o(?=\d|maj|add|$|\/| over )/gi, "$1$2dim")
    .replace(/ø7?(?!\d)/g, "m7b5")
    .replace(/−|^([A-G][b#]?)-/g, "$1m")
    .replace(/M(?=\d|$|[(/]| over )/g, "maj")

    .replace(/major$/i, "maj")
    .replace(/minor$/i, "m")
    .replace(/min(?=\d)/gi, "m")
    .replace(
      /(^|\/| over )([a-gA-G][b#]?)/g,
      (_, pre, n) => pre + note(parseNote(n)[0]),
    )
    .toLowerCase()
    .replace(/[\s(),]/g, "")
    .replace(/(maj7|maj9|7b9|7#9|7|9)(?:#5|aug|\+)/g, "+$1")
    .replace(/aug(?![a-z])/g, "+")
    .replace(/m#5/g, "m+")
    .replace(/^([a-g][#b]?)maj$/, "$1")
    .replace("mixolydian#11", "lydiandominant")
    .replace("mixo#11", "lydiandominant")
    .replace("superlocrian", "altered")
    .replace("phrygian♮6", "dorianb2")
    .replaceAll("♮", "");
}
function matches(s, choices) {
  return choices.some((x) => normalize(x) === normalize(s));
}
// Accept either spelling in each chord field. Keep Roman case meaningful
// until the degree has been translated to an absolute root and quality.
function romanNorm(value) {
  return chordNotation(
    value
      .trim()
      .replaceAll("♭", "b")
      .replaceAll("♯", "#")
      .replaceAll("dim", "°")
      .replace(/([iv])o(?=\d|maj|add|$|\/)/gi, "$1°")
      .replaceAll("Δ", "maj")
      .replace(/M(?=\d|$|[(/])/g, "maj")
      .replace(/\s/g, ""),
  );
}
function romanRoot(text, home) {
  const parts = text.match(
    /^([b#]*)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(?![ivIV])(.*)$/,
  );
  if (!parts) return null;
  const [, acc, degree, rest] = parts;
  const offset =
    degrees.indexOf(degree.toUpperCase()) +
    [...acc].reduce((n, a) => n + (a === "#" ? 1 : -1), 0);
  return {
    root: note(home + offset),
    offset,
    minor: degree === degree.toLowerCase(),
    rest,
  };
}
function romanChord(text, home) {
  const [head, ...layers] = text
    .trim()
    .replaceAll("♭", "b")
    .replaceAll("♯", "#")
    .split(/\s+over\s+/i);
  if (layers.length)
    return [head, ...layers]
      .map((x) => romanChord(x, home) || x)
      .join(" over ");
  const [body, target] = head.replace(/\s/g, "").split(/\/(?=[b#]*[iIvV])/);
  const bass = target && romanRoot(target, home);
  if (target && (!bass || bass.rest)) return null;
  const substitute = body.startsWith("subV");
  const parsed = romanRoot(substitute ? body.slice(3) : body, home);
  if (!parsed) return null;
  let { root, minor, rest } = parsed;
  if (substitute) root = note(home + 1 + (bass?.offset || 0));
  else if (bass && /^V(7|9|11|13)/.test(body))
    root = note(home + bass.offset + 7);
  else if (bass && /^vii(°|o|dim)/.test(body))
    root = note(home + bass.offset + 11);
  else if (bass) rest += "/" + bass.root;
  if (minor && !/^(?:dim|o|°|ø|m(?!aj)|−|-)/.test(rest)) rest = "m" + rest;
  return root + rest;
}
function chordAnswer(input, absolute, home, roman = []) {
  if (!input.trim()) return false;
  if (matches(input, absolute)) return true;
  if (roman.some((s) => s && romanNorm(s) === romanNorm(input))) return true;
  const converted = romanChord(input, home);
  return !!converted && matches(converted, absolute);
}
function finish(reveal) {
  if (answered) return;
  const a = active;
  let ok = false,
    info = "";
  if (a.hs) {
    const center = $("center").value + " " + $("mode").value === a.answer;
    const funcs = functional(a.hs, a.root);
    const numerals = a.hs.map((h) => numeral(h, a.root));
    const results = a.hs.map((h, i) =>
      chordAnswer(
        $("h" + i).value,
        [
          h.label,
          ...(!h.label.match(/\/[A-G]/) && !h.symbol.endsWith("+6")
            ? compatibleSymbols(h)
            : []),
          ...(h.symbol.endsWith("+6") ? [h.symbol] : []),
        ],
        a.root,
        [numerals[i], funcs[i]],
      ),
    );
    const complete =
      a.c.tags.every((t) => tags.some((x) => String(x) === String(t))) &&
      tags.length === a.c.tags.length;
    ok =
      center &&
      results.every(Boolean) &&
      (!$("analysis").selectedIndex || complete);
    info =
      "<p>" +
      a.c.name +
      " · " +
      a.tip +
      "</p>" +
      a.hs
        .map(
          (h, i) =>
            '<button data-event="' +
            i +
            '" class="' +
            (reveal ? "" : results[i] ? "ok" : "bad") +
            '">' +
            (i + 1) +
            " · " +
            pretty(chordNotation(h.label)) +
            "</button>",
        )
        .join("") +
      "<p>" +
      (reveal
        ? ""
        : results.filter(Boolean).length +
          " / " +
          results.length +
          " chords · Center " +
          (center ? "correct" : "missed")) +
      "</p><h3>Functional analysis</h3>" +
      a.c.tags
        .map(
          (t) =>
            "<p>" +
            t[0] +
            "–" +
            t[1] +
            " · " +
            t[2] +
            " → <b>" +
            t[3] +
            "</b></p>",
        )
        .join("") +
      (a.tip === families[a.c.tags[0][2]]
        ? ""
        : "<p>" + families[a.c.tags[0][2]] + "</p>");
    if (a.hs.some((h) => h.color)) {
      info +=
        '<h3>Progression voicings</h3><button id="originalHarmony">▶ As written</button>' +
        a.hs
          .map((h, i) =>
            h.color
              ? "<p>" +
                (i + 1) +
                " · " +
                pretty(chordNotation(h.color.original)) +
                " → " +
                pretty(chordNotation(h.label)) +
                " · " +
                pretty(note(h.root)) +
                " " +
                scaleLabel(h.color.scale) +
                " (" +
                h.color.role +
                ") · Tensions " +
                pretty(h.color.tensions.join(", ")) +
                "</p>"
              : "",
          )
          .join("");
    }
    if (a.extras?.length) {
      info += "<h3>Additional answers</h3>";
      a.extras.forEach((x, i) => {
        const val = $("extra" + i).value;
        const same =
          a.c.task === "scales"
            ? scales[val] && pcs(scales[val].notes) === pcs(scales[x].notes)
            : val
                .trim()
                .split(/[ ,]+/)
                .map((n) =>
                  /^[a-gA-G]/.test(n)
                    ? note(parseNote(n)[0]) + parseNote(n)[1]
                    : n,
                )
                .join(" ") === x;
        if (!same) ok = false;
        info +=
          '<p class="' +
          (reveal ? "" : same ? "ok" : "bad") +
          '">' +
          chordNotation(a.hs[i].label) +
          " · " +
          (a.c.task === "scales"
            ? scaleLabel(x) +
              " · " +
              scaleExplanation(x, a.hs[i].root, scales[x].context)
            : x) +
          "</p>";
      });
    }
    info +=
      "<p>Global numerals · " +
      numerals.map(chordNotation).join(" → ") +
      "</p>";
    if (funcs.some(Boolean))
      info +=
        "<p>Local readings · " +
        funcs.map((v, i) => chordNotation(v || numerals[i])).join(" → ") +
        "</p>";
    if ($("analysis").selectedIndex && !reveal)
      info +=
        "<p>Segments · " +
        (complete
          ? "all matched"
          : tags.map((t) => t[0] + "–" + t[1] + " " + t[3]).join(", ") ||
            "none submitted") +
        "</p>";
  } else if (a.h) {
    const h = a.h;
    const alternativesList = a.alts.filter(
      (x) => x.rank === 0 || ["rootless", "guides"].includes(h.style),
    );
    const valid = unique([
      a.answer,
      ...compatibleSymbols(h),
      ...alternativesList.map((x) => x.label),
    ]);
    for (const label of [...valid]) {
      const bass = note(h.ns[0]);
      if (
        !label.includes("/") &&
        !label.includes(" ") &&
        parseNote(label)[0] !== mod(h.ns[0])
      )
        valid.push(label + "/" + bass);
    }
    if (h.symbol === "7b9#9#11b13") valid.push(note(h.root) + "7alt");
    if (h.symbol === "7sus4") valid.push(note(h.root) + "7sus");
    if (h.symbol === "7susb9") valid.push(note(h.root) + "7sus4b9");
    if (h.symbol === "ø9") valid.push(note(h.root) + "m9b5");
    if (
      h.style === "rootless" ||
      h.style === "guides" ||
      h.style?.startsWith("no") ||
      h.style?.startsWith("root-")
    ) {
      for (const q of Object.values(qualities)) {
        if (q.notes.length > 7 || /N6|\+6|shell/.test(q.symbol)) continue;
        const full = q.notes.map((n) => n + h.root);
        const subset = full.filter((n, i) => {
          if (h.style === "guides")
            return ["3", "b3", "7", "b7"].includes(q.ds[i]);
          if (h.style === "rootless")
            return i && !(q.ds[i] === "5" && full.length > 5);
          if (h.style.startsWith("no"))
            return q.ds[i].replace(/[b#]/g, "") !== h.style.slice(2);
          return (
            i === 0 || i === (h.style === "root-third" ? 1 : full.length - 1)
          );
        });
        if (
          pcs(subset) === pcs(h.ns) &&
          !["guides", "root-third", "root-seventh"].includes(h.style)
        )
          valid.push(note(h.root) + (q.symbol === "maj" ? "" : q.symbol));
      }
    }
    if (["Ger+6", "Swiss+6"].includes(h.symbol))
      valid.push(note(h.root) + (h.symbol === "Ger+6" ? " Swiss+6" : " Ger+6"));
    if (h.style === "root-seventh" || h.style === "root-third") {
      for (const q of [
        "maj",
        "m",
        "dim",
        "aug",
        "maj7",
        "m7",
        "7",
        "mMaj7",
        "m7b5",
        "dim7",
      ]) {
        const tones = qualities[q].notes;
        if (h.style === "root-seventh" && tones.length !== 4) continue;
        if (
          h.ns[1] - h.root ===
          (h.style === "root-third" ? tones[1] : tones.at(-1))
        )
          valid.push(note(h.root) + (q === "maj" ? "" : q));
      }
    }
    if (h.style === "guides")
      valid.push(note(h.root) + "7", note(h.root + 6) + "7");
    const typed = $("entry").value;
    const reference = $("reference").selectedIndex;
    const omitted = [];
    const clean = typed
      .replace(/(?:no|omit)\s*(1[13]|[159])(?!\d)/gi, (_, n) => {
        omitted.push(n);
        return "";
      })
      .replace(/\(\s*\)/g, "");
    ok = chordAnswer(clean, valid, reference);
    if (ok && omitted.length) {
      const absolute = romanChord(clean, reference) || clean;
      const root = /^[A-G]/i.test(absolute)
        ? parseNote(absolute.replaceAll("♭", "b").replaceAll("♯", "#"))[0]
        : h.root;
      ok = omitted.every(
        (d) => !h.ns.some((n) => mod(n - root) === mod(semitone(d))),
      );
    }
    if ($("pitches")) {
      const values = $("pitches")
        .value.trim()
        .split(/[ ,]+/)
        .map((x) => {
          if (!/^[A-Ga-g][b#]?\d$/.test(x)) return NaN;
          const [n, octave] = parseNote(x);
          return n + 12 * (+octave + 1);
        });
      ok = ok && values.join() === h.ns.join();
    }
    const common = [
      ...a.alts.filter((x) => x.rank === 0).map((x) => x.label),
      a.answer,
    ].filter((x) =>
      /^[A-G][b#]?(m|7|maj7|m7|m7b5|dim7|9|maj9|m9|13|6|m6)?$/.test(x),
    );
    info =
      "<p>" +
      pretty(a.tip) +
      "</p>" +
      (common.length
        ? "<p>Common readings · " + common.join(", ") + "</p>"
        : "") +
      "<h3>Sounding notes</h3>" +
      h.ns
        .map((n, i) => {
          const { s, octave } = written(n, h.spelling);
          return (
            '<button data-note="' + n + '">' + pretty(s) + octave + "</button>"
          );
        })
        .join("") +
      '<button id="withRoot">+ Root</button>';
    if (h.context) {
      info += "<p>" + pretty(h.context.description) + "</p>";
      for (const name of h.context.fits)
        info +=
          '<button data-scale="' +
          name +
          '">▶ ' +
          pretty(note(h.root)) +
          " " +
          scaleLabel(name) +
          "</button>";
    }
    info +=
      '<button id="compare">▶ ' +
      pretty(chordNotation(h.comparison.label)) +
      " → " +
      pretty(chordNotation(a.answer)) +
      "</button>";
    info += keyboard(h);
    for (const [rank, title] of [
      "Same pitches",
      "Possible omitted root",
      "Possible omitted root and fifth",
    ].entries()) {
      const labels = alternativesList
        .filter((x) => x.rank === rank)
        .map((x) => pretty(chordNotation(x.label)));
      if (labels.length)
        info += "<p>" + title + " · " + labels.join(", ") + "</p>";
    }
    if (valid.length > 1)
      info +=
        "<small>Accepted here · " +
        unique(valid.map(chordNotation)).join(", ") +
        "</small>";
  } else {
    const roots = [a.root];
    if (
      !a.c.pattern &&
      !$("over").selectedIndex &&
      ["Shuffle", "Thirds"].includes($("pattern").value)
    ) {
      for (const n of a.ns)
        if (
          n !== a.root &&
          pcs(a.ns.map((x) => x - n)) === pcs(a.ns.map((x) => x - a.root))
        )
          roots.push(n);
    }
    ok = roots.some((r) =>
      scaleAnswer($("entry").value, r, [a.name, ...a.same]),
    );
    const aliases = displayAliases(a.name);
    const otherNames = unique([
      ...aliases.slice(1),
      ...a.same.map(scaleDisplayName),
    ]).filter((n) => n !== aliases[0]);
    info =
      "<p>" +
      scaleExplanation(a.name, a.root, a.tip) +
      "</p><h3>Scale tones</h3>" +
      a.ns
        .map(
          (n) =>
            '<button data-note="' +
            n +
            '">' +
            pretty(written(n, a.spelling).s) +
            "</button>",
        )
        .join("") +
      (otherNames.length
        ? "<p>Also called · " + otherNames.map(pretty).join(", ") + "</p>"
        : "") +
      '<button id="straight">Play scale</button>';
  }
  if (!reveal) {
    total++;
    if (ok) correct++;
    $("stats").textContent = correct + " / " + total + " correct";
  }
  answered = true;
  $("play").disabled = false;
  $("response").hidden = true;
  $("solution").hidden = false;
  $("feedback").innerHTML =
    "<small>" +
    (reveal ? "Solution" : ok ? "Correct" : "Review") +
    " · " +
    a.c.id +
    " · " +
    tiers[a.c.tier] +
    "</small><h2>" +
    (a.kind === "Scale"
      ? pretty(note(a.root)) + " " + scaleLabel(a.name)
      : pretty(a.h ? chordNotation(a.answer) : a.answer)) +
    "</h2>";
  if (!reveal) {
    const p = document.createElement("p");
    p.textContent =
      "Your answer · " +
      (a.hs
        ? [
            $("center").value,
            $("mode").value,
            ...a.hs.map((_, i) => $("h" + i).value || "—"),
          ].join(" ")
        : $("entry").value);
    $("feedback").append(p);
  }
  $("detail").innerHTML = info + coaching(a);
  $("detail")
    .querySelectorAll("[data-example]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          play(
            [{ ns: b.dataset.example.split(",").map(Number), beats: 2 }],
            false,
          )),
    );
  staff(a.events);
  document
    .querySelectorAll("[data-note]")
    .forEach(
      (b) =>
        (b.onclick = () => play([{ ns: [+b.dataset.note], beats: 1 }], false)),
    );
  document
    .querySelectorAll("[data-event]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          play([{ ns: a.hs[b.dataset.event].ns, beats: 2 }], false)),
    );
  if ($("originalHarmony"))
    $("originalHarmony").onclick = () => {
      const original = exercise(a.c, {
        key: mod(a.root),
        octave: Math.floor((a.root - 48) / 12),
        beats: +saved.beats,
        voicing: $("voicing").selectedIndex,
        extensions: "As written",
      });
      play(
        original.events.map((e, i) => ({ ...e, beats: a.events[i].beats })),
        false,
      );
    };
  if ($("compare"))
    $("compare").onclick = () =>
      play(
        [a.h.comparison.ns, a.h.ns].map((ns) => ({ ns, beats: 2 })),
        false,
      );
  $("detail")
    .querySelectorAll("[data-scale]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          play(
            [...scales[b.dataset.scale].notes, 12].map((n) => ({
              ns: [a.h.root + n],
              beats: 0.5,
            })),
            false,
          )),
    );
  if ($("withRoot"))
    $("withRoot").onclick = () =>
      play([{ ns: [a.h.root - 12, ...a.h.ns], beats: 2 }], false);
  if ($("straight"))
    $("straight").onclick = () =>
      play(
        [...a.ns, a.root + 12].map((n) => ({ ns: [n], beats: 0.5 })),
        false,
      );
}
$("play").onclick = () => {
  play(active.events, true, () => {
    if (!answered && $("limit").selectedIndex) $("play").disabled = true;
  });
};
$("stop").onclick = stopAudio;
$("check").onclick = () => finish(false);
$("reveal").onclick = () => finish(true);
$("next").onclick = $("skip").onclick = () => start();
$("retry").onclick = () => start(true);
document.addEventListener("keydown", (e) => {
  if (
    document.querySelector("dialog[open]") ||
    e.repeat ||
    e.target.tagName === "SELECT"
  )
    return;
  if (
    e.code === "Space" &&
    e.target.tagName !== "INPUT" &&
    e.target.tagName !== "BUTTON"
  ) {
    e.preventDefault();
    $("play").click();
  }
  if (e.key === "Enter" && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    answered ? start() : finish(false);
  }
});
const initialSettings = snapshot();
function practiceLink() {
  const url = new URL(location.pathname, location.href);
  const p = url.searchParams;
  const selected = sets[track];
  const levels = unique([...selected].map((c) => c.id));
  p.set("level", levels.join(","));
  // Use names for custom subsets so catalog reordering won't change a link.
  const available = subset().filter((c) => levels.includes(c.id));
  const selectedTiers = unique([...selected].map((c) => c.tier)).sort();
  const tierNames = selectedTiers.map((i) => tiers[i].toLowerCase()).join(",");
  if (tierNames !== "core,extended") p.set("tiers", tierNames);
  const eligible = available.filter((c) => selectedTiers.includes(c.tier));
  const missing = eligible.filter((c) => !selected.has(c));
  const include =
    missing.length > selected.size || [...selected].some(rootlessDrill);
  for (const c of include ? selected : missing)
    p.append(include ? "include" : "exclude", c.id + ":" + c.name);
  for (const [id, value] of Object.entries(saved))
    if (value !== initialSettings[id]) p.set(id, value);
  if (
    $("tempo").value !== "96" &&
    $("tempo").value &&
    $("tempo").validity.valid
  )
    p.set("bpm", $("tempo").value);
  return url.href;
}
function loadPracticeLink() {
  const p = new URLSearchParams(location.search);
  const levels = (p.get("level") || "").toUpperCase().split(",");
  const first = catalog.find((c) => c.id === levels[0]);
  if (first) {
    track = tracks.indexOf(first.track);
    const selectedTiers = (p.get("tiers") || "core,extended")
      .toLowerCase()
      .split(",");
    const legacy = new Set(
      p
        .getAll("include")
        .filter((k) => mergedEntries.has(k))
        .map((k) => mergedEntries.get(k)),
    );
    const include = new Set(p.getAll("include")),
      exclude = new Set(p.getAll("exclude"));
    const selected = subset().filter((c) => {
      const key = c.id + ":" + c.name;
      if (legacy.has(key) && !exclude.has(key)) return true;
      return (
        levels.includes(c.id) &&
        (selectedTiers.includes("all") ||
          selectedTiers.includes(tiers[c.tier].toLowerCase())) &&
        (include.size ? include.has(key) : !rootlessDrill(c)) &&
        !exclude.has(key)
      );
    });
    if (selected.length)
      applySelection(
        new Set(
          selected.sort((a, b) => levels.indexOf(a.id) - levels.indexOf(b.id)),
        ),
      );
  }
  for (const el of controls) {
    const value =
      el.id === "voicing" && p.get(el.id) === "Smooth inversions"
        ? "Smooth voice leading"
        : p.get(el.id);
    if (value === null) continue;
    const options = Array.from(el.options);
    const match =
      options.find((o) => o.value === value) ||
      options.find((o) => o.value.toLowerCase() === value.toLowerCase());
    if (match) el.value = match.value;
  }
  const bpm = Number(p.get("bpm"));
  if (Number.isInteger(bpm) && bpm >= 30 && bpm <= 300) $("tempo").value = bpm;
  if (!pool(sets[track]).length) $("length").value = "Any";
  saved = snapshot();
}
let shareTimeout;
$("share").onclick = async () => {
  const link = practiceLink();
  try {
    await navigator.clipboard.writeText(link);
    $("share").textContent = "Link copied";
    clearTimeout(shareTimeout);
    shareTimeout = setTimeout(
      () => ($("share").textContent = "Copy practice link"),
      2000,
    );
  } catch {
    window.prompt("Copy this practice link", link);
  }
};
loadPracticeLink();
start();
