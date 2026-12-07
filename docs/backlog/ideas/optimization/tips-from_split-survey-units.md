# Tips from the split-survey-units run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `split-survey-units.md` (planner, phase P1, 2026-12-07 22:55 to 23:07 UTC). The run cost about 0.9M weighted tokens over 12 minutes (planning 2.8, P1 9.3) and has no finding: no cause reached 50k weighted tokens or 5 critical-path minutes. P1's longest steps were the start baseline (154 s, with no record of a full run to reuse), the slower worker (C1, 2.8 minutes) and the full verify (127 s), and the task needed each of them.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [worker.md](../../../../.claude/agents/worker.md)

## Ledger watch

- OPT-003: not exercised, no rows unit (2 units, one on `scripts/brief.ts` and one on two procedure pages)
- OPT-011: not exercised, no conductor Bash call ran to its timeout (the longest, the full verify, took 127 s of a 600 s timeout), the one background task (the baseline) had ended before the units launched, and the conductor's process exited 0.3 s after its transcript's last entry
- OPT-016: not exercised, no continuation and no unit that runs `engine-diff`
- OPT-017: not exercised, neither unit (29 and 14 tool calls) corrected a move target or an anchor; the planner fixed three line numbers and two example paths that `plan-check` named, in 2 calls before its commit
- OPT-018: not exercised, the planner (22 calls) made no trial in the worktree, and no check went on a count from one
- OPT-019: helped, 0 of 2 workers had an Edit refused, in 10 Edit calls (5 each): both read the ranges they edited with the Read tool, not `sed -n`. C1 changed `scripts/brief.ts` twice with a python script and made no Edit on it afterwards, so the read-again-after-a-Bash-edit half did not come up. No Read went on a file the worker did not change.
