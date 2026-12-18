# forms-word-grammar: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 done (C1 and the rebase rule of C4).
**Landable cut:** C1: D1, D2 and D3 hold through it (and D5, D9, D10 at its end)

Story `forms-word-grammar.md`, epic `forms-from-rows.md#word-grammar`. Forecast from the map: 4 phases (C1 took phase 1; C2 and the start of C3 in phase 2; C3 about 2 phases with the close); the story's `size` 3 is within the trigger, so it is not resized.

## Work map

- D1 (blocks from the form tables, by a mode of `grammar-sets`, first commit fenced): C1, holds.
- D2 (the build fails a stale block): C1, holds.
- D3 (the build fails a letter literal outside a block, unless `form:`): C1, holds.
- D4 (a word parser generated in memory for another inventory; no browser entry reaches it): C2, open.
- D5 (`src/parse/word.test.ts` passes unchanged): C5, checked after every cluster; held after C1.
- D6 (the drill reports every spelling set row-driven, held-back members named with their row): C3, open.
- D7 (`npm test` runs the drill on a sample of sets within the test budget): C3, open.
- D8 (grammar tables states which word-grammar rules are generated and how): C4, the section is written; C2 adds the in-memory sentence.
- D9 (`engine-diff --diff` zero): C5, checked after every cluster; 0 differences after C1.
- D10 (`verify --changed` passes): C5, checked after every cluster; full `verify` PASS at phase 1's end.

- C1 (D1, D2, D3): landable (the blocks write what the hand-written rules said; engine-diff 0).
- C2 (D4): landable (the default parser is unchanged; another inventory gets its own).
- C3 (D6, D7): landable (each set fixed is a whole change; the baseline is saved last).
- C4 (D8): landable.
- C5 (D5, D9, D10): landable (the close: the checks only).

## Done items that hold

- D1: phase 1, commits `d444ce37d` (the mode and the markers) and `621c4974b` (`grammar-sets -- --write` and `generate:word` alone); `src/parse/word-blocks.test.ts`.
- D2: phase 1, `grammarFindings` in `scripts/lint-form-literals.ts` (the build's `lint form literals`), tested in `scripts/lint-form-literals.test.ts`.
- D3: phase 1, the same lint and test.

## Closed files

- `scripts/grammar-sets.ts`
- `scripts/grammar-sets.test.ts`
- `scripts/lint-form-literals.ts`
- `scripts/lint-form-literals.test.ts`
- `src/parse/word-blocks.test.ts`
- `src/grammar/forms/letter.ts`
- `src/grammar/forms/letter-name.ts`
- `src/grammar/forms/vowel-series.ts`
- `src/grammar/forms/word-mark.ts`
- `src/grammar/forms/plural-mark.ts`
- `src/grammar/forms/number-word.ts`
- `src/forms/tables.ts`
- `src/retie/retie-tokens.test.ts`
- `src/retie/drift.test.ts`
- `docs/meta/procedures/conducting.md`

## Clusters left

1. C2 (D4, the in-memory sentence of D8), the word parser in memory. Files: a Node-only `src/parse/word-grammar.ts` (reads `src/parse/word.peggy`, `fillWordGrammar(text, inventory)` from `word-blocks.ts`, `peggy.generate(text, { output: "parser", allowedStartRules: […] })` with the start rules of `package.json`'s `generate:word`, kept per inventory by `perInventory`); `src/parse/word.ts` (`parseWord` 51, `parseWordStream` 76, `parseWords` 81, `parseNumberStem` 113, `probeMorphWord` 139 take an optional parser; it imports `parse` from `../generated/word-parser.js` at 6); `ClassifyTables` gains the word parser, and `createClassifyTablesFromRows` throws for a non-default inventory given none; the engine sites with tables pass it (`src/parse/tokenize.ts` `parseWordStream`, `parse-core.ts`, `morph-gloss.ts:43` `parseWords`, `inspect.ts:742`, `ambiguity.ts:116`, `word-shape.ts` `parseNumberStem`); `src/forms/drill.ts` `tradedTables` (172-177) and `src/forms/inventory-isolation.test.ts` build one; a test that no browser entry (`src/parse/browser.ts`, `src/interpret/browser.ts` and the rest, `docs/meta/code-layout.md#browser-entries`) reaches `word-grammar.ts`; one sentence on it in `docs/meta/grammar-tables.md#word-grammar` (lines 137-143). Size about 35k by `outline --cluster` before the sites.
2. C3 (D6, D7), the drill row-driven. 34 sets differ on 2026-12-18 (`src/forms/drill-baseline.json`). Two groups: whole-word subsets of the data sets (`parser.DIRECTIVE_ACTS`, `EXTRA_NOUN_HOOKS`, `HOOK_EXTRA_NOUN`, `HOOK_FORM_CONSTRUCTIONS`, `HOOK_IN_CLAUSE`, `POINT_BACK_HOOKS`, `RANGE_MEMBER_CONSTRUCTIONS`, `TIME_HOOKS`, `TIME_JOINS`, `LINKER_ENGLISH`, `CLEARING_LINKERS`, `LIVE_CHANNELS`, `MEMORY_CHANNELS`, `REPORTED_CHANNELS`), where the trade of a subset probably has to move the member its `same` names, recursively (`movedFormInventory`, `src/forms/inventory.ts:93-123`, which today writes a moved reference out in the moved set only); and the slot sets (series, endings, role letters, number markers), which C2 opens to a trade, leaving what reads `raw` letters (the word grammar's own `text()` and `$()` actions: `HookForm`, `ClusterRoot`, `HookCompoundCite` and `splitHookCompound`'s ending letters in `src/parse/word.peggy`; classify sites a drill run names) and the realizer, which must spell each code in the given inventory. Files: `src/forms/drill.ts`, `src/forms/drill-sets.ts`, `src/forms/inventory.ts`, `src/parse/word.peggy` (actions only, then `grammar-sets --write` and `generate:word`), the realizer's word writer, the classify sites a drill run names; `src/forms/drill.test.ts` (the sample); `src/forms/drill-baseline.json` (`npm run forms -- --drill --save`, last); `scripts/forms.ts` help text.
3. C5 (D5, D9, D10), the close: `npm test -- src/parse/word.test.ts` with `git diff main -- src/parse/word.test.ts` empty, `npm run engine-diff -- --diff` zero, the full `verify`.

## Open files

- `src/parse/word.peggy`: the structure is done; C3 changes only actions that read raw letters (`HookForm` 676-677 `text()`, `hook`'s `form.charAt(...)`, `HookCompoundCite`, `splitHookCompound` in the preamble's `leftEnding` check), then `npm run grammar-sets -- --write` and `npm run generate:word`.
- `src/parse/word-blocks.ts`: complete for the default inventory; C2 or C3 add a block only if a rule needs one (an entry in `WORD_BLOCKS` and an empty marker pair).
- `docs/meta/grammar-tables.md`: `### The word grammar` (`#word-grammar`, after `### Naming a form by its job`) is written; C2 adds the in-memory generation, C3 any drill rule it changes in `### The forms drill`.
- `src/parse/gloss-leaf-number-label.ts`: letter names and the group separator read from the inventory (`letterNames` per inventory, 11-19); `"ye"` (114) and `"ya"` (123) still spelled, for C3 if a number-word trade needs them.

## Facts

- `src/parse/word-blocks.ts` exports `WORD_BLOCKS` (each `{ name, render(inventory) }`), `blockSpans(text) → { name, open, close }[]` (throws on a block with no markers, an unknown one, an unclosed one, or one twice) and `fillWordGrammar(text, inventory) → string`. Markers are `// generated: forms <Name>` and `// /generated`, indented in the preamble. It uses no Node API.
- A generated alternative returns its job's code, the default spelling (`returns` `"code"`), except: `SpeechMarker` returns its job (`labelRank`, …; the preamble's `WRITTEN_MARKERS` maps a job to its written marker), `SpeechDigitSyllable` and `DigitZeroOrOne` return the digit (`"0"`…`"9"`; `SPEECH_DIGITS` and `parseSpeechDigits` are gone), `LetterName` returns the letter's `form.letter` code. The preamble blocks: `EXTRA_NOUN_HOOKS` (an object, the inventory's spelling → the code, longest first) and `ROOT_LETTERS` (`ROOT_VOWELS`, `ROOT_CONS`, the inventory's spellings).
- Generated rules: `Pos`, `AdjectivePos`, `ExtraNounPos`, `AdverbPos`, `RolePart`, `RoleCompoundPart`, `SayPart` (`form.roleLetter`); `HostedMark`, `RoleMarker`, `CompoundSeam`, `ReachSeam`, `ApproximateSeam` (`form.wordMark`); `PluralMark` (`form.pluralMark`); `Ending`, `NumericEnding`, `HookEnding`, `PointerEnding`, `SayEnding`, `HookedJoinEnding`, `HookedJoinHookEnding`, `HookZoneEnding`, `Horizon`, `NameInstanceEnding`, `StandInBackEnding`, `StandInCoda` (`parser.WORD_ENDING_CONSTRUCTIONS`); `StandInSeries` (`parser.STAND_IN_CONSTRUCTIONS`); `JoinSeries` (`parser.JOIN_SERIES`); `SeriesVowels` (`form.vowelSeries`); `Vowel`, `BackVowel`, `Onset`, `CodeLetter` (`form.letter`); `LetterName`; `SpeechDigitSyllable`, `DigitZeroOrOne` (`form.digit`); `SpeechMarker`, `LabelMarker`, `StackedMarker` (`form.numberMarker`); `ExponentSign`, `ExponentEnd`, `DecimalPoint`, `SpeechPercent`, `GroupSeparator` (`form.numberWord`).
- New `form.*` tables and their jobs: `form.letter` (`openVowel` a, `frontVowel` e, `backVowel` o, `closeVowel` u, `glottalFricative` h, `labialGlide` w, `alveolarStop` d, `palatalGlide` y, `labialStop` b, `velarStop` g, `alveolarFricative` z, `labialNasal` m, `alveolarNasal` n, `labiodentalFricative` v, `lateral` l, `approximant` r, `dentalFricative` th, `postalveolarFricative` x); `form.letterName` (the same jobs, `bu` … `tho`, `wa`, `yu`); `form.vowelSeries` (`open`, `front`, `back`, `close` as `same` the letters, `openBack` ao, `openFront` ae, `backFront` oe, `closeOpen` ua, `closeFront` ue, `closeBack` uo); `form.wordMark` (`hosted` l, `roleMarker` w, `compoundSeam` x, `reachSeam` th, `approximateSeam` mx); `form.pluralMark` (`plural` x); `form.numberWord` (`exponentUp` wa, `exponentDown` wu, `exponentEnd` ya, `decimalPoint` ye, `percentagePoints` yu, `percent` yo, `groupSeparator` the). A `form.*` table is no grammar set, so the drill never trades one; a table may not spell two jobs alike (`grammar-sets` fails it).
- `npm run grammar-sets` (no mode flag) checks `src/parse/word.peggy` as a fourth output and `--write` writes its blocks (`renderWordGrammar`, `WORD_GRAMMAR`); run `npm run generate:word` after. The lint's `grammarFindings(file, text, inventory?)` reads the grammar with `peggy.parser.parse`; its findings carry `marker: "letter" | "stale" | "bare"`. The one `// form:` lines are the written exponent letter `e` of `WritingExponent` and `WritingDigitlessExp`.
- Peggy's error message for a failed word lists the generated literals, not classes: two retie tests pin it and were updated (closed above); a further test that pins one is updated the same way.
- The engine-diff start record is saved (`verify --baseline --snapshot --harness` of `f9fe42bb6`); `engine-diff --diff` after C1: 0 differences.
- `peggy` is a development dependency: only tools and tests reach `word-grammar.ts`; the site keeps `src/generated/word-parser.js`.
- `scripts/unit-worktree.ts:299` runs `generate:word` when `word.peggy` changes, before `grammar-sets --write` (300); `scripts/lib/retie-forms.ts:123` runs `grammar-sets -- --write` after a forms retie, which now rewrites the blocks.

## Decisions settled

- What a generated alternative returns: its job's code, the default spelling, or for the spoken number parts its job or digit (autonomous, code shape: the pattern `forms-by-id` set for act words).
- Where the build checks the blocks: the word.peggy check joins `scripts/lint-form-literals.ts`, already a build job, rather than a new job (autonomous, code shape).
- A rule the story lists whose spellings no form table holds gets a `form.*` table of its own: letters, letter names, the vowel series, word marks, the plural mark, number words (autonomous, following the grammar: `forms-from-rows.md#inventories`).
- `grammar-sets` writes the blocks in its default run, so the `--write` that `retie-forms` and `unit-worktree` already run regenerates them (autonomous, code shape).
- A letter literal is a peggy literal or class of a rule; the JavaScript of the actions and preamble holds codes and is not read by the letter check (autonomous, code shape: the codes are the default spellings the by-id rule already allows engine code to compare with).
