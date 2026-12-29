# Tips from claims-intermediate-first

**Status:** IDEA, 2026-12-27 (retro of `claims-intermediate-first.md`).
**Related:** [the unit worktrees](../../../../.runner/node_modules/story-runner/src/unit-worktree.ts), [the scoped check's keys](../../../../scripts/lib/changed-scope.ts)

One phase in two launches, 21 workers, 19 researchers: 28.9M weighted tokens, $91.61, 270 minutes, with 42 more between the launches while the user decided on `…thom`. The effort (`xhigh`) fitted: a claim that says less than its sentence passes every check. The story did not run far from its size. Savings are estimates.

The largest avoidable cost is already fixed on `main` (*Not findings*, first item).

## Problem

Token findings:

3. **A leaf started on a worktree that was never made** (high confidence). Calls 108 to 111 of the first owner, about 76k at 326k of context. `unit-worktree -- add F2 2>&1 | tail -1` refused, since the drafted handoff was uncommitted. `;` ran the next commands anyway, `mkdir -p` made a bare folder in its place, and the leaf had been started in the same message. The owner caught it at once and spent two calls on the repair. For F3 it checked the worktree first.
4. **`unit-worktree -- remove` refused four units that were merged** (high confidence). Calls 196 to 199, about 100k at 210k of context, where one call of 25k would do. `merge` had picked five commits of C3, C5, C8 and C9 whose lines matched but whose surrounding lines did not, since every leaf edits `word-groups.ts`. `pendingOn` compares patches with their context, so it counted them as not on the branch. The owner compared them by hand, then forced the removal.
5. **A passing line was listed as a new finding** (high confidence on the cause, medium on the cost). In a scoped check whose `grammar rows` job fails, `grammar-rows --render` comes up as new, though its line says *up to date, 0 missing*. C3's second writer (calls 44 and 45, one of them refused), C9's fixer (call 33) and the owner (call 157) looked for its cause, about 55k together.

Not findings:

- **Rounds three to five of the comparison**, about 2.7M and 49 critical-path minutes (13:18 to 14:07: F3, F4, their two readers). Each reader found one more kind of word under an *only* or a *never*. `862468a18` has since set *Two rounds, then stop* in `grammar-tables.md` and in both stories left.
- The owner's calls at 300k to 366k of context. A claim nobody has compared fails the gate, so it could not hand off; `tips-from_claims-beginner.md` (finding 2) holds the fix, and the rule above removes most of these calls.
- The leaves' claims runs that took the memory another story's `verify` needed, which `tips-from_forms-trade-retie-gaps-4.md` holds.
- The solver's claims timed three times. The first run took no more than about 5 idle minutes, and it showed that two cuts were not enough.
- The time to make a solver question cheaper, which the Definition of Done asks for.
- The largest *Shared reads*, the readers' own input files and the grammar slices each leaf needed.

## Sketch

3. **For finding 3:** in `runner/docs/conducting.md`, where it says that `add` refuses uncommitted changes: join `add` to what follows with `&&`, with no pipe, and start the leaf in a later message.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another leaf started on a worktree that add had refused to make`
   - **Probe:** `phase-owner: bash /unit-worktree -- add [^\n;&]*\| *tail/`
4. **For finding 4:** `merge` in `runner/src/unit-worktree.ts` records each unit commit it picked, with the commit it became, beside the unit's `unit-fork.json`. `pendingOn` then leaves out a recorded commit while the branch still holds the one it became.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes what remove accepts as merged, which guards against lost work`
   - **Probe:** `phase-owner: bash /unit-worktree -- remove/`
5. **For finding 5:** `ROWS_FRAME_KEY` in `scripts/lib/changed-scope.ts` takes in the `grammar-rows --render` summary, as it does those of `--check` and `--prose`. A stale block or stamp prints a line of its own, so it keeps its key; a test should hold that.
   - **Confidence:** medium-high
   - **Tier:** `needs-user: it changes which lines a scoped check counts as new`
   - **Probe:** `worker: bash /grep[^\n]*render[^\n]*verify-last/`
