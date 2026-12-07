# Tips from the engine-diff-reuse-plan-only run

**Status:** IDEA, 2026-12-07. Written by the retro after a cloud run (`npm run run-story -- --in-cloud`) of `engine-diff-reuse-plan-only.md` (planning and phase P1, 2026-12-07 18:36 to 18:49 UTC, then a stop, and a second session from 19:32).
**Related:** [run-queue-state.ts](../../../../scripts/lib/run-queue-state.ts), [run-queue-procs.ts](../../../../scripts/lib/run-queue-procs.ts), [run-queue-phases.ts](../../../../scripts/lib/run-queue-phases.ts), [runs.md](../../../meta/procedures/runs.md)

## Problem

**Tokens were not measured.** The planner's and the conductor's transcripts (sessions `2c79e88a…` and `6f10c182…`) are not on the machine the retro ran on: the run's first cloud session ended at the stop below, and the retro started in a second session, whose container holds only its own transcripts. `npm run -s token-report -- --session …` answered *No transcript … matches*, and `npm run -s usage-window -- --deltas` found no reading pairs, since `tmp/state/rate-limits.jsonl` is new there too. So this file has no token finding, and that says nothing about the run's tokens. Time below comes from `full-runs.jsonl`, the story's state file and the commit times.

The run took 13 minutes of work: planning 2.6 (one launch, plan check passed in round 1) and P1 10.3, for 1.0 point of the 7-day window. Inside P1, W's commit came 5.2 minutes after the phase started, and the probe, the full `verify` (138 s) and the consolidation took the other 5. Nothing in those 13 minutes reaches 5 avoidable minutes.

1. **The runner stopped the finished run on its own state file (43 critical-path minutes, should be 0), and the fix on `main` does not cover the case.** After P1 came back `DONE` at 18:49:21, the dirty check stopped the story: *the run worktree is dirty after phase P1: ocs/backlog/stories/engine-diff-reuse-plan-only.state.json*. That file is the runner's own: `tr.save(story)` writes it just before the check (`scripts/lib/run-queue-phases.ts` lines 65 and 70), and in a cloud run the run tree is the checkout that holds it. Nothing ran until a second session resumed the story at 19:32:16 and went straight to `merging`.

   Commit `476eacb` on `main` (19:30 UTC, not on this run's branch) makes `blockingDirtyPaths` pass over `docs/backlog/stories/<id>.state.json`. It does not help here, and the stop message shows why: the path reads `ocs/…`, not `docs/…`. The runner's `git()` helper trims its output (`scripts/lib/run-queue-procs.ts` line 222), so the first line of `git status --short`, ` M docs/…`, loses its leading space, and `l.slice(3)` in `blockingDirtyPaths` (`scripts/lib/run-queue-state.ts` line 246) then cuts the path's first letter. The new comparison is against the full path, so it fails whenever the state file is the first dirty line and is unstaged, which is every clean cloud run. A probe of `main`'s function confirms it: given the status untrimmed it returns `[]`, and given it trimmed, as the runner passes it, it returns `["ocs/backlog/stories/p.state.json"]`. The test added in `476eacb` passes the status untrimmed. Until this is fixed, every phase of every cloud run stops, and each stop waits for someone to fire the routine again.

## Sketch

1. **Read the path without counting columns.** In `blockingDirtyPaths` (`scripts/lib/run-queue-state.ts` line 246), replace `l.slice(3)` with `l.replace(/^\s*\S{1,2}\s+/, "")`, which gives the same path for ` M docs/a`, `M docs/a`, `?? docs/a` and `R  a -> b`. Add to the case `476eacb` wrote in `scripts/run-queue.test.ts` a status whose first line has lost its leading space (`"M docs/backlog/stories/p.state.json"`), and a second with a source file first, to show that path still stops the run with its full name. Confidence: **high** (the probe above).
   **Tier:** needs-user: the fix is in the runner's machinery (`scripts/lib/run-queue-state.ts`), and it widens what the dirty check lets through to what `476eacb` intended

## Open questions

- **How should a retro measure a cloud run whose sessions ended before it started?** A cloud session's transcripts and `tmp/state/` die with its container, so a retro in a successor session can measure only time, as here. The options are: (a) the runner saves the measurements with the run state it already pushes at the end of each pass, such as the `token-report` summary of the step's session and its usage readings, under `docs/plans/run-state/<id>/`; (b) the runner starts no retro when no session of the run has a transcript on the machine, and logs why; (c) the retro prompt names the sessions with no transcript, so the retro measures time only and says so. (b) would have lost finding 1 above, which the run log alone showed. **Recommendation:** (a), with (c) until it exists; confidence **low**, since what to save and how large it may grow is a design choice, and all three touch the runner. With finding 1 fixed, a cloud run that never stops keeps one session, and the gap shows only after a lost session.

## Ledger watch

No transcript was read (see *Problem*), so each verdict rests on the plan, the phase report and the run log alone.

- OPT-003: not exercised, no rows unit: the plan's one unit, W, edits three files under `scripts/`
- OPT-011: not exercised, conductor transcript absent, so Bash timeouts were not counted; the conductor's process ended 10 s after its consolidate commit (18:49:11 to 18:49:21)
- OPT-016: not exercised, the phase report names 1 unit and no continuation, and the plan's digest forbids W to run `engine-diff`
- OPT-017: not exercised, the plan names no move target and no anchor table, and the phase report's *Inefficient* is *none*
- OPT-018: not exercised, planner transcript absent; planning took 2.6 minutes, its commit holds only the 84-line plan, and the plan gives no count from a trial
- OPT-019: not exercised, not measurable: W's transcript is absent, so refused Edits were not counted
