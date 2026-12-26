# Tips from plan-files

**Status:** IDEA, 2026-12-26 (retro of `plan-files.md`).

One phase, no leaves: 1.51M weighted tokens, $4.68, 21 minutes. The effort (`high`) fitted: the epic had settled the design, and the owner chose only how to build it. No time cause reached 5 minutes: the longest gap, 5.3 minutes, was the one full `verify`, which passed.

## Problem

1. **The owner read code wider than it used before its first edit** (P1, calls 15 to 30; high confidence on the cause, medium on the figure): **about 80k weighted avoidable**. The reads below carried about 160k; outlines and the declarations it used would have cost about 80k. The context stood at 206k when C1's first edit began (call 33).
   - **Never edited, about 100k:** `src/plan/driver.ts` lines 134 to 585 (call 17, 33k); `terms.ts`, `described.ts` and `query.ts` whole (most of call 18, 27k); `foresee.ts` lines 1 to 330 (call 25, 19k); the first 110 lines of two test files (call 15, 16k); `sites.ts` and `values.ts` whole (part of call 21, 21k).
   - **Edited in part, about 60k:** `src/generic-ui/host.ts`, read nearly whole in slices over calls 16, 23, 27 and 30. C1 changed 93 lines of it and C2 one.
   - The owner had already printed the outlines of `driver.ts` and `host.ts` (call 11), so the outline alone did not narrow the reads. Its own *Inefficient* line names the same cause.

Below the threshold: the missing `xstate` package cost about two turns and a minute (calls 34 to 37). `docs/backlog/follow-ups.md` already lists its repair and the baseline that still holds its 22 errors.

## Sketch

1. **For finding 1:** no new fix. It is the open opportunity, whose fix, a read hook that answers a long read of a code file with its outline, is for the user. This run adds evidence that the hook should count the slices of one file together, and should ask for the line ranges of the declarations needed, since the owner had the outline in hand.
   - **Confidence:** low
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, 80k weighted tokens`

## Open questions

None: the one fix is an opportunity already open.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 16 heredoc calls, none hung or timed out
OPT-060: not exercised, no follow-ups refill: the owner only read a few items (call 28)
OPT-081: not exercised, no phase crashed; the report's *crashed* is about a rehearsal
OPT-083: not exercised, the memory guard stopped no job; the report's *crashed* is about a rehearsal
OPT-152: not exercised, the pack has no *Machine stops* section, and work accounts for each of the 3 long gaps
OPT-154: not exercised, no scoped check failed on a lint job: C1's full scoped check passed at once (call 42, 134 s), and so did C2's `--lints` run (call 53, 59 s)
OPT-161: not exercised, trigger not met: no recording step named a failing test, and the one full `verify` passed (317 s)
OPT-195: not exercised, trigger not met: no list of examples was sorted
OPT-196: not exercised, trigger not met: the owner sent C2's commit (call 54) and the full `verify` (call 55) in one message, but the commit went through
OPT-218: not exercised, trigger not met: the owner printed the summaries of one page (call 23)
OPT-228: not exercised, trigger not met: the phase ended at 278k, under the threshold of 300k
OPT-238: not exercised, no file under `src/parse/` was edited; the probe matched import paths
OPT-243: not exercised, trigger not met: each call that ran a scratch script ended within a minute
OPT-245: not exercised, C1's scoped check (call 42) ran after its test was recorded, and named no test of the change
OPT-247: not exercised, trigger not met: one probe script (call 22), then one try-out per cluster
OPT-251: not exercised, the owner ran `npm-ci.mjs` (call 37) but started no leaf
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
OPT-082: not exercised, probe matched nothing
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
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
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
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
