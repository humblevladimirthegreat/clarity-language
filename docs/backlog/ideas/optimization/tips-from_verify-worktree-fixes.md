# Tips from the run of `verify-worktree-fixes.md`

**Status:** IDEA, 2026-12-08

**Related:** [worker agent file](../../../../.claude/agents/worker.md), [optimizations](../../../meta/procedures/optimizations.md)

The run cost $10.19 in 48 minutes, with no revision: planning took 6 min ($3.01), phase 1 took 10 min ($5.14, 8 units at once) and phase 2 took 25 min ($2.04, 2 units). Only one cause qualifies. It is a time finding, and it is most of phase 2's critical path.

## Problem

1. **A worker looped a passing test company for 12 minutes, trying to make a flake show itself (about 10 critical-path minutes avoidable).** In phase 2, unit F1 had to fix a test that had failed once inside a full verify and passed alone. Call 23 of the F1 worker (agent `ac58d689`) wrote `tmp/scratch/f1-loop.sh`, which runs the test's shard company as one shard *until a failure, 20 passes or 45 minutes*. Calls 24 to 31 started it in the background and polled it with `timeout 270 bash -c 'until grep -qE "…FAILED|DONE" …'`, with gaps of 3.1, 3.9 and 3.7 min between calls. All 20 runs passed, about 36 s each, from 20:26 to about 20:38. The loop proved nothing: the worker had already found the cause by reading the code and its own small race scripts (calls 17 to 22, git's auto maintenance in the fixture repo). At call 32 it made that fix anyway, and the brief's proof then passed 10 runs of the two files in about 40 s (call 33). S2, the phase's other unit, was committed at 20:26. The conductor then waited 14.3 min with nothing else to do (its calls 16 to 17), so the loop was on the critical path minute for minute. It should have cost at most 2 min (3 runs), or nothing, since the brief's own 10-run proof checks the fix. Tokens were small: about 35k weighted for the polls.

Below the bar, for the record: phase 2's after-merge doc proof ran once before the unit worktrees were removed and had to run again (0.5 min). R1, K1 and T1 each ran one extra `verify --changed` after a strict-tsc failure (under 1 min and about 10k tokens each). The phase 1 conductor read a 41k-character slice of `conducting.md` from its saved output (about 70k carried; it is the procedure the conductor needs).

## Sketch

1. **The worker file says how long to chase a flake.** In `.claude/agents/worker.md`, next to the existing flake sentence (*When a check fails and then passes on a rerun…*), add: *When your item is to fix a test that failed once and passes alone, do not loop the suite until it fails. Give a reproduction at most 3 runs or 3 minutes. Then fix the cause you can show from the code or from a small script, and let the brief's proof check the fix.* Confidence: medium-high. The loop was the worker's own choice; neither the brief nor the procedures asked for one.
   **Tier:** unattended
   **Probe:** `worker: bash /until grep -qE? "[^"]*FAILED/` or `report /flak/i`

## Open questions

1. Where should the limit live: in `worker.md` for every worker, or in the brief, as a line the planner writes for each flaky-test item? **Recommendation:** `worker.md`. Few items are flaky tests, so one sentence covers them all and no planner has to remember it. Confidence: medium.

## Ledger watch

OPT-025: not exercised, the 3 matched worker greps of `verify-last.log` (T1 twice, S2 once) looked for tsc errors and test files; no `no verdict` line came up
OPT-026: not exercised, a queue run has no runner session; the planner read `queues.md` by its outline and one 34-line slice
OPT-003: not exercised, probe matched nothing
OPT-011: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-017: not exercised, probe matched nothing
OPT-018: not exercised, probe matched nothing
OPT-020: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-030: not exercised, probe matched nothing
OPT-031: not exercised, probe matched nothing
OPT-032: not exercised, probe matched nothing
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-036: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
