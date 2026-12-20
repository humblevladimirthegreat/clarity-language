**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.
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

Forecast by `outline --cluster`: C1 ~53k, C2 ~27k, C3 ~106k, C4 ~15k, C5 ~5k; no fixed phase (one engine, the word parser; the proof is a tool's verdict; no teaching rows). Two phases, three at most, against `size` 3: no resize. C3 is about the split size and stays whole: the rows, the matcher's functions and the template land together, and no seam splits them without reopening a file.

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
