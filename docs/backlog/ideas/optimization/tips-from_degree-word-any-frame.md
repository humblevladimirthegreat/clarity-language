# Tips from the run of `degree-word-any-frame.md`

**Status:** IDEA, 2026-12-26

**Related:** [`outline.ts`](../../../../scripts/outline.ts)

The run took two phases with no subagents, as its size said: $9.05, 2.9M weighted tokens, 70 minutes. The effort (`xhigh`) fitted: a solver row and an open reading, where a mistake passes most checks unseen. All savings below are estimates, and the two token findings count different calls.

## Problem

Token findings:

1. **P1 read cluster C3's code to map it, and P2 read it again: about 65k avoidable** (medium confidence on the cause, low on the amount). Before its preflight commit P1 read 300 lines of `translate-conditions.ts` (call 18), 200 of `translate-helpers.ts` (call 20) and 140 of `translate-reading.ts` (call 29), about 51k of carry. It edited only `translate-helpers.ts`. P2 read all three again (calls 5, 8 and 12), and read `translate-reading.ts`, `translate-steps.ts` and `translate-dropped.ts` in long ranges (calls 12 and 13, 52k) for small edits to the first two. Outlines and the functions named in the handoff would have cost about 35k in all. `phase-owner.md` already says to size a cluster you may not finish from `grep` and `outline --cluster` alone.
2. **P1's wide greps while mapping: about 55k avoidable** (medium confidence on the cause, low on the amount). Five searches carried about 93k: a saved grep output read back (call 8), *because* and *reach* over the translator and solver (17), `mayOver`, `partly` and `"degree"` (22), `unread` and `.details` over `src` and `scripts` (27), and `frames` in five modules (31). Hits counted per file first, then the files that matter, would have cost about 35k.

No time finding. The full `verify` of P2 waited 4.7 minutes for another story's build, which is under the bar. P1's 5.1-minute wait was its start baseline, beside the mapping. The scoped check of P2's last cluster (5.3 minutes) is what the rule asks for before an `engine-diff`.

## Sketch

1. **Answer a long read of a code file before the preflight commit with its outline**, as the open opportunity already describes. This run adds one point: the handoff gave C3's line ranges, and P2 still read past them. Confidence: low on the shape.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 65k weighted tokens
2. **Group a long grep's hits by file with counts**, as the open opportunity already describes. Confidence: low on the shape.
   - **Tier:** opportunity: wide-greps-while-mapping, about 55k weighted tokens

## Open questions

None: both causes are open in the ledger, with their shapes.

## Ledger watch

OPT-051: helped, about 30 heredoc calls by the two owners and none hung; the 1 `diagnose-background` fire (P2 call 56, the full `verify` past its 600 s) named the pid, and the owner waited on it in one bounded call (57) with no second copy; 0 `deny-stdin-read` fires
OPT-107: not exercised, no wave of leaves ran; the match is a grep that names `TABLE_ROWS` (P1 call 63)
OPT-152: not exercised, the pack has no *Machine stops* section, and the longest gaps (11.0 and 8.1 min) are the two full `verify` runs
OPT-153: not exercised, no foreign-word fence was written; the match is one passing `lint-md-balance.mjs` run (P2 call 43)
OPT-154: no effect, C3 edited docs and P2 ran its scoped check (call 49, 318 s) with no `--changed --lints` before it, only several lints by name (call 43); it passed first time, so no lint failure cost a test run
OPT-161: not exercised, no recording step named a failing test (P1 calls 47 and 58, P2 call 43)
OPT-195: not exercised, no list was sorted by hand; the matches are edit scripts under `tmp/scratch/`
OPT-207: helped, the warning came once in each phase (P1 call 51, P2 call 37); P2 then joined its test, row check and scoped `verify` with `&&` (call 49), and no long check ran on past a failed one; P1 call 66 still piped a named test, which passed
OPT-209: not exercised, trigger not met: P1 call 66 joined a commit to a piped `npm test`, and the test had passed (4 of 4)
OPT-218: not exercised, trigger not met: each `--summaries` call named one or two pages
OPT-228: not exercised, trigger not met: P1 sized its clusters (call 32) and ended at 296k, under the 300k threshold, with C3 handed off unstarted
OPT-236: helped, the warning came at P2 call 37, and the sweep and the claims with the word test then ran as two background calls (39 and 40) beside the tests, lints and truth check (calls 41 to 44), all read before the full `verify`; an engine edit after they ended (call 48) was followed by no second sweep, claims or truth check
OPT-243: not exercised, 0 `nudge-scratch-wait` fires; the matched scripts are edits that ended in seconds
OPT-245: not exercised, no test of the change lacked a current record; the scoped check of P2 named 2 unrecorded files that are not the story's
OPT-254: not exercised, no render named a cite, and no `verify` failed on one
OPT-255: helped, P1 ran the accounting test (call 46) and P2 the word test and the accounting test (calls 40 and 41) before their scoped checks, and both checks and both full `verify` runs passed first time
OPT-256: not exercised, trigger not met: P2 ran the truth check only with `--rows` and before its full `verify` (call 44)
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
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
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
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
