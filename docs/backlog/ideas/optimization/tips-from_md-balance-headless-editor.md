# Tips from the md-balance-headless-editor run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `md-balance-headless-editor.md` (planning 13:30 to 13:32 and 13:36 to 13:37 UTC, phase P1 13:37 to 13:43 UTC, 2026-12-08).
**Related:** [run-queue-planning.ts](../../../../scripts/lib/run-queue-planning.ts), [queues.md, the loop](../../../meta/procedures/queues.md#the-loop)

## Problem

The run cost about 0.6M weighted tokens: the first planner 0.3M, a second planner about 75k, the conductor 0.2M and its one worker 47k. Planning took 1.7 minutes and then 0.5, and the phase 6.4 (a 104 s start baseline, a worker of about 2 minutes, an 85 s full verify). The plan needed no revision or trim, and the worker no continuation.

One cause passed the bar, on tokens only. No time cause reached 5 minutes of the critical path: the phase's two heavy runs are the ones its procedure asks for, and the 4.3 minutes between the two planners were the user's stop, not a wait.

1. **A stop between the planner and the plan check made the resume plan the story again** (planner `9f41b2b4`, all 10 calls).
   - The first planner (`f9fc3c1a`) ended at 13:32:12 with exit 0: it had run `brief` and `plan-check`, committed the plan (call 21) and written its result file with `"outcome": "planned"` (call 22).
   - `stop` was set in the settings file while it ran. `queueRunChecked` checks for a stop before the plan check (`checkStop(id, "the plan check")`, `scripts/lib/run-queue-planning.ts` line 378), so the runner stopped with the story still at `todo`: *stopped on request, before the plan check*.
   - On `--resume`, `advance` takes a `todo` story to `plan()`, which starts a planner whether or not the worktree holds a plan. The second planner read the story, the epic and `planning.md` again, found the committed plan, checked its line numbers against the script, ran `brief` and `plan-check`, and wrote the same result file: 8 API calls at 26k to 42k of context, about 75k weighted tokens ($0.25, 14% of the run's spend) and 35 s on the critical path.
   - It should have cost nothing in tokens and 2 s: the plan check is a script, and it passed. The second planner did its part cheaply; the waste is the launch.
   - It comes back whenever a stop is asked for while a planner runs, and a larger story's planner, with research units, would cost several times this.

## Sketch

1. **Do not stop between the planner and the first plan check.** In `queueRunChecked` (`scripts/lib/run-queue-planning.ts`), call `checkStop` only for `round >= 1`, before a revision's launch. The check is a 2 s script that starts no agent. With a pass, `accept` commits the story as `planned`, and the stop falls at `checkPlanBudget`'s `checkStop(id, "the run")`, so `--resume` goes on from `planned` with no planner (and `recheck` runs the script again if `main` moved). The `stop` paragraph of `docs/meta/procedures/queues.md` (*The settings file*) gets one clause saying the plan check follows the planner before a stop. About 5 lines and one new test in `scripts/run-queue.test.ts`: a stop set while the planner runs, then a resume, starts one planner in all (no test there asserts a requested stop before the plan check today). Confidence: **medium** (the cause is read from the code and the log; the change was not tried).
   **Tier:** needs-user: the runner's machinery (`scripts/lib/run-queue-planning.ts`)

## Open questions

1. **Which shape closes the gap?**
   - (a) The sketch: no stop check before the first plan check round.
   - (b) `plan()` looks first: when the run branch already holds a committed `docs/plans/ready/<id>.md` and the planner's result file parses as `planned`, it skips the planner and goes to `queueRunChecked` with no session, as `recheck` does. This also covers a stop before a revision and a runner killed between the planner's end and the status commit, at about 20 lines and two tests, and it must tell a finished plan from one a killed planner left half written (the result file is the planner's last call, so its presence after the plan's commit is the sign).
   - **Recommendation:** (a) now, since it removes the one path this run showed; (b) only if a later retro finds a second planner after a kill or a stop before a revision. Confidence: **medium**.
