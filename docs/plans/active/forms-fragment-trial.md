**Status:** IN PROGRESS, 2026-12-21, phase 1 parked a fourth time, on *how the trial waits for `forms-job-closed-sets` and `forms-trade-retie-gaps`*; decisions 1 to 3 settled by the user, (a) each, decision 3 carried out on the branch.

**Landable cut:** C1: no Done item holds through it yet, but its two tool fixes are complete and green (`npm run verify` PASS), and the branch holds nothing of the trial.

## Work map

- D1: C1, open. The trial ran a second time, after `forms-fixed-codes` landed, in a scratch worktree (`tmp/scratch/trial`, since removed): the trade of `concrete` (`l` → `n`) and `named` (`n` → `l`) in `src/grammar/forms/word-ending-constructions.ts`, then `npm run grammar-sets -- --write` and `npm run generate:word` folded into the same commit, `npm run forms -- --map HEAD~1`, `npm run retie-docs -- --forms <map> --write`, the 264 section stamps confirmed, the generators, `npm run build`; and `npm run engine-diff -- --forms FILE` on the untraded tree. Neither half holds: the build fails in 11 jobs and the oracle in 2732 cases, beyond the trade itself (under **Facts**).
- C1 (D1): landable (the branch holds only the two tool fixes the trial needed, each tested, and the backlog files of decision 1; nothing of the trial).

## Done items that hold

None.

## Closed files

- `src/forms/map.ts`
- `src/forms/map.test.ts`
- `scripts/lib/retie-forms.ts`
- `scripts/lib/retie-forms.test.ts`
- `docs/backlog/done/forms-fixed-codes.md`
- `docs/backlog/epics/forms-from-rows.md`
- `docs/backlog/stories/forms-trade-retie-gaps.md`

## Clusters left

- C1 (D1): once `forms-job-closed-sets` and `forms-trade-retie-gaps` are done (decision 4), rerun the trial by the steps under **Work map**, in a scratch worktree, nothing of it merged: `src/grammar/forms/word-ending-constructions.ts:7-9` (the two members), what `retie-docs --forms --write` rewrites (87265 respellings in 866 files, 8 heading ids, at the second run), and the candidate file `tmp/scratch/trial-candidate/candidate.json` of the run worktree (`{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`; write it again if the worktree was made anew). Recheck each gap under **Facts**, and name each build failure that is not of the trade itself.

## Open files

None.

## Facts

- **Fixed for the trial, on the branch.** `npm run forms -- --map` threw on `src/grammar/forms/code-break.ts:7` (`written: true`, no string literal): `formTableOfSource` now reads `true` / `false` and carries `written`. `retie-docs --forms --write` moved no heading id: a heading that spells a moved form (`### Only when / never (`hal`)`) took a new slug while its links kept the old one. `headingIdMoves(pages)` in `scripts/lib/retie-forms.ts` now builds a `page.md#old` → `page.md#new` link map from `headingIdRenames`, and `rewriteRepo` (`scripts/lib/link-rewrite.ts`) relinks every file; the dry run prints `anchor` lines and the count.
- **A trade needs the word grammar regenerated before the map.** `word.peggy` holds generated blocks from the form tables: with only the table edited, `forms --map HEAD~1` threw `UnspelledWord: cannot spell "zazozon" from its parts: ending "l" is not written here`, and `zazozol` still parsed as *swan*. After `npm run grammar-sets -- --write` and `npm run generate:word` in the trade's commit, `zazozol vowuron.` parsed `z-Azozon | v-walk` and `zazozon vowuron.` `z-swan | v-walk`, as the trade means. The steps in `docs/meta/procedures/retie.md#closed-forms` do not say so.
- **The retie, second run.** 87265 respellings in 866 files, 8 heading ids moved, 7091 review lines, 1 warning (the fixture tag in `docs/grammar/.vitepress/lib/form-tag-md.test.ts:13`), 0 blocking; 264 section stamps to confirm. Still respelled wrongly: a code span in a meta heading (`npm run` → `npm rul`, `run-story-in-cloud.md`, two heading ids).
- **The build under the traded tree** failed in 11 jobs (lint claritish editor, lint claritish keywords, page readers and unassigned rows now pass):
  - lint game, flashcards, lint agent summaries, grammar rows, round-trip variants, docs:publish, and most of test (780 errors): `invariant` in `actWordShape`, `src/parse/classify.ts:825`, *an act word's default spelling ends in -l, -m or -r: yol* (`yal`, `yel`): the closed act words keep their spellings in `data/closed-words.csv`, and their ending is read from those letters under the traded table, so `yol` reads as the named ending. The closed-word set, story `forms-job-closed-sets`.
  - lint table sources (97): the page spells an overlay or pronoun word with the traded ending (`haven`, `thelon`, `uwel`, `ayal`) while `data/lexicon-overlays.csv` and `data/closed-words.csv` keep the old spelling (`havel`, `uwen`): the retie respells a word whose spelling holds an ending on the pages, never in the inventories that list it.
  - lint cheat sheets (4): `aban`, `alan`, `eron`, `ewen` on `same-role-words.md:65`, not on `cheat-sheets/to-english.md`, the same inventory gap.
  - lint ageben: the hook compounds of `data/lexicon-compounds.csv` (`owurolul` = *walk* cited `-l` + `ul`) are respelled at the hook's last letter (`owurolun`, unknown root `owurolu`, `hook-compounds.md:57`, and 10 more sentences), the compound's cited `-l` and the CSV not at all; and morph gloss mismatches `NAME[v-walk | from | bl-station]` where a hook's last letter (`ul`, `el`, `al`) now reads as the named ending (`writtenHookForm` in `src/parse/written-forms.ts:18` and the hooked-join block in `src/parse/word-blocks.ts:69` test `endsWith("l")`). The hook set, `forms-job-closed-sets`.
  - grammar exceptions: `docs/meta/grammar-exceptions.md` stale; the retie's `--write` does not run `npm run grammar-exceptions -- --write`.
  - test, besides the invariant: `Expected "m", "n", or "r" but "l" found` on closed spellings with `-l` held in data (`hwuval`, `src/claritish-editor/data.test.ts:181`; `solve-rounds.test.ts:205`).
- **The oracle fails now** (it passed before `forms-fixed-codes`): `npm run engine-diff -- --forms tmp/scratch/trial-candidate/candidate.json` on the untraded tree: same 201194, changed 1654, lost 1, gained 0; sweep 3513 placements, same 2297, changed 1077, 139 skipped; *fails: 2732 undeclared*. The changes are name labels: the candidate spells a name's label with the traded ending (`yalon golowon.` → `yalol golowol.` expected `[y-Alon | g-Olowon]`, got `[y-Alol | g-Olowol]`), sometimes within one name (`d-NAME.CITE.about[Onurel | Alazun]`), while the traded tree's build still labels `zazozol` `Azozon` (`nameRoot` in `src/parse/gloss-labels.ts:28` takes a name label to end in `n`). So the oracle's expected side does not respell labels, and the label is spelled two ways. Lost: `zazozon dabowum vowuroluel.` → `zazozol dabowum vowuroluel.` rejected (`WordParseError`, a hook compound).
- Other letter tests of an ending left in `src/` (not run down): `src/flashcards-sets.ts:44` (`endsWith("m")`), `src/english-helper/detectors.ts:229`, `src/retie/markdown.ts:125` (`endsWith("l")`).
- The follow-ups of 2026-12-20 from `forms-fragment-hand-tags` in `docs/backlog/follow-ups.md` list tags naming the wrong one of two members spelled alike; a fragment respelled wrongly for that reason is named as such, not counted against the tags. The trial's one tag warning is the fixture above.
- **`forms-fixed-codes`** is done (`docs/backlog/done/forms-fixed-codes.md`, decision 1 (b), jobs, never letters). The later stories of the epic, each `after` it and not started: `forms-job-series` (p2), `forms-job-role-letters` (p3), `forms-job-closed-sets` (p4, the closed-word, overlay-sense, pronoun and hook sets).

## Decisions settled

- The map and heading-id fixes (Autonomous, Code shape): the trial's own steps failed on them; each is a tool bug with a test, and no format other code relies on changes.
- Decision 1, *a trade committed to the tree moves the job codes* (blocking, Scope): the user's, (a). Carried out in phase 1's rest: story `forms-fixed-codes` written, this story's `after` names it, the epic's **Stories** row added.
- Decision 2, *how the trial waits for `forms-fixed-codes`* (blocking, Scope): the user's, (a). `forms-fixed-codes` landed; the trial reran in phase 1's second rest.
- Decision 3, *the trial still fails beyond the trade* (blocking, Scope): the user's, (a). Carried out in phase 1's third rest: story `forms-trade-retie-gaps` written (no priority, size 2, `after` `forms-fixed-codes`) with the gaps no story holds, each restated from **Facts**; this story's `after` adds `forms-job-closed-sets` and `forms-trade-retie-gaps`; the epic's **Stories** table has its row. The three files are on the run branch only.

## Decisions for the user

1. **How the trial waits for `forms-job-closed-sets` and `forms-trade-retie-gaps`.** Decision 3 makes this story wait on both, but `forms-trade-retie-gaps`, this story's new `after` and the epic's row are on the run branch only, as `forms-fixed-codes` was under decision 2: they reach `main` only with this story's merge, which needs D1. And `forms-trade-retie-gaps` rewrites the retie this branch fixed (`scripts/lib/retie-forms.ts`, `src/forms/map.ts`, closed here), so built on `main` without these fixes it lacks the heading-id moves and the written-table map, and meets this branch at its rebase.
   - (a) Stay parked, as decision 2 did: bring the three files onto `main` from the run branch (`git checkout run/forms-fragment-trial -- docs/backlog/stories/forms-trade-retie-gaps.md docs/backlog/stories/forms-fragment-trial.md docs/backlog/epics/forms-from-rows.md`, committed alone), give `forms-trade-retie-gaps` a priority, and answer this decision once both stories are done; the runner then reruns the trial on this branch.
   - (b) Land the tool fixes now: add a Done item to this story for the two tool fixes (they hold, tested), then cut it (`npm run backlog -- cut forms-fragment-trial "<reason>"`); the cut phase lands C1 with `forms-trade-retie-gaps` and the epic's rows, and the rest story takes D1 with `after` naming `forms-job-closed-sets` and `forms-trade-retie-gaps`; give `forms-trade-retie-gaps` a priority once it is on `main`.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). The wait is now two stories, one of them on the retie code this branch fixed, so the fixes have to be on `main` before `forms-trade-retie-gaps` starts, and a branch kept open across both meets their changes at every rebase; (a) keeps decision 2's shape but leaves the new story building on a retie without the fixes.
