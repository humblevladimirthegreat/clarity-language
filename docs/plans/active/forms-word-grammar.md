# forms-word-grammar: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet)

Story `forms-word-grammar.md`, epic `forms-from-rows.md#word-grammar`. Forecast from the map: 4 phases (C1 and C2 about 110k, C3 the drill sweep about 2 phases, C4 and the close small); the story's `size` 3 is within the trigger, so it is not resized.

## Work map

- D1 (blocks from the form tables, by a mode of `grammar-sets`, first commit fenced): C1, open.
- D2 (the build fails a stale block): C1, open.
- D3 (the build fails a letter literal outside a block, unless `form:`): C1, open.
- D4 (a word parser generated in memory for another inventory; no browser entry reaches it): C2, open.
- D5 (`src/parse/word.test.ts` passes unchanged): C5, checked after every cluster.
- D6 (the drill reports every spelling set row-driven, held-back members named with their row): C3, open.
- D7 (`npm test` runs the drill on a sample of sets within the test budget): C3, open.
- D8 (grammar tables states which word-grammar rules are generated and how): C4, open.
- D9 (`engine-diff --diff` zero): C5, checked after every cluster.
- D10 (`verify --changed` passes): C5, checked after every cluster.

- C1 (D1, D2, D3): landable (the blocks write what the hand-written rules say; behaviour unchanged).
- C2 (D4): landable (the default parser is unchanged; another inventory gets its own).
- C3 (D6, D7): landable (each set fixed is a whole change; the baseline is saved last).
- C4 (D8, and the conducting rebase rule): landable.
- C5 (D5, D9, D10): landable (the close: the checks only).

## Done items that hold

- none yet

## Closed files

- none yet

## Clusters left

1. C1 (D1, D2, D3), word grammar blocks and their checks. Files: `src/parse/word.peggy` (every inventory rule: `Pos` 1039, `Ending` 1044, `NumericEnding` 1048, `NounEnding` 1052, `StandInSeries` 951, `StandInCoda` 954, `JoinSeries` 957, `HookForm` 635, `HookPrefixVowels` 794, `SeamVowel` 798, `Onset` 1077, the preamble's `SPEECH_DIGITS` 2-5 and `LETTER_NAMES` 70-73, `writingMarkerFromSpeechV` 75-; and about 108 letter literals in the structural rules from 217 on, each either a reference to a generated rule or a `// form: <reason>` line); a new pure renderer `src/parse/word-blocks.ts` (no Node API: inventory → block text, template → filled grammar); `scripts/grammar-sets.ts` (419-450, `main`: word.peggy as one more output, checked by default and written with `--write`) and `scripts/grammar-sets.test.ts`; `scripts/lint-form-literals.ts` and its test (the word.peggy check: stale block, literal outside a block); new form tables under `src/grammar/forms/` where a listed rule has none (onsets, letter names, the hook and seam vowels), registered in `src/forms/tables.ts`. Commits: the mode's code, then the first `grammar-sets --write` output alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
2. C2 (D4), the word parser in memory. Files: a Node-only `src/parse/word-grammar.ts` (reads `word.peggy`, fills its blocks for an inventory with `word-blocks.ts`, `peggy.generate` with output `parser`, kept per inventory by `perInventory`); `src/parse/word.ts` (`parseWord`, `parseWords`, `parseWordStream`, `parseNumberStem`, `probeMorphWord` take an optional parser); `ClassifyTables` gains the word parser, and `createClassifyTablesFromRows` throws for a non-default inventory given none; the engine sites with tables (`src/parse/tokenize.ts`, `parse-core.ts`, `morph-gloss.ts:43`, `inspect.ts:742`, `ambiguity.ts`, `word-shape.ts`) pass it; `src/forms/drill.ts` `tradedTables` (172-177) and `src/forms/inventory-isolation.test.ts` build one; a test that no browser entry reaches `word-grammar.ts`.
3. C3 (D6, D7), the drill row-driven. 34 sets differ on 2026-12-18 (`src/forms/drill-baseline.json`). Two groups: whole-word subsets of the data sets (`parser.DIRECTIVE_ACTS`, `EXTRA_NOUN_HOOKS`, `HOOK_EXTRA_NOUN`, `HOOK_FORM_CONSTRUCTIONS`, `HOOK_IN_CLAUSE`, `POINT_BACK_HOOKS`, `RANGE_MEMBER_CONSTRUCTIONS`, `TIME_HOOKS`, `TIME_JOINS`, `LINKER_ENGLISH`, `CLEARING_LINKERS`, `LIVE_CHANNELS`, `MEMORY_CHANNELS`, `REPORTED_CHANNELS`), where the trade of a subset probably has to move the member its `same` names (`movedFormInventory`, `src/forms/inventory.ts:93-123`); and the slot sets (series, endings, role letters, number markers), which C1 and C2 open to a trade, leaving what reads `raw` letters downstream and the realizer, which must spell each code in the given inventory. Files: `src/forms/drill.ts`, `src/forms/drill-sets.ts`, `src/forms/inventory.ts`, the realizer's word writer, the classify sites a drill run names; `src/forms/drill.test.ts` (the sample); `src/forms/drill-baseline.json` (`npm run forms -- --drill --save`, last); `scripts/forms.ts` help text.
4. C4 (D8): `docs/meta/grammar-tables.md` (a section on the generated rules of the word grammar), `docs/meta/procedures/conducting.md` (the rebase rule for files a tool writes: the generated blocks of `word.peggy`, rewritten by `grammar-sets --write`).

5. C5 (D5, D9, D10), the close: `npm test -- src/parse/word.test.ts` with the test file unchanged (`git diff main -- src/parse/word.test.ts` empty), `npm run engine-diff -- --diff` zero, the full `verify`.

## Open files

- none

## Facts

- The engine-diff start record is saved (`verify --baseline --snapshot --harness` of `f9fe42bb6`).
- A generated alternative returns its job's code, which is the default spelling, as act, overlay and hook words do since `forms-by-id`; so under the default inventory every rule returns what it returns today, and engine code that compares a field with a default letter keeps working under a traded one.
- `peggy` is a development dependency: only tools and tests reach `word-grammar.ts`; the site keeps `src/generated/word-parser.js` (`npm run generate:word`).
- `scripts/unit-worktree.ts:299` runs `generate:word` when `word.peggy` changes, before `grammar-sets --write` (300); `scripts/lib/retie-forms.ts:123` runs `grammar-sets -- --write` after a forms retie, which then rewrites the blocks.

## Decisions settled

- What a generated alternative returns: its job's code, the default spelling (autonomous, code shape: the pattern `forms-by-id` set for act words).
- Where the build checks the blocks: the word.peggy check joins `scripts/lint-form-literals.ts`, already a build job, rather than a new job (autonomous, code shape).
- A rule the story lists whose spellings no form table holds (`Onset`, the letter names, the hook and seam vowels) gets a form table of its own, `form.<part>` (autonomous, following the grammar: `forms-from-rows.md#inventories`).
- `grammar-sets` writes the blocks in its default run, so the `--write` that `retie-forms` and `unit-worktree` already run regenerates them (autonomous, code shape).
