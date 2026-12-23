# Tips from wizard-quest-models

**Status:** IDEA, 2026-12-23 (retro of `wizard-quest-models.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [token-report-story.ts](../../../../scripts/lib/token-report-story.ts)

One phase, one phase owner (`4aed8eb6`), no subagents: 41 tool calls, 29 API calls, 1.80M weighted, $6.22, 143 min, of which the machine was awake for about 23. The story's effort (`high`) fitted: the epic settled the design, and the owner chose how to build it.

## Problem

Time:

2. **The machine was suspended during the final full verify** (P1, call 39, 10:22:53 to 12:29:49): **about 120 critical-path minutes and about 470k weighted.** The pack books it as 123.6 min of heavy-lock wait, which it mostly was not.
   - `tmp/state/machine-load.jsonl` samples every 31 s, but has none from 10:25:45 to 12:25:34. The next sample's `intervalS` is 7189.3, so the same sampler process went on after the gap: it was frozen, not restarted.
   - Without those 119.8 min, the wait for the slot was about 3.8 min, behind the start baseline of `store-packs`, whose own logged run of 7451 s holds the same gap. The build then ran 195 s. The call should have taken about 7 min.
   - The prompt cache (1 hour) expired meanwhile, so call 40 wrote 251k of context again: 504k, against about 30k for the calls beside it.
   - The log shows two more such gaps since 2026-12-20 (29.8 min with a story under way, 180.4 min with none). Longer gaps where the sampler restarted are not counted, since they do not show a suspend.
   - What suspended the machine is unknown: the host's idle sleep, or the user. If the user did it, nothing here was avoidable.
   - The owner could not see the cause: `verify` printed only `7615s`, its log has no wait line, and the phase report says the cause was not found.

## Sketch

2. **Keep the host awake while a queue runs.** Either the user turns off the host's idle sleep for queue hours, or `scripts/run-queue.ts` holds a wake lock on the host while a story is under way. From WSL that means a Windows helper process, which is untested here. Confidence: low, since what suspended the machine is unknown.
   **Tier:** `needs-user: a host power setting, or the runner's machinery`
3. **Name a suspend where the time is reported.** In `phaseLines` (`scripts/lib/token-report-story.ts`), read the load samples (`readSamples`, `scripts/lib/machine-load.ts`). For each sample inside the phase whose `intervalS` is over 5 min, add `machine suspended N min` to the phase's line, and take the overlap out of its heavy-lock wait. A sample with no `intervalS` follows a sampler restart and does not count. This saves no run time; it stops a retro from proposing lock fixes for a sleep. Confidence: high on the signal, medium on the shape.
   **Tier:** `needs-user: it changes the standing Phases output and its lock figure, not a new flag`

## Open questions

1. How should the machine be kept awake?
   - (a) a host power setting, made once by the user
   - (b) a wake lock the queue holds only while it runs

   **Recommendation:** (a), low: it needs no code, and it would show whether idle sleep was the cause.
