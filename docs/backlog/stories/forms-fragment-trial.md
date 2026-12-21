---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-drill-follow-ups-2026-12-20",
    "forms-fragment-check",
    "forms-fixed-codes",
    "forms-job-closed-sets",
    "forms-trade-retie-gaps"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Split from `forms-fragment-check` on 2026-12-20, by the user's decision 1 of that story (*the trial has no set the engines can judge*): the trial retie that proves fragment tags carry a trade of two members, once story `forms-drill-follow-ups-2026-12-20` makes the word-ending set one the oracle builds.

The tags and the build check are `forms-from-rows.md#fragments` (decisions 3 and 6 of `forms-from-rows.md#open-decisions`), which `forms-fragment-hand-tags` and `forms-fragment-check` landed. A trial needs a set that sequence tags name and that `npm run engine-diff -- --forms FILE` builds. On 2026-12-20 none was: `form.roleLetter` is refused by its pin in `data/design-search-pins.json`, the `form.*` part tables are undrilled, and the word endings' trades were broken. The ending set (`parser.WORD_ENDING_CONSTRUCTIONS`) is the one such set a story makes buildable: its sequence tags pair `concrete`, `named` and `resume` with `form.pluralMark.plural`.

The trial runs in a scratch worktree (`git worktree add --detach tmp/scratch/trial HEAD`, with a `node_modules` symlink): the trade in the set's form table under `src/grammar/forms/`, committed there, `npm run forms -- --map HEAD~1`, `npm run retie-docs -- --forms <map> --write`, `npm run build`, and `npm run engine-diff -- --forms FILE` for the engines. The worktree is removed after; nothing of it is merged. The follow-ups of 2026-12-20 from `forms-fragment-hand-tags` in `docs/backlog/follow-ups.md` list tags that name the wrong one of two members spelled alike; a fragment the trial respells wrongly for that reason is named as such, not counted against the tags.

## Definition of Done

- A trial in a scratch worktree trades `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS` (both carry sequence tags with the plural) and runs `npm run retie-docs -- --forms MAP --write`. Under the traded inventory, the engines read every respelled doc example and row witness as the original reads under the default (`npm run engine-diff -- --forms FILE`), and the build fails only on checks of the trade itself, each named in the phase report; nothing of it is merged.
- The two tool fixes the trial's steps needed hold, each with its test: `npm run forms -- --map` reads a written form table (`true` / `false` literals and the `written` flag, `src/forms/map.test.ts`), and `npm run retie-docs -- --forms MAP --write` moves the heading ids a respelled heading spells and relinks every link to them (`scripts/lib/retie-forms.test.ts`).

## Open decisions

1. **A trade committed to the tree moves the job codes.** The story's premise is that a tree trade plus `retie-docs --forms --write` leaves a build that fails only on checks of the trade itself. The oracle passes in memory (202407 same), but the engines read code-table sets by the default inventory's spelling and test those codes as letters (`src/parse/resolve.ts` `word.ending === "l"`, `SAY_ENDING` keyed `l`/`m`/`r`, `word.peggy` rules), so in the traded tree every such test reads the other job (`zazozol` parsed as *swan*), and the build fails in 13 jobs.
   - (a) Fix the codes first: a new story makes the codes independent of the tree's spellings (each code-table member keeps a fixed code, or the engines test jobs, never letters), and this story waits on it, then reruns the trial.
   - (b) Respell the code literals too: the trial's retie also respells the engines' code literals and the data cells (`data/claritish-flows.json`), by hand in the scratch worktree, to see what else breaks.
   - (c) Take the oracle as the trial: reword D1 to the in-memory oracle result plus the retie's dry-run counts, land the two tool fixes, and log the tree-trade failures as follow-ups.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Applying a trade the design search recommends is a tree trade, so it has to build; (b) would prove nothing that lasts, since the next trade breaks the same literals, and (c) drops the build half of D1.

   **User decision (2026-12-21):** (a). Applying a trade the design search recommends is a tree trade, so it has to build; (b) would prove nothing that lasts, since the next trade breaks the same literals, and (c) drops the build half of D1.

2. **How the trial waits for `forms-fixed-codes`.** Decision 1 makes this story wait on `forms-fixed-codes`, but that story's file, this story's new `after` and the epic's row are on the run branch only. They reach `main` only with this story's merge, which needs D1, and the story's one Done item cannot hold first, so a cut has no Done item to land at.
   - (a) Stay parked: bring the three files onto `main` from the run branch (`git checkout run/forms-fragment-trial -- docs/backlog/stories/forms-fixed-codes.md docs/backlog/stories/forms-fragment-trial.md docs/backlog/epics/forms-from-rows.md`, committed alone), give `forms-fixed-codes` a priority and settle its decision 1, and answer this decision once it is done; the runner then reruns the trial on this branch.
   - (b) Land the tool fixes now: add a Done item to this story for the two tool fixes (they hold), then cut it (`npm run backlog -- cut forms-fragment-trial "<reason>"`); the cut phase lands C1 with the backlog files, and the rest story takes D1 with `after` naming `forms-fixed-codes`.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It keeps decision 1 as the user gave it (this story waits, then reruns its trial) for one hand commit on `main`, and `forms-fixed-codes` needs neither tool fix; (b) changes this story's scope to land fixes nothing waits on.

   **User decision (2026-12-21):** (a) Stay parked: bring the three files onto `main` from the run branch (`git checkout run/forms-fragment-trial -- docs/backlog/stories/forms-fixed-codes.md docs/backlog/stories/forms-fragment-trial.md docs/backlog/epics/forms-from-rows.md`, committed alone), give `forms-fixed-codes` a priority and settle its decision 1, and answer this decision once it is done; the runner then reruns the trial on this branch.

3. **The trial still fails beyond the trade.** With `forms-fixed-codes` landed, the trial's build fails in 11 jobs and the oracle in 2732 cases, and almost none of it is the trade itself. The closed act words, overlays, pronouns, hooks and hook compounds spell the ending in their inventories and are read by those letters (`forms-job-closed-sets`). The retie respells such words on the pages but not in `data/closed-words.csv`, `data/lexicon-overlays.csv` or `data/lexicon-compounds.csv`, and it respells a hook compound at the wrong letter. Name labels are spelled two ways, which the oracle counts as changed readings. The handoff's **Facts** lists each failure.
   - (a) Wait again: this story's `after` adds `forms-job-closed-sets` and a new story, written on `main`, for the gaps no story holds (the retie respells the inventories whose members spell an ending and runs `grammar-exceptions`, a trade's steps regenerate the word grammar, one spelling of a name label and the oracle's expected side respelled to it, the letter tests left); then the trial runs a third time.
   - (b) Narrow D1 to what the trial can show now: the fragment tags carry the trade (the retie's respellings, with one stale fixture tag), with the build and oracle failures named; land the tool fixes, and log the gaps as follow-ups of `forms-job-closed-sets`.
   - (c) Fix the ending-set gaps here (the name labels, the oracle's expected side, the retie's inventories, the letter tests) as clusters of this story, and wait on `forms-job-closed-sets` for the rest.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It keeps decisions 1 and 2 as the user gave them (a tree trade has to build, and the trial reruns once the code is ready) and gives each gap to the story whose design it is; (b) drops the build half again, as decision 1's (c) would have, and (c) turns a trial into engine and retie work that the set stories and the epic's retie own.

   **User decision (2026-12-21):** (a). It keeps decisions 1 and 2 as the user gave them (a tree trade has to build, and the trial reruns once the code is ready) and gives each gap to the story whose design it is; (b) drops the build half again, as decision 1's (c) would have, and (c) turns a trial into engine and retie work that the set stories and the epic's retie own.

4. **How the trial waits for `forms-job-closed-sets` and `forms-trade-retie-gaps`.** Decision 3 makes this story wait on both, but `forms-trade-retie-gaps`, this story's new `after` and the epic's row are on the run branch only, as `forms-fixed-codes` was under decision 2: they reach `main` only with this story's merge, which needs D1. And `forms-trade-retie-gaps` rewrites the retie this branch fixed (`scripts/lib/retie-forms.ts`, `src/forms/map.ts`), so built on `main` without these fixes it lacks the heading-id moves and the written-table map, and meets this branch at its rebase.
   - (a) Stay parked, as decision 2 did: bring the three files onto `main` from the run branch (`git checkout run/forms-fragment-trial -- docs/backlog/stories/forms-trade-retie-gaps.md docs/backlog/stories/forms-fragment-trial.md docs/backlog/epics/forms-from-rows.md`, committed alone), give `forms-trade-retie-gaps` a priority, and answer this decision once both stories are done; the runner then reruns the trial on this branch.
   - (b) Land the tool fixes now: add a Done item to this story for the two tool fixes (they hold, tested), then cut it (`npm run backlog -- cut forms-fragment-trial "<reason>"`); the cut phase lands C1 with `forms-trade-retie-gaps` and the epic's rows, and the rest story takes D1 with `after` naming `forms-job-closed-sets` and `forms-trade-retie-gaps`; give `forms-trade-retie-gaps` a priority once it is on `main`.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). The wait is now two stories, one of them on the retie code this branch fixed, so the fixes have to be on `main` before `forms-trade-retie-gaps` starts, and a branch kept open across both meets their changes at every rebase; (a) keeps decision 2's shape but leaves the new story building on a retie without the fixes.

   **User decision (2026-12-21):** (b). The wait is now two stories, one of them on the retie code this branch fixed, so the fixes have to be on `main` before `forms-trade-retie-gaps` starts, and a branch kept open across both meets their changes at every rebase; (a) keeps decision 2's shape but leaves the new story building on a retie without the fixes.
