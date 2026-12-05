# Tips from the grammar-tables-first-leftovers run

**Status:** IDEA, 2026-12-04. Written by the retro after `npm run run-queue` ran `grammar-tables-first-leftovers.md` (planner trial, plan checks, phases P1 to P5, 2026-12-04 22:19 to 2026-12-05 00:06).
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents), [verify.ts](../../../../scripts/verify.ts), [build.mjs](../../../../scripts/build.mjs)

## Problem

The run cost about 12.0M weighted tokens. The two trial planners cost 3.4M, run side by side as the queue's opt-in trial. The two plan checks cost 0.7M, the five conductors 3.9M, and 18 workers 4.0M. The phases took 75 minutes (P1 17.2, P2 14.0, P3 15.4, P4 14.3, P5 14.5). Between P1 and P2 the queue stopped for 9 minutes (*phase P1 was the last, but the plan was not consolidated away*), and the user fixed that in `7ed6a557`. So it is not a finding here.

Each phase's critical path was about the same: about 3 minutes of conductor setup, then the slowest worker (6.2 to 6.8 min, always the F unit or R8), then about 5 to 7 minutes of merge, `npm test`, full `verify` and report. One cause passed the bar on time. One passed on tokens, with a low-confidence estimate.

### Tokens

1. **Every conductor carried procedure steps a process conductor does not use: about 130k weighted tokens (low confidence).**
   - Every conductor did what `conductor.md` says at its start: it read *Open decisions*, *Stop and alert*, *Phases*, *Running with workers* and *Commits* of `conducting.md`. It used one `sed` call (P1 `20131190` call 2, and the same in the other four). The output was 49 to 53 KB, so it went to a saved file, which the conductor then read whole (call 3, about 14 to 15k tokens). That read stayed in context to the end: carry of 122k (P1), 90k (P2), 114k (P3), 89k (P4) and 126k (P5), about 540k in all, or 12 to 17% of each conductor's own spend.
   - Most of it is needed. But *Running with workers* alone is about 7.3k tokens, and parts of it never apply to a `claude -p` conductor. Step 2's list of what a brief holds (lines 201 to 222) is what `npm run brief` builds, and `conductor.md` says to read only its summary line. Steps 3 and 4 are worker rules that each brief carries. Steps 6 to 8 (agent type, model, forks), 13 (style batches) and 15 do not apply, and `conductor.md` restates or overrides most of step 5. That comes to about 3 to 4k of the 14k tokens.
   - Should have cost: about 400k carry, not 540k. The estimate is low confidence, because it rests on which steps the conductors could skip, not on any call that went wrong.

### Time

2. **The test suite ran twice at every phase end: about 6.5 critical-path minutes.**
   - In all five phases the conductor ran `npm test` in the foreground and then `npm run verify -- --allow-generate`. The second one runs the same suite again as its `test` build job. The `npm test` runs took 82 s (P1 call 108), 78 s (P2 call 76), 82 s (P3 call 102), 82 s (P4 call 84) and 68 s (P5 call 168), 392 s in all.
   - Each of the five `npm test` runs failed only on `scripts/optimization-ledger.test.ts`, a known baseline failure (*Applied commit … is not a commit git knows*). Verify then reported it as `2 baseline still open`. So the first run caught nothing that verify did not, and in P1 the conductor spent two extra calls (111, 113) confirming that the failure was a baseline one.
   - The `tips-from_grammar-tables-knowing-frames.md` retro measured the same cost (4.8 min over three phases) and called it a deliberate trade-off: `npm test` gives a faster failure list. This is the second retro to see it, about 11 minutes across the two.
   - Should have cost: nothing when the tests pass. On a failure, verify's own `rerun: npm test -- …` line names the files, about 30 s later than `npm test` would.

## Sketch

1. **Narrow what a process conductor reads of *Running with workers*.** In `.claude/agents/conductor.md` (line 10), replace *Running with workers* with *Running with workers* steps 1, 5, 9 to 12, 14 and 16. Add a clause saying that step 2's brief contents are what `npm run brief` builds. Confidence **low**: a conductor that misses a rule costs more than these tokens, and no call in this run went wrong because of the extra read.
   - **Tier:** opportunity: conductor-reads-unused-procedure-steps, about 130k weighted tokens per run

2. **One test run at phase end.** The conductor would run only `npm run verify -- --allow-generate` after the merge, rebase and round-trip, and act on its `rerun: npm test -- …` line on a failure. This changes `conducting.md` *Commits* step 6 and *Running with workers* step 11 (*after the merge and one passing `npm test`*), plus the matching clause in `conductor.md` line 36. It removes a step that a retro called deliberate, so it is for the user. Confidence **medium**.
   - **Tier:** opportunity: tests-run-twice-at-phase-end, about 6.5 critical-path minutes per run

## Open questions

1. **Drop the conductor's `npm test`, or have verify reuse it?** (a) The conductor runs only verify (sketch 2). That saves about 80 s per phase that passes and costs about 30 s per phase that fails. (b) `scripts/test.mjs` records a full pass against the tree, and `scripts/build.mjs` skips its `test` job when the tree has not changed. But the test job runs beside the lints and the VitePress build, so verify would only get about 20 s shorter. (c) Keep both, as now.
   **Recommendation:** (a), because verify already names the files to rerun. Confidence **medium**.

## Ledger watch

- OPT-001: not exercised, 0 `count-calls-idle` fires; no worker went 20 calls without a write (most was 18, F2), none reached its cap with nothing written
- OPT-002: helped, in 11 rows and field units the first file write came at call 4 to 19 (median 11), with no survey before writing and no unit at its cap with nothing written (KN1 had gone 40 calls before)
- OPT-003: not exercised, its trigger did not happen: no rows unit spent its cap reading engine code
- OPT-004: not exercised, 0 `guard-wait-loop` fires and no `for` or `pgrep` wait loop in the 26 transcripts searched (all but the trial planner)
