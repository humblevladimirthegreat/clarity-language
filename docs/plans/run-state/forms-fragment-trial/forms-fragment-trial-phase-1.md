PARKED
- Incidents: two tool bugs the trial hit, fixed on the branch with tests: `forms --map` threw on a `written: true` form table (`src/forms/map.ts`), and `retie-docs --forms --write` left heading ids spelled from a moved form unlinked (`scripts/lib/retie-forms.ts`, `headingIdMoves`). The trial ran: the oracle passes (same 202407, 0 changed / lost / gained; sweep 3503 of 3503), but the traded tree's build fails in 13 jobs, because a tree trade moves the job codes the engines test as letters (decision 1). Scratch worktree removed; nothing of it merged.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 174s)
- Inefficient: the first `--write` ran before the heading-id gap was known, so the trial was reset and retied twice (two full retie runs, about 88k respellings each).
- Same fix again: none
- Approach check: none
- Resized: none (size 1 matches the forecast of one phase; the park is a premise finding, not a size miss)

## Open decisions

1. **A trade committed to the tree moves the job codes.** The story's premise is that a tree trade plus `retie-docs --forms --write` leaves a build that fails only on checks of the trade itself. The oracle passes in memory (202407 same), but the engines read code-table sets by the default inventory's spelling and test those codes as letters (`src/parse/resolve.ts` `word.ending === "l"`, `SAY_ENDING` keyed `l`/`m`/`r`, `word.peggy` rules), so in the traded tree every such test reads the other job (`zazozol` parsed as *swan*), and the build fails in 13 jobs.
   - (a) Fix the codes first: a new story makes the codes independent of the tree's spellings (each code-table member keeps a fixed code, or the engines test jobs, never letters), and this story waits on it, then reruns the trial.
   - (b) Respell the code literals too: the trial's retie also respells the engines' code literals and the data cells (`data/claritish-flows.json`), by hand in the scratch worktree, to see what else breaks.
   - (c) Take the oracle as the trial: reword D1 to the in-memory oracle result plus the retie's dry-run counts, land the two tool fixes, and log the tree-trade failures as follow-ups.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Applying a trade the design search recommends is a tree trade, so it has to build; (b) would prove nothing that lasts, since the next trade breaks the same literals, and (c) drops the build half of D1.
