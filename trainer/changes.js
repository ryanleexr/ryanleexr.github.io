// Templates in C. Each tagged span uses inclusive, one-based indices.
const families = {
  Cadence:
    "Hear how the final bass and upper voices reinforce or avoid a point of rest.",
  "Diatonic motion":
    "Follow the bass degrees and listen for common tones between neighboring chords.",
  "Applied harmony":
    "A temporary dominant or leading tone points to a chord other than the home tonic.",
  "ii–V–I variant":
    "Follow the predominant into the dominant and listen for the third and seventh resolving.",
  Substitution:
    "Compare the approach chord with the ordinary V of the destination.",
  "Chromatic harmony": "Trace altered scale degrees into their destinations.",
  Modulation: "Locate the first cadence that confirms the new center.",
  Sequence:
    "Listen for a repeated interval pattern transposed to successive roots.",
  "Multi-tonic":
    "Group each dominant with its target and compare the distances between the tonics.",
  "Modal / nonfunctional":
    "Listen for a common bass, shared collection or recurring voicing shape.",
  Turnaround: "Follow the harmonic route back to the beginning of the phrase.",
};
function changes(id, title, family, rows) {
  const groups = [[], [], []];
  for (const r of rows.trim().split("\n")) {
    const [t, name, seq, tip, spans] = r.split("|");
    const chords = seq.split(" ");
    const tags = [[1, chords.length, family, name]];
    if (spans)
      for (const span of spans.split(",")) {
        const [a, b, f, n] = span.split(":");
        tags.push([+a, +b, Object.keys(families)[f], n]);
      }
    groups[+t[0]].push({
      name,
      chords,
      tags,
      minor: t.includes("m"),
      tip: tip || families[family],
    });
  }
  level("Progressions", id, title, groups);
}
changes(
  "C1",
  "Diatonic harmony",
  "Diatonic motion",
  `
0|Dominant return|G C
0|Subdominant return|F C
0|Three primary chords|C F G C
0m|Minor primary chords|Cm Fm G Cm
0|Predominant ii|C Dm G C
1|Relative minor|C Am F G
1|Descending thirds|C Am F Dm
1m|Natural minor|Cm Ab Eb Bb
2|Leading-tone approach|C Bdim/D C/E
2m|Minor predominant|Cm Ddim/F G Cm`,
);
changes(
  "C2",
  "Cadences & inversions",
  "Cadence",
  `
0|Authentic|F G7 C|V resolves to I. Check the soprano and bass for perfect versus imperfect closure.
0|Half|C Dm/F G|The phrase comes to rest on V.
0|Deceptive|Dm G7 Am|The leading tone rises to tonic while the bass moves to vi.
0|Plagal|C F C
1m|Phrygian half|Cm Fm/Ab G|The bass descends by semitone from b6 to 5.
1|Cadential six-four|Dm/F C/G G7 C|The sixth and fourth above G resolve to the fifth and third.
1|Minor plagal|F Fm C
2|Passing six-four|C G/D C/E
2|Pedal six-four|C F/C C
2|Dominant suspension|Dm7 G7sus4 G7 C`,
);
changes(
  "C3",
  "Sequences",
  "Sequence",
  `
0|Descending fifths|C F Bdim Em Am Dm G C
0|Ascending fifths|F C G Dm Am Em
1|Parallel sixth chords|C/E Dm/F Em/G F/A
1|Romanesca bass|C G/B Am Em/G F C/E Dm G
1m|Lament bass|Cm G/B Cm/Bb F/A Ab G
2|Ascending 5–6|C Am/C Dm Bdim/D Em C/E
2|Monte|C7 F D7 G
2|Fonte|A7 Dm G7 C`,
);
changes(
  "C4C",
  "Tonicization",
  "Applied harmony",
  `
0|V of V|C D7 G7 C
0|V of ii|C A7 Dm G7 C
0|V of vi|C E7 Am F
1|V of iii|C B7 Em Am
1|V of IV|C C7 F G
1|Leading tone of V|C F#dim7 G C
1|Dominant chain|E7 A7 D7 G7 C
2|Applied ninth|C A7b9 Dm G9 C
2|Applied inversion|C D7/F# G C
2|Deceptive applied dominant|C E7 F G C`,
);
changes(
  "C4J",
  "Jazz cadences",
  "ii–V–I variant",
  `
0|Major|Dm7 G7 Cmaj7
0|Major sixth target|Dm9 G13 C6
0m|Minor|Dm7b5 G7b9 Cm
1m|Minor sixth target|Dm7b5 G7#9b13 Cm6
1m|Minor-major target|Dm7b5 G7b9 CmMaj7
1|Related ii|Em7 A7 Dm7 G7 Cmaj7||1:3:3:Related ii,3:5:3:Major
2|Mixed minor target|Em7 A7b9 Dm9 Db13#11 Cmaj9||1:3:3:Related ii,3:5:3:Substitute dominant`,
);
changes(
  "C4J",
  "Jazz cadences",
  "Turnaround",
  `
0|Diatonic turnaround|Cmaj7 Am7 Dm7 G7
0|Secondary dominant turnaround|Cmaj7 A7 Dm7 G7
1|Mediant opening|Em7 Am7 Dm7 G7
1|Dominant bridge|E7 A7 D7 G7
1|Quick-change blues|C7 F7 C7 C7
2m|Minor line cliché|Cm CmMaj7 Cm7 Cm6
2|Jazz blues opening|C7 F7 C7 Gm7 C7 F7 F#dim7 C7/G`,
);
changes(
  "C5C",
  "Chromatic harmony",
  "Chromatic harmony",
  `
0|Borrowed iv|C F Fm C|Scale degree 6 falls through b6 to 5.
0m|Neapolitan sixth|Cm Db/F G7 Cm|The lowered second scale degree colors a first-inversion predominant.
0m|Italian sixth|Cm It+6 G Cm|The outer voices b6 and #4 expand to an octave on 5.
0m|German sixth|Cm Ger+6 Cm/G G Cm|A cadential six-four separates the German sixth and V.
1m|French sixth|Cm Fr+6 G Cm
1|Borrowed bVI|C Ab G C
1|Chromatic mediant|C E C
1|Common-tone diminished|C Cdim7 C
1m|Picardy third|Cm Fm G7 C
2|Doubly chromatic mediant|C Abm C
2|Hexatonic cycle|C Cm Ab Abm E Em C
2m|Swiss sixth|Cm Swiss+6 C/G G C`,
);
changes(
  "C5J",
  "Jazz substitutions",
  "ii–V–I variant",
  `
0|Substitute dominant|Dm7 Db7 Cmaj7|The substitute shares the dominant tritone and moves down a semitone.
0|Backdoor|Fm7 Bb7 Cmaj7|Minor iv leads to bVII7, resolving up a whole step to I.
1|Substitute ii–V|Abm7 Db7 Cmaj7
1|Extended backdoor|Fm9 Bb13 C6/9
2|Secondary backdoor|Cm7 F7 Gmaj7 G7 Cmaj7||1:3:3:Backdoor`,
);
changes(
  "C5J",
  "Jazz substitutions",
  "Substitution",
  `
0|Tritone sub|Db7 Cmaj7
0|Backdoor dominant|Bb7 Cmaj7
0|Passing diminished|Cmaj7 C#dim7 Dm7 G7
1|SubV of ii|Cmaj7 Eb7 Dm7 G7 Cmaj7
1|SubV of V|Dm7 Ab7 G7 Cmaj7
1|SubV of vi|Cmaj7 Bb7 Am7
1|Minor subdominant|Fm6 Cmaj7
2|SubV of iii|Cmaj7 F7 Em7
2|SubV of IV|Cmaj7 Gb7 Fmaj7
2|Descending diminished|Em7 Ebdim7 Dm7 G7
2|Suspended dominant|Dm9 G13sus4 Cmaj9`,
);
changes(
  "C6",
  "Changing centers",
  "Modulation",
  `
0|Pivot to dominant|C Am D7 G|vi becomes ii of the new major center.
0|Relative minor cadence|C F Dm E7 Am
0|Descending whole step|Dm7 G7 Cmaj7 Cm7 F7 Bbmaj7||1:3:3:Major,4:6:3:Major
1|Descending semitone|Dm7 G7 Cmaj7 C#m7 F#7 Bmaj7||1:3:3:Major,4:6:3:Major
1|Parallel minor|C G7 C Cm Fm G7 Cm
1|Ascending semitone|Dm7 G7 Cmaj7 Ebm7 Ab7 Dbmaj7
2|Diminished pivot|C Bdim7 Ddim7 Eb|The same diminished collection takes on a new leading tone.
2|German sixth pivot|Cm Ger+6 Db/F Ab7 Db|The augmented sixth becomes a dominant seventh of bII.
2|Common-tone shift|C Ab Bbm7 Eb7 Abmaj7`,
);
changes(
  "C7",
  "Reharmonization",
  "Turnaround",
  `
0|Chromatic dominants|Cmaj7 Eb7 Dm7 Db7 Cmaj7||3:5:3:Substitute dominant
0|Extended dominants|Cmaj7 E7 A7 D7 G7 Cmaj7
1|Tadd Dameron dominants|Cmaj7 Eb7 Ab7 Db7 Cmaj7
1|Major seventh planing|Cmaj7 Ebmaj7 Abmaj7 Dbmaj7 Cmaj7
1|Interpolated ii chords|Em7 A7 Ebm7 Ab7 Dm7 G7 Cmaj7||5:7:3:Major
2|Pedal turnaround|Cmaj7/G Am7/G Dm7/G G7 Cmaj7
2|Alternating substitutes|Cmaj7 Bb7 A7 Ab7 G7 Cmaj7`,
);
changes(
  "C8",
  "Multi-tonic & modal",
  "Multi-tonic",
  `
0|Three tonics|Cmaj7 Eb7 Abmaj7 B7 Emaj7 G7 Cmaj7|Successive major centers descend by major third.
0|Coltrane substitution|Dm7 Eb7 Abmaj7 B7 Emaj7 G7 Cmaj7|The outer ii and I frame three V–I arrivals a major third apart.
1|Ascending thirds|Cmaj7 B7 Emaj7 Eb7 Abmaj7 G7 Cmaj7
1|Four tonics|Bb7 Ebmaj7 Db7 Gbmaj7 E7 Amaj7 G7 Cmaj7
2|Paired approaches|Bbm7 Eb7 Abmaj7 F#m7 B7 Emaj7 G7 Cmaj7||1:3:3:Major,4:6:3:Major`,
);
changes(
  "C8",
  "Multi-tonic & modal",
  "Modal / nonfunctional",
  `
0m|Dorian vamp|Cm7 F7 Cm7
0|Mixolydian vamp|C Bb C
0|Lydian pedal|C D/C C
1m|Phrygian pedal|Cm Db/C Cm
1|Chromatic planing|Cmaj7 Dbmaj7 Dmaj7 Ebmaj7
1|Static upper triad|C C/Bb C/Ab C/G
2|Whole-tone movement|C7#5 D7#5 E7#5 F#7#5
2|Quartal planing|Cquartal Dquartal Equartal Fquartal`,
);
for (const [id, title, ids] of [
  ["D2", "Moving harmony", ["C4J", "C5J"]],
  ["D3", "Shifting centers", ["C6", "C8"]],
]) {
  for (const c of catalog.filter((c) => ids.includes(c.id)))
    catalog.push({ ...c, track: "Integrated", id, title });
}
catalog.forEach((c, i) => (c.index = i));
// Integrated listening tasks reuse the same progressions and transposition rules.
for (const [id, title, task] of [
  ["D4", "Changing chord scales", "scales"],
  ["D5", "Find the substitution", "change"],
  ["D6", "Bass & soprano", "outer"],
  ["D7", "Implied harmony", "implied"],
  ["D8", "Upper structures", "overlay"],
  ["D9", "Full transcription", "exact"],
]) {
  for (const [tier, group] of [
    [
      ["Dm7 G7 Cmaj7", "Dorian|Mixolydian|Ionian"],
      ["Dm7 Db7 Cmaj7", "Dorian|Lydian dominant|Ionian"],
    ],
    [
      ["Fm7 Bb7 Cmaj7", "Dorian|Lydian dominant|Ionian"],
      ["Dm7b5 G7b9 Cm", "Locrian ♮2|Phrygian dominant|Melodic minor"],
    ],
    [
      [
        "Em7 A7 Dm7 G7 Cmaj7",
        "Dorian|Altered|Dorian|Half-whole diminished|Lydian",
      ],
    ],
  ].entries())
    for (const [seq, scaleList] of group) {
      const source = catalog.find((c) => c.chords?.join(" ") === seq);
      if (!source) throw Error(seq);
      catalog.push({
        ...source,
        id,
        title,
        track: "Integrated",
        task,
        tier,
        scaleList: scaleList.split("|"),
        index: catalog.length,
      });
    }
}
changes(
  "C2",
  "Cadences & inversions",
  "Cadence",
  `
1|Imperfect authentic|Dm/F G7/B C|The dominant is inverted, weakening the close.
1|Arpeggiated six-four|C C/E C/G C
1|Dominant prolongation|G7 C/G G7 C
2|Suspension chain|C Fmaj7 F G7sus4 G7 C
2|Evaded arrival|Dm G7 C/E F G7 C`,
);
changes(
  "C4C",
  "Tonicization",
  "Applied harmony",
  `
1|Leading tone of ii|C C#dim7 Dm G7 C
1|Leading tone of vi|C G#dim7 Am
2|Leading tone of iii|C D#dim7 Em
2|Leading tone of IV|C Edim7 F
2|Applied half-diminished|C F#m7b5 G C`,
);
changes(
  "C5C",
  "Chromatic harmony",
  "Chromatic harmony",
  `
0|Borrowed bVII|C Bb F C
1|Borrowed bIII|C Eb F C
1|Borrowed half-diminished|C Dm7b5 G7 C
1m|Dorian IV|Cm F G7 Cm
2|Applied German sixth|C Eb7 G/D D7 G|In G the E-flat seventh pitches can be respelled as an augmented sixth.
2|Chromatic bass exchange|C G/B C7/Bb F/A Fm/Ab C/G`,
);
changes(
  "C7",
  "Reharmonization",
  "Sequence",
  `
0|Descending dominant chain|E7 Eb7 D7 Db7 Cmaj7
1|Sliding ii–V|Em7 A7 Ebm7 Ab7 Dm7 G7 Cmaj7
1|Minor-third dominants|E7 Db7 Bb7 G7 Cmaj7
2|Diminished approach chain|Cmaj7 C#dim7 Dm7 D#dim7 Em7 A7 Dm7 G7`,
);
catalog.forEach((c, i) => (c.index = i));
changes(
  "C3",
  "Sequences",
  "Sequence",
  `
2|Prinner|F C/E G7/D C|The outer parts descend together in tenths.`,
);
catalog.at(-1).index = catalog.length - 1;
