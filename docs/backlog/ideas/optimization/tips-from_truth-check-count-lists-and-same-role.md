# Tips from the run of `truth-check-count-lists-and-same-role.md`

**Status:** IDEA, 2026-12-28

## Problem

One phase, one owner (`aa012602`), no subagents: 30 minutes, $3.55, 1.1M weighted tokens. The effort (`high`) fitted.

Tokens:

1. **The worktree's `AGENTS.md` loaded a second time (about 50k weighted, high confidence on the cause, medium on the size).** The owner's first Read under the run worktree (call 8) added the whole file, about 11k tokens, which it carried to its end. It should cost nothing: the owner already had the main checkout's copy.

Time:

2. **The scoped check waited for a baseline that had waited for another story's (about 4.5 to 9 critical-path minutes; high confidence on the wait, medium on the saving).**
   - The start baseline (call 5) asked for the heavy slot at 01:24:04, 1.5 s after the baseline of `parser-follow-ups-2026-12-28`. It waited 9.0 minutes, then ran for 8.6, to 01:41:43.
   - The code and its tests were ready at 01:33:55. `verify -- --wait` (call 32) then held the owner until 01:43:05, and the scoped check ran after it (call 33, 115 s of its own). The owner made no other call meanwhile.
   - Without the slot wait the owner would have gone on about 9 minutes sooner. The full truth check of call 17 ran until 01:45:48, though, and the closing one needed its answers, so the run might have ended only about 4.5 minutes sooner.

Not findings:

- The 21 minutes of the first full truth check (call 17), which the phase report names. The story's Definition of Done needs the full check, the worktree held no answers of it, and the edits left the answers valid. Started early, it ran beside the work, and the closing run took about 1 minute.
- The search for old truth-check logs (calls 7, 9 and 10), about 35k weighted, under the bar.

## Sketch

1. **Keep the worktree's `AGENTS.md` out** (for Problem 1). The fix is the one the ledger holds under this key. Confidence: medium.
   - **Tier:** opportunity: worktree-agents-md-reloaded, about 50k weighted tokens per run of one owner
2. **A scoped check that does not wait for the baseline** (for Problem 2). The ledger holds this fix under the key: `verify -- --changed` runs its jobs beside the snapshot baseline, passes when it finds no error, and waits for the baseline only to compare errors (`scripts/verify.ts`). This run is a case for it: the scoped check passed with 0 errors, so it had nothing to compare. `engine-diff` would still have waited for the slot, which the baseline held to 01:41:43. Confidence: medium on the fit, low on the memory the two take together.
   - **Tier:** opportunity: heavy-slot-wait, about 4.5 critical-path minutes per run

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 10 heredoc calls, none hung
OPT-152: not exercised, the pack has no *Machine stops* section, and the 9.0-minute wait was another story's baseline (`heavy-runs.jsonl`)
OPT-154: no effect, the last commit added an idea file, and the owner ran the scoped check with no `--lints` first: call 40 failed only on `lint anchors` (45 s), and call 41 ran it again (60 s); C1 added no file, and its scoped check passed
OPT-161: not exercised, the recording step (call 32) named no failing test, and the full `verify` passed
OPT-195: not exercised, a script chose the 5,574 sentences and the solver was asked about them at once; no list was sorted by hand
OPT-223: helped, the owner checked its chosen sentences with `--sentences` (5,574 of them in 65 s in call 19) and wrote no pair runner; the closing full run still found all its answers kept
OPT-229: not exercised, the solver was not changed; the count was, from the quoted pages
OPT-245: not exercised, the owner recorded the changed test (call 32) before the scoped check, which gave no warning
OPT-261: not exercised, `engine-diff` (call 34) showed 0 differences, and nothing was taken back
OPT-285: not exercised, no shared function was made to refuse more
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
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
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
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-276: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-283: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
OPT-288: not exercised, probe matched nothing
OPT-289: not exercised, probe matched nothing
OPT-290: not exercised, probe matched nothing
OPT-291: not exercised, probe matched nothing
OPT-292: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
