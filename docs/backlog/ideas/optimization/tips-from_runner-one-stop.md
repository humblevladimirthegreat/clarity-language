# Tips from the runner-one-stop run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `runner-one-stop.md` (planning 14:49 to 14:58 UTC, phase 1 14:58 to 15:13, phase 2 15:13 to 15:21, phase 3 15:21 to 15:38, 2026-12-08).
**Related:** [brief.ts](../../../../scripts/brief.ts), [conductor.md](../../../../.claude/agents/conductor.md), [planner.md](../../../../.claude/agents/planner.md), [planning.md, units](../../../meta/procedures/planning.md#what-a-plan-holds), [conducting.md, consolidate](../../../meta/procedures/conducting.md#consolidate)

## Problem

The run cost about 5.4M weighted tokens and 48 minutes: the planner 0.8M and its eight research units 0.57M (8.4 minutes), phase 1 1.8M (15.2 minutes), phase 2 0.95M (8.1 minutes) and phase 3 1.25M (16.3 minutes). Planning needed no revision and no trim, and ran `plan-check` before its commit.

**Time**

No cause cost 5 critical-path minutes. The phases' critical paths were their slowest workers (R1 and its continuation 10.2 minutes of phase 1; T1 9.9 minutes of phase 3) plus setup, one full verify each and the consolidation.

## Not yet

T1's hung test runs (phase 3's *Inefficient* line) fall under both thresholds: three runs ended at their `timeout` with nothing printed (98 s, 98 s and 66 s, calls 23, 24 and 27), of which about 3.8 minutes and 36k weighted tokens were avoidable, since a loop of `timeout 25 npm test -- FILE --test-name-pattern=NAME` then found the hung test in 33 s (call 30). Should a later retro find it again: `--test-timeout` is no fix. A scratch test that loops forever, run with `--test-timeout=3000`, still ran to the outer `timeout` and printed nothing, since the shard's output is held until the shard ends.
