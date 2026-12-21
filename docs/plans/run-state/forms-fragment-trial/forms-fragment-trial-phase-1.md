PARKED
- Incidents: none. User decision 1 (a) carried out: story `forms-fixed-codes` written on the run branch (epic `forms-from-rows.md`, no priority, size 3, its own decision 1 open), this story's `after` names it, and the epic's Stories table lists it. Carrying it out showed that the three files reach `main` only with this story's merge, which needs D1, so the story parks again on how it waits.
- Checks: verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open (the backlog files and the handoff only; C1's code was checked PASS before the first park)
- Inefficient: the start baseline found no reuse and ran a full build (48 paths changed since the last baseline) for a rest that changed only backlog Markdown.
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **How the trial waits for `forms-fixed-codes`.** Decision 1 makes this story wait on `forms-fixed-codes`, but that story's file, this story's new `after` and the epic's row are on the run branch only. They reach `main` only with this story's merge, which needs D1, and the story's one Done item cannot hold first, so a cut has no Done item to land at.
   - (a) Stay parked: bring the three files onto `main` from the run branch (`git checkout run/forms-fragment-trial -- docs/backlog/stories/forms-fixed-codes.md docs/backlog/stories/forms-fragment-trial.md docs/backlog/epics/forms-from-rows.md`, committed alone), give `forms-fixed-codes` a priority and settle its decision 1, and answer this decision once it is done; the runner then reruns the trial on this branch.
   - (b) Land the tool fixes now: add a Done item to this story for the two tool fixes (they hold), then cut it (`npm run backlog -- cut forms-fragment-trial "<reason>"`); the cut phase lands C1 with the backlog files, and the rest story takes D1 with `after` naming `forms-fixed-codes`.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It keeps decision 1 as the user gave it (this story waits, then reruns its trial) for one hand commit on `main`, and `forms-fixed-codes` needs neither tool fix; (b) changes this story's scope to land fixes nothing waits on.
