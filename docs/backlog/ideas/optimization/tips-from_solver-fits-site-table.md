# Tips from solver-fits-site-table

**Status:** IDEA, 2026-12-26 (retro of `solver-fits-site-table.md`).
**Related:** [the harness diff](../../../meta/procedures/conducting.md#harness-diff), [`scripts/verify.ts`](../../../../scripts/verify.ts), [`scripts/lib/heavy-lock.mjs`](../../../../scripts/lib/heavy-lock.mjs)

One phase, one owner (`1cf4a3f0`), no subagents: 336k weighted tokens, $1.15, 21 minutes. No token cause reached 50k. The effort (`medium`) fitted: the story named each exact change, and a hash and tests decided whether it held.

## Problem

1. **`engine-diff --diff` and the full `verify` queued for the heavy slot one after the other** (P1 calls 19 and 21): **about 3 critical-path minutes avoidable** (high confidence on the wait, medium on the saving). That is under a retro's 5-minute bar; it is listed because it repeats the open opportunity `separate-heavy-tickets`.
   - `engine-diff` waited 82 s and ran 60 s. While it held the slot, `cache-records-fresh` asked for it (01:33:34). The full `verify` asked at 01:35:11, so it waited 202 s behind that build.
   - Under one ticket the second wait would have been near zero, less the 27 s that `round-trip --check` still ran after the diff. The other story's build would have waited longer instead.
   - The baseline's own 125 s wait is left out: the before-and-after `claims --solver --no-cache` runs the Definition of Done asks for lasted as long beside it.

## Sketch

1. **One heavy ticket for the harness diff and the full `verify`**: a `verify` flag that runs `engine-diff --diff` first under the same slot and prints both verdicts, in `scripts/verify.ts`, `scripts/lib/heavy-lock.mjs` and `conducting.md#harness-diff` (low confidence on the shape).
   - **Tier:** opportunity: separate-heavy-tickets, about 3 critical-path minutes per run

## Open questions

- **When does the owner commit?** Here it read the diff's verdict before it committed and started `verify`. One ticket would start the full build before the owner has read the diff. Options: stop the command when the diff reports a difference, or run on and print both. **Recommendation:** stop at a difference, so that no build runs on a change the owner must fix or judge first (medium confidence).

## Ledger watch

- OPT-051: not exercised, 5 heredoc calls by the owner, none hung or ran to its timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
- OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for all 6.8 min of slot waits (125 s, 82 s and 202 s, behind `cache-records-fresh`)
- OPT-195: not exercised, trigger not met: no list of examples was sorted
- OPT-228: not exercised, trigger not met: the context ended at 102k, under the 300k threshold
- OPT-243: no effect, 1 fire (call 15), on a call that ran 1.6 min under a 10 min timeout (an edit, a typecheck, the hash script and one test file) and whose result the next step needed; no scratch script held the owner for 3 minutes
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-065: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-071: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-085: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing
- OPT-121: not exercised, probe matched nothing
- OPT-123: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-130: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-132: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-150: not exercised, probe matched nothing
- OPT-151: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-154: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-161: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-190: not exercised, probe matched nothing
- OPT-196: not exercised, probe matched nothing
- OPT-197: not exercised, probe matched nothing
- OPT-198: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-203: not exercised, probe matched nothing
- OPT-205: not exercised, probe matched nothing
- OPT-206: not exercised, probe matched nothing
- OPT-207: not exercised, probe matched nothing
- OPT-208: not exercised, probe matched nothing
- OPT-209: not exercised, probe matched nothing
- OPT-213: not exercised, probe matched nothing
- OPT-214: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-218: not exercised, probe matched nothing
- OPT-219: not exercised, probe matched nothing
- OPT-221: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-223: not exercised, probe matched nothing
- OPT-224: not exercised, probe matched nothing
- OPT-225: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-227: not exercised, probe matched nothing
- OPT-229: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-232: not exercised, probe matched nothing
- OPT-237: not exercised, probe matched nothing
- OPT-238: not exercised, probe matched nothing
- OPT-239: not exercised, probe matched nothing
- OPT-240: not exercised, probe matched nothing
- OPT-241: not exercised, probe matched nothing
- OPT-242: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-245: not exercised, probe matched nothing
- OPT-246: not exercised, probe matched nothing
- OPT-247: not exercised, probe matched nothing
- OPT-248: not exercised, probe matched nothing
- OPT-249: not exercised, probe matched nothing
- OPT-250: not exercised, probe matched nothing
- OPT-251: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-253: not exercised, probe matched nothing
- OPT-254: not exercised, probe matched nothing
- OPT-255: not exercised, probe matched nothing
- OPT-256: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-258: not exercised, probe matched nothing
