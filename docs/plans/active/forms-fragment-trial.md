**Status:** IN PROGRESS, 2026-12-20, phase 1 parked on decision 1 (the trial ran; a trade committed to the tree moves the job codes).

**Landable cut:** C1: no Done item holds through it yet, but its two tool fixes are complete and green (`npm run verify` PASS), and the branch holds nothing of the trial.

## Work map

- D1: C1, open. The trial ran in a scratch worktree (`tmp/scratch/trial`, since removed): the trade of `concrete` (`l` → `n`) and `named` (`n` → `l`) in `src/grammar/forms/word-ending-constructions.ts`, `npm run forms -- --map HEAD~1`, `npm run retie-docs -- --forms <map> --write`, the section stamps confirmed, `npm run build`, and `npm run engine-diff -- --forms FILE`. The oracle passes; the build fails on far more than the trade itself, because the tree trade moves the codes (decision 1). D1 waits on that decision.
- C1 (D1): landable (the branch holds only the two tool fixes the trial needed, each tested; nothing of the trial).

## Done items that hold

None. D1's engine half holds in memory only (the oracle, below); its build half fails (decision 1).

## Closed files

- `src/forms/map.ts`
- `src/forms/map.test.ts`
- `scripts/lib/retie-forms.ts`
- `scripts/lib/retie-forms.test.ts`

## Clusters left

- C1 (D1): rerun the trial once decision 1 is settled, by the steps under **Work map**. Files, all in a scratch worktree, none merged: `src/grammar/forms/word-ending-constructions.ts:7-9` (the two members), what `retie-docs --forms --write` rewrites (88082 respellings in 863 files, 8 heading ids, 115 links), and the candidate file `tmp/scratch/trial-candidate/candidate.json` of the run worktree (`{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`). Under (b), also the engine and data sites the decision lists, in the story that takes them.

## Open files

None.

## Facts

- **Fixed for the trial, on the branch.** `npm run forms -- --map` threw on `src/grammar/forms/code-break.ts:7` (`written: true`, no string literal): `formTableOfSource` now reads `true` / `false` and carries `written`. `retie-docs --forms --write` moved no heading id: a heading that spells a moved form (`### Only when / never (`hal`)`) took a new slug while its links kept the old one, and `grammar-rows` failed on `restrictors.md#only-when-never-hal`. `headingIdMoves(pages)` in `scripts/lib/retie-forms.ts` now builds a `page.md#old` → `page.md#new` link map from `headingIdRenames`, and `rewriteRepo` (`scripts/lib/link-rewrite.ts`) relinks every file; the dry run prints `anchor` lines and the count.
- **The oracle passes.** `npm run engine-diff -- --forms tmp/scratch/trial-candidate/candidate.json` on the untraded tree: same 202407, changed 0, lost 0, gained 0, 0 skipped; the sweep ran all 3503 placements, same 3364, 139 skipped.
- **The retie.** 88082 respellings in 863 files, 8 heading ids moved, 0 blocking, 1 warning (`docs/grammar/.vitepress/lib/form-tag-md.test.ts:13`, a fixture tag `-r` named `parser.ENDINGS.named`), 7021 review lines: 3695 `run → rul` and other English words (`then`, `than`, `global`, `vowel`) in literals not read as Ageben; 503 untagged fragments spelling `concrete` and 360 spelling `named`; 153 `ageben` / `Ageben` → `agebel` (the language's own name ends in the named ending). 264 section stamps confirmed after the respelled witnesses.
- **The build under the traded tree** failed in 13 jobs: lint agent summaries (198), lint cheat sheets (8), lint table sources (97), lint claritish editor (69: `data/claritish-flows.json` holds `-l` / `-n` cells by spelling), lint claritish keywords (1), page readers (3 read-by blocks stale, from the moved ids), grammar rows (noise: row quotes holding untagged `-l` / `-m` / `-n`), unassigned rows (stale), lint ageben (morph gloss mismatches), round-trip variants, docs:publish, flashcards, test.
- **Why: codes follow the tree.** A word of a code-table set is read by its job's code, the default inventory's spelling (`docs/meta/grammar-tables.md#code-table`), and the engines compare codes as letters (`src/parse/resolve.ts:555`, `:705`, `:714` test `word.ending === "l"`; `SAY_ENDING` in `src/parse/morph-gloss-tables.ts:337` is keyed `l`, `m`, `r`; `word.peggy` rules and messages name `-l`, `-m`, `-n`, `-r`). The oracle keeps the base codes, so it passes; a trade committed to the tree makes the traded spelling the code, and every such letter test then reads the other job. Probe in the trial: `zazozol vowuron.` parsed `z-swan | v-Owuron` and `zazozon vowuron.` parsed `z-Azozon | v-Owuron`, the readings of the untraded spellings; and `GlossLabelError: no say ending gloss label for "n"` (370 times) where a say word's ending became code `n`.
- **Retie gaps seen** (not the trade itself, each to recheck once codes are settled): `owurolun` / `vowurolun` respelled to an unknown root `owurolu` (`hook-compounds.md:33`); a code span in a meta heading respelled (`npm run` → `npm rul` in `run-story-in-cloud.md`, moving two heading ids); `data/claritish-flows.json` not walked; untagged fragments in row quotes under `src/grammar/`.
- The follow-ups of 2026-12-20 from `forms-fragment-hand-tags` in `docs/backlog/follow-ups.md` list tags naming the wrong one of two members spelled alike; a fragment respelled wrongly for that reason is named as such, not counted against the tags. The trial's one tag warning is the fixture above.

## Decisions settled

- The map and heading-id fixes (Autonomous, Code shape): the trial's own steps failed on them; each is a tool bug with a test, and no format other code relies on changes.

## Decisions for the user

1. **A trade committed to the tree moves the job codes.** The story's premise is that a tree trade plus `retie-docs --forms --write` leaves a build that fails only on checks of the trade itself. The oracle passes in memory (202407 same), but the engines read code-table sets by the default inventory's spelling and test those codes as letters, so in the traded tree every letter test reads the other job, and the build fails in 13 jobs.
   - (a) Fix the codes first: a new story makes the codes independent of the tree's spellings (each code-table member keeps a fixed code, or the engines test jobs, never letters), and this story waits on it, then reruns the trial.
   - (b) Respell the code literals too: the trial's retie also respells the engines' code literals (`resolve.ts`, `SAY_ENDING`, `word.peggy`) and the data cells (`claritish-flows.json`), by hand in the scratch worktree, to see what else breaks.
   - (c) Take the oracle as the trial: reword D1 to the in-memory oracle result plus the retie's dry-run counts, land the two tool fixes, and log the tree-trade failures as follow-ups.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Applying a trade the design search recommends is a tree trade, so it has to build; (b) would prove nothing that lasts, since the next trade breaks the same literals, and (c) drops the build half of D1.
