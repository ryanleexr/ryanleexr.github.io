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
