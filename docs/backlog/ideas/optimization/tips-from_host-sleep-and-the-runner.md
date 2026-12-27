# Tips from host-sleep-and-the-runner

**Status:** IDEA, 2026-12-27 (retro of `host-sleep-and-the-runner.md`).
**Related:** [the optimization ledger](../../../meta/optimization-ledger.md), [`scripts/run-queue.ts`](../../../../scripts/run-queue.ts), [`scripts/lib/runner-status.ts`](../../../../scripts/lib/runner-status.ts)

One phase, one owner (`a2c33a5b`), no subagents: 1.18M weighted tokens, $3.82, 15 minutes. The effort (`xhigh`) fitted: the story changed runner machinery.

## Problem

1. **The owner read the runner's code in wide slices while mapping** (P1 calls 5, 10, 11, 14, 21, 24, 25, 28 and 29, all before the preflight commit): about 154k of carry, **about 60k weighted avoidable** (high confidence on the cause, low on the amount). About 95k would have done.
   - The least used were `run-queue.ts` 1166 to 1290 (in call 14, 19k), the outline of the whole of `run-queue.ts` beside 134 of its lines (call 10, 27k), the outline of `runner-status.ts` beside 146 of its lines (call 11, 22k), 95 lines of `runner-lock.ts` (in call 28, 11k), and `mem-guard-log.ts` to line 140, which the story did not change (in call 29, 8k).
   - The cluster it then sized (call 31) held about 24k tokens of files, but the context stood at 183k when the map was committed (call 36). Every later call carried it.
   - The owner's *Inefficient* line names the same cost, and puts much of it on procedure sections and long doc lines. The procedure prints (calls 1, 2, 23 and part of 41) were the rules for its steps, so they are not counted here.

Below the threshold:

- Calls 33 and 34 looked into the `parallel` advice, which the story does not change, to write one follow-up item: about 17k of carry.
- The one gap over 2 minutes (5.4 min, call 49) was the full `verify`, which ran once and passed.

## Sketch

1. **For finding 1:** no new fix. It is one more run for the open opportunity, whose fix (a read hook that answers a long read of a code file before the preflight commit with its outline) is still undecided. `phase-owner.md` already says to map with `grep` and `outline`, so another sentence would not help.
   - **Confidence:** low
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 60k weighted tokens per run

## Open questions

None.

## Ledger watch

OPT-051: not exercised, about 12 heredoc calls by the owner, none hung or ran to its timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires (call 48 was sent to the background on purpose)
OPT-060: not exercised, no follow-ups refill; the owner read `follow-ups.md` to settle one item and add one
OPT-152: not exercised, the pack has no *Machine stops* section, and the heavy lock was waited on for 0 minutes; this story changed the section's code (`scripts/lib/machine-stops.ts`), so a restart of the runner now shows as a stop too
OPT-154: no effect, the owner ran `--changed --lints` (call 47, 60 s) and it passed, so it caught nothing; both clusters were committed on that pass and on named tests (calls 42 and 43) with no full scoped check, and the full `verify` then passed
OPT-161: not exercised, trigger not met: `test-doc-reads -- --write` (call 44) was followed by a full `verify` that passed
OPT-195: not exercised, trigger not met: no list of examples to sort; the probe matched a scratch script that printed the gaps between load samples
OPT-228: not exercised, trigger not met: the cluster was sized at 77k with 117k left (call 31, its new module and test not listed), and the context grew by about 57k, to 242k of 300k
OPT-245: not exercised, the owner recorded its six changed tests (call 44) before its `--changed --lints` run, and ran no full scoped check
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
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
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-256: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
