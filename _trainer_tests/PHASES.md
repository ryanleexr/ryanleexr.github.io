# Perfect Pitch Trainer

The trainer is a static page under /trainer/. The only change to existing site files is one list item in the shared header. No service, account or build step is needed for the trainer itself. The Jekyll build copies its static files. The trainer bundles abcjs 6.7.3 with its license. The source PDFs stay outside the site.

## Decisions for review

1. **Chords and notation.** The initial practice set is A4J, jazz extensions. A level selects Core and Extended by default, with Specialist available separately, and does not silently include earlier material. Combine levels, tiers and individual entries in Customize practice. Select all levels plus Specialist for unrestricted mode. Levels with fewer than three populated tiers omit the empty ones. Sound uses local Web Audio synthesis. Sampled piano realism is still an open choice.
2. **Voicings.** Common readings are a curated shortlist. Exact pitch-class matches are distinguished from analyses requiring omissions. Rootless practice can provide an initial bass or a short cadence. An exact-pitches option checks register. The answer parser covers common spellings and catalog aliases, with narrower coverage of slash chords and complex polychords. It cannot enumerate every valid harmonic analysis.
3. **Scales.** Direct drills assume the presented center. A chord backing can reinforce it. The hints give typical uses and characteristic degrees. Alternative scales with the same notes are labelled where recognized. Less standard names follow the catalog interval collection. Professional review of rare names and enharmonic spelling would help, especially in remote keys.
4. **Progressions.** Default grading checks the home or starting center and 2–8 chord symbols. Roman numerals use major-reference degrees in both modes. Either a global or recognized applied symbol can earn credit. The local readings are suggested from successive roots and chord qualities. Ambiguous vamps and planing exercises use the exercise's intended reference center.
5. **Segmentation.** Optional segment grading combines local function and phrase grouping. Choose both endpoints, family and variant. Overlaps are allowed. It currently expects the authored ranges exactly, so use this mode for practicing specific patterns. More than one phrasing may be musically defensible.
6. **Melody and integrated practice.** Exercises use original patterns and transposed templates. The integrated track adds upper structures, melodic scale changes, altered charts, outer voices and note transcription. The playback rhythm can be varied. Staff durations approximate swing. These exercises do not model unrestricted improvisation or grade a free-form interpretation. Session counters are temporary. Adaptive review and MIDI are deferred.

## Reference checks

Selected pages of the 11 supplied PDFs were checked, using OCR for scans. The numbers below refer to PDF pages. These are spot checks of concepts, not a claim that each exercise was individually sourced or reviewed.

- Haerle 8 and Levine, Jazz Piano Book 50–52 for shells, hand position and lower guide tones.
- Levine, Jazz Theory Book 59–61 and Nettles & Graf 25–26 for chord-scale context and sustained tensions.
- Terefenko 270 for simultaneous global and applied readings.
- Kostka et al. 388 and Aldwell et al. 198 for the Neapolitan and cadential six-four.
- Gjerdingen 58–59, 74 and 102 for the Prinner, Fonte and Monte.
- Persichetti 96–99 for quartal motion.
- Weiskopf 6–7 for disjoint triads and Ligon 8 for target-note stability.

## Checks

Run `node _trainer_tests/engine.cjs` in the repo. The browser checks use `node _trainer_tests/browser.cjs` with Playwright installed and Google Chrome available. They verify generated answers, notation presence, controls, selected alternatives and narrow viewport width. They do not judge the musical quality of each realization or aurally verify each sound.
