# Tips from the last-phase-plan-cleanup run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `last-phase-plan-cleanup.md` (planning 13:12 to 13:16 UTC, phase P1 13:16 to 13:25 UTC).
**Related:** [run-queue-world.ts](../../../../scripts/lib/run-queue-world.ts), [run-queue-state.ts](../../../../scripts/lib/run-queue-state.ts), [run-queue-leftover.test.ts](../../../../scripts/lib/run-queue-leftover.test.ts), [run-queue-resume.test.ts](../../../../scripts/lib/run-queue-resume.test.ts)

The run cost 2.0M weighted tokens and 14 minutes: planning 0.85M (the planner 0.5M, its three research units 0.35M) in 4.5 minutes, and phase P1 1.1M (the conductor 0.6M, its three workers 0.48M) in 9 minutes. No call ran to a timeout and no gap passed 2.1 minutes.

## Problem

One token finding. No time finding: the longest avoidable stretch was 63 seconds.

1. **The conductor set up a folded plan in a runner test by trial and error: about 120k weighted tokens, 1 minute.**
   - **Where:** phase P1, the conductor's main transcript, calls 35 to 47 (13 calls, 159k weighted, 13:22:44 to 13:23:47), at a context of 74k to 85k.
   - **What happened:** after the merge, the conductor wrote the test of the resume after a user's decision in `scripts/lib/run-queue-leftover.test.ts`. The test needs a plan whose only phase a conductor has folded into a *Done* bullet. The conductor:
     - replaced the `P1` bullet of `planWith(1)` with a *Done* bullet, as `run-queue-resume.test.ts` line 64 does, and the phase still ran
     - reworked the setup three more times (calls 37, 38, 40), each with a test run and a grep of `tmp/logs/test-last.log`
     - wrote a scratch probe of `planPhases` (call 42) and read `runnable` and `planPhases` in `scripts/lib/run-queue-state.ts` (calls 43, 44)
     - removed the `**U1` unit blocks as well (call 45), which made the phase read as folded
   - **Why:** `planWith` in `scripts/lib/run-queue-world.ts` builds only plans with unit phases. Each test that needs a folded phase writes its own `replace` (five test files hold one), and nothing says that the unit blocks of the phase must go too in a plan of one phase.
   - **Should have cost:** about 40k weighted, 3 calls: write the test, run it, read its failure on the unchanged code.
   - **Not counted:** the fix itself in `carryDecision` (`scripts/run-queue.ts`) and its test, about 75k weighted in calls 31 to 34 and 48 to 50. The plan gave no unit that function (none of the planner's transcripts names it), so the conductor did it after the merge, but a worker would have paid the same.

## Sketch

1. **A fixture for a folded phase.** Add `foldPhase(plan, n)` to `scripts/lib/run-queue-world.ts`, beside `planWith`: it replaces phase `n`'s bullet with a *Done* bullet and removes that phase's unit blocks, with a doc comment that says why both go. Use it in `run-queue-leftover.test.ts` line 128; the other four test files can keep their own `replace`. About 10 lines and one changed test. Confidence: medium, since the retro did not rerun the probe to confirm which plans need the unit blocks gone.

   **Tier:** opportunity: runner-test-folded-plan-fixture, 120k weighted tokens per run. The cost comes back only in a story that adds runner tests with a folded phase, and the file is one of the runner's machinery (`scripts/lib/run-queue-*.ts`), so the fix is the user's when the total passes the bar.

## Open questions

1. **Should a *Done* bullet read as folded whatever the Units section holds?**
   - (a) Keep `planPhases` as it is and add only the fixture.
   - (b) Make `planPhases` read a bullet that says *Done* and a date as `folded`, even with its unit blocks left under *Units*. A real conductor that folds a phase may leave them too, and the runner would then run the phase again.
   - **Recommendation:** (a) now, and check (b) when someone next works on `run-queue-state.ts`. Confidence: low. The retro has no case of a real plan folded this way: since OPT-033, a conductor removes the plan after its last phase rather than folding it.

## Ledger watch

- OPT-003: not exercised, no rows unit in the run
- OPT-011: not exercised, no conductor Bash call ran to its timeout (longest 84 s, the full verify), the one background task (the baseline) had ended, and the process exited 5 s after the last call
- OPT-016: not exercised, no continuation and no `engine-diff` unit
- OPT-017: not exercised, no unit corrected a move target or an anchor (3 units, 6 to 31 calls)
- OPT-018: not exercised, the planner applied no change in the worktree and gave no count from a trial
- OPT-020: not exercised, no unit edited a page under `docs/grammar/`
- OPT-023: not exercised, `brief --phase P1` printed no *no units to brief* line (planner call 23)
- OPT-024: not exercised, no unit edited a file under `data/`
- OPT-025: not exercised, no `grammar rows` job failed
- OPT-026: not exercised, a queue run has no runner session; the planner read `queues.md` by its outline and one range (lines 131 to 245)
- OPT-027: not exercised, the 1 conductor exited 0
- OPT-029: not exercised, no `[large]` on the planner's `brief --phase` lines, and no unit of over 15 files
- OPT-030: not exercised, R1 read `scripts/run-queue.ts` (1,413 lines) only in `sed` ranges; the one file it read whole has 680 lines
- OPT-031: not exercised, the phase ran no `engine-diff` save; the baseline's build did leave `src/generated/word-parser.js` modified and `unit-worktree add` refused once (conductor calls 13 to 15, 5 s), as `follow-ups.md` already lists
- OPT-032: not exercised, after the 1 `split` warning the planner made 1 edit, a one-clause reason on the unit's line, and merged or renumbered no items
- OPT-033: helped, the 1 conductor finished the plan's last phase, removed the plan with `git rm` in 8b639b3c4 (*the plan lands*; no run-state folder existed), and the runner did not stop on *the plan was not consolidated away* (exit 0); 1 call, 4 s. The removal was the next-to-last commit: the follow-ups line came after it, in d50e384f7
