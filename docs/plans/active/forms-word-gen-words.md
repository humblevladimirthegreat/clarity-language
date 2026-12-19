**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (the 21 rules and the `probe_*` rules generated from their shape rows; the template holds by hand only the frame, the named-function rules, the number body and the generated blocks): C1, open.
- D2 (the parser as found kept under another name, the differential test running it beside the generated one): C1, open.
- D3 (the kept parser deleted in the story's last commit, after the differential test passed on the final generator): C3, open.
- D4 (`src/parse/word.test.ts` passes with no test changed): C1, open.
- D5 (grammar tables states which rules are generated and which stay in the template, each with its reason): C2, open.
- D6 (`npm run engine-diff -- --diff` gives zero differences): C1, checked again at the phase's end.
- D7 (`npm run verify -- --changed` passes): every cluster.

- C1 (D1, D2, D4, D6, D7): landable (the generated rules land with the template, the kept parser and its test).
- C2 (D5, D7): landable (docs only).
- C3 (D3, D7): landable (the kept parser and its test deleted, nothing else).

Forecast: C1 ~118k by `outline --cluster`, C2 ~15k, C3 ~5k; no fixed phase (one engine, a tool's verdict, no teaching rows). One phase, two at most, against `size` 2: no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the generator writes every rule with rows** (D1, D2, D4, D6, D7):
   - `src/parse/word-kept.peggy` (new): `src/parse/word.peggy` as found; `src/parse/word-generated.test.ts` (new): the differential test, as story `forms-word-gen-compounds` wrote it (`git show 642cc89bf:src/parse/word-generated.test.ts`).
   - `src/parse/word-shape-rules.ts`: the rules from the rows, the frame (raw, probes), the terms `inherit`, `fn`, `carried` by text, `letters`, `unset`, `given` with a field.
   - `src/parse/word-shape-rules.test.ts`: the rule list, a probe, the new terms, a term still refused.
   - `src/grammar/shape-rows.ts`: the header, `of` on six checks, `plural: { unset: true }` on `joinMarker.1`, `.3`, `.4` and `plainContent.1`, the hand-written rules' comments above their rows.
   - `src/grammar/types.ts:607-636` (`ShapeValue`: `unset`), `src/grammar/check-word-shape.ts:106-118` (`valueRefs` takes `unset`).
   - `src/parse/word.peggy`: the preamble (1-210: `makeWord`, the new template functions, the dead family helpers removed), 214-1072 (every rule with rows out, into the shapes block; the frame, the named-function rules and the number body kept), the blocks no rule names any more removed.
   - `src/parse/word-blocks.ts:99-121` (the dead blocks' entries), `src/parse/word-blocks.test.ts:20-46` and `scripts/lint-form-literals.test.ts:45-60` (on blocks that stay), `src/forms/respell.ts:49` (a comment naming `SayPart` in word-blocks.ts).
   - `src/generated/word-parser.js` and `.d.ts` from `npm run generate:word`; `scripts/lib/test-doc-reads.json`.
2. **C2, the notes** (D5, D7): `docs/meta/grammar-tables.md:86-109` (#shape-terms: `unset`; #shape-rows: the generated rules, the functions that stay with reasons, the frame) and `:183-195` (#word-grammar: the block examples that are gone, the template).
3. **C3, the last commit** (D3, D7): delete `src/parse/word-kept.peggy` and `src/parse/word-generated.test.ts`, with `npm run test-doc-reads -- --write` for the deleted test.

## Open files

none yet.

## Facts

- The rules with rows not yet generated (`src/grammar/shape-rows.ts`): `Word` (5), `writingSpan` (2), `WritingMarks`, `freeNumber` (2), `WritingEndingMark`, `hook`, `HookForm`, `prefixedWord` (4), `PrefixedBody` (6), `tagWord`, `sayWord`, `hookedJoin`, `HookedJoinHook` (2), `joinMarker` (4), `plainContent` (2), `PlainRoot` (2), `citation` (5), `CitedCompound` (6), `numberCitation` (2), `RolePrefix` (2), `NounEnding` (2), `PluralSuffix`, `ClusterRoot`: the story's 21 and the two inline choices that are rules of their own.
- The terms the generator refuses today: `inherit`, `fn`, `carried`, `job`, `letters`. The rows of this story use all but `job` and `carried` with `from`.
- `src/parse/word.test.ts` compares with `deepStrictEqual`: `darl` and `darm` keep `plural` present and undefined (a stand-in body has no plural, and `prefixedWord` copies `body.plural`), every other word has no `plural` unless it is true.
- The hand-written `makeWord` drops `gl`, `bl` and `plural` when false, `ending` when undefined, and an undefined `plural` on an x-word only.
- Blocks no rule names once the rows are generated: `Pos`, `AdjectivePos`, `ExtraNounPos`, `AdverbPos`, `SayPart`, `HostedMark`, `RoleMarker`, `CompoundSeam`, `PluralMark`, `HookEnding`, `SayEnding`, `HookedJoinEnding`, `HookedJoinHookEnding`, `NameInstanceEnding`, `StandInBackEnding`, `StandInCoda`, `StandInSeries`, `JoinSeries`, `SeriesVowels`. `Ending` stays (`NumberBodyEnd`), and `Vowel`, `BackVowel`, `Onset` stay (the number body, `HookCompoundCite`).
- `npm run generate:word`'s start rules (`package.json`) name the probes, `PrefixedBody` and the hand-written rules the matcher reads; their names do not change.
- Approach check: preflight, 21 rules of one recipe: kept, the generator is the general change, and each rule is a row the same code writes.

## Decisions settled

1. **A stand-in's plural is stated as unset.** `word.test.ts` pins `plural` present and undefined on a prefixed stand-in, which the drop rule cannot give. A new value term, `{ unset: true }`, is a field present with no value, which the drop rule keeps; a `given` field takes over a field its shape leaves unset as unset. The rows whose hand-written alternative had no plural (`joinMarker.1`, `.3`, `.4`, `plainContent.1`) state `plural: { unset: true }`, so every word keeps its analysis key for key. Class: autonomous (code shape: the DoD keeps the test).
2. **Every rule with rows is generated.** `GENERATED_SHAPE_RULES` is the rules of the rows in the rows' order, no longer a list of its own, and `PlainRoot` and `CitedCompound` are written as rules of their own, the same PEG as the inline choices. Class: autonomous (code shape).
3. **The frame is the generator's.** The rules `Word`'s rows name are the top-level words: each of their alternatives returns `makeWord(text(), …)`, and `makeWord` is `{ raw, ...fields }`, every field set it takes being dropped by the shape rule already; `numberCitation`, reached only through `citation.2`, gives no `raw` of its own. A probe is written for each top-level word (`probe_<rule> = word:<rule> EOF`), and the prefixed probes from `prefixedWord`'s rows by a list in the generator: the body family in place of `PrefixedBody`, `EOF` after, `probe_prefixedJoin` without the hosted `bl-` row, and the checks the family makes always true left out. `probe_numberStem` stays in the template with the number body. Class: autonomous (following the story).
4. **A check names its arguments.** `of` goes on `spanNotBlank` (`bracketed`), `endingAfterBody` (`ending`, `stem`), `citedNumberHasBody` (`stem`, `mark`), `blBodyOk` (`body`), `bodyPosOk` (`pos`, `body`) and `clusterRootOk` (`root`); a capture's argument is its code. The template gains `spanNotBlank`, `endingAfterBody`, `citedNumberHasBody`, `clusterRootOk` and `lastLetter`. Class: autonomous (code shape).
5. **Blocks no rule names are removed** with their markers and `WORD_BLOCKS` entries, as story `forms-word-gen-compounds` settled, and the template's family helpers no generated action calls go with them. Class: autonomous (code shape).
6. **The hand-written rules' comments move to their rows** in `src/grammar/shape-rows.ts`. Class: autonomous (writing).
