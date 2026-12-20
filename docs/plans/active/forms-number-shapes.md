**Status:** IN PROGRESS, 2026-12-20, phase 1 done (preflight only: the map's reads took the context, so no cluster started).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (the 22 number-body rules of `src/parse/word.peggy` are shape rows, each with its priority where two can match one string): C3, open.
- D2 (the written glyphs are form tables, each member with the job of the spoken form it writes; the grammar's glyph alternatives are generated from them; `WRITTEN_MARKERS` gone from the preamble): C2 (the tables), C3 (the rows that name them, the preamble), open.
- D3 (`foldDigitlessTail`, `foldBareExponent` and `codeFieldsOk` are named functions held with their reasons, named by the rows that need them): C1 (the `rewrite` term), C3 (the keys and the rows), open.
- D4 (the overlap check of the shape rows covers the number-body rows): C3, open.
- D5 (the whole word grammar is generated from the shape rows, the form tables and the template's named functions; the build fails when it is stale): C3, open.
- D6 (the differential test runs the parser as story `forms-word-gen-words` left it beside the generated one): C3, open.
- D7 (that parser deleted in the story's last commit, after the differential test passed on the final generator): C5, open.
- D8 (`src/parse/word.test.ts` passes with no test changed): C3, open.
- D9 (grammar tables states the number-body rows, the glyph tables and their functions): C4, open.
- D10 (`npm run engine-diff -- --diff` gives zero differences): C3, checked again at each phase's end.
- D11 (`npm run verify -- --changed` passes): every cluster.

- C1 (D3, D11): landable (new shape terms the generator, matcher and rows check take; no row uses them yet).
- C2 (D2, D11): landable (form tables no row names yet, held back by the drill).
- C3 (D1, D2, D3, D4, D5, D6, D8, D10, D11): landable (the generated number body lands with its rows, the template, the kept parser and its differential test).
- C4 (D9, D11): landable (docs only).
- C5 (D7, D11): landable (the kept parser and its test deleted, nothing else).

Forecast by `outline --cluster`: C1 ~53k, C2 ~27k, C3 ~106k, C4 ~15k, C5 ~5k; no fixed phase (one engine, the word parser; the proof is a tool's verdict; no teaching rows). Phase 1 was the map alone; phase 2 takes C1, C2 and C3 (~186k), phase 3 C4, C5 and the landing: three phases against `size` 3, no resize. C3 is about the split size and stays whole: the rows, the matcher's functions and the template land together, and no seam splits them without reopening a file.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the shape terms the number body needs** (D3, D11): `src/grammar/types.ts` (the shape-term types), `src/parse/word-shape-rules.ts` and its test, `src/parse/word-shape.ts` and its test, `src/grammar/check-word-shape.ts`.
2. **C2, the glyph tables** (D2, D11): new tables under `src/grammar/forms/`, `src/forms/tables.ts` (`FORM_TABLES`), `src/forms/drill-sets.ts` (`writtenMembers` holds back every written glyph, the exponent `e` and `e-` included) with `src/forms/drill.test.ts` and `src/forms/drill-baseline.json` where they move.
3. **C3, the number body generated** (D1, D2, D3, D4, D5, D6, D8, D10, D11):
   - `src/parse/word-kept.peggy` (new): `src/parse/word.peggy` as found; `src/parse/word-generated.test.ts` (new): the differential test, as story `forms-word-gen-words` wrote it (`git show 85eb1e0a9:src/parse/word-generated.test.ts`).
   - `src/grammar/shape-rows.ts`: the rows of the 22 rules and of `SpeechDigitSyllable`; `WritingMarks.1` and `WritingEndingMark.1` name the mark tables.
   - `src/parse/word.peggy`: the preamble (`WRITTEN_MARKERS` out; the folds take the stem and return it), the number body out (271-513), the blocks only it names out.
   - `src/parse/word-shape-fns.ts` (the three stems' entries out; `codeFieldsOk`, `foldDigitlessTail`, `foldBareExponent`, `EOF`, `WS` in), `src/parse/shape-draw.ts` (a `body` part walks `PoslessNumberStem`'s rows).
   - `src/parse/word-blocks.ts` (dead blocks' entries, `DIGIT_BY_JOB`), `src/parse/word-blocks.test.ts`, `scripts/lint-form-literals.test.ts` (on blocks that stay), `src/parse/word-diff.test.ts` (its `ORDERED` choices), `src/grammar/shape-rows.test.ts`, `src/grammar/shape-rows-corpus.test.ts`, `src/parse/code-table.ts:80` (a comment naming `WRITTEN_MARKERS`).
   - `package.json` (`generate:word`'s start rules: `WritingCodeBody`, `SpeechCodeBody`), `src/generated/word-parser.js` and `.d.ts` from `npm run generate:word`, `scripts/lib/test-doc-reads.json`.
4. **C4, the notes** (D9, D11): `docs/meta/grammar-tables.md:51-57` (#functions-that-stay), `:86-109` (#shape-terms: the new terms; #shape-rows: the number body generated, the functions that stay), `:150-195` (#inventories: the glyph tables; #word-grammar: the `form:` exception for `e` gone, the blocks).
5. **C5, the last commit** (D7, D11): delete `src/parse/word-kept.peggy` and `src/parse/word-generated.test.ts`, with `npm run test-doc-reads -- --write` for the deleted test.

## Open files

none yet.

## Facts

- peggy 5.1.1 merges adjacent action-less one-character literals of a choice into one class (`"#" / "+" / "-"` is expected as `[#+\-]`), and records nothing for a failing semantic predicate or inside a lookahead. So a message stays only when the generated rule tries the same terminals in the same order, with the same literal boundaries (`"0e-"` is one literal, not `"0"` then `"e-"`) and the same action-less runs.
- The number body names these blocks and nothing else does: `Ending`, `BackVowel`, `LetterName`, `DigitZeroOrOne`, `SpeechMarker` (returns the job), `LabelMarker`, `ExponentSign`, `ExponentEnd`, `DecimalPoint`, `GroupSeparator`, `CodeLetter`, `SpeechPercent`, `SpeechDigitSyllable` (returns the digit). `Vowel` and `Onset` stay (`HookCompoundCite`).
- `src/parse/word-diff.test.ts` reverses the first choice of each number-body rule (`ORDERED`) and expects a difference; a rule that becomes one row with a set part has its first choice inside that part.
- `src/realize/numbers.ts:31` holds a `WRITTEN_MARKERS` set of its own, outside the story.
- **The generator today** (`src/parse/word-shape-rules.ts`): `atomBody` writes a `set` (each member `"<spelling>" { return "<code>"; }`, longest first, in `jobs` order else the table's), a `shape` (its name) and a `glyph` (plain literals); it refuses `letters`, `root`, `body`, `rest`. `valueJs` refuses `job` and `carried` on a set part. `unnamed` refuses a name inside a lookahead, a repeat, a separator or a capture; `compile` refuses a name on an `optional`, `seq` or `choice` (a name inside one goes out through a group, `_gN?.name`). `rowsByRule` throws on a priority above a row's before it.
- **The checks today:** `checkWordShape` (`src/grammar/check-word-shape.ts:121-130`) fails a shape with no parts, so an alternative that reads nothing is an optional; a `check` part needs a `WORD_SHAPE_FNS` key with `test` (`src/parse/word-shape.ts:171-175`), and a `shape` part naming no rule of the rows needs a key with `ends`. `grammarRead` (`src/parse/word-shape-fns.ts:38`) reads only the start rules of `generate:word` (`package.json`); `endingAfterBody`, `citedNumberHasBody` and `numericBodyOk` read `WritingNumberStem` and `PoslessNumberStem` through it, so both stay start rules. `shape-rows.test.ts` compiles the grammar with every rule a start rule, so it needs none. `shape-draw.ts:81-82` draws a `body` part from `WORD_SHAPE_FNS["PoslessNumberStem"].samples`.
- **The template's folds** (`word.peggy:95-108`, `:152-162`) become `foldDigitlessTail(stem)`: when `stem.digitlessExp` is `e` or `e-` and the lone group is a `0` / `1` mantissa or a hyperbole's (as today), `groups = []` and `digitlessExp = mantissa + digitlessExp`; and `foldBareExponent(stem)`: only when the stem has no `digitlessExp`, as today. Each returns the stem. With the fields in the order `marker`, `groups`, `calendarOrdinal`, `digitlessExp`, the analysis keeps the hand-written key order; `word.test.ts` compares with `deepStrictEqual`, so a key present and undefined counts.
- **The rows, as the map worked them out** (`CODE_LETTERS` is the 17 jobs of the `CodeLetter` block, `word-blocks.ts:101`, in its order; a set part returns its code, so a job test compares codes):
  - `Digit.1`: `digit` (`letters: "digit"`, written `[0-9]`), value its code.
  - `WritingMarker.1`: `marker` (`form.writtenMarker`, `notJobs: ["label"]`), value its code.
  - `WritingNumberStem`: `.1` `marker` (shape `WritingMarker`), optional `body` (`WritingNumberBody`); fields `marker`, `groups` (`first` of `body`'s `groups`, default `[]`), `digitlessExp` (`body`'s); `rewrite: ["foldDigitlessTail"]`. `.2` `label` (`writtenMarker` `label`), the `rank` member, optional `body`; fields `marker` (the label's code), `calendarOrdinal` (`true`), `groups`, `digitlessExp`. `.3` `label`, optional `body` (`WritingCodeBody`); fields `marker`, `groups` (`first` of `body`, default `[]`). `.3` overlaps `.1` (`_-`) and `.2` (`_#`).
  - `WritingCodeBody.1`: `fields` (repeat `WritingCodeField`, separator glyph `,`), `followedBy` a choice of (`PluralSuffix` then `EOF`), `WS`, `EOF`; check `codeFieldsOk` of `fields`; value the list.
  - `WritingCodeField`: `.1` `m` (`WritingMantissa`), not followed by a letter of `CODE_LETTERS`; fields `mantissa`, `decimal` (`m`'s). `.2` capture `chars` of (`Digit` 0 or more, glyph `.`, one or more of a `CODE_LETTERS` letter or `Digit`); field `code`. `.3` capture of one or more of a letter or `Digit`; field `code`.
  - `WritingNumberBody`: `.1` `digitless` (`WritingDigitlessExp`), `NumberBodyEnd`; fields `groups` (`[]`), `digitlessExp`. `.2` `groups` (repeat `WritingDigitGroup`, separator `,`), optional `digitless`, `NumberBodyEnd`; fields `groups`, `digitlessExp`.
  - `WritingDigitGroup`: `.1` `mantissa`, optional `exp` (`WritingExponent`), optional `percent` (`WritingPercent`); fields `mantissa`, `decimal`, `exponentSign`, `exponentDigits` (`exp`'s `sign`, `digits`), `percent`. `.2` `exp`, optional `percent`. `.3` `percent`.
  - `WritingExponent`: `.1` `sign` (`writtenExponent` `exponentDown`), capture `digits` of `Digit`s; fields `sign` (carried from `form.numberWord`), `digits`. `.2` the same with `exponentUp`.
  - `WritingMantissa`: `.1` capture `digits` of (`Digit`s, `.`, `Digit`s), `decimal: true`; `.2` (`Digit`s, `.`); `.3` (`.`, `Digit`s); `.4` capture of `Digit`s, field `digits` only.
  - `WritingPercent.1`: `percent` (`form.writtenPercent`), value carried from `form.numberWord` (`yu`, `yo`).
  - `WritingDigitlessExp`: `.1` joined glyph `0` / `1` and `writtenExponent` (`0e-`, `0e`, `1e-`, `1e`, in that order), value its code; `.2` `exponentDown` then captured `Digit`s, value `concat` of the two codes; `.3` `exponentDown`; `.4` `exponentUp` then `Digit`s; `.5` `exponentUp`.
  - `NumberBodyEnd.1`: `followedBy` a choice of a `parser.WORD_ENDING_CONSTRUCTIONS` member of `standInLocked`, `standInOpen`, `standInNamed`, `concrete`, `abstract`, `named`, `resume` (the `Ending` block's), (`PluralSuffix` then `EOF`), `WS`, `EOF`; no fields.
  - `SpeechNumberStem`: `.1` not followed by (`m`, any `form.numberMarker`; job test `m` not `label`), `label` (`numberMarker` `label`), not followed by the `backVowel` letter, `body` (`SpeechCodeBody`); fields `marker` (carried from `writtenMarker`), `groups` (`body`). `.2` `marker` (any `numberMarker`), `body` (`SpeechDigitGroups`), optional `digitless` (`SpeechDigitlessTail`); fields `marker` (carried from `writtenMarker`, `labelRank`'s twin the label's), `groups` (`body`'s), `calendarOrdinal` (carried by job, `labelRank: true`), `digitlessExp` (`digitless`); `rewrite: ["foldDigitlessTail", "foldBareExponent"]`.
  - `PoslessNumberStem`: `.1` as `SpeechNumberStem.1`; `.2` as `.2` with a job test after `marker`, not `errorBound` or `labelRank`, and no `calendarOrdinal`.
  - `SpeechDigitGroups.1`: optional `groups` (repeat `SpeechDigitGroup`, separator `numberWord` `groupSeparator`); field `groups` (`first` of the list, default `[]`).
  - `SpeechCodeBody.1`: optional (`fields`, repeat `SpeechCodeField` with that separator; check `codeFieldsOk` of `fields`); value `first` of the list, default `[]`.
  - `SpeechCodeField`: `.1` `m` (`SpeechMantissa`), not followed by `SpeechCodeLetter`; fields `mantissa`, `decimal`. `.2` optional `int` (`SpeechDigitSeq`), `numberWord` `decimalPoint`, capture `frac` of one or more `SpeechCodeLetter` or `SpeechDigitSyllable`; field `code` (`concat` of `int`, `.`, `frac`). `.3` capture of one or more of those; field `code`.
  - `SpeechCodeLetter`: `.1` `name` (`form.letterName`), value carried from `form.letter`; `.2` the `form.codeBreak` member, `v` (`form.letter` `openVowel`, `frontVowel`, `backVowel`, `closeVowel`), value its code.
  - `SpeechDigitGroup`: `.1` `sign` (`numberWord` `exponentUp`, `exponentDown`), `expDigits` (`SpeechDigitSeq`), `numberWord` `exponentEnd`, `mantissa` (`SpeechMantissa`), optional `percent` (`numberWord` `percentagePoints`, `percent`); fields `exponentSign`, `exponentDigits`, `mantissa`, `decimal`, `hasJa` (`true`), `percent`. `.2` `sign`, `expDigits`, optional `percent`. `.3` `mantissa`, optional `percent`.
  - `SpeechMantissa`: `.1` `int`, `decimalPoint`, `frac` (each `SpeechDigitSeq`); fields `digits` (`concat` of `int`, `.`, `frac`), `decimal` (`true`). `.2` `decimalPoint`, `frac`. `.3` `digits` (`SpeechDigitSeq`).
  - `SpeechDigitSeq.1`: capture `digits` of one or more `SpeechDigitSyllable`, value its code. `SpeechDigitSyllable.1`: `digit` (`form.digit`), value carried by job (`zero: "0"` to `nine: "9"`).
  - `SpeechDigitlessTail.1`: optional `digit` (`form.digit` `zero`, `one`), `sign` (`numberWord` `exponentUp`, `exponentDown`); value `concat` of the digit carried by job (`0`, `1`) and the sign carried from `writtenExponent`.
  - Priorities: as the story's table, each confirmed by the rows check's overlap findings once the rows are in.
- Approach check: preflight, 22 rules of one recipe: kept, the generator is the general change, and each rule is rows the same code writes.

## Decisions settled

1. **The glyph tables.** `form.writtenMarker` (`negativeLabel` `_-`, `errorBound` `+-`, `rankFromEnd` `#-`, `rank` `#`, `plus` `+`, `minus` `-`, `label` `_`, in that order, so `WritingMarker` keeps its order), `form.writingMark` (`nameInstance` `^@`, `named` `@`, `abstract` `~`), `form.numberEndingMark` (`abstract` and `named` the same as the writing marks', `resume` `=`), `form.writtenPercent` (`percentagePoints` `%*`, `percent` `%`), `form.writtenExponent` (`exponentUp` `e`, `exponentDown` `e-`) and `form.codeBreak` (`vowelBreak` `'`). Each job is the job of the spoken form the member writes (number-markers.md, spans.md), so a row reads the twin by job. The calendar ordinal has no written marker of its own (`_#` is the label, then the rank), so the spoken `labelRank`'s written twin is stated on the row's value as the label's. Class: autonomous (following the story).
2. **A letterless member is written as a plain literal.** A set part's member whose spelling holds no letter is written with no action, returning its text: no inventory respells it (the drill holds it back), so its text is its code, and peggy merges a run of them into a class as the hand-written alternatives were (`WritingMarker`, the marks). Every set part the rows name today holds letters, so no generated rule changes. Class: autonomous (code shape).
3. **The new shape terms.** A `letters` part of a glyph class is written as its class (`[0-9]`); `carried` reads a set member's job (`values`, a string or `true`, and `from`, with `twin` naming a job whose twin is another job's member); a job test part (`jobOf`, with `jobs` or `notJobs`) filters the member a set part read, as `&{ return marker !== "errorBound" … }` does; names may be bound inside a lookahead, for its own test; `rewrite` names the functions that rewrite the analysis the fields give, in order (the folds); a `joined` atom writes each combination of its parts' spellings as one literal (`0e-`). Class: autonomous (code shape: the terms are added, none changes).
4. **An alternative that reads nothing is an optional.** `SpeechDigitGroups` and `SpeechCodeBody` are one row each, an optional repeat with the separator, as the story classes them. Class: autonomous (following the story).
5. **A rule of spellings is one row.** `WritingMarker` and `WritingPercent` are one row with a set part, whose members are written longest first; that order is their priority. Class: autonomous (following the story).
6. **The digit syllable is a rule of the rows.** A run of digit syllables gives the digits, which only a rule's value can carry by job, so `SpeechDigitSyllable` becomes one row (`carried` values by job); the blocks only the number body names are written inline as set parts and removed with their entries. Class: autonomous (code shape).
7. **The end of input is a frame rule.** `NumberBodyEnd` reads `PluralSuffix EOF` and `WS`, which the word's end (`WordEnd`) is not, so its row names `EOF` and `WS` by `shape`, held in `WORD_SHAPE_FNS` with `ends` as rules of the frame. Class: autonomous (code shape).
8. **`codeFieldsOk` in the matcher** reads the code body with the default grammar's rule: `WritingCodeBody` after the written label, `SpeechCodeBody` otherwise, the check passing where the rule reads the part's whole span. Class: autonomous (code shape).
9. **Beyond the differential test,** C3 runs one probe in `tmp/scratch/` over every string of up to 4 number symbols after each role letter, kept and generated grammars side by side, as the order probe of story `forms-word-shapes` did; the probe is no test. Class: autonomous (following the story's effort note).
10. **A written table is flagged.** `FormTable` takes `written?: true`; the six glyph tables carry it, and the forms drill holds back every member of a written table, the exponent glyphs `e` and `e-` (which hold a letter) among them. Class: autonomous (code shape).
11. **The ending mark is read inline.** `WritingEndingMark` is no rule of its own: `freeNumber.1`, `freeNumber.2` and `numberCitation.1` read `form.numberEndingMark` as a set part, their ending carried by job from `parser.WORD_ENDING_CONSTRUCTIONS`; peggy's messages are unchanged. Class: autonomous (code shape).
12. **The rows soundness test reads the draws the rows lay in their priorities' order.** A PEG choice commits to a higher-priority row where it lays, so a string drawn from a lower row that a higher one lays first (`rebawunx`, `zaye'o`) is read another way; the test guards each row with a `notFollowedBy` of each earlier row of its rule with a higher priority, and the earlier rows' results are unchanged. Class: autonomous (code shape: the check's criterion follows the grammar's ordered choice).
