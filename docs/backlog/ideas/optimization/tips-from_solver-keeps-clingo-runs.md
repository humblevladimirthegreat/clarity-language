# Tips from the run of `solver-keeps-clingo-runs.md`

**Status:** IDEA (2026-12-27)
**Related:** [conducting.md](../../../../.runner/node_modules/story-runner/docs/conducting.md), [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, 28 minutes, 669k weighted tokens, no subagents. The story landed no code: its record would save 37 to 45 s, and a Done item asked for a minute.

## Problem

2. **A full timing run on a probe whose passes shared their processes** (about 6 critical-path minutes and 30k weighted tokens, high confidence). `clingo-best-case.ts` (call 21) asked three times in the same 9 forks. Its small sample already showed a fault: pass C, meant to run Clingo again, made 0 calls, since the map in memory answered. The owner took the full set to be free of this and ran it (call 22, 5.7 minutes). Warm code still spoiled it: pass C was 27 s faster than pass A, against a limit of 60 s. So the owner wrote `clingo-cold.ts` with fresh forks for each pass (call 25) and measured again (call 26, 6.5 minutes). Fresh forks from the start would have cost only the second run.

## Sketch

2. **Time each side in a fresh process.** In `.claude/agents/phase-owner.md`, add a sentence: a probe that compares two timings runs each side in processes of its own, and when its small sample shows a side doing none of the work it should time, the probe is fixed before the full run. Confidence: medium on the wording, low that it comes up again.
   - **Tier:** deferred: a later retro finds another timing run again because its passes shared a process
   - **Probe:** `phase-owner: report /measured again|fresh (?:forks|process)/i`
