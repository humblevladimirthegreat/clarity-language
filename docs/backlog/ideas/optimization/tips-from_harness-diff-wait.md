# Tips from the harness-diff-wait run

**Status:** IDEA, 2026-12-07. Written by the retro after a cloud run (`npm run run-story -- --in-cloud`) of `harness-diff-wait.md` (planning and phase P1, 2026-12-07 21:56 to 22:13 UTC, then a stop, and a second session from 22:25).
**Related:** [run-queue.ts](../../../../scripts/run-queue.ts), [run-queue-state.ts](../../../../scripts/lib/run-queue-state.ts), [run-queue-planning.ts](../../../../scripts/lib/run-queue-planning.ts), [run-queue-phases.ts](../../../../scripts/lib/run-queue-phases.ts), [unit-worktree.ts](../../../../scripts/unit-worktree.ts), [queues.md](../../../meta/procedures/queues.md)

## Problem

**Tokens were not measured.** The planner's and the conductor's transcripts (sessions `5be860ef…` and `88959c77…`) are not on the machine the retro ran on: the run's first cloud session ended at the stop below, and the retro started in a second session, whose container holds only its own transcripts. `npm run -s token-report -- --session …` answered *No transcript … matches*, and `npm run -s usage-window -- --deltas` found no reading pairs. So this file has no token finding, and that says nothing about the run's tokens. It is the second retro in this state, after the one of `engine-diff-reuse-plan-only.md`. Time below comes from `full-runs.jsonl`, the story's state file, the phase report and the commit times.

The run took 17.7 minutes of work for 2.0 points of the 7-day window: planning 3.0 minutes (one launch, the plan check passed in round 1) and P1 14.7. Inside P1, W1's commit came 11.4 minutes after the phase started; the `conductor.md` edit, the full `verify` (122 s), the round-trip check and the landing took the other 3.3, and the conductor's process ended 10 s after its last commit. The phase report names a hang of about 3 minutes in W1's first test run, on a wrong regex. It is under the 5-minute threshold and its calls cannot be read, so it is not a finding.

1. **The runner dirtied its own run tree with another story's state file, and then stopped the finished run on it (12.1 critical-path minutes, should be 0).** After P1 came back `DONE`, the dirty check stopped the story at 22:13:58: *the run worktree is dirty after phase P1: docs/backlog/stories/ending-grades-principle.state.json*. Nothing ran until the routine fired again at 22:25:47 and the second session resumed the story at 22:26:04, straight to `merging`. The earlier cloud run waited 43 minutes at the same check.

   The file is the runner's own write, not the phase's. Planning asks which stories were taken up earlier (`earlierSlots`, `scripts/lib/run-queue-planning.ts` line 108), which calls `earlier` and `underWay` (`scripts/run-queue.ts` lines 800 to 810), and those call `seqOf` on each held story that waits. For a story with no `takenUp`, `seqOf` writes one into that story's state file (`writeStoryState`, line 758). `ending-grades-principle` is held for `bounded-evaluator` and had none. In a cloud run the run tree is the checkout that holds the state files, so the write left a tracked file modified from planning on.

   `blockingDirtyPaths` passes over only the running story's own state file (`scripts/lib/run-queue-state.ts` line 254), and a test pins that another story's file stops the run (`scripts/run-queue.test.ts` lines 107 to 110). So every cloud run that starts while a held story has no `takenUp` stops after its first phase.

   The same file cost the conductor too: `npm run unit-worktree -- add` and `merge` each refused once on it (`trackedChanges`, `scripts/unit-worktree.ts` lines 138, 181 and 234), and the conductor set the file aside around each call. Those calls cannot be timed without its transcript; `follow-ups.md` already holds that part as an item of 2026-12-07.

## Sketch

1. **A cloud run writes no other story's state file.** In `seqOf` (`scripts/run-queue.ts` lines 746 to 762), when the queue runs in the cloud and the story is not the caller's run, keep the new `takenUp` in `this.seqs` only and skip `writeStoryState`. The cloud clone's copy of another story's state file is a copy from the fork: the write is either left dirty and lost, as here, or committed on the run branch and merged over the copy `main` holds. With no write, the runner's check and both `unit-worktree` calls see a clean tree. Add a case to `scripts/run-queue-parallel.test.ts`, which already covers `takenUp`: a cloud run with a held story that has no `takenUp` leaves that story's state file as it was. Confidence: **medium** (the call path is read from the code and matches the stop message and the report; the unstaged diff itself went with the first container).
   **Tier:** needs-user: the fix is in the runner's machinery (`scripts/run-queue.ts`)

## Open questions

- **Where should the fix for finding 1 go?** The options are: (a) `seqOf` writes no other story's state file in a cloud run, as sketched; (b) `blockingDirtyPaths` passes over every `docs/backlog/stories/*.state.json`, a one-line change that also changes the test at `scripts/run-queue.test.ts` line 107, but leaves the two `unit-worktree` refusals and would hide an agent's stray edit to a state file; (c) the runner commits the state files it writes, which puts another story's state on the run branch and can clash with `main`'s copy at the merge. **Recommendation:** (a), confidence **medium**: it removes the write at its source and fixes the stop and the refusals together. (b) can be added to it, at low cost, if a second writer shows up.
- **How should a retro measure a cloud run whose sessions ended before it started?** `tips-from_engine-diff-reuse-plan-only.md` asks this and lists the options; this run is its second case, again after a stop at the dirty check. No new recommendation: with finding 1 fixed, a cloud run that never stops keeps one session, and its retro has the transcripts.

## Ledger watch

- OPT-003: not exercised, the run's one unit (W1) is a tooling unit, not a rows unit
- OPT-011: not exercised, conductor transcript absent, so Bash timeouts were not counted; the conductor's process ended 10 s after its last commit (22:13:46 to 22:13:56), and the one hang the report names is W1's test run
- OPT-016: not exercised, the phase report names 1 unit and no continuation, and the plan's digest forbids W1 to run `engine-diff` on the corpus
- OPT-017: not exercised, the plan names no move target and no anchor table, and neither *Inefficient* line is a corrected target
- OPT-018: not exercised, planner transcript absent; planning took 3.0 minutes, its commit holds only the 60-line plan, and the plan gives no count from a trial
- OPT-019: not exercised, not measurable: W1's transcript is absent, so refused Edits were not counted
