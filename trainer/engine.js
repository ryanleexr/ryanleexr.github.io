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
// Strip only upper extensions. Preserve chord quality, sixths, suspensions,
// altered fifths, and the bass of slash chords. Leave the source chart intact.
function basicProgressionToken(token) {
  if (qualities[token]) return token;
  const [, root, quality, bass] = token.match(
    /^([A-G][b#]?)(.*?)(\/[A-G][b#]?)?$/,
  );
  const basic = {
    "6/9": "6",
    "m6/9": "m6",
    "7b9": "7",
    "7#9b13": "7",
    9: "7",
    13: "7",
    "13#11": "7",
    "13sus4": "7sus4",
    m9: "m7",
    maj9: "maj7",
  };
  return root + (basic[quality] ?? quality) + (bass || "");
}
function exercise(c, opt) {
  const r = 48 + opt.key + opt.octave * 12;
  if (c.symbol) {
    const h = voicedExercise(c, r, opt);
    h.context = chordContext(h);
    h.comparison = comparisonFor(h);
    if (h.context && (!h.style || h.style === "rootless"))
      h.tip = "Degrees " + qualities[h.symbol].ds.join(" · ") + ".";
    if (h.omitted.length)
      h.tip +=
        " Omitted · " +
        h.omitted.map((d) => (d === "1" ? "root" : d)).join(", ") +
        ".";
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
    const mode = opt.extensions ?? "Off";
    const simplify = c.track === "Progressions" && mode === "Off";
    const hs = c.chords.map((x) =>
      realize(simplify ? basicProgressionToken(x) : x, r),
    );
    if (c.name === "Prinner") {
      const parts = [
        [5, 12, 21],
        [4, 12, 19],
        [2, 7, 11, 17],
        [0, 7, 16],
      ];
      hs.forEach((h, i) => (h.ns = parts[i].map((n) => r + n)));
    } else if (c.track === "Progressions") {
      const tier = ["As written", "Core", "Extended", "Specialist"].indexOf(
        mode,
      );
      if (tier > 0) addProgressionColors(c, hs, r, tier, opt.tensions);
    }
    const smooth = opt.voicing !== 0;
    if (smooth && c.name !== "Prinner") {
      leadVoices(
        hs,
        opt.octave || 0,
        opt.voicing === 2 && c.task !== "implied",
      );
    }
    // A natural fifth in the accompaniment would contradict the altered scale.
    if (c.task === "scales")
      hs.forEach((h, i) => {
        if (c.scaleList[i] === "Altered")
          h.ns = h.ns.filter((n) => mod(n - h.root) !== 7);
      });
    const data =
      c.track === "Integrated"
        ? integrated(c, hs, opt.beats, smooth, opt.octave || 0)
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
// Compare inversions and directions of the same melodic material. Keep
// the line above the accompaniment and connect neighboring phrases by step.
function connectLine(pitches, floor, previous, center) {
  let best,
    score = Infinity;
  for (const direction of [pitches, pitches.slice().reverse()]) {
    for (let cut = 0; cut < direction.length; cut++) {
      const order = direction.slice(cut).concat(direction.slice(0, cut));
      for (let low = floor; low <= floor + 12; low++) {
        const line = order.map((n) => low + mod(n - low));
        const jump = previous == null ? 0 : Math.abs(previous - line[0]);
        let cost = jump * jump * 3;
        for (let i = 0; i < line.length; i++) {
          cost +=
            Math.abs(line[i] - center) * 0.8 +
            Math.max(0, line[i] - center - 9) ** 2 * 2;
          if (i) cost += (line[i] - line[i - 1]) ** 2;
        }
        if (cost < score) {
          score = cost;
          best = line;
        }
      }
    }
  }
  return best;
}
function integrated(c, hs, beats, smooth, octave) {
  let previous;
  const shift = octave * 12;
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
    } else if (c.task === "implied") {
      line = [arr[0], arr[2], arr[1], ...arr.slice(3), arr[1]].map(
        (n) => n + 12,
      );
      alone = true;
    } else if (c.task === "outer" || c.task === "exact") {
      let melody = pick(arr.slice(1)) + 12;
      if (smooth) {
        const topNote = arr.at(-1);
        const candidates = unique(
          arr.map((n) => topNote + 1 + mod(n - topNote - 1)),
        );
        const aim = previous ?? 72 + shift + pick([0, 2, 4]);
        melody = candidates.sort(
          (a, b) => Math.abs(a - aim) - Math.abs(b - aim),
        )[0];
        previous = melody;
      }
      const voiced = sorted(unique([...arr, melody]));
      extras.push(
        (c.task === "outer" ? [voiced[0], voiced.at(-1)] : voiced)
          .map(pitch)
          .join(" "),
      );
      line = [melody];
    } else if (!c.task)
      line = [arr[1], arr.at(-1), arr[2], arr[0]].map((n) => n + 12);
    if (smooth && line.length > 1) {
      if (!c.task || alone) {
        // Derive arpeggios from the chord itself, not its newly inverted bass.
        const tones = qualities[h.symbol].notes.map((x) => h.root + x);
        line = alone
          ? [...tones, tones[1]]
          : [tones[1], tones.at(-1), tones[2], tones[0]];
        if (!alone && tones.length === 3)
          line = [tones[0], tones[1], tones[2], tones[1]];
      }
      const floor = alone ? 55 + shift : Math.max(arr.at(-1) + 1, 64 + shift);
      line = connectLine(line, floor, previous, (alone ? 66 : 75) + shift);
      previous = line.at(-1);
    }
    if (c.task === "overlay") extras.push(line.map(note).join(" "));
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
    captions.push(scaleDisplayName(name) + " · " + scales[name].context);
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
    if (distance === 11 && h.symbol.startsWith("dim"))
      return "vii" + h.symbol.replace(/^dim/, "°") + "/" + to;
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
        fits.map((n) => r + " " + scaleDisplayName(n)).join(" or ") +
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

// Each row gives a local scale and increasingly colorful realizations.
// Preserve structural degrees while selecting tensions from the local scale.
function progressionPalette(c, hs, i, home) {
  const h = hs[i],
    next = hs[i + 1],
    degree = mod(h.root - home);
  const motion = next ? mod(h.root - next.root) : null;
  const minorTarget = next && /^m(?!aj)/.test(next.symbol);
  const jazz = ["C4J", "C5J", "C7", "C8"].includes(c.id);
  const s = h.symbol;
  if (/\/[A-G]/.test(h.label) || /\+6|quartal|#5/.test(s)) return;
  if (s === "dim7" && !/pivot/i.test(c.name))
    return [
      "Whole-half diminished",
      "diminished seventh",
      [],
      ["dim7add9", "dim7add11"],
      "dim7add9add11",
    ];
  if (s.startsWith("dim")) return;
  if (s === "m7b5" && c.name === "Applied half-diminished")
    return ["Locrian", "applied leading tone", [], ["ø7add11"], ["ø7b9"]];
  if (s === "m7b5")
    return [
      "Locrian ♮2",
      "minor predominant",
      [],
      ["ø9", "ø7add11", "ø11"],
      ["ø7b13"],
    ];
  if (s === "mMaj7")
    return [
      "Melodic minor",
      "minor tonic",
      "mMaj9",
      ["mMaj11", "mMaj13"],
      "mMaj13",
    ];
  if (s === "m6" || s === "m6/9")
    return ["Melodic minor", "minor sixth", "m6/9", ["m6add11", "m6/9add11"]];
  if (s === "6" || s === "6/9") return ["Ionian", "major sixth", "6/9"];
  if (s === "7sus4" || s === "13sus4")
    return ["Mixolydian", "suspended dominant", ["9sus4", "13sus4"], "13sus4"];
  if (/^m(?!aj)/.test(s)) {
    if (c.name === "Phrygian pedal")
      return ["Phrygian", "modal tonic", "m11", [], "m7b9"];
    if (c.name === "Dorian vamp" || (c.name === "Dorian IV" && degree === 0))
      return [
        "Dorian",
        "modal tonic",
        ["m9", "m11", "m13"],
        ["m11", "m13"],
        "m13",
      ];
    if (c.name === "Relative minor cadence" && degree === 2)
      return [
        "Aeolian",
        "minor iv",
        ["m9", "m11"],
        ["m7b13", "m9b13"],
        "m11b13",
      ];
    if (c.name === "Parallel minor" && degree === 0)
      return [
        "Aeolian",
        "minor center",
        ["m9", "m11"],
        ["m7b13", "m9b13"],
        "m11b13",
      ];
    if (!c.minor && degree === 9 && next?.symbol === "m7")
      return [
        "Aeolian",
        "diatonic vi",
        ["m9", "m11"],
        ["m7b13", "m9b13"],
        "m11b13",
      ];
    if (
      (motion === 7 && /^(7|9|13)/.test(next.symbol)) ||
      (motion === 1 && /^7/.test(next.symbol))
    )
      return [
        "Dorian",
        "local ii",
        ["m9", "m11", "m13"],
        ["m11", "m13"],
        "m13",
      ];
    if (!c.minor && degree === 4 && c.name !== "Relative minor cadence")
      return ["Phrygian", "diatonic iii", "m11", [], "m7b9"];
    if (
      (c.minor && degree === 0) ||
      (degree === 9 && !c.minor) ||
      (minorTarget && motion === 7)
    )
      return [
        "Aeolian",
        "minor center",
        ["m9", "m11"],
        ["m7b13", "m9b13"],
        "m11b13",
      ];
    if (degree === 5 && !c.minor)
      return [
        "Dorian",
        "minor subdominant",
        ["m9", "m11", "m13"],
        ["m11", "m13"],
        "m13",
      ];
    return [
      "Dorian",
      "minor harmony",
      ["m9", "m11", "m13"],
      ["m11", "m13"],
      "m13",
    ];
  }
  if (
    s === "maj" &&
    degree === 7 &&
    !next &&
    ["Pivot to dominant", "Monte"].includes(c.name)
  )
    return ["Ionian", "local tonic", ["maj9", "maj13"], "maj13"];
  if (c.name === "Dorian IV" && degree === 5)
    return ["Mixolydian", "Dorian IV", ["9", "13"], "13"];
  if (c.name === "Deceptive applied dominant" && degree === 4)
    return ["Phrygian dominant", "V of vi", ["7b9", "7b13"], "7b9b13"];
  if (s === "7#9b13")
    return ["Altered", "altered dominant", "7b13", "7#9b13", "7b9#9#11b13"];
  if (/^(7|9|13)/.test(s) || (s === "maj" && degree === 7 && motion === 7)) {
    if (motion === 1 || (motion === 10 && !minorTarget && jazz))
      return [
        "Lydian dominant",
        motion === 1 ? "substitute dominant" : "backdoor dominant",
        ["9", "13", "7#11"],
        ["9#11", "13#11"],
        "13#11",
      ];
    if (s.includes("b9") || (motion === 7 && minorTarget))
      return [
        "Phrygian dominant",
        "minor-key dominant",
        ["7b9", "7b13"],
        "7b9b13",
      ];

    return ["Mixolydian", "dominant", ["9", "13"], "13"];
  }
  if (!/^(maj|maj7|maj9)$/.test(s)) return;
  if (c.name === "Mixolydian vamp" && degree === 10)
    return [
      "Lydian",
      "modal bVII",
      ["maj9", "maj13", "maj7#11"],
      ["maj9#11", "maj13#11"],
      "maj13#11",
    ];
  if (s === "maj" && c.name === "Borrowed bVII" && degree === 10)
    return ["Mixolydian", "borrowed bVII", ["9", "13"], "13"];
  if (c.name === "Borrowed bVI" && degree === 8)
    return [
      "Lydian",
      "borrowed bVI",
      ["maj9", "maj13", "maj7#11"],
      ["maj9#11", "maj13#11"],
      "maj13#11",
    ];
  if (c.name === "Mixolydian vamp" && degree === 0)
    return ["Mixolydian", "modal tonic", ["9", "13"], "13"];
  if (
    (c.name === "Lydian pedal" && degree === 0) ||
    (!c.minor && degree === 5) ||
    (c.minor && degree === 8)
  )
    return [
      "Lydian",
      "raised fourth",
      ["maj9", "maj13", "maj7#11"],
      ["maj9#11", "maj13#11"],
      "maj13#11",
    ];
  if (s === "maj" && ((c.minor && degree === 10) || (!c.minor && degree === 7)))
    return ["Mixolydian", "dominant region", ["9", "13"], "13"];
  return ["Ionian", "major harmony", ["maj9", "maj13"], "maj13"];
}
// Separate a symbol's defining tensions from optional lower extensions.
const isTension = (d) => /^[b#]?(9|11|13)$/.test(d);
function tensionLimit(tier, setting) {
  if (setting === "Unrestricted") return Infinity;
  return [1, 2, 3].includes(+setting) ? +setting : [0, 1, 2, Infinity][tier];
}
function colorVoicing(symbol, scale, limit, tier) {
  const q = qualities[symbol];
  const optional = optionalDegrees(q);
  const required = q.ds.filter((d) => isTension(d) && !optional.includes(d));
  if (required.length > limit) return;
  const extra = optional.filter(isTension);
  const tensions = required.slice();
  while (extra.length && tensions.length < limit) {
    tensions.push(...extra.splice(Math.floor(Math.random() * extra.length), 1));
  }
  const degrees = q.ds.filter((d) => {
    if (isTension(d)) return tensions.includes(d);
    if (d === "5" && optional.includes(d))
      return (
        scales[scale].notes.includes(7) &&
        (tier === 3 || (tier === 2 && Math.random() < 0.25))
      );
    return true;
  });
  if (!degrees.every((d) => scales[scale].notes.includes(mod(semitone(d)))))
    return;
  return degrees;
}
function addProgressionColors(c, hs, home, tier, setting) {
  if (
    /Static upper triad|Applied German sixth|Hexatonic cycle|Suspension chain|line cliché|lament bass|cadential six-four|passing six-four|pedal six-four|arpeggiated six-four|chromatic bass|Phrygian half|Neapolitan|sixth pivot/i.test(
      c.name,
    ) ||
    c.chords.some((x) => x.endsWith("+6"))
  )
    return;
  const source = hs.slice();
  source.forEach((h, i) => {
    const row = progressionPalette(c, source, i, home);
    if (!row) return;
    let [scale, role, ...options] = row;
    const next = source[i + 1];
    const limit = tensionLimit(tier, setting);
    const jazz = ["C4J", "C5J", "C7", "C8"].includes(c.id);
    // Change the scale together with the vocabulary, only in compatible roles.
    if (tier >= 2 && jazz && Math.random() < (tier === 3 ? 0.65 : 0.45)) {
      if (
        h.symbol === "7" &&
        next &&
        mod(h.root - next.root) === 7 &&
        role !== "Dorian IV"
      ) {
        if (tier === 3 && limit >= 3 && Math.random() < 0.2) {
          scale = "Whole tone";
          role = "whole-tone dominant";
          options = [[], [], "9#11b13"];
        } else if (Math.random() < 0.5) {
          scale = "Half-whole diminished";
          role = "diminished dominant";
          options = [
            [],
            ["7b9", "7#9", "13b9", "13#9", "7b9#11", "7#9#11"],
            ["13b9#11", "13#9#11", "13b9#9#11"],
          ];
        } else {
          scale = "Altered";
          role = "altered dominant";
          options = [
            [],
            ["7b9", "7#9", "7b13", "7b9b13", "7#9b13", "7b9#11", "7#9#11"],
            ["7b9#9", "7b9#9b13", "7b9#11b13", "7#9#11b13", "7b9#9#11b13"],
          ];
        }
      } else if (role === "suspended dominant") {
        scale = "Dorian b2";
        options = [[], ["7susb9", "13susb9"]];
      } else if (role === "major sixth") {
        scale = "Lydian";
        options = [[], ["6#11", "6/9#11"]];
      } else if (h.symbol === "mMaj7" && limit >= 2) {
        scale = "Lydian b3";
        options = [[], ["mMaj9#11"], "mMaj13#11"];
      } else if (
        tier === 3 &&
        role === "major harmony" &&
        mod(h.root - home) === 0
      ) {
        if (limit >= 2 && Math.random() < 0.5) {
          scale = "Lydian augmented";
          options = [[], [], "maj9#5#11"];
        } else {
          scale = "Lydian #2";
          options = [[], [], "maj7#9"];
        }
      } else if (
        tier === 3 &&
        role === "minor center" &&
        mod(h.root - home) === 0
      ) {
        scale = "Dorian #4";
        options = [[], [], "m7#11"];
      }
    }
    const structure = qualities[h.symbol].ds.filter(
      (d) => d !== "5" && !isTension(d),
    );
    const groups = options
      .slice(0, tier)
      .map((group) =>
        [group].flat().flatMap((symbol) => {
          const degrees = colorVoicing(symbol, scale, limit, tier);
          return degrees && structure.every((d) => degrees.includes(d))
            ? [{ symbol, degrees }]
            : [];
        }),
      )
      .filter((group) => group.length);
    if (!groups.length) return;
    const { symbol, degrees } = pick(
      Math.random() < 0.7 ? groups.at(-1) : groups.flat(),
    );
    const voiced = chord(symbol, h.root);
    voiced.ns = degrees.map((d) => h.root + semitone(d)).sort((a, b) => a - b);
    hs[i] = {
      ...voiced,
      color: {
        scale,
        role,
        original: h.label,
        tensions: degrees.filter(isTension),
      },
    };
  });
}

// Optimize the phrase jointly. Keep bass pitch classes (including written
// inversions) independent from the upper voices. Only transpose by octaves.
function voicingCandidates(h, shift, omitRoot) {
  const original = h.ns;
  if (h.symbol.endsWith("+6") || h.symbol === "quartal") return [original];
  const bassless = omitRoot && original.length >= 4 && !/\/[A-G]/.test(h.label);
  const upper = unique(original.slice(1).map(mod)).sort((a, b) => a - b);
  if (original.length === 3 && !bassless) upper.push(mod(original[0]));
  const choices = [];
  for (let low = 48 + shift; low <= 68 + shift; low++) {
    if (!upper.includes(mod(low))) continue;
    const top = sorted(upper.map((n) => low + mod(n - low)));
    if (bassless) {
      choices.push(top);
      continue;
    }
    for (
      let bass = 36 + shift + mod(original[0]);
      bass <= 54 + shift;
      bass += 12
    ) {
      if (low - bass >= 3 && low - bass <= 21) choices.push([bass, ...top]);
    }
  }
  return choices.length ? choices : [original];
}
function movement(a, b) {
  let cost = Math.abs(a[0] - b[0]) * 0.7 + Math.abs(a.at(-1) - b.at(-1)) * 1.4;
  const nearest = (x, ys) => Math.min(...ys.map((y) => Math.abs(x - y)));
  for (const [left, right] of [
    [a, b],
    [b, a],
  ]) {
    for (const n of left.slice(1)) {
      const d = nearest(n, right.slice(1));
      cost += d + 0.25 * d * d;
      if (d && right.slice(1).some((x) => mod(x) === mod(n))) cost += 2;
    }
  }
  if (a.length === b.length)
    for (let i = 1; i < a.length; i++) cost += Math.abs(a[i] - b[i]);
  return cost;
}
function leadVoices(hs, octave, rootless) {
  const shift = octave * 12;
  let paths = [{ cost: 0, notes: [] }];
  for (const h of hs) {
    paths = voicingCandidates(h, shift, rootless).map((ns) => {
      const register =
        Math.abs(ns.at(-1) - 67 - shift) * 0.4 +
        Math.abs(ns[0] - 44 - shift) * 0.2;
      let best;
      for (const path of paths) {
        const previous = path.notes.at(-1);
        let cost = path.cost + register;
        if (previous) {
          cost += movement(previous, ns);
          const before = hs[path.notes.length - 1];
          if (
            /^(7|9|13)/.test(before.symbol) &&
            mod(before.root - h.root) === 7
          ) {
            for (const n of previous.slice(1)) {
              if (mod(n - before.root) === 4 && ns.includes(n + 1)) cost -= 5;
              if (
                mod(n - before.root) === 10 &&
                (ns.includes(n - 1) || ns.includes(n - 2))
              )
                cost -= 5;
            }
          }
        }
        if (!best || cost < best.cost)
          best = { cost, notes: [...path.notes, ns] };
      }
      return best;
    });
  }
  const best = paths.reduce((a, b) => (a.cost <= b.cost ? a : b));
  hs.forEach((h, i) => (h.ns = best.notes[i]));
}

// Optional degrees never include a named alteration or the top extension.
function optionalDegrees(q) {
  const ds = q.ds;
  const seventh = ds.includes("7") || ds.includes("b7");
  const optional = [];
  if (ds.includes("5") && (seventh || ds.includes("#11") || ds.includes("b6")))
    optional.push("5");
  if (ds.includes("9") && (ds.includes("11") || ds.includes("13")) && seventh)
    optional.push("9");
  if (ds.includes("11") && ds.includes("13")) optional.push("11");
  return optional;
}
function voicedExercise(c, r, opt) {
  const q = qualities[c.symbol];
  const flexible = !c.style && ["A1", "A2", "A3", "A4J", "A5J"].includes(c.id);
  const rootless = flexible && opt.chordMode === "Rootless" && q.ds.length >= 4;
  const h = chord(c.symbol, r, c.style, opt.inv, opt.spread);
  if (flexible && opt.chordMode && opt.chordMode !== "Complete") {
    const omit = optionalDegrees(q).filter(
      (d) => Math.random() < (d === "5" ? 0.62 : 0.45),
    );
    if (rootless) omit.push("1");
    // Keep at least three voices when possible, and the guide-tone pair
    // for rootless seventh chords.
    const remove = omit.map((d) => mod(semitone(d)));
    h.ns = h.ns.filter((n) => !remove.includes(mod(n - r)));
    if (rootless) h.style = "rootless";
    if (
      ["add9", "add11"].includes(c.symbol) &&
      !opt.inv &&
      Math.random() < 0.5
    ) {
      const n = r + q.notes.at(-1);
      h.ns = sorted(h.ns.map((x) => (x === n || x === n + 12 ? n - 12 : x)));
    }
  }
  h.omitted = q.ds.filter(
    (d) => !h.ns.some((n) => mod(n - r) === mod(semitone(d))),
  );
  return h;
}

// Check actual pitch classes against the candidate's own omission policy.
// This is deliberately asymmetric: m13 can lack 11, but m9add13 cannot
// account for an audible 11. Retain chord quality and all named alterations.
function compatibleSymbols(h) {
  const actual = new Set(h.ns.map((n) => mod(n - h.root)));
  const labels = [];
  for (const q of Object.values(qualities)) {
    if (
      /shell|N6|\+6|Tristan|Barron|SoWhat|cluster|quartal|quintal|split/.test(
        q.symbol,
      )
    )
      continue;
    const optional = optionalDegrees(q);
    if (!actual.has(0)) optional.push("1");
    const notes = q.notes.map(mod);
    if ([...actual].some((n) => !notes.includes(n))) continue;
    const missing = q.ds.filter((d, i) => !actual.has(notes[i]));
    if (!missing.every((d) => optional.includes(d))) continue;
    const label =
      note(h.root) +
      (q.symbol === "maj" ? "" : q.symbol === "whole-tone" ? "9#5" : q.symbol);
    labels.push(label);
  }
  return unique(labels);
}
