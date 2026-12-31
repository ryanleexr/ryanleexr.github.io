// References use the one-based PDF viewer page in the supplied editions.
function coaching(a) {
  const { c, h } = a;
  const reading = (text, source) =>
    "<p>" + text + "</p><small>Further reading · " + source + "</small>";
  if (c.name === "Prinner" || c.name === "Monte" || c.name === "Fonte")
    return reading(
      {
        Prinner:
          "Trace the parallel descents. The soprano moves 6–5–4–3 over bass degrees 4–3–2–1, often answering an opening gesture.",
        Monte:
          "Compare the two arrivals. The second local cadence repeats the first one a step higher.",
        Fonte:
          "The first unit lands in minor. The second answers a step lower in major.",
      }[c.name],
      "Gjerdingen, Music in the Galant Style, chs. 3, 4 and 7",
    );
  if (c.name === "Cadential six-four")
    return reading(
      "Follow the dominant bass through both sonorities. Count the sixth falling to the fifth and the fourth falling to the third above that bass.",
      "Aldwell & Schachter et al., Harmony & Voice Leading, unit 11",
    );
  if (c.name === "Neapolitan sixth" || c.symbol === "N6")
    return reading(
      "Build a major triad on the lowered second degree. With degree 4 in the bass it becomes the familiar Neapolitan sixth.",
      "Kostka & Payne et al., Tonal Harmony, ch. 21",
    );
  if (
    c.symbol === "quartal" ||
    c.name === "Quartal planing" ||
    c.symbol === "SoWhat"
  )
    return reading(
      "Listen from the bottom up in fourths. A stack can move as one shape, or individual parts can change interval quality to stay inside the key.",
      "Persichetti, Twentieth-Century Harmony, ch. 4",
    );
  if (
    c.style === "rootless" &&
    ["maj9", "m9", "13", "13b9", "7#9b13"].includes(c.symbol)
  ) {
    const low = mod(h.ns[0] - h.root);
    return reading(
      "The " +
        ([3, 4].includes(low) ? "third" : "seventh") +
        " is lowest here. Try the other position, then follow that voice through a ii–V–I. The third of ii can stay put as the seventh of V.",
      "Levine, The Jazz Piano Book, ch. 7",
    );
  }
  if (c.id === "A6")
    return reading(
      "Sing the lowest and highest pitches first. Add the bass root and listen for the intervals that determine quality.",
      "Haerle, Jazz Piano Voicing Skills, Shell Voicings",
    );
  if (c.pattern === "Triad pair")
    return reading(
      "Separate the first six pitches into two groups of three. The two triads share no pitch classes. Listen for the remaining scale degree in the tail.",
      "Weiskopf, Intervallic Improvisation, PDF p. 6",
    );
  if (
    c.pattern === "Enclosure" ||
    c.pattern === "Chromatic approach" ||
    c.task === "implied"
  )
    return reading(
      "Sing just the arrival notes. A chromatic pitch approaching a stable target need not imply a new scale.",
      "Ligon, Connecting Chords with Linear Harmony, ch. 1",
    );
  if (a.name === "Mixolydian" || c.symbol === "7sus4" || c.symbol === "9sus4")
    return reading(
      "Hold the fourth over a suspended dominant. Compare it with the same fourth above a dominant third, where it often resolves down a semitone.",
      "Levine, The Jazz Theory Book, ch. 3",
    );
  if (
    ["Ionian", "Major", "Lydian"].includes(a.name) ||
    ["maj7", "maj9", "6", "6/9"].includes(c.symbol)
  )
    return reading(
      "Ionian and Lydian both fit a plain major seventh or sixth. Listen for the fourth. A raised fourth points to Lydian, while the natural fourth often moves toward the third.",
      "Nettles & Graf, The Chord Scale Theory & Jazz Harmony, PDF pp. 25–26",
    );
  if (c.chords && ["C4C", "C4J", "C5J", "C7", "D2", "D5"].includes(c.id))
    return reading(
      "The global label measures each root from home. A local label names its target. A dominant a semitone above the target can replace the dominant a fifth above it because they share a tritone.",
      "Terefenko, Jazz Theory, ch. 13",
    );
  return "";
}

// Brackets mark playable examples. A suffix after @ moves the root by semitones.
const scaleUses = {
  Major: "Try [maj7] or [6] as the tonic",
  "Natural minor": "Try [m] or [m7] with the flat sixth in the melody",
  "Harmonic minor":
    "Try [mMaj7] with a flat sixth or hear [7b9@7] resolve to [m]",
  "Melodic minor": "Try [mMaj7] or [m6/9] as a minor tonic",
  "Classical melodic minor":
    "Over [m], raise the sixth and seventh ascending and lower them descending",
  "Whole tone": "Try [9#5] or [7#5] with a raised fourth",
  Ionian: "Over tonic [maj7], resolve the fourth to the third",
  Dorian:
    "Try [m7] as ii or [m13] in a modal vamp. Listen for the natural sixth",
  Mixolydian: "Try [7] as V, [13] on a vamp, or [7sus4] to sustain the fourth",
  Lydian: "Try [maj7#11], especially on IV",
  Phrygian: "Try a [m7] vamp or [7susb9]. Emphasize the flat second",
  Aeolian: "Try [m7] as vi or [m7b13] as a minor tonic",
  Locrian: "Try [m7b5] with a flat ninth",
  "Major pentatonic": "Try [6] or [7]",
  "Minor pentatonic": "Try [m7] or a blues [7]",
  "Major blues": "Over [maj] or [7], slide from the minor to the major third",
  "Minor blues": "Over [m7] or [7], connect 4 and 5 through b5",
  "Dominant pentatonic": "Try [9]",
  "Minor sixth pentatonic": "Try [m6] in a Dorian setting",
  "Suspended pentatonic": "Try [9sus4]",
  "Major seven pentatonic": "Try [maj9]",
  "Lydian pentatonic": "Try [maj9#11]",
  "Minor pentatonic b5": "Try [m7b5]",
  "Minor pentatonic maj7": "Try [mMaj7]",
  "Dominant pentatonic b9": "Try [7b9]",
  Hirajoshi: "Try [m] with a flat sixth in the melody",
  Insen: "Try [7susb9]",
  "Phrygian dominant": "Resolve [7b9b13] to [m@5]",
  "Locrian ♮6": "Try [m7b5] with b9 and 13",
  "Ionian #5": "Try [maj7#5]",
  "Dorian #4": "Try [m7#11]",
  "Lydian #2": "Try [maj7#11] with a sharp ninth",
  "Super Locrian bb7": "Try [dim7] as a leading-tone chord",
  "Lydian dominant":
    "Try [7#11] as a substitute dominant into [maj7@11] or a backdoor dominant into [maj7@2]",
  "Locrian ♮2": "Try [ø9] as ii in minor",
  Altered: "Try [7alt]. Compare [7b9b13] and [7#9#11] without a natural fifth",
  "Dorian b2":
    "Try [13susb9] and listen for the natural sixth against the flat second",
  "Lydian augmented": "Try [maj7#5#11]",
  "Mixolydian b6": "Try [9b13] with a perfect fifth",
  "Harmonic major": "Try [maj7] with b6 or the minor subdominant [m@5]",
  "Mixolydian b2": "Try [13b9] with a natural fourth in the line",
  "Dorian b5": "Try [ø9] with a natural thirteenth",
  "Lydian b3": "Try [mMaj7#11] or [mMaj9#11]",
  "Phrygian b4": "Try [m] with a lowered fourth",
  "Lydian augmented #2": "Try [maj7#5#11] with a sharp ninth",
  "Locrian bb7": "Try [dim7]",
  "Half-whole diminished": "Try [13b9#11]. Listen for the natural fifth",
  "Whole-half diminished":
    "Try [dim7] with whole-step approaches above its notes",
  Augmented: "Try [maj7#5] or the two interlocking triads [aug] and [aug@3]",
  "Inverse augmented":
    "Compare the interlocking augmented triads [aug] and [aug@1]",
  Tritone: "Try [7b9#11] or the two major triads [maj] and [maj@6]",
  "Dominant bebop": "Over [7], pass through the major seventh between 1 and b7",
  "Major sixth diminished": "Alternate [6] with [dim7@2]",
  "Minor sixth diminished": "Alternate [m6] with [dim7@2]",
  "Dorian bebop": "Try [m7] with a passing major third",
  "Melodic minor bebop": "Try [m6] with a passing sharp fifth",
  "Dominant sixth diminished": "Alternate [7] with [dim7@2]",
  "Dominant b5 diminished": "Alternate [7b5] with [dim7@2]",
  "Double harmonic major": "Try [maj] with b2 and b6",
  "Hungarian minor": "Try [mMaj7] with #4 and b6",
  "Hungarian major": "Try [13#9#11]",
  "Neapolitan major": "Try [mMaj7] with b2",
  "Neapolitan minor": "Try [mMaj7] with b2 and b6",
  Persian: "Try [maj(b5)] with b2 and b6",
  Prometheus: "Try [13#11] without the fifth",
  "Combined blues": "Mix both thirds and the flat fifth over [7]",
  Egyptian:
    "Try [9sus4], the suspended sound of the second major pentatonic rotation",
  "Man Gong": "Try [m] under the third major pentatonic rotation",
  Ritusen: "Try [sus4] under the fourth major pentatonic rotation",
  "Major pentatonic b6": "Try [maj] with a borrowed b6",
  "Major pentatonic b3": "Try [m6/9]",
  "Harmonic minor bebop": "Try [m] with both sevenths",
  "Bebop blues": "Try [7] with chromatic third and fifth approaches",
  "Major hexatonic": "Try [6] with the fourth in the melody",
  "Minor hexatonic": "Try [m6/9] with the fourth in the melody",
};
function scaleExplanation(name, root, tip) {
  const example = scaleUses[name];
  if (!example) return pretty(tip);
  const context = scales[name].context;
  const suffix = context.match(/ · mode .*/)?.[0] || "";
  const text = example + suffix + tip.slice(context.length);
  return text
    .split(/(\[[^\]]+\])/)
    .map((chunk) => {
      if (!chunk.startsWith("[")) return pretty(chunk);
      const [symbol, shift = 0] = chunk.slice(1, -1).split("@");
      const bass =
        48 +
        mod(root) +
        (Number(shift) > 6 ? Number(shift) - 12 : Number(shift));
      const examples = {
        "7alt": [0, 4, 10, 13, 15, 18, 20],
        "9#5": [0, 4, 8, 10, 14],
        "mMaj7#11": [0, 3, 7, 11, 18],
      };
      let intervals = examples[symbol] ?? qualities[symbol].notes;
      if (name === "Altered" || name === "Prometheus")
        intervals = intervals.filter((n) => n !== 7);
      const label = pretty(
        chordNotation(note(bass) + (symbol === "maj" ? "" : symbol)),
      );
      return (
        '<button class="example" data-example="' +
        intervals.map((n) => bass + n).join(",") +
        '">▶ ' +
        label +
        "</button>"
      );
    })
    .join("");
}
