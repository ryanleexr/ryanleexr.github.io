const names = "C Db D Eb E F F# G Ab A Bb B".split(" ");
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const unique = (a) => [...new Set(a)];
const sorted = (a) => a.slice().sort((a, b) => a - b);
const pcs = (a) => sorted(unique(a.map(mod))).join();
const note = (n) => names[mod(n)];
const pitch = (n) => note(n) + (Math.floor(n / 12) - 1);
const pretty = (s) =>
  s
    .replace(/([A-G])b(?=maj|m|dim|aug|sus)/g, "$1♭")
    .replace(/#/g, "♯")
    .replace(/([A-G0-9 )]|^)b(?=[^a-z]|$)/g, "$1♭");
function parseNote(s) {
  const m = s.match(/^([a-gA-G])([b#]?)/);
  if (!m) throw Error("Unknown pitch " + s);
  return [
    mod(
      "C D EF G A B".indexOf(m[1].toUpperCase()) +
        (m[2] === "#" ? 1 : m[2] ? -1 : 0),
    ),
    s.slice(m[0].length),
  ];
}
function spell(root, d) {
  const letter = "CDEFGAB"[
    ("CDEFGAB".indexOf(note(root)[0]) +
      parseInt(d.replace(/[^0-9]/g, "")) -
      1) %
      7
  ];
  const diff = mod(root + semitone(d) - parseNote(letter)[0] + 6) - 6;
  return letter + (diff < 0 ? "b" : "#").repeat(Math.abs(diff));
}
function chord(symbol, root, style = "", inv = 0, spread = false) {
  const q = qualities[symbol],
    tones = q.notes.map((n) => root + n);
  let ns = tones.slice(),
    label = note(root) + (symbol === "maj" ? "" : symbol);
  let tip = "Degrees " + q.ds.join(" · ") + ". ";
  if (["It+6", "Fr+6", "Ger+6", "Swiss+6", "N6"].includes(symbol)) {
    label = note(root) + " " + symbol;
    tip +=
      symbol === "N6"
        ? "The first inversion of bII leads toward V."
        : "Hear b6 and #4 pull apart toward 5. German and Swiss forms sound alike.";
  } else if (style === "rootless" || style === "guides") {
    ns = tones.filter((n, i) => i && !(q.ds[i] === "5" && tones.length > 5));
    if (style === "guides") ns = [root + 4, root + 10];
    ns = ns.map((n) => (n >= root + 20 ? n - 12 : n));
    ns = sorted(ns);
    if (Math.random() < 0.5) {
      const seventh = tones.find((n, i) => ["7", "b7"].includes(q.ds[i]));
      if (seventh) ns = sorted(ns.map((n) => (n < seventh ? n + 12 : n)));
    }
    tip +=
      style === "guides"
        ? "The third and seventh imply two dominant roots a tritone apart."
        : "The bass is omitted. Locate the third and seventh before naming the tensions.";
  } else if (style.startsWith("no")) {
    ns = ns.filter((n, i) => q.ds[i].replace(/[b#]/g, "") !== style.slice(2));
    tip += "The " + style.slice(2) + " is omitted.";
  } else if (style.startsWith("root-")) {
    ns = [root, style === "root-third" ? ns[1] : ns.at(-1)];
    tip += "This two-note shell leaves the other voices implied.";
  } else if (style === "spread" || style === "locked") {
    if (style === "locked") ns.unshift(ns.at(-1) - 12);
    else ns = ns.map((n, i) => (i === 1 ? n + 12 : n));
    tip +=
      style === "locked"
        ? "The top line is doubled an octave below."
        : "The third is displaced upward.";
  } else if (style.startsWith("drop")) {
    for (const pos of style.slice(4)) ns[ns.length - Number(pos)] -= 12;
    tip +=
      "Lower voice " +
      style.slice(4).split("").join(" and ") +
      " by an octave, counting down from the top.";
  } else if (style.includes("-")) {
    const [kind, upper] = style.split("-"),
      [offset, s] = parseNote(upper);
    const top = qualities[s || "maj"].notes.map((n) => root + 12 + offset + n);
    ns = [...(kind === "upper" ? [root, ns[1], ns.at(-1)] : ns), ...top];
    label = note(root + offset) + s + " over " + label;
    tip =
      "The upper chord adds " +
      top.map((n) => note(n)).join(", ") +
      " over the lower structure.";
  } else if (style === "bass") {
    const bass = pick([1, 2, 5, 6, 8, 10]) + root - 12;
    ns.unshift(bass);
    label += "/" + note(bass);
    tip += "A separate bass sits below the triad.";
  } else {
    ns = sorted(ns);
    for (let i = 0; i < inv % ns.length; i++) {
      let first = ns.shift() + 12;
      while (first <= ns.at(-1)) first += 12;
      ns.push(first);
    }
    if (spread) ns = sorted(ns.map((n, i) => (i % 2 ? n + 12 : n)));
    tip +=
      q.ds.includes("b7") && q.ds.includes("3")
        ? "The third and flat seventh form the dominant tritone. Listen for altered colors above it."
        : q.ds.includes("7")
          ? "Listen for the major seventh a semitone below the octave."
          : q.ds.includes("b3")
            ? "The minor third is three semitones above the root."
            : "Compare the bass with the lowest member of the root-position structure.";
  }
  const spelling = {};
  for (const d of q.ds) spelling[mod(root + semitone(d))] = spell(root, d);
  return { ns: sorted(unique(ns)), label, tip, root, symbol, style, spelling };
}
function realize(token, base) {
  if (qualities[token]) return chord(token, base);
  const [offset, rest] = parseNote(token);
  const [sym, bass] = rest.split(/\/(?=[A-G])/);
  const r = base + offset - (offset > 6 ? 12 : 0);
  const h = chord(sym || "maj", r);
  if (bass) {
    const b = base + parseNote(bass)[0];
    h.ns = h.ns.filter((n) => mod(n - b) !== 0);
    h.ns.push(Math.min(...h.ns) - 1 - mod(Math.min(...h.ns) - 1 - b));
    h.ns = sorted(h.ns);
    h.label += "/" + note(b);
  }
  return h;
}
function alternatives(h) {
  const matches = [],
    target = pcs(h.ns);
  for (let r = 0; r < 12; r++)
    for (const q of Object.values(qualities)) {
      if (/\+6|N6|shell/.test(q.symbol)) continue;
      const full = q.notes.map((n) => r + n),
        label = note(r) + (q.symbol === "maj" ? "" : q.symbol);
      if (label === h.label) continue;
      if (pcs(full) === target) matches.push({ label, rank: 0 });
      else if (
        full.length >= 4 &&
        !full.some((n, i) => i && mod(n) === r) &&
        pcs(full.slice(1)) === target
      )
        matches.push({ label, rank: 1 });
      else if (
        full.length >= 6 &&
        pcs(full.filter((n, i) => i && q.ds[i] !== "5")) === target
      )
        matches.push({ label, rank: 2 });
    }
  const priority = (x) =>
    x.rank * 10 +
    (/^(?:[A-G][b#]?)(?:m|maj7|m7|7|dim7|m7b5|6|m6|9|m9|maj9|13)?$/.test(
      x.label,
    )
      ? 0
      : 2) +
    (parseNote(x.label)[0] === mod(h.ns[0]) ? 0 : 1);
  return matches.sort((a, b) => priority(a) - priority(b));
}
function lineFor(ns, pattern, root) {
  const n = ns.length;
  const at = (i) => ns[i % n] + 12 * Math.floor(i / n);
  let line = ns.concat(root + 12);
  switch (pattern) {
    case "Descending":
      return line.reverse();
    case "Shuffle":
      return [
        root,
        ...ns
          .slice(1)
          .map((x) => [Math.random(), x])
          .sort()
          .map((p) => p[1]),
        root + 12,
      ];
    case "Thirds":
      return ns.flatMap((_, i) => [at(i), at(i + 2)]);
    case "Arpeggio":
      return [
        ...ns.filter((_, i) => i % 2 === 0),
        ...ns.filter((_, i) => i % 2),
        root + 12,
      ];
    case "Guide tones":
      return [at(2), at(6), ...ns.slice().reverse()];
    case "Enclosure":
      return [at(2) + 1, at(2) - 1, at(2), ...ns.slice(3), ...ns.slice(0, 3)];
    case "Chromatic approach":
      return ns.flatMap((x, i) => (i % 3 === 1 ? [x - 1, x] : [x]));
    case "Side-slip":
      return [
        ...ns.slice(0, 4),
        ...ns.slice(0, 4).map((x) => x + 1),
        ...ns.slice(3),
        root + 12,
      ];
    case "Triad pair":
      return [
        at(0),
        at(2),
        at(4),
        at(1),
        at(3),
        at(5),
        ...ns.slice(6),
        root + 12,
      ];
    case "Pentatonic overlay":
      return [at(4), at(5), at(7), at(8), at(9), ...ns.slice().reverse()];
    case "Motif":
      return [
        at(0),
        at(2),
        at(1),
        at(3),
        at(5),
        at(4),
        ...ns.slice(6),
        root + 12,
      ];
    default:
      return line;
  }
}
function exercise(c, opt) {
  const r = 48 + opt.key + opt.octave * 12;
  if (c.symbol) {
    const h = chord(c.symbol, r, c.style, opt.inv, opt.spread);
    h.context = chordContext(h);
    h.comparison = comparisonFor(h);
    if (h.context && !h.style)
      h.tip = "Degrees " + qualities[h.symbol].ds.join(" · ") + ".";
    return {
      kind: "Chord",
      c,
      h,
      events: [{ ns: h.ns, beats: opt.beats, spelling: h.spelling }],
      answer: h.label,
      tip: h.tip,
      alts: alternatives(h),
    };
  }
  if (c.chords) {
    const hs = c.chords.map((x) => realize(x, r));
    if (c.name === "Prinner") {
      const parts = [
        [5, 12, 21],
        [4, 12, 19],
        [2, 11, 17],
        [0, 7, 16],
      ];
      hs.forEach((h, i) => (h.ns = parts[i].map((n) => r + n)));
    } else if (opt.voicing && c.track === "Progressions") {
      let previous = 60;
      for (const h of hs) {
        if (h.label.includes("/") || h.symbol.endsWith("+6")) continue;
        let ns = h.ns.slice();
        if (opt.voicing === 2 && ns.length >= 4) ns.shift();
        const choices = [];
        for (let i = 0; i < ns.length; i++) {
          for (const delta of [-12, 0, 12])
            choices.push(ns.map((n) => n + delta));
          ns.push(ns.shift() + 12);
          ns = sorted(ns);
        }
        const cost = (notes) =>
          Math.abs(notes.at(-1) - previous) + (notes[0] < 40 ? 30 : 0);
        h.ns = choices.sort((a, b) => cost(a) - cost(b))[0];
        previous = h.ns.at(-1);
      }
    }
    const data =
      c.track === "Integrated"
        ? integrated(c, hs, opt.beats)
        : {
            events: hs.map((h) => ({
              ns: h.ns,
              beats: opt.beats,
              spelling: h.spelling,
              caption: h.label,
            })),
          };
    return {
      kind: "Progression",
      c,
      hs,
      ...data,
      answer: note(r) + (c.minor ? " minor" : " major"),
      tip: c.tip,
      root: r,
    };
  }
  const name = c.pattern ? pick(scaleChoices(c)) : c.name;
  const { notes, context } = scales[name],
    pattern = c.pattern || opt.pattern;
  const root = r + 12,
    ns = notes.map((x) => x + root);
  let line = lineFor(ns, pattern, root);
  if (name === "Classical melodic minor")
    line = ns.concat([12, 10, 8, 7, 5, 3, 2, 0].map((n) => root + n));
  const over = c.pattern || opt.over;
  const backing = [r - 12];
  if (over) {
    const third =
      name === "Dorian b2"
        ? 5
        : notes.includes(4)
          ? 4
          : notes.includes(3)
            ? 3
            : null;
    const seventh =
      name === "Dominant bebop"
        ? 10
        : notes.includes(11)
          ? 11
          : notes.includes(10)
            ? 10
            : null;
    if (third) backing.push(r + third);
    if (seventh) backing.push(r + seventh);
  }
  const spelling = {};
  if (notes.length === 7)
    notes.forEach((n, i) => {
      const diff = n - [0, 2, 4, 5, 7, 9, 11][i];
      spelling[mod(root + n)] = spell(
        root,
        (diff < 0 ? "b" : "#").repeat(Math.abs(diff)) + (i + 1),
      );
    });
  if (name === "Classical melodic minor") {
    spelling[mod(root + 10)] = spell(root, "b7");
    spelling[mod(root + 8)] = spell(root, "b6");
  }
  const events = line.map((n, i) => ({
    ns: over ? [...backing, n] : [n],
    beats: pattern === "Motif" ? [0.5, 0.25, 0.75][i % 3] : 0.5,
    spelling,
  }));
  const same = Object.keys(scales).filter(
    (k) =>
      k !== name &&
      k !== "Classical melodic minor" &&
      name !== "Classical melodic minor" &&
      pcs(scales[k].notes) === pcs(notes),
  );
  return {
    kind: "Scale",
    c,
    root,
    name,
    answer: note(r) + " " + name,
    events,
    tip:
      context +
      ". " +
      (c.pattern ? pattern + " over " + backing.map(note).join("–") + "." : ""),
    same,
    ns,
    spelling,
  };
}
function integrated(c, hs, beats) {
  const events = [],
    extras = [],
    captions = [];
  let comparison;
  if (c.task === "change") {
    const idx = hs.length - 2;
    const substitute = chord("7", hs[idx].root + (hs[idx].root > 53 ? -6 : 6));
    comparison = hs.map((h) => h.label);
    comparison[idx] = substitute.label;
  }
  hs.forEach((h, i) => {
    const arr = h.ns,
      name = c.scaleList?.[i] || "Ionian";
    let line = [],
      alone = false;
    const scale = scales[name].notes;
    const top = h.root + 12;
    if (c.task === "scales") {
      line = [2, 4, 6, 5, 3, 1, 0].map((j) => top + scale[j]);
      if (scale.length === 8) line.splice(3, 0, top + scale[7]);
      extras.push(name);
    } else if (c.task === "overlay") {
      const start = pick([0, 1, 2, 3]);
      line = [start, start + 2, start + 4].map(
        (j) =>
          top + scale[j % scale.length] + 12 * Math.floor(j / scale.length),
      );
      extras.push(line.map(note).join(" "));
    } else if (c.task === "implied") {
      line = [arr[0], arr[2], arr[1], ...arr.slice(3), arr[1]].map(
        (n) => n + 12,
      );
      alone = true;
    } else if (c.task === "outer" || c.task === "exact") {
      const melody = pick(arr.slice(1)) + 12;
      const voiced = sorted(unique([...arr, melody]));
      extras.push(
        (c.task === "outer" ? [voiced[0], voiced.at(-1)] : voiced)
          .map(pitch)
          .join(" "),
      );
      line = [melody];
    } else if (!c.task)
      line = [arr[1], arr.at(-1), arr[2], arr[0]].map((n) => n + 12);
    if (!line.length)
      events.push({ ns: arr, beats, caption: h.label, spelling: h.spelling });
    line.forEach((n, j) =>
      events.push({
        ns: alone ? [n] : unique([...arr, n]),
        beats: c.task === "scales" ? 0.5 : beats / line.length,
        spelling: h.spelling,
        caption: j ? "" : h.label,
      }),
    );
    captions.push(name + " · " + scales[name].context);
  });
  return { events, extras, comparison, captions };
}
const degrees = [
  "I",
  "bII",
  "II",
  "bIII",
  "III",
  "IV",
  "#IV",
  "V",
  "bVI",
  "VI",
  "bVII",
  "VII",
];
function numeral(h, base) {
  if (h.symbol.endsWith("+6")) return h.symbol;
  let degree = degrees[mod(h.root - base)];
  let quality = h.symbol;
  if (/^m(?!aj)|^dim|^ø/.test(quality)) {
    degree = degree.toLowerCase();
    quality = quality.replace(/^m/, "").replace(/^dim/, "°");
  }
  const bass = h.label.match(/\/[A-G]/) ? mod(h.ns[0] - h.root) : 0;
  return (
    degree +
    (quality === "maj" ? "" : quality) +
    (bass ? "/" + degrees[mod(h.ns[0] - base)] : "")
  );
}
function functional(hs, base) {
  return hs.map((h, i) => {
    const target = hs[i + 1];
    if (!target) return "";
    const distance = mod(h.root - target.root);
    let to = degrees[mod(target.root - base)];
    if (/^m(?!aj)|^dim/.test(target.symbol)) to = to.toLowerCase();
    const dominant = /^(7|9|13)/.test(h.symbol);
    if (dominant && [7, 1, 10].includes(distance)) {
      const f = distance === 7 ? "V" : distance === 1 ? "subV" : "♭VII";
      return f + h.symbol + "/" + to;
    }
    if (distance === 11 && h.symbol.startsWith("dim")) return "vii°7/" + to;
    return "";
  });
}

// Compare the actual voicing with a simpler structure in the same register.
function chordContext(h) {
  const { symbol, root, style } = h;
  if (style && style !== "rootless") return null;
  const q = qualities[symbol];
  const r = note(root);
  const families = [
    [
      /^mMaj/,
      "mMaj7",
      ["Melodic minor", "Harmonic minor", "Lydian b3"],
      "Try it as a minor tonic. The minor third and major seventh give the chord its distinctive pull.",
    ],
    [
      /^maj(7|9|13)/,
      "maj7",
      [
        "Ionian",
        "Lydian",
        "Lydian augmented",
        "Ionian #5",
        "Harmonic major",
        "Lydian #2",
      ],
      "Try it on a major tonic or a major subdominant.",
    ],
    [
      /^(ø|m7b5)/,
      "m7b5",
      ["Locrian ♮2", "Locrian", "Locrian ♮6"],
      "Try it as ii in a minor ii–V–i, resolving through " +
        note(root + 5) +
        "7 to " +
        note(root - 2) +
        "m.",
    ],
    [
      /^m(7|9|11|13)/,
      "m7",
      ["Dorian", "Aeolian", "Phrygian", "Dorian #4", "Dorian b2"],
      "Try it over a minor pedal. The sixth and ninth help distinguish the available modes.",
    ],
    [
      /^(7|9|11|13)/,
      "7",
      [
        "Mixolydian",
        "Lydian dominant",
        "Mixolydian b6",
        "Phrygian dominant",
        "Half-whole diminished",
        "Altered",
        "Whole tone",
        "Mixolydian b2",
      ],
      "Try resolving the dominant down a fifth to " + note(root + 5) + ".",
    ],
  ];
  const family = families.find(([pattern]) => pattern.test(symbol));
  if (!family || symbol.includes("sus")) return null;
  const [, standard, candidates, use] = family;
  const natural = symbol.replace(/[#b]5/, "");
  const base =
    symbol !== natural && symbol !== "m7b5" && qualities[natural]
      ? natural
      : standard;
  const basic = qualities[base];
  const extra = q.ds.filter((d) => !basic.ds.includes(d));
  const label = r + base;
  const fits = candidates
    .filter((name) => q.notes.every((n) => scales[name].notes.includes(mod(n))))
    .slice(0, 2);
  const colors = extra
    .map((d) => spell(root, d) + " (" + d + ")")
    .join(" and ");
  let description = extra.length
    ? "Compared with " + label + ", listen for " + colors + ". "
    : "";
  if (symbol === "mMaj9#11") {
    description +=
      "Try it in place of " +
      label +
      " on a minor tonic. " +
      spell(root, "#11") +
      " can rise a semitone to " +
      spell(root, "5") +
      ". " +
      r +
      " Lydian b3, the fourth mode of " +
      spell(root, "5") +
      " harmonic major, contains all six notes. " +
      r +
      " melodic minor has " +
      spell(root, "4") +
      " instead.";
  } else {
    if (
      extra.includes("#11") &&
      base === "7" &&
      fits.includes("Lydian dominant")
    )
      description +=
        "As a substitute dominant, let the bass fall a semitone to " +
        note(root - 1) +
        ". The raised fourth can stay as the fifth of the new tonic.";
    else if (extra.includes("#11") && base === "maj7")
      description +=
        "The raised fourth " +
        spell(root, "#11") +
        " sits a whole step above the major third. Try sustaining it over a major tonic.";
    else if (extra.includes("b9") && base === "7")
      description +=
        "Resolve " +
        spell(root, "b9") +
        " down to " +
        r +
        ", the fifth of the target chord on " +
        note(root + 5) +
        ".";
    else if (extra.includes("13") && base === "m7")
      description +=
        "The natural sixth " +
        spell(root, "13") +
        " gives this minor chord its Dorian color.";
    else if (extra.includes("b13") && base === "m7")
      description +=
        "The lowered sixth " +
        spell(root, "b13") +
        " can fall a semitone to the fifth, " +
        spell(root, "5") +
        ".";
    else description += use;
    if (fits.length)
      description +=
        " Scale " +
        (fits.length === 1 ? "option" : "options") +
        " · " +
        fits.map((n) => r + " " + n).join(" or ") +
        ".";
    else
      description +=
        " Treat the altered tones as individual colors when choosing a line.";
  }
  return {
    description,
    label,
    fits,
    base: extra.length ? base : null,
  };
}

function scaleChoices(c) {
  if (!c.pattern) return c.notes ? [c.name] : [];
  if (c.id === "B8")
    return [
      ["Ionian", "Lydian"],
      ["Dorian", "Aeolian"],
      ["Mixolydian", "Lydian dominant"],
    ][c.tier];
  return [
    "Dorian",
    "Lydian",
    "Mixolydian",
    "Lydian dominant",
    "Altered",
    "Locrian ♮2",
    "Phrygian dominant",
    "Melodic minor",
    "Mixolydian b6",
  ];
}

// Keep interval and scale spellings separate from chord-symbol typography.
function chordNotation(value) {
  return value
    .replace(/m\(#5\)/g, "m+")
    .replace(/aug(?![a-z])/g, "+")
    .replace(/(maj7|maj9|7b9|7#9|7|9)#5/g, "+$1");
}

// Use the nearest related quality. Retain shared voices and move altered
// degrees in place so the ear can isolate the change.
function comparisonFor(h) {
  const { root, symbol, style, ns } = h;
  const related = {
    maj: "m",
    m: "maj",
    dim: "m",
    aug: "maj",
    "m(#5)": "m",
    maj7: "maj",
    m7: "m",
    7: "maj",
    m7b5: "m7",
    mMaj7: "m7",
    dim7: "dim",
    dimMaj7: "dim7",
    "6/9": "6",
    "m6/9": "m6",
    "6#11": "6",
    m6add11: "m6",
    "7sus4": "7",
    "7sus2": "7",
    maj7sus4: "maj7",
    maj9sus4: "maj9",
    "9sus4": "9",
    "13sus4": "13",
    "7susb9": "7sus4",
    "7susb13": "7sus4",
    "13susb9": "13sus4",
    "Ger+6": "It+6",
    "Fr+6": "It+6",
    "Swiss+6": "It+6",
    "It+6": "Fr+6",
    N6: "m",
    shell7: "7",
    shellm7: "m7",
    shellMaj7: "maj7",
    quartal: "m7",
    quintal: "6/9",
    "whole-tone": "9",
    Tristan: "dim7",
    dim7add13: "dim",
    cluster: "diatonic-cluster",
    "diatonic-cluster": "cluster",
    SoWhat: "quartal",
    Barron: "m11",
  };
  const base =
    h.context?.base ||
    (style
      ? symbol
      : related[symbol] ||
        (symbol.startsWith("dim7add")
          ? "dim7"
          : symbol.startsWith("m") && !symbol.startsWith("maj")
            ? "m"
            : "maj"));
  const plain = chord(base, root);
  const voiced = style && style !== "rootless";
  if (voiced)
    return {
      ...plain,
      label:
        plain.label +
        (style.startsWith("drop") || ["spread", "locked"].includes(style)
          ? " (standard)"
          : ""),
    };
  const src = qualities[symbol];
  const target = qualities[base];
  const notes = target.ds.map((d, i) => {
    const degree = d.replace(/^[b#]+/, "");
    const same = ns.find((n) => mod(n - root) === mod(target.notes[i]));
    if (same !== undefined) return same;
    const j = src.ds.findIndex((x) => x.replace(/^[b#]+/, "") === degree);
    const shifted = ns.find((n) => mod(n - root) === mod(src.notes[j]));
    if (shifted !== undefined) return shifted + target.notes[i] - src.notes[j];
    return (
      root + target.notes[i] - (style === "rootless" && d === "1" ? 12 : 0)
    );
  });
  return { ...plain, ns: sorted(notes) };
}
