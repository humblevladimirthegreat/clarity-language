# Tips from planner-unknowns

**Status:** IDEA, 2026-12-27 (retro of `planner-unknowns.md`).
**Related:** [the plan planner](../../../meta/plan-planner.md), [owning a phase](../../../../.runner/node_modules/story-runner/docs/conducting.md#phases)

Five phases, no subagents: 8.6M weighted tokens, $26.46, 122 minutes. The effort (`xhigh`) fitted: P3 and P5 each found by judgment a wrong fact or a bug that no check had shown. The story ran 5 phases against a first estimate of 2 and a map forecast of 4. That was not case after case of one recipe: each phase built another part, and P5's approach check said so. Savings are estimates.

## Problem

Token findings:

2. **P4 took three tries to add a turn to the pack's log in a scratch script** (high confidence on the cause, medium on the saving). Calls 38 to 41 cost 112k, where one call of about 30k would do: about 80k avoidable.
   - The script passed the turns in a log of their own, then with `appendTurn`, and at last as one log for each turn, joined to `PACK.log`, as the pack itself does. The first two gave *no plan* or a crash, not a message that the turn was not taken in.
   - The working code is now written twice, in `src/plan/planner.test.ts` and `src/game/planner-unknowns.test.ts`, and neither exports it.

Not findings: the full `verify` at each phase's end; P4's calls 25 to 34, which cut a slow goal from 24.6 s to 3.1 s; P3's wide grep for `.how` (call 26, 36k of carry) and P4's hung `sed` (call 36, 2 minutes), both under the threshold; and the 55k tokens of reads of closed files, mostly slices of modules that the next cluster called or edited.

## Sketch

2. **For finding 2:** export one helper from `src/game/test-planned.ts` that gives the pack's log with more turns in it, and fails when a turn has no reading. Use it in the two tests that hold the code now. `planner-standing` takes instructions from the log, so its owner would need it next.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes files under src/`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/[\s\S]*PACK\.log/`

## Sizes

- `planner-standing`: 3 to 5. It tries each standing instruction at each step of each plan, forked plans included, on the same search and trial copy, and its first phase settles wording. Under the ratio's 8, since the forks and the runs in two worlds are there now.
- `planner-files`: 2 to 4. Goals over a set reach the search, the writer and the run, and a second application needs descriptions of its own. Under the ratio's 5, since it adds no new kind of branch.
- Stories outside the epic: left alone. None of their part lines names the planner or work threaded through it.
