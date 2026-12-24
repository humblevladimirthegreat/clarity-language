# Tips from optimization-refill-2026-12-23-2

**Status:** IDEA, 2026-12-24 (retro of `optimization-refill-2026-12-23-2.md`).
**Related:** [researcher.md](../../../../.claude/agents/researcher.md), [leaves and specialists](../../../meta/procedures/conducting.md#running-with-subagents)

One phase (`ef292dda`), four scouts at once, then an audit (`dd594dcb`): 4.6M weighted, $16.71, 115 min and 20 min. S2, the lookup scout (`af634a8e`), was 1.90M of it and 108 of the phase's 115 critical-path minutes. The other scouts were done after 8 to 33 minutes. The story's effort (`high`) fitted: the owner ranked candidates and wrote specs under a settled procedure.

## Problem

Tokens:

1. **Benchmark turns that outlived the 5-minute prompt cache** (P1, two researchers): **about 1.1M weighted avoidable** (medium confidence).
   - S2 rewrote its context at calls 12, 14, 23, 24, 36, 38, 41, 44 and 46, after turns of 5.4 to 13.6 minutes: 1.05M tokens written again, each API call costing 75k to 208k where a cached one cost about 12k to 30k.
   - S1 (`acd261a0`) did so at calls 12 and 34: 150k tokens written again.
   - The rewrites cost about 1.39M more than cache reads would have. Turns kept under about 4 minutes would need perhaps 10 to 15 more calls, about 0.2M to 0.3M.
   - Several of these turns held two Bash calls, which ran one after the other: calls 12 and 13 took 4.2 and 5.8 minutes, calls 44 and 45 took 10.1 and 3.3. So one long check per Bash call, which `guard-long-output.mjs` asks for, does not keep a turn short. That hook also knows only the named npm checks, not a scratch `bench.sh`.

Time:

2. **Whole-run timing used where it could not resolve the gain** (P1, S2 calls 12, 13, 22, 23, 35 to 37 and 44 to 46, about 60 minutes of runs): **about 45 critical-path minutes avoidable** (medium-low confidence, since how many rounds were needed is a judgment).
   - The brief asked for at least three whole runs before and after, and set the bar at about 1 s of CPU. `round-trip.ts --variants` takes about 48 s of user CPU when the machine is quiet, and the same unpatched code took 46 to 85 s under load. S2 therefore repeated pairs: the `leaf-front` prototype got five mixed pairs (call 23) and later three more.
   - Call and time counts settled `hook-compound-hook-list` in the end, as S2's report says. One quiet round with all prototypes in (call 43, 6 minutes) gave clean before and after figures for three commands.
   - Counts and a CPU profile per candidate, then one or two paired rounds at the end, would have cost about 15 minutes of runs.
   - The owner waited 108 minutes, so its 1-hour cache expired too: call 21 cost 202k, about 185k over a cached call. That is not in the totals, since a wait 45 minutes shorter would still be close to an hour.

## Sketch

1. **Tell a subagent once when a turn has outlived its cache.** In `scripts/hooks/count-calls.mjs` (PostToolUse, already run for `worker`, `checkpoint-writer`, `style-editor` and `researcher`), compare the time now with the timestamp of the latest assistant entry in the transcript tail it reads. At 5 minutes or more, add one line of context, once per agent, logged as `long-turn`: *This turn ran N minutes, past your 5-minute prompt cache, so your next call writes your whole context again. Bash calls in one message run one after another: keep the runs of one message under about 4 minutes in all, and split a benchmark loop over several turns.* It never denies. Do not fire for a wait the agent cannot split: a single `npm run` or `npm test` check. Add cases to `scripts/hooks/count-calls.test.ts`.
   - It would have fired in S2 after calls 10 and 11, before eight of the nine rewrites.
   - **Confidence:** medium. The transcript shows the cause plainly; whether agents then split their loops is untested.
   - **Tier:** unattended
   - **Probe:** `hook long-turn`

2. **Have scouts prove a small gain by count and profile, and time whole runs once.** In `docs/backlog/epics/optimization.md`, `## Refill`, lenses S1 and S2: for a candidate whose expected gain is under about 10% of the command's run, the evidence is the call count, the time inside the function old and new, and a CPU profile. Whole runs are timed once, at the end, with all prototypes in, at most three pairs a command; a pair that load disturbed is not repeated more than once. A candidate that still cannot be told from noise is reported as such.
   - **Confidence:** medium.
   - **Tier:** needs-user: it changes a standing epic's spec, and what evidence an `auto` story rests on

## Open questions

1. **Should `researcher` get the 1-hour cache instead of, or beside, sketch 1?**
   - (a) No: keep the 5-minute cache and use the nudge.
   - (b) Yes: `experimental.cacheTtl: 1h` in `.claude/agents/researcher.md`. Here it would have saved about 1.0M net, but it raises the price of every cache write from 1.25× to 2×: S3, which never waited 5 minutes, would have cost about 76k more.

   **Recommendation:** (a) (medium confidence). The user settled on 2026-12-16 that leaves keep the 5-minute cache (`runner-session-transport.md`), and most research has no long wait. Look at (b) again if `long-turn` fires and the rewrites go on.

## Ledger watch

- OPT-025: not exercised, the probe matched follow-up text the S4 worker wrote (call 20), not a search of the verify log
- OPT-046: not exercised, the same text match; S4's one scoped verify passed with 0 new keys
- OPT-051: harm, `deny-stdin-read` fired once (S1 call 18) on `grep … $F`, where `$F` came from a `grep -rl` that does find a file (`src/define-cli.mjs`, call 20), so it would not have blocked; it cost one resend of a 2k-character call. `diagnose-background` fired twice (S2 call 44, S3 about call 18), and neither agent ran `ps`; still `regressed`
- OPT-085: not exercised, one `worker` leaf ran, beside three read-only researchers
- OPT-101: not exercised, the phase did not park; the matched `git show` calls read the last refill's handoff
- OPT-131: not exercised, the probe matched proof commands quoted in S4's report; no leaf ran `engine-diff`
- OPT-152: not exercised, no *Machine stops* section; the 108-minute gap was S2 at work
- OPT-153: not exercised, no foreign-word fence was written; the match was S2 profiling the `lint-md-balance` job
- OPT-154: no effect, the owner wrote five story files and ran `verify -- --changed` (call 41) without `--lints` first; it passed at once, so nothing was lost; still `regressed`
- OPT-156: helped, `guard-wait-loop` denied S3's wait by process name, and its next wait was one `until` loop on the task's output file (call 20, 12k)
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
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
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-118: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing
- OPT-121: not exercised, probe matched nothing
- OPT-123: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-126: not exercised, probe matched nothing
- OPT-128: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-130: not exercised, probe matched nothing
- OPT-132: not exercised, probe matched nothing
- OPT-135: not exercised, probe matched nothing
- OPT-136: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-141: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-144: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-150: not exercised, probe matched nothing
- OPT-151: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-161: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-165: not exercised, probe matched nothing
- OPT-169: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-174: not exercised, probe matched nothing
- OPT-175: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
