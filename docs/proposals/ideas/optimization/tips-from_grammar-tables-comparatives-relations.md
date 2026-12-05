# Tips from the grammar-tables-comparatives-relations run

**Status:** IDEA, 2026-12-05. Written by the retro after `npm run run-queue` ran `grammar-tables-comparatives-relations.md`: one planner (tag `a`), two plan checks (`trial`, then the final one), then phases P1 to P4, 2026-12-05 09:26 to 13:17 (about 3 h 51 min of wall time, about 9.4M weighted tokens).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [conductor.md](../../../../.claude/agents/conductor.md), [verify.ts](../../../../scripts/verify.ts)

## Problem

No token cause passed the bar. The four surveys (0.53M to 0.62M each, peaks 99k to 110k) and six rows units (0.08M to 0.34M) cost what the batch sizing expects. The largest avoidable token items were each under 50k: the S1 continuation re-reading its brief and the plan (about 25k), and the `rej.ts` probe rewritten in 7 workers (about 1k to 5k each).

1. **`npm test` runs before the full verify, which runs the suite again** (`tests-run-twice-at-phase-end`, about **6.3 critical-path minutes**). Each conductor followed *Commits* step 6 of `conducting.md` and the matching line of `conductor.md`: a foreground `npm test`, then `npm run verify -- --allow-generate`, whose `test` job runs the same suite again.
   - P1 (`6d7b1ed2`): `npm test` 12:39:46 to 12:41:05 (1.3 min), then the full verify (1.8 min).
   - P2 (`79a30156`): call 45, 1.5 min, then the full verify (2.1 min).
   - P3 (`caafac85`): call 44, 1.6 min, then the full verify (2.0 min).
   - P4 (`4c439e82`): 13:12:17 to 13:14:14 (2.0 min), then the full verify (1.8 min). Its *Inefficient* line names this.
   - Each `npm test` failed only on the known `scripts/optimization-ledger.test.ts` failure, which is in the baseline, so the verify that followed found the same thing. It should cost about 0. This is the ninth retro to see this cause.

## Sketch

1. Run the suite once at a phase's end. The shapes are under *Open questions*. They touch `docs/meta/procedures/conducting.md` (*Commits* step 6, *Running with workers* step 11) and `.claude/agents/conductor.md` (the merge line that names `npm test` in the foreground), or `scripts/verify.ts` for shape (b). Confidence **medium** that one run is enough, since in nine retros the early `npm test` has never caught a failure that the verify missed.
   **Tier:** opportunity: tests-run-twice-at-phase-end, about 6.3 critical-path minutes per run

## Open questions

1. Which shape removes the second run? (a) Drop step 6 and read the verify's `rerun:` line. (b) Keep step 6, and have `scripts/verify.ts` reuse a green `npm test` result recorded for the same tree. (c) Keep both only when the phase's diff touches `src/` or `scripts/`. **Recommendation:** (a), confidence **low**. It is the smallest change, and in this run the early failure gave the conductor nothing the verify did not. Choose (b) if the user values failing a minute earlier.

## Ledger watch

- OPT-003: not exercised, no rows unit came near its cap (R1 to R6 peaked at 48k to 76k), so the trigger was not met
- OPT-004: not exercised, 0 `guard-wait-loop` fires, and no `for` wait loop on `pgrep -f` in 4 conductors and 12 workers
- OPT-010: helped, P1 (12:39:40), P2 (call 43) and P3 (call 42) gated on `git rev-list -1 HEAD..origin/main`, with no rebase and no `reset`; `main` did not move during the run; P4 ran no rebase check
- OPT-011: not exercised, no Bash call ran to its timeout, and the 4 conductors exited 3 to 7 s after writing their reports

## Below the bar

- **P1's 167-minute start, left out as a host suspension.** The P1 report says the start baseline "waited about 2.5 h on the build lock". It did not wait: `verify --baseline` printed no waiting line and reported `10078s` of wall time, against 107 to 122 s for every other full verify in the run. `unit-worktree add` was the call that waited on the lock, held by that baseline. But that call had a 600000 ms Bash timeout, and it returned after 167 min without the timeout ever firing. No transcript on the machine has an entry between 10:00 and 12:00 UTC. Taken together, this points to a machine that slept, not a slow tool, so it is not counted. The baseline did run in full, because `.claude/agents/checkpoint-writer.md` had changed since the last full run (`verify-reuse.ts` reuses only after changes under the proposal, plan and `tmp/` folders). On an awake machine that costs about 2 min.
- **The stale `scripts/lib/test-doc-reads.json`** (noted by the last retro) is still stale. P4's `verify --since HEAD~1` after deleting the plan ran 94 test files with no current record (72 s).
- **The merger session** `e374d5f9` had no transcript under this worktree's project folder, so it is not measured.
