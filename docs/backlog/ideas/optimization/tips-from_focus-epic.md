# Tips from focus-epic

**Status:** IDEA, 2026-12-19 (retro of `focus-epic.md`)

**Related:** `scripts/hooks/procedure-at-edit.mjs` (`WARNINGS`), `scripts/hooks/context-threshold.mjs` (`chainDue`)

One session (`c5ff2f16`, session build, 34 min, 3.84M weighted, $9.33 recorded) wrote the story, then built it in five clusters at 110k to 304k context. Every turn after about call 30 cost 25k to 40k weighted tokens, so each extra turn was what made the waste. No time cause reached 5 minutes: the three gaps over 2 minutes were the user answering the story's questions (calls 5 to 6), a scoped verify (127 to 128) and the one full verify (135 to 136).

## Problem

1. **One-lookup chains after the session's only `lookup-chain` fire (about 150k weighted).** The nudge fired once, at call 14 at 101k context, while the story was still being written. After that, three flagged chains ran at 178k to 286k context: calls 46 to 49 (71k), 112 to 114 (60k) and 122 to 125 (92k), 223k in all. Batched, they would have cost about 75k. The same runs of one-lookup turns at high context, with no `Explore` subagent, also filled calls 79 to 83 and 102 to 107. In a main session the nudge is spent before the context grows to where a turn costs 30k. Earlier retros found the same shape after an early fire: `lean-tests-trim-workflow` (150k), `lean-tests-recorded-git` (111k) and `token-report-story-sessions` (163k).

## Sketch

1. **Hold the main-session `lookup-chain` fire until the context is large.** In `chainDue` (`scripts/hooks/context-threshold.mjs`), a main session with no phase-owner threshold (an interactive session or a session build) counts chains only once its context passes 150k (`contextTokens`, already imported). It still fires once per session, so it stays an advisory nudge that fires at most once per agent. Phase owners keep their current trigger. A test feeds a 3-turn chain at 100k (no fire) and at 160k (fire). Confidence: medium.
   **Tier:** needs-user: changes the trigger of the `lookup-chain` nudge, the hook of the `regressed` OPT-065, which waits on the user's call (the `worker-lookup-chains` opportunity says so)
   **Probe:** `hook lookup-chain`

## Open questions

- **Threshold for sketch 1.** Use 150k, as `session-builds.md` *No hand-off* already does, or the runner's `contextThreshold`. **Recommendation:** 150k, one number across the page and the hook (medium).
