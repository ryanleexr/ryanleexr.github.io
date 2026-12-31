# Chord catalog review

Review of 178 isolated-chord entries at commit 5725d90. The first-pass consolidations have been applied locally. The recommendations concern selectable drills. Preserve useful input spellings, sounds and existing practice links.

## First pass — retire eight standalone entries

| Level | Flagged catalog entry | Keep under | Reason |
|---|---|---|---|
| A4J | m9add13 | m13 | Same chord family, with the 11th absent. Use both voicings. |
| A4J | ø7add11 | ø11 | Same half-diminished family, with the natural ninth absent. Keep the precise label in the solution. |
| A4J | dim7add13 | dim7 | The 13th doubles the diminished seventh enharmonically. This is an octave doubling. |
| A3 | add2 | add9 | Same four pitch classes at a different spacing. |
| A3 | add4 | add11 | Same four pitch classes at a different spacing. |
| A6 | shell7 | 7 · no5 | Same root, third and flat seventh. |
| A6 | shellm7 | m7 · no5 | Same root, minor third and flat seventh. |
| A6 | shellMaj7 | maj7 · no5 | Same root, third and major seventh. |

Keep the shell concept and its Core placement. A single entry such as “Dominant 7 shell (no 5)” is clearer than two choices. The shell and no5 generators currently respond differently to open spacing, so retain both spacings. With the first pass, 170 entries remain.

## Second pass — change what is asked

| Level | Entry | Recommendation |
|---|---|---|
| A6 | 9 · guides | Rename “Dominant guide tones”. There is no ninth in the sound. E–B♭ alone can belong to C7 or G♭7. Ask for the implied root only with context. |
| A6 | 9 · no7 | Grade as add9 in isolation. Use the 9(no7) reading in a dominant progression. |
| A6 | 9 · no3 | Accept 7sus2. The missing third prevents deciding between the two from pitch classes alone. |
| A6 | 13 · no3 | Keep for incomplete-voicing practice. A suspended reading needs an audible suspension or context. |
| A6 | 7 / m7 · root-third and 7 / maj7 · root-seventh | Label as intervals or supply context. A third cannot prove a seventh, and a flat seventh cannot prove the quality of the third. |
| A4C | Ger+6 and Swiss+6 | Combine for isolated listening. Test spelling and resolution separately in context. |
| A5C | Tristan | Keep as a spacing or contextual task. Its pitch classes coincide with a half-diminished seventh. |
| A5C | whole-tone | Label the actual voicing as 9♯5 (display +9) and describe the collection in feedback. |
| A4J | 7add4 | Treat as a dominant voicing containing both the third and fourth. Accept 11 when the ninth is omitted. Do not silently turn this into a sus4 chord. |
| A1 | m(♯5) | Consider moving to Specialist slash-chord practice. C–E♭–G♯ can be heard as A♭/C. |
| A7–A8 | Drop, locked, upper-structure and polychord variants | Retain the voicing task. Accept the corresponding single chord where appropriate, for example E♭ over a C7 shell yields C7♯9 pitch classes. |

## Omission policy for ordinary jazz identification

- Require the defining color, such as 13 for m13, 11 for m11 or ♯11 for maj7♯11. An unheard tension should never be required in an isolated question.
- Treat an unaltered fifth as optional in an extended chord. Preserve a diminished or raised fifth when it defines the quality. Keep thirds and sevenths by default unless testing suspensions, specific omissions or rootless context.
- A natural ninth can be omitted under an 11th or 13th. A natural 11th can be omitted under a minor 13th. Major and dominant 13ths commonly omit 11. Do not assume that an altered ninth or altered eleventh is optional when named.
- Keep the sixth and thirteenth families separate when the seventh is audible. C6/9 lacks B♭, while C13 normally implies it. Keep add9 distinct from 9 for the same reason.
- Use directional grading. C–E♭–G–B♭–D–A accepts Cm13, Cm13(no11) and Cm9add13. If F is present too, Cm13 still fits, but an exact no11 transcription does not. A missing A cannot justify asking for Cm13.
- For an exact-pitch transcription, continue to require every sounding pitch and register. A broad chord label does not establish the inner voicing.

## Collision checks when the natural fifth is absent

Keep both labels when the actual pitches distinguish them. Where the natural fifth is absent, show both possible spellings and use context to rank them. No broad substitution of ♯11 for ♭5 or ♭13 for ♯5 is warranted.

| Sound with the natural fifth removed | Other catalog reading |
|---|---|
| add♯11 | maj(♭5) |
| add♭6 | augmented triad |
| maj7♯11 | maj7♭5 |
| 7♯11 | 7♭5 |
| m7♯11 | m7♭5 |
| 7♭9♯11 / 7♯9♯11 | 7♭9♭5 / 7♯9♭5 |
| 7♭13 | +7 |
| 9♭13 | +9 (whole-tone entry) |
| maj9♭13 | +maj9 |
| 7♭9♭13 / 7♯9♭13 | +7♭9 / +7♯9 |

For example, a C7♯11 containing G and F♯ is audibly different from C7♭5. If the G disappears the remaining pitch classes coincide. Similarly, the current rootless C7♯9♭13 drops G and can be heard as rootless C+7♯9.

## Evidence and implementation notes

Compared the formulas in trainer/catalog.js and the sounding pitch classes produced by trainer/engine.js with the acceptance paths in trainer/app.js. The catalog has 123 entries without a style modifier and 55 styled entries. Equality of pitch classes ignores octaves, voice order and enharmonic spelling. Random slash bass entries were reviewed as voicing tasks rather than fixed sets. The recommendations are editorial judgments, not frequency estimates.

The current full m13 generator includes 11. The m9add13 entry excludes it. Exact pitch-class matching therefore misses the broader m13 reading. The merge should preserve the specific voiced pitches separately from the accepted chord family, map existing practice links to the retained options, and test both directions of each proposed alias.

Further reading covers [extended chord omissions](https://pianochord.org/extended.html), [minor 13th voicings](https://www.guitar-chord.org/13-minor.html), [SMT Jazz Interest Group chord notation](https://www.mtosmt.org/docs/Chord_Style_Guide.pdf), and Terefenko, Jazz Theory, chapter 14, supplied PDF pages 305–306, on incomplete voicings and harmonic context.
