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
2. **Code files read whole while mapping** (P1, calls 6 to 10): **about 75k weighted tokens avoidable** (low confidence on the amount).
   - The owner printed ten files of `src/knowledge/` and `src/search/search.ts` whole with `cat` before the preflight commit, about 23k tokens with about 165k of carry. It never edited `derived.ts` or `slice.ts`, and changed about 17 lines of the 15 KB `admission.ts`.
   - Outlines and the named declarations would have cost about 90k. The amount is not larger because the same session built every cluster, so most of the text was used.

No time finding: the heavy lock was never waited on, and the longest gaps held scoped checks, `engine-diff` runs and the final full `verify` (304 s), which the work needed.

Below the threshold, so not findings: the procedure sections the edit-time hook printed (about 76k in all, perhaps 40k of it for sections the work did not need, low confidence); the three tries at comparing two readings with the base commit's (calls 77, 79, 80), which shared their API calls with needed work; and the `verify -- --wait` calls that printed only the baseline (calls 84 and 85), which `follow-ups.md` already lists.

## Sketch

1. **For finding 1:** in `docs/meta/testing.md` (*The check*), after the sentence on `npm run test-times -- --alone FILE`, say: before you change a slow test, time its parts, and tune it only when the parts you can remove bring it within the budget; otherwise add its row (medium confidence).
   - **Tier:** deferred: a later retro finds another owner that tuned a test file whose own timings showed it could not reach the budget
   - **Probe:** `phase-owner: bash /test-times .*--alone/`
2. **For finding 2:** the fix the open opportunity names, a read hook that answers a long read of a code file before the preflight commit with its outline. The reads here were all `cat` in Bash, up to four files a command, so the hook must take every file of a command (low confidence).
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 75k weighted tokens per run

## Open questions

- **Should finding 1's sentence stand in `testing.md` or in the line `test-times -- --alone` prints?** The page reaches only an owner that opens it; the printed line reaches each owner that times a file. **Recommendation:** the printed line (`aloneVerdict` in `scripts/lib/test-cost.ts`) if the cause comes back (medium confidence).

## Ledger watch

OPT-051: not exercised, the heredoc calls ran with no hang or timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-101: not exercised, no preflight parked; the matched `git log` (call 28) came before an ordinary preflight handoff
OPT-141: not exercised, the owner never ran `grammar-rows -- --summary-only`; its one `outline -- --prose` call (25) read two sections, and it wrote no section printer
OPT-152: not exercised, no *Machine stops* section, and the heavy lock was waited on for 0.0 min
OPT-154: not exercised, the owner never ran `--changed --lints`, and none of its `--changed` checks failed on a lint job
OPT-158: not exercised, no full run put a test file over its budget; the story named `slice.test.ts`, which was over it alone too (13 to 16 s)
OPT-161: helped, in C5 the recording step (call 77) named `src/parse/construction-registry.test.ts` as failing; the owner ran that test (call 78), fixed the cause, and the full `verify` then passed first time (304 s)
OPT-165: helped, after one print without the flag (call 12, 2k tokens) the owner used `view --short` on batches of sentences (such as calls 25, 65 and 87) and wrote no wrapper script around it
OPT-175: no effect, C5 renamed row ids through a scratch script, so the grammar-row warning never fired; the owner grepped the old names by itself, and a regex in `construction-trace.ts` that built a name still failed three registry tests, found before the full `verify`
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
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
