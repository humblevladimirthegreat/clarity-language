---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-word-shapes"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null
}
---
Split from `forms-word-shapes` on 2026-12-19, after its phase 1: the last of three stories that build `forms-from-rows.md#word-shapes`. It builds decision 5 of `forms-from-rows.md#open-decisions` as its User decision says: the number body is generated too. Story `forms-word-shapes` generates the word shapes and leaves the number body hand-written in the template, as three rules its rows name (the written stem `WritingNumberStem`, the spoken stem `SpeechNumberStem`, the prefix stem `PoslessNumberStem`); this story makes those rules shape rows, in the terms of story `forms-shape-terms`.

Effort is `xhigh` because the number body holds most of the word grammar's priorities and its folds: a generated number body that differs from the hand-written one on a string no example holds would pass `engine-diff` unseen, and only the differential test stands against it.

**The 22 rules**, as phase 1 of `forms-word-shapes` sorted them (S a shape row, P a shape row with a priority):

| Rule | Class | The priority, or what it names |
|------|-------|--------------------------------|
| `WritingNumberStem` | P | the code `_` after the markers (`b_-`, `b_#`); names `foldDigitlessTail` |
| `WritingMarker` | P | longest first (`#-2`) |
| `WritingCodeBody` | S | names `codeFieldsOk` |
| `WritingCodeField` | P | the mantissa before the code field (`_0`) |
| `WritingNumberBody` | P | the digitless exponent before the digit group (`+e0`) |
| `WritingDigitGroup` | S | |
| `WritingExponent` | S | |
| `WritingMantissa` | P | the longer mantissa first (`+0.`) |
| `WritingPercent` | P | longest first (`+%*`) |
| `WritingDigitlessExp` | P | longest first (`+e0`) |
| `Digit` | S | a glyph class |
| `NumberBodyEnd` | S | a lookahead |
| `SpeechNumberStem` | P | the label's code body before the marker body (`rebul`); names `foldDigitlessTail`, `foldBareExponent` |
| `SpeechDigitGroups` | S | an optional repeat with the separator `the` |
| `SpeechCodeBody` | S | an optional repeat with the separator `the`; names `codeFieldsOk` |
| `SpeechCodeField` | P | the mantissa before the code field (`rebal`) |
| `SpeechCodeLetter` | S | |
| `SpeechDigitGroup` | P | the group with `ya` before the one without (`growadoyagel`) |
| `SpeechMantissa` | P | the longer mantissa first (`grazayedol`) |
| `SpeechDigitSeq` | S | |
| `SpeechDigitlessTail` | S | |
| `PoslessNumberStem` | P | as `SpeechNumberStem` (`zrebubadoxurahal`), its marker filtered to every job but `errorBound` and `labelRank`; names both folds |

Each priority was measured by an order probe: for each ordered choice, a variant grammar moved each later alternative before each earlier one and parsed 2.3M strings (the grammar pages' words, every string of length 3 or less over the 47-symbol word alphabet, every string of 5 letters or less, every string of length 4 or less over 21 number symbols); the example is the shortest string whose result changed. A choice the probe finds free is free only on those strings, so the overlap check decides the rest.

**The named functions**, each with its reason:

- `codeFieldsOk`: a separator stands only between two digits or two letters, so it compares the characters on either side of each separator.
- `foldDigitlessTail`: a `0` or `1` mantissa, or a hyperbole's mantissa, folds into the digitless exponent, which rewrites the analysis by its values.
- `foldBareExponent`: a lone exponent group becomes the digitless-exponent body.

**The glyphs.** The written forms are hand-written today because they hold no letter: the written markers (`_-` `+-` `#-` `#` `+` `-`, each the twin of a spoken marker by its job through the preamble's `WRITTEN_MARKERS`), the writing marks (`^@` `@` `~`), the writing ending marks (`~` `@` `=`), the percents (`%*` `%`), the exponent glyphs (`e`, `e-`, on lines marked `// form:`) and the break `'` before a spoken code's vowel. Each becomes a form table whose members carry the job of the spoken form they write, so a row names the twin by job. The forms drill keeps holding the written forms back, as story `forms-word-drill` left it.

## Definition of Done

- The 22 number-body rules of `src/parse/word.peggy` are shape rows, each with its priority where two can match one string.
- The written glyphs are form tables, each member with the job of the spoken form it writes, the word grammar's glyph alternatives are generated blocks of them, and `WRITTEN_MARKERS` is gone from the preamble.
- `foldDigitlessTail`, `foldBareExponent` and `codeFieldsOk` are named functions held with their reasons, and the rows that need them name them.
- The overlap check of the shape rows covers the number-body rows.
- The whole word grammar is generated from the shape rows, the form tables and the template's named functions, and the build fails when it is stale.
- A differential test runs the parser as story `forms-word-shapes` left it and the generated one over every string of the word alphabet up to the length the test cost budget allows and over a sample of longer strings drawn from the number-body rows, for the start rule and every probe rule, and each string gets the same analysis or the same rejection with the same message.
- The parser as story `forms-word-shapes` left it is deleted in the story's last commit, after the differential test has passed on the final generator.
- `src/parse/word.test.ts` passes with no test changed.
- [Grammar tables](../../meta/grammar-tables.md) states the number-body rows, the glyph tables and their functions.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
