**Status:** IN PROGRESS, 2026-12-21, phase 1 parked again, on *how the trial waits for `forms-fixed-codes`*; decision 1 settled by the user, (a).

**Landable cut:** C1: no Done item holds through it yet, but its two tool fixes are complete and green (`npm run verify` PASS), and the branch holds nothing of the trial.

## Work map

- D1: C1, open. The trial ran once in a scratch worktree (`tmp/scratch/trial`, since removed): the trade of `concrete` (`l` → `n`) and `named` (`n` → `l`) in `src/grammar/forms/word-ending-constructions.ts`, `npm run forms -- --map HEAD~1`, `npm run retie-docs -- --forms <map> --write`, the section stamps confirmed, `npm run build`, and `npm run engine-diff -- --forms FILE`. The oracle passes; the build failed on far more than the trade itself, because the tree trade moves the codes. By decision 1 (a), D1 waits on story `forms-fixed-codes`, then the trial runs again.
- C1 (D1): landable (the branch holds only the two tool fixes the trial needed, each tested, and the backlog files of decision 1; nothing of the trial).

## Done items that hold

None. D1's engine half holds in memory only (the oracle, under **Facts**); its build half waits on `forms-fixed-codes`.

## Closed files

- `src/forms/map.ts`
- `src/forms/map.test.ts`
- `scripts/lib/retie-forms.ts`
- `scripts/lib/retie-forms.test.ts`
- `docs/backlog/stories/forms-fixed-codes.md`
- `docs/backlog/epics/forms-from-rows.md`

## Clusters left

- C1 (D1): once `forms-fixed-codes` is done, rerun the trial by the steps under **Work map**, in a scratch worktree, nothing of it merged: `src/grammar/forms/word-ending-constructions.ts:7-9` (the two members), what `retie-docs --forms --write` rewrites (88082 respellings in 863 files, 8 heading ids, 115 links at the first run), and the candidate file `tmp/scratch/trial-candidate/candidate.json` of the run worktree (`{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`; write it again if the worktree was made anew). Recheck each retie gap under **Facts**, and name each build failure that is not of the trade itself.

## Open files

None.

## Facts

- **Fixed for the trial, on the branch.** `npm run forms -- --map` threw on `src/grammar/forms/code-break.ts:7` (`written: true`, no string literal): `formTableOfSource` now reads `true` / `false` and carries `written`. `retie-docs --forms --write` moved no heading id: a heading that spells a moved form (`### Only when / never (`hal`)`) took a new slug while its links kept the old one, and `grammar-rows` failed on `restrictors.md#only-when-never-hal`. `headingIdMoves(pages)` in `scripts/lib/retie-forms.ts` now builds a `page.md#old` → `page.md#new` link map from `headingIdRenames`, and `rewriteRepo` (`scripts/lib/link-rewrite.ts`) relinks every file; the dry run prints `anchor` lines and the count.
- **The oracle passes.** `npm run engine-diff -- --forms tmp/scratch/trial-candidate/candidate.json` on the untraded tree: same 202407, changed 0, lost 0, gained 0, 0 skipped; the sweep ran all 3503 placements, same 3364, 139 skipped.
- **The retie.** 88082 respellings in 863 files, 8 heading ids moved, 0 blocking, 1 warning (`docs/grammar/.vitepress/lib/form-tag-md.test.ts:13`, a fixture tag `-r` named `parser.ENDINGS.named`), 7021 review lines: 3695 `run → rul` and other English words (`then`, `than`, `global`, `vowel`) in literals not read as Ageben; 503 untagged fragments spelling `concrete` and 360 spelling `named`; 153 `ageben` / `Ageben` → `agebel` (the language's own name ends in the named ending). 264 section stamps confirmed after the respelled witnesses.
- **The build under the traded tree** failed in 13 jobs: lint agent summaries (198), lint cheat sheets (8), lint table sources (97), lint claritish editor (69: `data/claritish-flows.json` holds `-l` / `-n` cells by spelling), lint claritish keywords (1), page readers (3 read-by blocks stale, from the moved ids), grammar rows (noise: row quotes holding untagged `-l` / `-m` / `-n`), unassigned rows (stale), lint ageben (morph gloss mismatches), round-trip variants, docs:publish, flashcards, test.
- **Why: codes follow the tree.** A word of a code-table set is read by its job's code, the default inventory's spelling (`docs/meta/grammar-tables.md#code-table`), and the engines compare codes as letters (`src/parse/resolve.ts:555`, `:705`, `:714` test `word.ending === "l"`; `SAY_ENDING` in `src/parse/morph-gloss-tables.ts:337` is keyed `l`, `m`, `r`; `word.peggy` rules and messages name `-l`, `-m`, `-n`, `-r`). The oracle keeps the base codes, so it passes; a trade committed to the tree makes the traded spelling the code. Probe in the trial: `zazozol vowuron.` parsed `z-swan | v-Owuron` and `zazozon vowuron.` parsed `z-Azozon | v-Owuron`; and `GlossLabelError: no say ending gloss label for "n"` (370 times).
- **Retie gaps seen** (not the trade itself, each to recheck once the codes are fixed): `owurolun` / `vowurolun` respelled to an unknown root `owurolu` (`hook-compounds.md:33`); a code span in a meta heading respelled (`npm run` → `npm rul` in `run-story-in-cloud.md`, moving two heading ids); `data/claritish-flows.json` not walked; untagged fragments in row quotes under `src/grammar/`.
- The follow-ups of 2026-12-20 from `forms-fragment-hand-tags` in `docs/backlog/follow-ups.md` list tags naming the wrong one of two members spelled alike; a fragment respelled wrongly for that reason is named as such, not counted against the tags. The trial's one tag warning is the fixture above.
- **`forms-fixed-codes`**, written on this branch in phase 1's rest (`docs/backlog/stories/forms-fixed-codes.md`, epic `forms-from-rows.md`, effort `high`, areas `engine`, `tooling`, size 3, no priority): no engine code, row or data reads a code-table member's job from its tree spelling, a test commits the ending trade to in-memory tables, and learner-facing spellings come from the tables; its decision 1 (fixed codes or jobs) is open, recommending fixed codes (medium). This story's `after` names it, and the epic's **Stories** table lists it before this story.

## Decisions settled

- The map and heading-id fixes (Autonomous, Code shape): the trial's own steps failed on them; each is a tool bug with a test, and no format other code relies on changes.
- Decision 1, *a trade committed to the tree moves the job codes* (blocking, Scope): the user's, (a). Carried out in phase 1's rest: story `forms-fixed-codes` written, this story's `after` names it, the epic's **Stories** row added.

## Decisions for the user

1. **How the trial waits for `forms-fixed-codes`.** Decision 1 makes this story wait on `forms-fixed-codes`, but that story's file, this story's new `after` and the epic's row are on the run branch only, and reach `main` only with this story's merge, which needs D1; the story's one Done item cannot hold first, so a cut has no Done item to land at.
   - (a) Stay parked: bring the three files onto `main` from the run branch (`git checkout run/forms-fragment-trial -- docs/backlog/stories/forms-fixed-codes.md docs/backlog/stories/forms-fragment-trial.md docs/backlog/epics/forms-from-rows.md`, committed alone), give `forms-fixed-codes` a priority and settle its decision 1, and answer this decision once it is done; the runner then reruns the trial on this branch.
   - (b) Land the tool fixes now: add a Done item to this story for the two tool fixes (they hold), then cut it (`npm run backlog -- cut forms-fragment-trial "<reason>"`); the cut phase lands C1 with the backlog files, and the rest story takes D1 with `after` naming `forms-fixed-codes`.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It keeps decision 1 as the user gave it (this story waits, then reruns its trial) for one hand commit on `main`, and `forms-fixed-codes` needs neither tool fix; (b) changes this story's scope to land fixes nothing waits on.
