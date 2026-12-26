# Tips from claims-solver-in-shares

**Status:** IDEA, 2026-12-26 (retro of `claims-solver-in-shares.md`).
**Related:** [the phase owner](../../../../.claude/agents/phase-owner.md), [the build's job table](../../../../scripts/lib/build-jobs.ts)

One phase, no subagents: 0.92M weighted tokens, $2.92, 64 minutes. The effort (`high`) fitted: the story settled the design and left the owner the split, the bound and the number of processes to choose. No token cause reached 50k.

## Problem

Time finding:

1. **Whole builds measured a split that was then replaced** (high confidence on the cause, medium on the saving). 13.2 critical-path minutes, of which 8 to 13 were avoidable.
   - Calls 32 to 34 (23:00 to 23:13) ran four uncached builds, with 1, 2, 3 and 2 processes, on the split the story asked for: every share in a fork, the parent waiting. Call 35 then had the parent try the first share itself, and calls 37 and 38 ran four builds again in 9.1 minutes.
   - The command's own timings, all in by 23:00 (calls 26 to 31), already showed the split was costly: two processes used 149.8 and 206.7 s of user CPU against 117.3 s for one, and 3.6 GB against 1.4 GB. The owner put the first run down to another story's load and went on to the builds.
   - After the change, one run at each count (call 36, 3.9 minutes) showed 57 s and 2.7 GB for two processes, against 80 s and 3.7 GB.
   - It should have cost the four builds of calls 37 and 38 alone. The low end of the saving keeps the one-process build of call 32 (about 5 minutes), which does not depend on the split.

Not findings: the 10.5-minute wait of call 30 and the 6.8 minutes of call 39, since the next step needed their figures (the second pass of call 39, about 3.3 minutes, repeated the first within 0.3 s, but is under the threshold); the final comparisons of call 42 (5.3 minutes), which the Definition of Done asks for; and the missing `/usr/bin/time`, which cost seconds.

## Sketch

1. **For finding 1:** a sentence in `.claude/agents/phase-owner.md` (**Harness**, beside the rule on trying a one-off script on a few cases): when a change to one build job is judged by whole builds, first time the job's command alone and settle its design from the time, CPU and memory; when its CPU or memory grows far more than expected, find out why before the first build. No hook can tell a build that measures from one that checks, so no earlier carrier holds it.
   - **Confidence:** medium-low, on one run
   - **Tier:** `deferred: a later retro finds another owner that ran whole builds to measure a design it then replaced, when the command's own timings had already shown the cost`
   - **Probe:** `phase-owner: bash /BUILD_SKIP_TEST=1/`

## Open questions

- **Does this clash with the deferred fix from `full-check-word-test`,** which has the owner measure the build before it tunes one process's memory? **Recommendation:** no; write them as one rule if both are applied: time the plain change's command alone, fix a design fault it shows, then build, and tune memory settings only when the build misses its target (medium confidence).

## Ledger watch

OPT-051: helped, 1 `deny-stdin-read` fire (call 28) on an unquoted `cat $o` beside a heredoc, which would have waited on stdin when empty; the owner resent it corrected 4 s later (call 29); 0 `diagnose-background` fires, and no heredoc call hung
OPT-101: not exercised, no parked handoff; the matches are a look at an earlier story's handoff commits (call 11) and a read of the memory guard's log (call 27)
OPT-152: not exercised, no *Machine stops* section, and running commands explain the long gaps; the heavy lock waited 1.7 min in all
OPT-154: not exercised, no full scoped check ran: the one `--changed --lints` (call 48, 26 s, passed) checked the idea file after the full `verify` had passed
OPT-161: not exercised, trigger not met: the recording step (call 41) named no failing test, and the full `verify` passed (226 s)
OPT-190: not exercised, call 39 timed the claims from 2 up to 24, each run under 24 s, and none was too slow to go on
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand
OPT-203: not exercised, both `build-job-reads -- --write` calls (40 and 41) recorded their jobs with no failure
OPT-236: not exercised, the claims run was the thing being timed; no `solver-laws` or `truth-check` ran beside it, and the solver did not change
OPT-243: helped, 1 fire (call 23, a 2.7 min foreground wait); the next long run (call 26) went to the background while the owner wrote the build script (calls 27 to 29), and the later foreground waits had no other work beside them; the owner had sent runs to the background before the fire too, so the saving is small
OPT-245: not exercised, the owner recorded its two changed tests (call 41), and no full scoped check ran to warn of them
OPT-249: not exercised, the build passed; the match is a grep of its log for job times (call 46)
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
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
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
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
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
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
