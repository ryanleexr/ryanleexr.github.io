const catalog = [],
  qualities = {},
  scales = {};
const mod = (n) => ((n % 12) + 12) % 12;
function semitone(d) {
  const n = parseInt(d.replace(/[^0-9]/g, "")) - 1;
  return (
    [0, 2, 4, 5, 7, 9, 11][n % 7] +
    12 * Math.floor(n / 7) +
    (d.match(/#/g) || []).length -
    (d.match(/b/g) || []).length
  );
}
function level(track, id, title, groups) {
  groups.forEach((group, tier) =>
    group.forEach((item) => catalog.push({ track, id, title, tier, ...item })),
  );
}
function quality(symbol, degrees) {
  const ds = degrees.split(" ");
  qualities[symbol] = { symbol, ds, notes: ds.map(semitone) };
}
for (const row of `maj 1 3 5
m 1 b3 5
dim 1 b3 b5
aug 1 3 #5
sus2 1 2 5
sus4 1 4 5
5 1 5
maj(b5) 1 3 b5
m(#5) 1 b3 #5
maj7 1 3 5 7
7 1 3 5 b7
m7 1 b3 5 b7
m7b5 1 b3 b5 b7
dim7 1 b3 b5 bb7
mMaj7 1 b3 5 7
maj7#5 1 3 #5 7
7#5 1 3 #5 b7
7b5 1 3 b5 b7
maj7b5 1 3 b5 7
dimMaj7 1 b3 b5 7
7sus4 1 4 5 b7
maj7sus4 1 4 5 7
6 1 3 5 6
m6 1 b3 5 6
6/9 1 3 5 6 9
m6/9 1 b3 5 6 9
6#11 1 3 5 6 #11
m6add11 1 b3 5 6 11
9sus4 1 4 5 b7 9
13sus4 1 4 5 b7 9 13
7susb9 1 4 5 b7 b9
7susb13 1 4 5 b7 b13
13susb9 1 4 5 b7 b9 13
maj9sus4 1 4 5 7 9
7sus2 1 2 5 b7
It+6 b6 8 #11
Fr+6 b6 8 9 #11
Ger+6 b6 8 b10 #11
Swiss+6 b6 8 #9 #11
N6 4 b6 b9
quartal 1 4 b7 b10
quintal 1 5 9 13
cluster 1 b2 2 b3
diatonic-cluster 1 2 3 4
split-third 1 b3 3 5
split-fifth 1 3 b5 #5
Tristan 1 #4 #6 #9
whole-tone 1 3 #5 b7 9
SoWhat 1 4 b7 b10 12
Barron 1 5 9 b10 12 18
shell7 1 3 b7
shellm7 1 b3 b7
shellMaj7 1 3 7`.split("\n")) {
  const [s, ...ds] = row.split(" ");
  quality(s, ds.join(" "));
}
for (const m of ["", "m"])
  for (const d of ["9", "11", "#11", "b9", "2", "4", "b6"])
    quality(m + "add" + d, "1 " + (m ? "b" : "") + "3 5 " + d);
function chordLevel(id, title, ...groups) {
  level(
    "Chords",
    id,
    title,
    groups.map((g) =>
      g.split(" ").map((symbol) => {
        if (!qualities[symbol]) {
          const [, prefix, num, tail] = symbol.match(
            /^(maj|mMaj|m|ø)?(7|9|11|13)(.*)$/,
          );
          const ds = [
            "1",
            prefix && /^(m$|mM|ø)/.test(prefix) ? "b3" : "3",
            prefix === "ø" ? "b5" : "5",
            /maj/i.test(prefix) ? "7" : "b7",
          ];
          if (+num >= 9 && !/[b#]9/.test(tail)) ds.push("9");
          if (
            +num === 11 ||
            (+num === 13 &&
              prefix?.startsWith("m") &&
              !prefix.startsWith("maj"))
          )
            ds.push("11");
          if (+num === 13) ds.push("13");
          for (const d of tail.match(/[b#]?\d+/g) || []) {
            if (d.endsWith("5")) ds[2] = d;
            else ds.push(d);
          }
          quality(symbol, ds.join(" "));
        }
        return { name: symbol, symbol };
      }),
    ),
  );
}
chordLevel("A1", "Triads", "maj m dim aug", "sus2 sus4 5", "maj(b5) m(#5)");
chordLevel(
  "A2",
  "Sevenths",
  "maj7 7 m7 m7b5 dim7",
  "mMaj7 maj7#5 7#5 7b5 7sus4",
  "maj7b5 dimMaj7 maj7sus4",
);
chordLevel(
  "A3",
  "Sixths & added tones",
  "6 m6 6/9 m6/9 add9 madd9 9sus4",
  "add11 madd11 add#11 13sus4 7susb9 maj9sus4 7sus2",
  "6#11 m6add11 addb9 addb6 7susb13 13susb9",
);
chordLevel("A4C", "Chromatic predominants", "N6 It+6 Ger+6", "Fr+6", "Swiss+6");
quality("m9add13", "1 b3 5 b7 9 13");
quality("ø7add11", "1 b3 b5 b7 11");
quality("dim7add9", "1 b3 b5 bb7 9");
quality("dim7add11", "1 b3 b5 bb7 11");
quality("dim7add9add11", "1 b3 b5 bb7 9 11");
quality("6/9#11", "1 3 5 6 9 #11");
quality("m6/9add11", "1 b3 5 6 9 11");
quality("m9b13", "1 b3 5 b7 9 b13");
quality("mMaj13#11", "1 b3 5 7 9 #11 13");
quality("13b9#9#11", "1 3 5 b7 b9 #9 #11 13");

quality("7add4", "1 3 4 5 b7");
quality("maj9#5#11", "1 3 #5 7 9 #11");
chordLevel(
  "A4J",
  "Jazz extensions",
  "maj9 maj13 maj7#11 m9 m11 m13 9 13 ø11",
  "maj9#11 maj13#11 maj9#5 mMaj9 m7b13 11 9#11 13#11 7#11 9b13 ø9 7add4",
  "maj7#5#11 maj7#9 maj9b13 m7b9 m11b13 m7#11 mMaj11 mMaj13 mMaj9#11 ø7b9 ø7b13 dim7add9 dim7add11 maj9#5#11",
);
chordLevel(
  "A5C",
  "Color & clusters",
  "quartal quintal whole-tone",
  "split-third split-fifth diatonic-cluster",
  "Tristan cluster",
);
chordLevel(
  "A5J",
  "Altered dominants",
  "7b9 7#9 7b13 7b9b13 7#9b13 13b9",
  "7b9b5 7b9#5 7#9b5 7#9#5 7b9#11 7#9#11 7#11b13 9#11b13 13#9 13b9#11",
  "13#9#11 7b9#9 7b9#9b13 7b9#9#11 7b9#11b13 7#9#11b13 7b9#9#11b13",
);
function variants(id, title, ...groups) {
  level(
    "Chords",
    id,
    title,
    groups.map((g) =>
      g.split(" ").map((x) => {
        const [symbol, style] = x.split(":");
        return { name: symbol + " · " + style, symbol, style };
      }),
    ),
  );
}

variants(
  "A6",
  "Shells & rootless",
  "maj9:rootless m9:rootless 13:rootless",
  "13b9:rootless 7#9b13:rootless ø9:rootless 7:guides",
  "13#11:rootless 13sus4:rootless mMaj9:rootless 7b9:rootless",
);
chordLevel("A7", "Modern voicings", "SoWhat", "Barron");
variants(
  "A7",
  "Modern voicings",
  "maj7:drop2 m7:drop2 7:drop2",
  "maj7:drop3 m7:drop3 7:drop3 7:upper-D 7:upper-Ab",
  "maj7:drop24 7:drop24 7:upper-Gb 7:upper-A 7:upper-Eb 7:upper-Dbm",
);
variants(
  "A8",
  "Layered harmony",
  "maj:bass m:bass maj:over-D m:over-D",
  "maj:over-Db m:over-F# maj:over-Ebm m:over-Bm",
  "aug:over-D dim:over-E 7:over-Dmaj7 maj7:over-E7",
);
// Scale entries specify typical uses, not exclusive chord assignments.
function scaleLevel(id, title, ...groups) {
  level(
    "Scales",
    id,
    title,
    groups.map((g) =>
      g
        .split(";")
        .filter(Boolean)
        .map((row) => {
          const [name, pattern, context] = row.split("|");
          const notes = [...pattern].map((x) => parseInt(x, 12));
          scales[name] = { notes, context };
          return { name, notes, context };
        }),
    ),
  );
}
scaleLevel(
  "B1",
  "Foundations",
  "Major|024579b|maj7 or 6, especially tonic major;Natural minor|023578a|minor tonic or vi with a flat sixth;Harmonic minor|023578b|minor tonic with a raised leading tone;Melodic minor|023579b|mMaj7 or m6 with a natural sixth and seventh",
  "Whole tone|02468a|7#5 or 9#5 with no perfect fifth;Chromatic|0123456789ab|approach motion between chord tones",
  "Classical melodic minor|023579b|raised sixth and seventh going up, natural minor coming down",
);
scaleLevel(
  "B2",
  "Major modes",
  "Ionian|024579b|tonic maj7, resolve the fourth to the third;Dorian|023579a|ii minor or modal m13, listen for the natural sixth;Mixolydian|024579a|V7 or a dominant vamp with natural 9 and 13;Lydian|024679b|maj7#11, especially IV",
  "Phrygian|013578a|minor vamp or sus b9, emphasize the flat second;Aeolian|023578a|vi or minor tonic with b6;Locrian|013568a|half-diminished with b9",
);
scaleLevel(
  "B3",
  "Pentatonics & blues",
  "Major pentatonic|02479|major sixth or dominant chords;Minor pentatonic|0357a|minor seventh or blues dominant;Major blues|023479|major or dominant blues, b3 approaches 3;Minor blues|03567a|minor blues or dominant blues, b5 connects 4 and 5",
  "Dominant pentatonic|0247a|dominant ninth;Minor sixth pentatonic|03579|m6 or Dorian;Suspended pentatonic|0257a|9sus4;Major seven pentatonic|0247b|maj9",
  "Lydian pentatonic|02467|maj9#11;Minor pentatonic b5|0356a|half-diminished;Minor pentatonic maj7|0357b|mMaj7;Dominant pentatonic b9|0147a|7b9;Hirajoshi|02378|minor pedal with b6;Insen|0157a|sus b9",
);
function modes(id, title, parent, rows) {
  const ns = [...parent].map((x) => parseInt(x, 12)),
    groups = [[], [], []];
  rows.split(";").forEach((r, i) => {
    const [t, n, c] = r.split("|");
    const p = ns
      .map((_, j) => mod(ns[(i + j) % 7] - ns[i]).toString(12))
      .join("");
    groups[t].push(
      n + "|" + p + "|" + c + " · mode " + (i + 1) + " of " + title,
    );
  });
  scaleLevel(id, title, ...groups.map((g) => g.join(";")));
}
modes(
  "B4C",
  "Harmonic minor",
  "023578b",
  "0|Harmonic minor|mMaj7 with b6;1|Locrian ♮6|ø7 with b9 and 13;1|Ionian #5|maj7#5;1|Dorian #4|m7#11;0|Phrygian dominant|V7b9 b13 resolving to minor;2|Lydian #2|maj7#11 with #9;2|Super Locrian bb7|leading-tone diminished seventh",
);
modes(
  "B4J",
  "Melodic minor",
  "023579b",
  "0|Melodic minor|mMaj7 or m6/9;1|Dorian b2|13sus b9, also Phrygian ♮6;1|Lydian augmented|maj7#5 #11;0|Lydian dominant|7#11, especially subV or backdoor dominants · Mixolydian #11;1|Mixolydian b6|9b13 with a perfect fifth;0|Locrian ♮2|ø9, often ii in minor;0|Altered|7alt with b9, #9, #11 and b13 · Super Locrian",
);
modes(
  "B5C",
  "Harmonic major",
  "024578b",
  "0|Harmonic major|maj7 with b6 or borrowed minor iv;1|Dorian b5|ø7 with 9 and 13;2|Phrygian b4|minor pedal with lowered fourth;1|Lydian b3|mMaj7#11;0|Mixolydian b2|13b9 with natural fourth;2|Lydian augmented #2|maj7#5 with #9 and #11;2|Locrian bb7|fully diminished seventh",
);
scaleLevel(
  "B5J",
  "Symmetrical scales",
  "Half-whole diminished|0134679a|13b9 #11, dominant octatonic with a natural fifth;Whole-half diminished|0235689b|dim7 with whole-step approaches above chord tones;Whole tone|02468a|9#5 with a raised fourth;Augmented|03478b|maj7#5, two interlocking augmented triads",
  "Inverse augmented|014589|major triads a major third apart;Tritone|01467a|7b9 #11, major triads a tritone apart",
  "Messiaen 3|0234678ab|whole tone plus two half steps repeated;Messiaen 4|0125678b|two identical tetrachords a tritone apart;Messiaen 5|01567b|tritone-related cells over a pedal;Messiaen 6|024568ab|whole-tone fragments separated by semitones;Messiaen 7|012346789a|ten notes omitting a tritone pair",
);
scaleLevel(
  "B6",
  "Bebop & synthetic",
  "Dominant bebop|024579ab|V7, major seventh passes between root and b7;Major sixth diminished|0245789b|major 6 alternating with diminished seventh · major bebop;Minor sixth diminished|0235789b|minor 6 alternating with diminished seventh",
  "Dorian bebop|0234579a|m7 with passing major third;Melodic minor bebop|0235789b|minor sixth with passing #5;Dominant sixth diminished|024578ab|dominant seventh alternating with diminished seventh;Dominant b5 diminished|024568ab|7b5 alternating with diminished seventh",
  "Double harmonic major|014578b|major tonic with b2 and b6;Hungarian minor|023678b|mMaj7 with #4 and b6;Hungarian major|034679a|13#9 #11;Neapolitan major|013579b|minor tonic with b2 and raised seventh;Neapolitan minor|013578b|harmonic minor with b2;Persian|014568b|major tonic with b2 b5 b6;Enigmatic|01468ab|chromatic major pedal color;Prometheus|02469a|13#11 without fifth;Leading whole tone|02468ab|whole tone with added leading tone",
);
const phraseTypes = [
  ["Thirds", "Arpeggio", "Motif"],
  ["Enclosure", "Chromatic approach", "Guide tones"],
  ["Side-slip", "Triad pair", "Pentatonic overlay"],
];
for (const [track, id, title] of [
  ["Scales", "B7", "Melodic inference"],
  ["Scales", "B8", "Superimposition"],
  ["Integrated", "D1", "Melody over harmony"],
]) {
  level(
    track,
    id,
    title,
    phraseTypes.map((g, i) =>
      g.map((name, j) => ({
        name:
          id === "B8"
            ? ["Semitone shift", "Triad pair", "Pentatonic overlay"][j] +
              " · " +
              ["major", "minor", "dominant"][i]
            : name,
        pattern:
          id === "B8"
            ? ["Side-slip", "Triad pair", "Pentatonic overlay"][j]
            : name,
      })),
    ),
  );
}
variants(
  "A6",
  "Shells & rootless",
  "7:no5 m7:no5 maj7:no5",
  "9:no3 13:no3 9:no7",
  "7:root-third m7:root-third 7:root-seventh maj7:root-seventh",
);
variants(
  "A7",
  "Modern voicings",
  "7:spread m9:spread",
  "maj7:locked m7:locked 7:locked",
  "maj7:upper-D m7:upper-G 7sus4:upper-Dm",
);
scaleLevel(
  "B3",
  "Pentatonics & blues",
  "Combined blues|02345679a|dominant blues mixing both thirds and the flat fifth",
  "Egyptian|0257a|suspended chords, second rotation of major pentatonic;Man Gong|0358a|third rotation of major pentatonic over a minor pedal;Ritusen|02579|fourth rotation of major pentatonic over sus harmony",
  "Major pentatonic b6|02478|major tonic with borrowed b6;Major pentatonic b3|02379|minor sixth with ninth",
);
scaleLevel(
  "B6",
  "Bebop & synthetic",
  "",
  "Harmonic minor bebop|023578ab|minor tonic with both sevenths;Bebop blues|0234567a|blues dominant with chromatic third and fifth approaches",
  "Major hexatonic|024579|major sixth with added fourth;Minor hexatonic|023579|minor sixth with fourth and ninth",
);
for (const [parent, list] of [
  [
    "Double harmonic major",
    [
      "Lydian #2 #6",
      "Ultra Phrygian",
      "Hungarian minor",
      "Oriental",
      "Ionian augmented #2",
      "Locrian bb3 bb7",
    ],
  ],
  [
    "Neapolitan major",
    [
      "Leading whole tone",
      "Lydian augmented dominant",
      "Lydian dominant b6",
      "Major Locrian",
      "Half-diminished b4",
      "Altered bb3",
    ],
  ],
  [
    "Neapolitan minor",
    [
      "Lydian #6",
      "Mixolydian augmented",
      "Romanian minor b5",
      "Locrian dominant",
      "Ionian #2",
      "Ultra Locrian bb3",
    ],
  ],
]) {
  const ns = scales[parent].notes;
  list.forEach((name, i) => {
    const j = i + 1,
      notes = ns.map((_, k) => mod(ns[(k + j) % 7] - ns[j]));
    if (scales[name]) return;
    const context =
      "Mode " +
      (j + 1) +
      " of " +
      parent +
      " over a tonic pedal. Emphasize semitone motion within the collection";
    scales[name] = { notes, context };
    catalog.push({
      track: "Scales",
      id: "B6",
      title: "Bebop & synthetic",
      name,
      notes,
      context,
      tier: 2,
    });
  });
}

// Legacy practice links point at the retained family, even across levels.
const mergedEntries = new Map([
  ["A3:add2", "A3:add9"],
  ["A3:add4", "A3:add11"],
  ["A4J:m9add13", "A4J:m13"],
  ["A4J:ø7add11", "A4J:ø11"],
  ["A4J:dim7add13", "A2:dim7"],
  ["A6:shell7", "A6:7 · no5"],
  ["A6:shellm7", "A6:m7 · no5"],
  ["A6:shellMaj7", "A6:maj7 · no5"],
  ["A6:9 · guides", "A6:7 · guides"],
]);

// Aliases share a tonic and a pitch collection. Keep catalog keys stable for
// saved practice links, and use the first alias as the short menu label.
// Keep catalog keys stable for shared practice links and scale lookups.
function scaleDisplayName(name) {
  return name.replace(
    /([b#♭♯♮])([246])(?!\d)/g,
    (_, sign, degree) => sign + (Number(degree) + 7),
  );
}
const scaleAliases = {
  Major: ["Ionian"],
  Ionian: ["Major"],
  "Natural minor": ["Aeolian"],
  Aeolian: ["Natural minor"],
  "Melodic minor": ["Jazz melodic minor", "Ascending melodic minor"],
  Mixolydian: ["Mixo"],
  "Phrygian dominant": [
    "Mixo b9 b13",
    "Mixo b2 b6",
    "Phrygian ♮3",
    "Phrygian major",
  ],
  "Locrian ♮6": ["Locrian 6", "Locrian 13"],
  "Ionian #5": ["Ionian augmented", "Major #5"],
  "Dorian #4": ["Dorian #11", "Ukrainian Dorian"],
  "Lydian #2": ["Lydian #9"],
  "Super Locrian bb7": ["Ultra Locrian"],
  "Dorian b2": ["Phrygian ♮6", "Dorian b9", "Phrygian 6"],
  "Lydian augmented": ["Lydian #5"],
  "Lydian dominant": [
    "Mixo #11",
    "Mixo #4",
    "Acoustic scale",
    "Overtone scale",
  ],
  "Mixolydian b6": ["Mixo b13", "Aeolian dominant", "Aeolian ♮3"],
  "Locrian ♮2": [
    "Locrian ♮9",
    "Half-diminished scale",
    "Locrian 2",
    "Locrian 9",
  ],
  Altered: [
    "Super Locrian",
    "Diminished whole tone",
    "Altered dominant",
    "Mixo b9 #9 #11 b13",
  ],
  "Harmonic major": ["Ionian b6", "Major b6"],
  "Dorian b5": ["Locrian ♮2 ♮6"],
  "Lydian b3": ["Melodic minor #4", "Melodic minor #11"],
  "Mixolydian b2": ["Mixo b9", "Phrygian dominant ♮6"],
  "Lydian augmented #2": ["Lydian #2 #5"],

  "Half-whole diminished": [
    "Dominant diminished",
    "Half-whole octatonic",
    "HW diminished",
    "Diminished HW",
    "Half-whole",
  ],
  "Whole-half diminished": [
    "Whole-half octatonic",
    "Whole-half",
    "WH diminished",
    "Diminished WH",
  ],
  "Whole tone": ["Messiaen 1"],
  Augmented: ["Augmented hexatonic", "Symmetrical augmented"],
  "Dominant bebop": ["Bebop dominant", "Mixolydian bebop"],
  "Major sixth diminished": [
    "Major bebop",
    "Bebop major",
    "Major 6 diminished",
  ],
  "Minor sixth diminished": ["Melodic minor bebop", "Minor 6 diminished"],
  "Melodic minor bebop": ["Minor sixth diminished"],
  "Double harmonic major": ["Byzantine", "Double harmonic"],
  "Hungarian minor": ["Harmonic minor #4"],
  "Neapolitan minor": ["Harmonic minor b2"],
  "Neapolitan major": ["Melodic minor b2"],
  "Suspended pentatonic": ["Egyptian"],
  Egyptian: ["Suspended pentatonic"],
  "Minor blues": ["Blues scale"],
  "Lydian dominant b6": ["Mixo #11 b13"],
  "Mixolydian augmented": ["Mixo #5"],
};
