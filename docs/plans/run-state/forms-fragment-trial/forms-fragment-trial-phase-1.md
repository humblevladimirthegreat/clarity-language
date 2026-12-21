PARKED
- Incidents: decision 3 (a) said the new story is "written on `main`", which a phase owner cannot do; it is written on the run branch, as `forms-fixed-codes` was under decision 1, so the phase parks again on how to wait (follow-up logged).
- Checks: verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open
- Inefficient: a whole phase launch only to write one story file and an `after` change, then park again; the third and fourth parks of this story's phase 1 both come from waiting on work written on the run branch.
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **How the trial waits for `forms-job-closed-sets` and `forms-trade-retie-gaps`.** Decision 3 makes this story wait on both, but `forms-trade-retie-gaps`, this story's new `after` and the epic's row are on the run branch only, as `forms-fixed-codes` was under decision 2: they reach `main` only with this story's merge, which needs D1. And `forms-trade-retie-gaps` rewrites the retie this branch fixed (`scripts/lib/retie-forms.ts`, `src/forms/map.ts`), so built on `main` without these fixes it lacks the heading-id moves and the written-table map, and meets this branch at its rebase.
   - (a) Stay parked, as decision 2 did: bring the three files onto `main` from the run branch (`git checkout run/forms-fragment-trial -- docs/backlog/stories/forms-trade-retie-gaps.md docs/backlog/stories/forms-fragment-trial.md docs/backlog/epics/forms-from-rows.md`, committed alone), give `forms-trade-retie-gaps` a priority, and answer this decision once both stories are done; the runner then reruns the trial on this branch.
   - (b) Land the tool fixes now: add a Done item to this story for the two tool fixes (they hold, tested), then cut it (`npm run backlog -- cut forms-fragment-trial "<reason>"`); the cut phase lands C1 with `forms-trade-retie-gaps` and the epic's rows, and the rest story takes D1 with `after` naming `forms-job-closed-sets` and `forms-trade-retie-gaps`; give `forms-trade-retie-gaps` a priority once it is on `main`.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). The wait is now two stories, one of them on the retie code this branch fixed, so the fixes have to be on `main` before `forms-trade-retie-gaps` starts, and a branch kept open across both meets their changes at every rebase; (a) keeps decision 2's shape but leaves the new story building on a retie without the fixes.
