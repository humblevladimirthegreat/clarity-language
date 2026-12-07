# Tips from the split-run-queue run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `split-run-queue.md` (planner, phase P1, 2026-12-07 13:48 to 13:58 UTC).
**Related:** [planner.md](../../../../.claude/agents/planner.md), [move-decl.ts](../../../../scripts/move-decl.ts), [planning.md](../../../meta/procedures/planning.md)

## Problem

The run cost about 0.8M weighted tokens over 10 minutes. The planner cost 0.6M in 39 API calls and 5.3 minutes, with no research unit, no revision and no trim. The P1 conductor cost 0.3M in 29 calls and 4.7 minutes, with no worker: it did the one unit itself and the phase came back `DONE`.

There is no time finding. No idle gap between a result and the next call passed 35 s in either transcript. The conductor's longest calls were the full `verify` (96 s) and `verify --changed` (34 s), each run once. The start baseline (83 s, which the phase report's *Inefficient* line names) ran in the background and was done 20 s before the conductor started its first check, so it cost the critical path nothing.

**1. The planner applied the whole story on scratch, then restored it (about 115k weighted tokens, 1.3 minutes; about 90k avoidable).**

- **Where:** planner calls 26 to 31 (13:51:11 to 13:52:10; 82k of call cost and 11k of carry at 77k to 84k of context), and conductor calls 20 and 21 (22k).
- **What happened:** the planner's `move-decl --dry-run` of the first move (call 25) had already shown that the tool accepts the seam once `private` is dropped, the three renames, and the lines `deps --check-move` would print. The planner then ran all three moves for real, ran `tsc`, ran `--check-move`, counted its lines, and restored the files with `git checkout` and `rm`. The conductor ran the same commands again four minutes later.
- **What the trial added:** the final size of `run-queue.ts` (774 lines) and a count for the plan's item 6: after a `grep -v`, *exactly 25 lines*. The count was wrong. The trial left out item 5's doc comments, so the conductor got 37 lines and spent two calls finding out why.
- **What it should have cost:** two more dry runs, one per remaining move, in one call (about 25k), and the sizes from the `outline` ranges of the moved declarations.
- **Why it is only one finding, and a weak one:** the plan was right, needed no revision, and gave a phase of 29 calls. A planner that tries less may plan worse, and a `PARTIAL` phase costs far more than 90k.

## Sketch

**1.** Two sentences in `.claude/agents/planner.md`: try a move with `npm run -s move-decl -- --dry-run`, one dry run per move, and do not apply the story's change in the worktree to measure it; a count that a trial gave goes in the plan as *about N*, never *exactly N*, unless the trial ran every item that edits those files. Confidence: **medium** for the count wording, **low** for dropping the applied trial.

**Tier:** deferred: a later retro finds another planner that applied its story's change in the worktree and restored it, or another check a conductor or worker spent on a count that a planner's trial got wrong

## Open questions

1. **Is a planner's applied trial waste, or cheap insurance?** For a story that is one tool-driven refactor, the trial is most of the work, and the conductor repeats it.
   - (a) Leave it: 90k is small beside a phase that fails.
   - (b) Dry runs only, as the sketch says.
   - (c) Let the runner keep what the planner's trial made, so that a small tool-driven story needs no phase. This changes the runner's machinery, so it is the user's to decide.

   **Recommendation:** (a) until the trigger is met, then (b). Confidence: **low**, from one run.

## Ledger watch

- OPT-003: not exercised, 0 workers and no rows unit; the conductor did the one unit itself
- OPT-011: not exercised, none of the conductor's 29 Bash calls ran to its timeout (the longest took 96 s), its one background task (the 83 s baseline) had finished, and the process exited 0.3 s after its final report
- OPT-016: not exercised, no `engine-diff` call and no continuation in either transcript
- OPT-017: not exercised, 0 workers; the conductor ran the plan's three moves with 0 calls spent correcting a target (the planner had tried each target first)
