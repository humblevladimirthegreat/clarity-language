# Tips from knowledge-realizer-follow-ups-2026-12-24

**Status:** IDEA, 2026-12-24 (retro of `knowledge-realizer-follow-ups-2026-12-24.md`).
**Related:** [testing.md](../../../meta/testing.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

One phase, one phase owner, no subagents: 2.22M weighted tokens, $6.36, 41 min for 12 fixed items and one dropped. The effort (`high`) fitted: the fixes were settled and the owner chose how to build them. The owner ended at 311k, past its 300k context threshold.

## Problem

Tokens:

1. **A try at speeding up `slice.test.ts` that could not reach its budget** (P1, calls 53 and 54, C3): **about 100k weighted tokens avoidable**, and about 1.5 minutes (medium confidence).
   - Call 52 timed each solver call. The six `follows` calls on the whole store took 11.0 s together, and the file's budget is 5 s.
   - The owner then read the solver (call 53, 39k) and rewrote the test to merge only the `clashes` calls (call 54, 46k). With `clashes` free, the file would still have been over. It took 15.7 s alone, and call 55 put it back and added the row in `scripts/lib/test-cost-allow.tsv`, which the story allowed.
   - It should have cost nothing after call 52: add the row.

No time finding: the heavy lock was never waited on, and the longest gaps held scoped checks, `engine-diff` runs and the final full `verify` (304 s), which the work needed.

Below the threshold, so not findings: the procedure sections the edit-time hook printed (about 76k in all, perhaps 40k of it for sections the work did not need, low confidence); the three tries at comparing two readings with the base commit's (calls 77, 79, 80), which shared their API calls with needed work; and the `verify -- --wait` calls that printed only the baseline (calls 84 and 85), which `follow-ups.md` already lists.

## Sketch

1. **For finding 1:** in `docs/meta/testing.md` (*The check*), after the sentence on `npm run test-times -- --alone FILE`, say: before you change a slow test, time its parts, and tune it only when the parts you can remove bring it within the budget; otherwise add its row (medium confidence).
   - **Tier:** deferred: a later retro finds another owner that tuned a test file whose own timings showed it could not reach the budget
   - **Probe:** `phase-owner: bash /test-times .*--alone/`

## Open questions

- **Should finding 1's sentence stand in `testing.md` or in the line `test-times -- --alone` prints?** The page reaches only an owner that opens it; the printed line reaches each owner that times a file. **Recommendation:** the printed line (`aloneVerdict` in `scripts/lib/test-cost.ts`) if the cause comes back (medium confidence).
