# Tips from the retro-skip-small-stories run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `retro-skip-small-stories.md` (planning and phases 1 and 2, 2026-12-08 16:48 to 17:10 UTC).

The run cost about 3.2M weighted tokens: the planner 0.6M plus its six research units 0.5M, the phase 1 conductor 0.6M plus its four workers 0.7M, and the phase 2 conductor 0.3M plus its two workers 0.5M. It took 22 minutes: planning 5.2, phase 1 9.3 and phase 2 7.1. No cause reached 50k avoidable weighted tokens or 5 critical-path minutes. The largest were:

- the planner reading an earlier plan for its format (about 35k)
- the G1/S1 type mismatch that the phase 1 conductor fixed after the merge (3 calls, about 33k, under a minute)
- R1 holding phase 2 for 2.6 minutes after L1 finished

So this file holds only the ledger watch.

## Ledger watch

- OPT-003: not exercised, no rows unit: the 6 units edited runner scripts, their tests and procedure pages
- OPT-011: not exercised, no Bash call of the 2 conductors ran to its timeout (the longest were the full verifies, 112 s and 77 s), and each process ended within 0.4 s of its transcript's last entry
- OPT-016: not exercised, no unit ran `engine-diff` and no continuation was briefed
- OPT-017: not exercised, no unit spent calls correcting a move target or an anchor
- OPT-018: not exercised, the planner applied no change in the worktree, and no check was spent on a count from a planner's trial
- OPT-020: not exercised, no worker's scoped verify ran the `grammar rows` job on a judged page
- OPT-023: not exercised, both of the planner's `brief --phase` runs briefed units (4 and 2)
- OPT-024: not exercised, no worker edited a file under `data/`
- OPT-025: not exercised, no scoped verify failed for any of the 6 workers
- OPT-026: not exercised, no runner session: `run-queue` ran the run
- OPT-027: not exercised, both conductors exited 0 after their reports
- OPT-030: not exercised, no worker read a file of over 1,000 lines whole: C1 and R1 read `scripts/run-queue.test.ts` (1,466 lines) only in ranges of 1 to 80 lines
- OPT-031: not exercised, no start-of-phase `engine-diff` save. Both conductors ran only `verify --baseline --reuse`, after a `git status --short`
- OPT-032: not exercised, after `split` warnings on G1, S1, C1 and L1 the planner merged and renumbered nothing; it spent 2 edits adding reasons to the phase notes
- OPT-034: not exercised, the planner met no plan already committed on the branch
- OPT-035: not exercised, no unit was tagged `large`, so `brief` printed no advice line
- OPT-036: no effect, the phase 1 conductor consolidated the plan (calls 46 to 47) and committed it (call 48) with no `plan-check` run. The phase 2 conductor still found both of its unit paragraphs, so nothing was lost this run
- OPT-037: not exercised, no two units of a phase built the same mapping. The nearest case was G1, whose inline `{ usd?: number }` and `{ skipped?: string }` parameter types did not accept S1's `StepCost` under `exactOptionalPropertyTypes`. That is a consumer's type that missed a producer's, not two builders of one mapping, and the conductor's fix cost 3 calls (about 33k, under a minute)
