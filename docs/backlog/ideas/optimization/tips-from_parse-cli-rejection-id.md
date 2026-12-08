# Tips from the parse-cli-rejection-id run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `parse-cli-rejection-id.md` (planning 23:36 to 23:39 UTC, phase 1 23:39 to 23:54 UTC, 2026-12-07).
**Related:** [brief.ts](../../../../scripts/brief.ts), [brief-plan.ts](../../../../scripts/lib/brief-plan.ts), [planning.md](../../../meta/procedures/planning.md), [backlog.md](../../../meta/procedures/backlog.md), [conducting.md](../../../meta/procedures/conducting.md)

## Problem

The run cost about 0.8M weighted tokens: the planner 0.5M, the phase 1 conductor 0.3M and its one worker 0.09M. Planning took 3.0 minutes with no revision and no trim, and phase 1 took 14.5 minutes and came back `DONE`.

**Time**

2. **The plan ran the engine harness diff and the round-trip check on a change that could not move them (about 6.8 of the phase's 14.5 critical-path minutes).** The story changed `src/parse/cli-args.ts`, `src/parse/cli-report.ts` and `src/parse/cli.ts`. Their only importers are their two tests, `scripts/parse.mjs` and `src/agent/ageben.ts` (the conductor's `deps --importers`, call 10); `scripts/engine-diff.ts` and `scripts/round-trip.ts` reach none of them. The story's Definition of Done still named `engine-diff --save --reuse`, `engine-diff -- --diff` and `round-trip -- --check`, the planner copied them into the unit and again into the conductor's after-merge checks, and each run printed `0 differences` and `ok 2352 → 2352`:
   - the conductor's start-of-phase save (call 11): 113 s of running after the baseline it had queued behind, with R1's launch waiting on it
   - R1 (calls 2, 15 and 16): the reused save 5 s, `--diff` 117 s and `round-trip --check` 32 s, about 2.6 minutes of its 4.2
   - the conductor after the merge (calls 24 and 25): `--diff` 117 s, then `round-trip --check` behind it on the lock, 2.4 minutes in all, on the tree R1 had just checked: one unit, merged by fast-forward, with no edit between

   The phase needed the baseline (159 s), R1's edits and its scoped verify (about 1.7 minutes), the byte check and the full verify (132 s): about 7.5 minutes.

## Sketch

2. **A story and its plan name the engine checks only when the engine can reach the change.** In `docs/meta/procedures/planning.md`, in the rule-digest bullet of *The plan section*, and in `docs/meta/procedures/backlog.md` where a story's proof commands are set: before naming `engine-diff` or `round-trip --check`, run `npm run -s deps -- --importers FILE` on each code file the unit edits. When the importers are only tests and command-line entry points, the plan leaves both checks out and says so in one line, even when the story's Definition of Done names them. In `docs/meta/procedures/conducting.md`, next to the per-phase harness diff: after a phase of one unit merged by fast-forward, the conductor reads the unit's `--diff` and `--check` lines from its report and does not run them again. Confidence: medium.
   **Tier:** needs-user: it drops checks that a story's Definition of Done names

## Open questions

- **Who decides that an engine check cannot move?**
  - (a) The planner, from `deps --importers`, as in sketch 2.
  - (b) `engine-diff --save --reuse` and `--diff` themselves: with a record on the fork commit and a diff that touches no file the harness imports, they print `0 differences (no harness file changed)` in seconds. No plan or story needs to change, and the check still runs.

  **Recommendation:** (b), with **medium** confidence: it weakens nothing and covers every later story of this shape. It is a larger change, in `scripts/engine-diff.ts`.
