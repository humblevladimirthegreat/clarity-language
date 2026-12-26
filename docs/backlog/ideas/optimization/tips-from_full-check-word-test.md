# Tips from full-check-word-test

**Status:** IDEA, 2026-12-26 (retro of `full-check-word-test.md`).
**Related:** [the word test](../../../meta/solver.md#word-test), [the forms drill](../../../meta/forms-drill.md#forms-drill)

One phase, no subagents: 1.74M weighted tokens, $5.06, 64 minutes. The effort (`high`) fitted: the design was settled, and the owner chose how to build it. Savings are estimates.

## Problem

Token finding:

2. **A fork's memory was tuned before the build was measured** (medium confidence). 63k weighted tokens and 4.5 critical-path minutes, nearly all avoidable.
   - Calls 48 and 49 took a heap profile and swept `--max-semi-space-size` over 12 runs (4.3 minutes, nothing beside them). The resident size stayed at about 0.94 to 1.16 GB at every setting, and nothing from either call was used.
   - What kept the peak down was the job's start order (`after`), which the builds of call 56 measured 7 minutes later. Those builds could have come first, with any tuning beside them.

Time finding:

3. **A 5-second forms drill waited 6.2 minutes for the heavy slot** (high confidence on the cause). 6.2 critical-path minutes.
   - Call 68 ended with `npm run forms -- --drill overlay.mention overlay.attempt --jobs 2`, to try the changed fork pool. Over one job, the drill takes a heavy slot (`holdHeavyLock`, `scripts/forms.ts`), and the baseline of `solver-small-readings` held it. The drill then ran for 4.9 s.
   - It ran in the foreground, and the tests and scoped check of call 69 waited behind it.

Not findings: the baseline's 5.1-minute lock wait, since the owner built the split beside it; the three builds of call 56, since the story named fewer processes as its remedy and the owner had to show why it chose another; and the repeated timings under another story's load, about 4 minutes.

## Sketch

2. **For finding 2:** a sentence in `.claude/agents/phase-owner.md`: when a change is judged by a whole build's time or memory, measure the build with the plain change first, and tune one process only when that build misses its target.
   - **Confidence:** low, on one run
   - **Tier:** `deferred: a later retro finds another owner that tuned one process's memory or speed before it measured the build the change is judged by`
   - **Probe:** `phase-owner: bash /--max-semi-space-size|--max-old-space-size|--heap-prof|--cpu-prof/`
4. **For finding 3:** in `scripts/forms.ts`, a drill of a few named sets with `--jobs` over 1 takes no heavy slot, and its `--help` says so. A full drill still takes one.
   - **Confidence:** medium
   - **Tier:** `needs-user: it narrows what the shared heavy lock covers, which is none of the unattended kinds`
   - **Probe:** `bash /forms -- --drill \S+.*--jobs/`

## Open questions

- **Which named drills skip the slot (sketch 4)?** Either by `--jobs` (2 at most) or by the number of sets named. **Recommendation:** by `--jobs`, since the number of processes sets the memory (medium confidence; measure two children's peak first).
