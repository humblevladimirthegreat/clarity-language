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
