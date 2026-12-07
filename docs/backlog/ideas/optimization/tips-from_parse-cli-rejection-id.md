# Tips from the parse-cli-rejection-id run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `parse-cli-rejection-id.md` (planning 23:36 to 23:39 UTC, phase 1 23:39 to 23:54 UTC, 2026-12-07).
**Related:** [brief.ts](../../../../scripts/brief.ts), [brief-plan.ts](../../../../scripts/lib/brief-plan.ts), [planning.md](../../../meta/procedures/planning.md), [backlog.md](../../../meta/procedures/backlog.md), [conducting.md](../../../meta/procedures/conducting.md)

## Problem

The run cost about 0.8M weighted tokens: the planner 0.5M, the phase 1 conductor 0.3M and its one worker 0.09M. Planning took 3.0 minutes with no revision and no trim, and phase 1 took 14.5 minutes and came back `DONE`.

**Tokens**

1. **`brief --phase` wrote nothing and said nothing, and the planner spent 7 calls finding out why (about 77k weighted tokens, about 65k avoidable, and 0.4 minutes).** The plan's phase line read *so no file is shared and no unit waits on another*. `scripts/lib/brief-plan.ts` line 154 marks a phase as having no wave when its line matches `/\bno (?:wave|units?)\b/i`, so the phase parsed with an empty wave. `npm run -s brief -- … --phase P1 --write DIR` then looped over zero jobs, printed nothing and exited 0, and `plan-check` printed `ok` although no phase listed R1. The planner (session `52afb214`, calls 21 to 27) ran the brief again, read `scripts/brief.ts` three times, wrote a scratch script that calls `parsePlan`, grepped `brief-plan.ts`, and then reworded the line. One line from the tool naming the phase and the reason would have cost one call, about 12k.

**Time**

2. **The plan ran the engine harness diff and the round-trip check on a change that could not move them (about 6.8 of the phase's 14.5 critical-path minutes).** The story changed `src/parse/cli-args.ts`, `src/parse/cli-report.ts` and `src/parse/cli.ts`. Their only importers are their two tests, `scripts/parse.mjs` and `src/agent/ageben.ts` (the conductor's `deps --importers`, call 10); `scripts/engine-diff.ts` and `scripts/round-trip.ts` reach none of them. The story's Definition of Done still named `engine-diff --save --reuse`, `engine-diff -- --diff` and `round-trip -- --check`, the planner copied them into the unit and again into the conductor's after-merge checks, and each run printed `0 differences` and `ok 2352 → 2352`:
   - the conductor's start-of-phase save (call 11): 113 s of running after the baseline it had queued behind, with R1's launch waiting on it
   - R1 (calls 2, 15 and 16): the reused save 5 s, `--diff` 117 s and `round-trip --check` 32 s, about 2.6 minutes of its 4.2
   - the conductor after the merge (calls 24 and 25): `--diff` 117 s, then `round-trip --check` behind it on the lock, 2.4 minutes in all, on the tree R1 had just checked: one unit, merged by fast-forward, with no edit between

   The phase needed the baseline (159 s), R1's edits and its scoped verify (about 1.7 minutes), the byte check and the full verify (132 s): about 7.5 minutes.

## Sketch

1. **`brief --phase` names an empty phase.** In `main` of `scripts/brief.ts`, after `jobsFor`, when `--phase` gave no job, print one line on stderr and still exit 0: `phase P1: no units to brief; its line reads as no wave (it holds "no unit")` when the phase is `noWave`, and `phase P1: no units to brief` otherwise. About 5 lines and one test. Confidence: high.
   **Tier:** unattended

2. **A story and its plan name the engine checks only when the engine can reach the change.** In `docs/meta/procedures/planning.md`, in the rule-digest bullet of *The plan section*, and in `docs/meta/procedures/backlog.md` where a story's proof commands are set: before naming `engine-diff` or `round-trip --check`, run `npm run -s deps -- --importers FILE` on each code file the unit edits. When the importers are only tests and command-line entry points, the plan leaves both checks out and says so in one line, even when the story's Definition of Done names them. In `docs/meta/procedures/conducting.md`, next to the per-phase harness diff: after a phase of one unit merged by fast-forward, the conductor reads the unit's `--diff` and `--check` lines from its report and does not run them again. Confidence: medium.
   **Tier:** needs-user: it drops checks that a story's Definition of Done names

## Open questions

- **Should the parser or the plan check catch the empty phase as well?**
  - (a) Only the line from `brief` (sketch 1).
  - (b) Also a `plan-check` issue for a unit under `### Units` that no phase's line lists. It catches the plan before a conductor meets it, and it changes what the check reports on old plans.
  - (c) Narrow the `no wave` pattern in `scripts/lib/brief-plan.ts` to the start of the phase's text or to `Units: none`. Prose could then no longer trip it, and plans that rely on the loose form would need a look.

  **Recommendation:** (a) now, and (b) as a story if a later retro finds a conductor that met an empty phase, with **medium** confidence. (c) changes how existing plans parse.

- **Who decides that an engine check cannot move?**
  - (a) The planner, from `deps --importers`, as in sketch 2.
  - (b) `engine-diff --save --reuse` and `--diff` themselves: with a record on the fork commit and a diff that touches no file the harness imports, they print `0 differences (no harness file changed)` in seconds. No plan or story needs to change, and the check still runs.

  **Recommendation:** (b), with **medium** confidence: it weakens nothing and covers every later story of this shape. It is a larger change, in `scripts/engine-diff.ts`.

## Ledger watch

- OPT-003: not exercised, the run had one code unit and no rows unit
- OPT-011: not exercised, no conductor Bash call ran to its timeout (the longest, the `engine-diff` save, took 244 s of a 600 s timeout), the one background task (the 159 s baseline) had ended before R1 launched, and the process exited 0.3 s after its transcript's last entry
- OPT-016: not exercised, no continuation ran
- OPT-017: not exercised, R1 spent 1 call (`sed -n 277p`) on the anchor line its plan gave, which was right
- OPT-018: not exercised, the planner probed `parse.mjs` on the unchanged tree and applied nothing, and no later check went on a count of its
- OPT-019: helped, 0 refused Edits in 1 worker: R1 read the lines of `grammar-tables.md` with Read (call 8) before its one Edit (call 9), and no result holds *modified since read* or *has not been read yet*. It changed the three code files with two scratch scripts (calls 5 and 6) and made no Edit on them afterwards.
- OPT-020: not exercised, R1's one page edit was `docs/meta/grammar-tables.md`, not a judged grammar page, and its scoped verify passed with 0 pages
