# Tips from the test-cost-tool-tests run

**Status:** IDEA, 2026-12-11. Written by the retro of `test-cost-tool-tests.md`, built interactively in session `f45c748b` (21:32 to 22:06 UTC, 34 minutes) with four worker leaves C1 to C4 at once (21:34 to 21:51), landed as merge `8712f3d9a`. No retro pack: measured with `token-report --story test-cost-tool-tests`.
**Related:** [test.mjs](../../../../scripts/test.mjs), [test-times.ts](../../../../scripts/test-times.ts), [code-layout.md, test cost](../../../meta/code-layout.md#test-cost)

## Problem

The run cost about 4.7M weighted tokens: the session 1.5M, and C1 1.0M, C2 0.8M, C3 0.5M and C4 0.9M. The story was to make slow test files faster, so timing them was the task; how the timing was done was not.

**Tokens**

1. **Every leaf built its own old-against-new timing harness (about 0.96M weighted tokens across all five transcripts, about 0.6M avoidable).** `npm test -- FILE` prints no per-test times, so each leaf first read `scripts/test.mjs` to find a way (C1 calls 3 to 7, C2 2 to 4, C3 3 to 7, C4 2 to 6), settled on `BUILD_VERBOSE=1 … --test-reporter=spec` piped through its own `grep`/`sed`/`awk`, then found that machine load (load average 4 to 26) swamps a single timing and built paired back-to-back runs by hand: `git show HEAD:<file> > <file>orig.test.ts` beside the edited file, then a scratch compare script or loop (C1 calls 35 to 65, about 17 timing calls; C2 30 to 84, about 15, with a `sum()` shell function redefined in four calls; C3 22 to 46, about 10; C4 20 to 69, about 22, with `tmp/scratch/c4-compare.sh`). The session did the same for `lint-meta-docs.test.ts` and for full-run against alone times (calls 18 to 20, 62, 67 to 69). Each such call carried 10k to 25k of context. A shared paired-compare mode would have needed about four calls per leaf: about 0.35M.

No time finding qualifies. The critical path was the slowest leaf (C4, 17 minutes) and then the session's three full `npm test` runs and one `verify` (about 15 minutes). The third full run, forced by the `backlog-store-procs.test.ts` flake, cost about 3.2 minutes, under the bar, and has its follow-up. C3's second pass on `run-story-branch.test.ts` ended at 21:47, four minutes before C1, C2 and C4, so it cost the run no time.

## Sketch

1. **A `--times` summary on `npm test` for named files** (`scripts/test.mjs`): with named files, print each test's milliseconds, slowest first, from the spec reporter's output in `tmp/logs/test-last.log`, and say so in its `--help`. This replaces the `BUILD_VERBOSE=1 … --test-reporter=spec | grep … | sort` pipelines every leaf wrote. Confidence high.
   **Tier:** unattended
   **Probe:** `bash /BUILD_VERBOSE=1[^|]*npm test[^|]*--test-reporter=spec/` or `bash /git show HEAD:scripts\/\S+\.test\.ts >/`

2. **A paired compare mode on `npm run test-times`** (`scripts/test-times.ts`): `--compare FILE [--rev REV] [--runs N]` writes the file at `REV` (default `HEAD`) beside the working copy under a scratch name, runs the two back to back N times (default 3) in alternation, deletes the copy, and prints each test's median old and new milliseconds and the file total. It also prints the file's seconds in the last full `npm test` (from `tmp/logs/test-times-*.json`) beside its alone seconds, so a leaf or owner sees the load factor before setting a target. It replaces the hand-built `…orig.test.ts` copies and compare scripts. Confidence medium: the copy beside the original keeps relative imports working, as the leaves' copies did, but a file whose tests read their own path would need a note in `--help`.
   **Tier:** unattended
   **Probe:** `bash /git show HEAD:scripts\/\S+\.test\.ts >/` or `bash /test-times -- --compare/`

3. **One line in [code-layout.md, test cost](../../../meta/code-layout.md#test-cost)** naming both modes as the way to time a speed-up, and that alone times run 3 to 8 times faster than a full run for git-heavy tests, so a target is set from the last full run's seconds. Make it once sketches 1 and 2 land, as the tag that reaches a worker editing a test file. Confidence medium.
   **Tier:** unattended
   **Probe:** `bash /git show HEAD:scripts\/\S+\.test\.ts >/`

## Open questions

- **One script or two.** The per-test summary could live only in `test-times --compare`, leaving `npm test` alone. Options: (a) both, as sketched; (b) only `--compare`. **Recommendation:** (a), since a leaf's first timing of one file is a plain `npm test -- FILE` and the summary costs a few lines there. Confidence medium.

## Ledger watch

OPT-026: not exercised, no runner session; the interactive session read procedure slices only (call 6, 8k)
OPT-051: no effect, 1 `diagnose-background` fire on the session's background baseline verify (call 7), started there on purpose, and the session went on briefing; 0 `deny-stdin-read` fires; about 30 heredoc Bash calls by the leaves, none timed out
OPT-065: not exercised, no phase owner; the interactive session's fire is judged under OPT-067
OPT-067: helped, 1 `lookup-chain` fire in the interactive session after its 3-turn chain (calls 10 to 12, 20k); the report flags no later chain in it over its 72 later calls
OPT-071: not exercised, no phase owner; the interactive session had no flagged chain after its fire
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, probe matched nothing
