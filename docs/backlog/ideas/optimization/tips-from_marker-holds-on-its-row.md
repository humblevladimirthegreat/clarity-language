# Tips from the run of `marker-holds-on-its-row.md`

**Status:** IDEA, 2026-12-30

## Problem

One phase of 35 minutes, $3.64, 1.15M weighted tokens, no subagents.

1. **A 0.15-second import test failed only in the full `verify`, so the long checks ran twice (about 9.6 critical-path minutes and 60k weighted tokens).** Phase 1 (`a2e854c2`):
   - The new row check made `src/grammar/check.ts` import `src/interpret/marker-holders.ts`, which imported `solve-clingo.ts` and `translate-rows.ts`. The truth checker reaches `check.ts` (`src/truth-check/row-check.ts`, `src/lint/claim-sentences.ts`, `src/lint/grammar-absolutes.ts`, `check.ts`), and `src/truth-check/truth-check.test.ts` refuses any path from it to a `solve*` or `translate*` file of `src/interpret/`.
   - `sweep`, `engine-diff` and `round-trip` ran (calls 44 to 47, about 2.1 minutes), then the full `verify` failed on that one test (call 49, 449 s). The fix changed solver files, so all of them ran again (calls 56 and 57).
   - The edit-time hook had given the `interpret-tests` warning at call 37. The owner ran the tests its command names at call 39, but `truth-check.test.ts` is not among them. The warning's one sentence on the rule speaks only of imports written in `src/truth-check/`.
   - A scoped check would probably have missed it too: the test imports neither changed file directly. None ran before the full `verify`.
   - It should have cost one more file in the test run of call 39 or 42. The fix itself (calls 50 to 55) was needed either way, and is left out of the total.

No other cause reached 50k or 5 minutes. The broad greps while mapping (calls 6, 7, 9, 14 and 23) were avoidable in part, by an estimated 50k at most (low confidence).

## Sketch

1. **Name the import test in the `interpret-tests` warning** (for Problem 1). In `scripts/hooks/edit-advice.mjs`, add `src/truth-check/truth-check.test.ts` to the `npm test` command of `interpret-tests`, and replace *`src/truth-check/` may import one call of the solver (in `ask.ts`) and no more* with a sentence that also covers the indirect path: "`src/truth-check/` reaches the solver only through `ask.ts`, and it reaches `src/grammar/check.ts`: neither that file nor anything it imports may import a `solve*` or `translate*` file; run `truth-check.test.ts` again after a new import." Update the command's match in `scripts/hooks/edit-advice.test.ts`. Confidence: high on the cause, medium on how often it comes up.
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/interpret/*.ts` or `phase-owner: edit src/grammar/check*.ts` or `phase-owner: bash /truth-check\.test\.ts/`
2. **Have the scoped check select tests that reach a change through other modules** (for Problem 1). `scripts/lib/changed-scope.ts` selects no test that walks the import graph itself, as this one does with `scanGraph`. Such tests could be listed there and run on any change to a source file's imports. Confidence: medium. It would have helped here only with a scoped check before the full `verify`.
   - **Tier:** opportunity: scoped-verify-misses-indirect-tests, about 60k weighted tokens and 9.6 critical-path minutes per run

## Open questions

- **Should the warning also fire on an edit of `src/grammar/check*.ts` alone?** Here the owner edited `src/interpret/` too, so the present paths were enough. Options: leave the paths, or add a warning of its own for `check*.ts`. **Recommendation:** leave them until a run breaks the rule from `src/grammar/` alone (medium confidence).

## Ledger watch

OPT-154: helped, `--lints` ran once before the fix's commit (P1 call 54, PASS in 139 s), the owner then ran tests by name (call 55), and neither full `verify` failed on a lint job
OPT-161: not exercised, the full `verify` failed on `truth-check.test.ts`, which no recording step had named
OPT-195: not exercised, the scratch scripts were edits, and no list of over 100 examples was sorted
OPT-254: not exercised, `--render --write` ran once (P1 call 40), and no `verify` failed on a cite
OPT-261: not exercised, both `engine-diff` runs showed 0 differences, and the second followed a failed test
OPT-311: not exercised, no `verify` failed on read-by blocks
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-306: not exercised, probe matched nothing
OPT-308: not exercised, probe matched nothing
OPT-309: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
OPT-312: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
