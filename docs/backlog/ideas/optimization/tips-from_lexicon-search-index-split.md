# Tips from the lexicon-search-index-split run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `lexicon-search-index-split.md` (planning 00:25 to 00:29 UTC, phase P1 00:29 to 00:57 UTC, 2026-12-08).
**Related:** [planner.md](../../../../.claude/agents/planner.md), [code-layout.md](../../../meta/code-layout.md#splitting-a-file), [move-decl.ts](../../../../scripts/move-decl.ts)

## Problem

The run cost about 1.3M weighted tokens: the planner 0.5M, the P1 conductor 0.5M and its three worker runs 0.32M. Planning took 4.2 minutes with no revision and no trim. Phase P1 took 27.8 minutes and came back `DONE`.

**Tokens**

1. **The planner checked the split's import graph but never tried the move, so the first L1 worker was spent finding a `move-decl` crash (about 95k weighted tokens avoidable, and 1.1 critical-path minutes).**
   - The planner ran `npm run -s deps -- --split` (call 21) and wrote the 28-name `move-decl` command into L1's item. It never ran that command with `--dry-run`.
   - The first L1 worker (10 calls, 63k) ran the command at 00:37:24. TypeScript's *Move to file* refactor failed with `Debug Failure. False expression: Expected symbol to be a module` on `minisearch`'s `export { MiniSearch as default }`, and the worker stopped.
   - The conductor then spent calls 19 to 27 (about 126k) finding the cause and adding unit M1 to the plan, and calls 33 and 34 (22k) on L1's second notes and launch. M1 (167k) fixed `move-decl`, and L1 ran again (94k).
   - The M1 fix was needed whichever step found the crash, and so was finding its cause. The avoidable part is the first L1 run (63k), the second launch (22k) and about 10k of removing and re-adding the worktree.
   - It should have cost one planner call of about 12k. The conductor's `move-decl -- --dry-run` (call 20) showed the same `Debug Failure`, and the worker's real call took 4 s. The plan would then have listed M1 before L1.
   - On time, only the first worker's 1.1 minutes (00:36:57 to 00:38:01) are avoidable. The 2.2 minutes of diagnosis would have moved into planning, which is on the critical path too.

**Measured and under the bar, so not findings**

- The L1 rerun's `engine-diff -- --diff` took 153 s for a 76 s run: it waited about 1.3 minutes for the heavy-build slot (`1 of 1 in use`). This is the open opportunity `heavy-slot-wait`, under the 5-minute bar here.
- After the merge the conductor ran `engine-diff -- --diff` and `round-trip -- --check` again (1.7 minutes, side by side) on the tree the one worker had just checked. The story's Definition of Done names both.

## Sketch

1. **The planner tries each planned `move-decl` command with `--dry-run`.** In [planner.md](../../../../.claude/agents/planner.md), under *Writing the plan*, add about two sentences:
   - When a unit's item runs `npm run -s move-decl`, run that exact command with `--dry-run` before the commit. `deps --split` checks the import graph only and never runs the refactor.
   - If the dry run fails or refuses, plan the fix as a unit ahead of the move, or change the move.

   This is the first clause of OPT-018's deferred change, so the ledger already holds this sentence for `planner.md`. OPT-018's second clause (a trial's count as *about N*) has no evidence in this run.

   Confidence: **high**. The dry run reproduced the crash in the conductor's call 20.

   **Tier:** needs-user: it edits `planner.md`, which the unattended kinds do not list (only the `worker`, `conductor` and `checkpoint-writer` agent files), and it applies the first clause of OPT-018, a deferred entry whose trigger was not met

## Open questions

1. **Where should the dry run go?**
   - The planner, before its commit: the plan can then hold the fix as a unit, and no worker is launched on a move that cannot run.
   - The conductor, before it launches a move unit: it catches a tool that broke after planning, but the plan must still be amended mid-phase, as it was here.
   - Both.

   **Recommendation:** the planner only (**high** confidence). One 4 s call there avoids the lost worker and the amendment. The conductor's copy would repeat it on every move unit to cover a rare case.

2. **Should OPT-018 be promoted whole instead?** Its trigger (a planner that applied and restored its story's change, or a check spent on a wrong count) was not met: this planner applied nothing and gave no wrong count. **Recommendation:** no (**medium** confidence). Apply only the dry-run sentence, and leave OPT-018's count clause on its own trigger.

