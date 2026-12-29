# Tips from claims-not-follow

**Status:** IDEA, 2026-12-27 (retro of `claims-not-follow.md`).
**Related:** [the phase owner](../../../../.claude/agents/phase-owner.md), [the edit-time hook](../../../../.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs)

Two phases, two researchers: 4.1M weighted tokens, $12.70, 83 minutes. The effort (`xhigh`) fitted: a claim that something does not follow also holds when the solver fails to read the question, so a wrong guard would pass every check. The story ran its forecast of 2 phases. Savings are estimates.

## Problem

Time finding:

2. **P2 timed variants that could not change its design** (high confidence on the cause, medium on the saving). About 10 of the 26 minutes from 07:57 to 08:24, all on the critical path, and up to about 110k weighted tokens (calls 24, 26, 28 and 31, some of which also read code it needed).
   - **A heap cap, about 4.7 minutes.** Call 19 took a heap profile (26 s). Call 21 swept `--max-old-space-size` over four values, and calls 24 and 26 slept 100 s and 150 s for it. The cap saved about 10% and ran out of memory at 700 MB, so it was dropped. No build had yet shown that memory was a problem: the one build that judged the change (call 63, 173 s) came 34 minutes after the profile, and passed.
   - **Rounds already answered, about 5.4 minutes.** Call 30 had shown that the solver's claims take as long in a warm process as in a cold one (42.6, 40.4 and 47.5 s). Call 31 (7.2 minutes) ran the same two warm solver rounds again with the lookahead seed (2.1 minutes), then all of call 30's rounds again without it (3.3 minutes).
   - The rest paid: the cost of each claim (call 18), the split by stage (call 29), the CPU profile (call 32) and the trial of handing a part its words (call 34, 1,017 to 655 MB) gave C4 its design.

Not findings:

- the second reader round of P1, which *Who compares* asks for once claims change
- the 5.7 minutes the baseline waited for the heavy lock, since P1 mapped meanwhile, and the 27 s its full `verify` waited
- the solver timed again in calls 53 to 56 (about 2.7 minutes), after P2's own tests and another story's had blurred the first figures
- the build stopped for its old `--jobs 2` row, which cost about 30 s
- the test that listed the repo root, rewritten in about 80 s

## Sketch

2. **For finding 2, the heap cap:** apply OPT-240, whose trigger this run met. Its sentence for `.claude/agents/phase-owner.md` should name what to hold back, a sweep of memory flags or limits, and leave out profiles of where the time goes, since the CPU profile here led to the design. It goes in as OPT-240, not as a second entry.
   - **Confidence:** medium, on two runs
   - **Tier:** `needs-user: a warning in runner/src/hooks/procedure-at-edit.mjs, on a command with one of the two memory flags, can carry it, so the sentence in the agent file fails the carrier rule: choose the warning or the sentence`
   - **Probe:** `phase-owner: bash /--max-semi-space-size|--max-old-space-size|--heap-prof/`
3. **For finding 2, the repeated rounds:** in `.claude/agents/phase-owner.md`, beside the rule on running a one-off script on a few cases: when a timing runs again with one thing changed, leave out each round and variant that the last run already settled.
   - **Confidence:** medium-low, on one run
   - **Tier:** `deferred: a later retro finds another owner that spent 3 minutes or more on timing rounds an earlier run had settled`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/\S*(?:twice|bench|time|cost)\S*\.(?:ts|mjs|sh)/`

## Open questions

- **Should OPT-240 and OPT-258 be one rule?** OPT-258 has the owner time the job's command before any whole build. (a) One rule: time the plain change's command, fix a design fault it shows, build, and tune memory settings only when the build misses its target. (b) OPT-240 alone. **Recommendation:** (b) now, since this run did not meet OPT-258's trigger, worded so that (a) can be added to it (medium confidence).
