# Tips from forms-trade-page-spans

**Status:** IDEA, 2026-12-25 (retro of `forms-trade-page-spans.md`).
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md)

One phase, no subagents: 1.73M weighted tokens, $5.17, 32 minutes, all on the critical path. The effort (`high`) fitted: the owner chose how to build a settled design, and the full `verify` passed first time. Savings are estimates.

## Problem

Tokens:

1. **Code files read whole while mapping: about 65k weighted tokens avoidable** (high confidence on the cause, low on the amount). All four calls came before the preflight commit, and together carried about 115k, where outlines and the named declarations would have cost about 50k:
   - call 8: `src/forms/retie.ts`, 33k. The owner changed much of this file, so most of the read was needed.
   - call 11: `src/forms/retie.test.ts`, `src/forms/name-labels.ts` and `src/forms/name-labels.test.ts` by `cat`, 28k. The story changed only the first.
   - call 13: `scripts/lib/retie-forms.ts` by `cat`, 28k, for a 22-line change.
   - call 14: `src/lint/word-bank-docs.ts` by `cat`, 26k, for a 9-line change.

## Sketch

1. **For finding 1:** no new fix. The open opportunity already proposes a read hook that answers a long read of a code file before the preflight commit with its outline. This run adds that three of the four reads were a `cat` in Bash, so the hook must cover `cat` as well as Read (low confidence on the fix).
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 65k weighted tokens per run

## Open questions

None.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 20 heredoc calls, none timed out
OPT-152: not exercised, the pack has no *Machine stops* section, and the heavy lock was waited on for 0.0 min
OPT-153: not exercised, the matched calls (40 and 43) edited code and tests, and no foreign-word fence was written on a page
OPT-154: not exercised, C1 added no file and edited no docs page; its scoped check (call 45, about 2 min) passed at once
OPT-161: not exercised, trigger not met: no recording step named a failing test, and the one full `verify` passed
OPT-169: helped, the `cut-search` warning fired once, at calls 18 and 19; the owner then counted the walk log's hits per folder as the warning says (call 22) before its first edit, and the full `verify` passed first time
OPT-195: not exercised, trigger not met: scripts asked the engine about the spans (calls 22, 23 and 30) before the owner judged them
OPT-215: not exercised, the 4 `context-threshold` fires were no threshold warning (context 281k at most, under the 300k threshold)
OPT-220: not exercised, no Done item names `verify -- --changed`; the last clusters (C2 and C3) went straight to the full `verify`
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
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
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-211: not exercised, probe matched nothing
OPT-212: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-216: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
