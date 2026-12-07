# Tips from the blockers-on-main run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `blockers-on-main.md`: one planner with 4 research units, then phases P1 and P2 of 3 units each (2026-12-07 03:32 to 03:59 UTC). The run cost about 2.5M weighted tokens over 26.5 minutes: planning 1.1M in 6.4 minutes with no revision and no trim, P1 0.6M in 9.9 minutes, P2 0.8M in 9.9 minutes. No cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the watch lines. The three largest costs below that line are in `follow-ups.md`: an `npm test` before each phase's full verify (2.9 minutes over the two phases), a false deny of the run-queue hook in each conductor (about 28k weighted tokens), and a stale engine-diff warning.
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Ledger watch

- OPT-003: not exercised, the plan had no rows unit: its 6 units were 4 code units on `scripts/` and 2 docs units.
- OPT-011: not exercised, no Bash call ran to its timeout (the longest was the full verify, 138 s), and the 2 conductors exited 0.8 s and 1.2 s after their last call.
- OPT-014: helped, both conductors ran `deps -- --importers` and `grep -rln` on their code units' files in one call before briefing (P1 on 2 files, P2 on 3; 8 s and about 0.5k tokens of result each), P2 put the callers it found in W1's notes, and none of the 6 units stopped or wrote a patch for a caller in another unit's file.
- OPT-015: helped, both conductors listed the steps with `grep -no` in their first call (about 0.4k tokens of result with the outline, about 2.5k weighted of carry each, against about 25k each before), then read only the steps `conductor.md` names, by range, in one call; neither read `conducting.md` more widely later, except the *Consolidate* section when it reached that step.
