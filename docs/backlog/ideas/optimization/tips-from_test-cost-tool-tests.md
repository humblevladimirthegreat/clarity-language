# Tips from the test-cost-tool-tests run

**Status:** IDEA, 2026-12-11. Written by the retro of `test-cost-tool-tests.md`, built interactively in session `f45c748b` (21:32 to 22:06 UTC, 34 minutes) with four worker leaves C1 to C4 at once (21:34 to 21:51), landed as merge `8712f3d9a`. No retro pack: measured with `token-report --story test-cost-tool-tests`.
**Related:** [test.mjs](../../../../scripts/test.mjs), [test-times.ts](../../../../scripts/test-times.ts), [code-layout.md, test cost](../../../meta/code-layout.md#test-cost)

## Problem

The run cost about 4.7M weighted tokens: the session 1.5M, and C1 1.0M, C2 0.8M, C3 0.5M and C4 0.9M. The story was to make slow test files faster, so timing them was the task; how the timing was done was not.

**Tokens**

1. **Every leaf built its own old-against-new timing harness (about 0.96M weighted tokens across all five transcripts, about 0.6M avoidable).** `npm test -- FILE` prints no per-test times, so each leaf first read `scripts/test.mjs` to find a way (C1 calls 3 to 7, C2 2 to 4, C3 3 to 7, C4 2 to 6), settled on `BUILD_VERBOSE=1 … --test-reporter=spec` piped through its own `grep`/`sed`/`awk`, then found that machine load (load average 4 to 26) swamps a single timing and built paired back-to-back runs by hand: `git show HEAD:<file> > <file>orig.test.ts` beside the edited file, then a scratch compare script or loop (C1 calls 35 to 65, about 17 timing calls; C2 30 to 84, about 15, with a `sum()` shell function redefined in four calls; C3 22 to 46, about 10; C4 20 to 69, about 22, with `tmp/scratch/c4-compare.sh`). The session did the same for `lint-meta-docs.test.ts` and for full-run against alone times (calls 18 to 20, 62, 67 to 69). Each such call carried 10k to 25k of context. A shared paired-compare mode would have needed about four calls per leaf: about 0.35M.

No time finding qualifies. The critical path was the slowest leaf (C4, 17 minutes) and then the session's three full `npm test` runs and one `verify` (about 15 minutes). The third full run, forced by the `backlog-store-procs.test.ts` flake, cost about 3.2 minutes, under the bar, and has its follow-up. C3's second pass on `run-story-branch.test.ts` ended at 21:47, four minutes before C1, C2 and C4, so it cost the run no time.

## Sketch

1. **One line in [code-layout.md, test cost](../../../meta/code-layout.md#test-cost)** naming both modes as the way to time a speed-up, and that alone times run 3 to 8 times faster than a full run for git-heavy tests, so a target is set from the last full run's seconds. Sketches 1 and 2 landed as OPT-072 (`npm test -- --times FILE`) and OPT-073 (`npm run test-times -- --compare FILE`); this line would be the tag that reaches a worker editing a test file. Confidence medium.
   **Tier:** needs-user: fails the envelope's carrier rule, since a sentence goes in a doc only when no flag can carry it, and both flags' `--help` already name the modes; it also sets a new rule for targets, which is more than wording about reading, searching or waiting
   **Probe:** `bash /git show HEAD:scripts\/\S+\.test\.ts >/`
