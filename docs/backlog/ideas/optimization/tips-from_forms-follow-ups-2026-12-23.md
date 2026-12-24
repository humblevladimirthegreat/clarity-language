# Tips from the run of `forms-follow-ups-2026-12-23.md`

**Status:** IDEA, 2026-12-23. Written by the retro of the run (1 phase, $4.84, 43 minutes, 1.6M weighted tokens, no subagents).

## Problem

1. **The scoped check passed a change that broke a test, so the phase ran two full verifies** (P1, calls 57 to 62, 01:01:16 to 01:08:37). C3 made the word grammar refuse a three-letter root on a stacked hook (`src/forms/word.peggy`), and left `erulal` as a sample of `hookCompound` in `src/forms/word-shape-fns.ts`. That broke `src/forms/word-shape.test.ts`. C3's scoped check (call 32, 123 test files, 212 s) passed, and the first full `verify` (call 57, 188 s) failed on it, after C4 to C6 were built at up to 263k of context.
   - **Cost:** calls 58 to 62 took 152k weighted tokens. The failed full `verify` and the extra scoped check (51 s) took about 4 critical-path minutes.
   - **Should have cost:** one more fix in C3's own test loop (calls 29 to 31), about 40k. So about 110k weighted tokens and 4 minutes were avoidable (medium confidence).
   - **Why:** `changedScope` (`scripts/lib/changed-scope.ts`) selects the sibling test and the tests that import a changed file directly, and leaves the rest to the full `verify` by design. `word-shape-fns.ts` has neither: its test reaches it through `word-shape.ts`. So no test was selected for its imports, and the check did not say so. This answers the question in the phase's **urgent** item in `follow-ups.md`.

## Sketch

1. **Go one import further for a changed file that no test imports** (finding 1). In `scripts/lib/changed-scope.ts`, when a changed source file has no sibling test and no test imports it directly, select the tests that import its direct importers. Confidence: medium.
   - Measured with a scratch import graph on this branch: `word-shape-fns.ts` has 0 tests at one import and 6 at two, `word-shape.test.ts` among them. Going to two imports for all of C3's files would select 264 tests in place of 68, so the rule should hold only for a file with none.
   - It would not catch every earlier case under this key: a file with some direct tests still leaves out the indirect ones.
   - **Tier:** opportunity: scoped-verify-misses-indirect-tests, about 110k weighted tokens and 4 critical-path minutes

## Open questions

1. **What should the scoped check do with a changed file that no test imports?** (a) select the tests two imports away; (b) only name the file in the summary line, so the owner picks a test; (c) both, with (b) where (a) finds more than a set number of tests. **Recommendation:** (c), since a hub's second step could reach hundreds of tests; medium confidence. How many files have no direct test, and how many tests (a) adds for each, is not measured.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no heredoc call ran to its timeout
OPT-101: not exercised, the preflight did not park; the match is call 8, a `git log` lookup beside a queue status check
OPT-125: not exercised, no test file was deleted; both matches named the changed tests
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the 10.3 min gap (the start baseline waited 6.7 min for the heavy slot and ran 5.6 min)
OPT-154: no effect, the clusters edited docs but the owner never ran `--changed --lints`; all 5 scoped checks (calls 17, 32, 45, 51 and 61) passed first time
OPT-161: not exercised, no recording step named a failing test; the full `verify` failed on `word-shape.test.ts`, which the owner had not recorded
OPT-168: not exercised, `outline --cluster` (call 6) showed no `open follow-up` line, and the owner met no item late
OPT-175: not exercised, no row id was removed or renamed and no file was added under `src/grammar/`
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-177: not exercised, probe matched nothing
