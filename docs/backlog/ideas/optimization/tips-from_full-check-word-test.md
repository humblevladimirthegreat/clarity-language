# Tips from full-check-word-test

**Status:** IDEA, 2026-12-26 (retro of `full-check-word-test.md`).
**Related:** [the word test](../../../meta/solver.md#word-test), [the forms drill](../../../meta/forms-drill.md#forms-drill)

One phase, no subagents: 1.74M weighted tokens, $5.06, 64 minutes. The effort (`high`) fitted: the design was settled, and the owner chose how to build it. Savings are estimates.

## Problem

Token findings:

1. **The owner wrote and repaired its own build memory sampler** (medium confidence). About 80k weighted tokens and 2.5 critical-path minutes avoidable.
   - The Definition of Done asks for the build's peak before `npm test`, but the memory guard's log gives one peak for the whole job. The owner wrote `sample-build.mjs` (call 21) to follow the guard's readings by stage.
   - It matched no job in the snapshot worktree, so the first build (7.5 minutes, beside other work) gave no split by stage. The owner found the cause and patched it (calls 40 to 43), then ran a second uncached build of 3.3 minutes, the last part of it waited out in calls 46 and 47.
   - It should have cost one flag on the first build.
2. **A fork's memory was tuned before the build was measured** (medium confidence). 63k weighted tokens and 4.5 critical-path minutes, nearly all avoidable.
   - Calls 48 and 49 took a heap profile and swept `--max-semi-space-size` over 12 runs (4.3 minutes, nothing beside them). The resident size stayed at about 0.94 to 1.16 GB at every setting, and nothing from either call was used.
   - What kept the peak down was the job's start order (`after`), which the builds of call 56 measured 7 minutes later. Those builds could have come first, with any tuning beside them.

Time findings:

3. **A 5-second forms drill waited 6.2 minutes for the heavy slot** (high confidence on the cause). 6.2 critical-path minutes.
   - Call 68 ended with `npm run forms -- --drill overlay.mention overlay.attempt --jobs 2`, to try the changed fork pool. Over one job, the drill takes a heavy slot (`holdHeavyLock`, `scripts/forms.ts`), and the baseline of `solver-small-readings` held it. The drill then ran for 4.9 s.
   - It ran in the foreground, and the tests and scoped check of call 69 waited behind it.

Not findings: the baseline's 5.1-minute lock wait, since the owner built the split beside it; the three builds of call 56, since the story named fewer processes as its remedy and the owner had to show why it chose another; and the repeated timings under another story's load, about 4 minutes.

## Sketch

1. **For finding 1:** an opt-in on the memory guard (`scripts/lib/mem-guard.mjs`), such as `MEM_GUARD_SERIES=FILE`, that writes each reading's time and memory to the file, with the largest processes at the peak. The guard already reads the job four times a second, so nothing has to find the job from outside.
   - **Confidence:** medium
   - **Tier:** `opportunity: build-memory-sampler-harness, about 80k weighted tokens and 2.5 critical-path minutes per run that measures a build's memory by stage`
2. **For finding 2:** a sentence in `.claude/agents/phase-owner.md`: when a change is judged by a whole build's time or memory, measure the build with the plain change first, and tune one process only when that build misses its target.
   - **Confidence:** low, on one run
   - **Tier:** `deferred: a later retro finds another owner that tuned one process's memory or speed before it measured the build the change is judged by`
   - **Probe:** `phase-owner: bash /--max-semi-space-size|--max-old-space-size|--heap-prof|--cpu-prof/`
3. **For finding 3:** the wait itself is the known cause of stories sharing one heavy slot.
   - **Confidence:** high
   - **Tier:** `opportunity: heavy-slot-wait, 6.2 critical-path minutes`
4. **Also for finding 3:** in `scripts/forms.ts`, a drill of a few named sets with `--jobs` over 1 takes no heavy slot, and its `--help` says so. A full drill still takes one.
   - **Confidence:** medium
   - **Tier:** `needs-user: it narrows what the shared heavy lock covers, which is none of the unattended kinds`
   - **Probe:** `bash /forms -- --drill \S+.*--jobs/`

## Open questions

- **Which named drills skip the slot (sketch 4)?** Either by `--jobs` (2 at most) or by the number of sets named. **Recommendation:** by `--jobs`, since the number of processes sets the memory (medium confidence; measure two children's peak first).

## Ledger watch

OPT-051: harm, by its **Harm:** line: 1 `deny-stdin-read` fire (call 65) on `sed -n … $f`, where the same command had just set `f` to a file that exists, so it would not have blocked; the edit was sent again in call 66 (29k); 0 `diagnose-background` fires, and no heredoc call hung
OPT-060: not exercised, no follow-ups refill: the owner only read the file and removed one item it had fixed
OPT-101: not exercised, no parked handoff
OPT-152: not exercised, no *Machine stops* section, and the two long lock waits (5.1 and 6.2 min) were other stories' baselines
OPT-154: not exercised, no scoped check failed on lint: the one full scoped check (call 69) passed the first time without `--lints` before it, and the later `--lints` run (call 71) met no finding
OPT-161: not exercised, trigger not met: no recording step named a failing test, and the one full `verify` passed
OPT-190: not exercised, trigger not met: the matched scripts measured memory and the word test's time, not new solver code on growing logs
OPT-195: not exercised, trigger not met: no list was sorted by hand
OPT-203: not exercised, no recorded job failed
OPT-228: not exercised, trigger not met: the cluster was sized at about 30k and grew the context by 112k, which ended at 246k, under the 300k threshold
OPT-236: not exercised, no full `solver-laws`, `truth-check` or `claims -- --solver` run: the matches are file names and text in edits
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
OPT-229: not exercised, probe matched nothing
OPT-230: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-235: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
