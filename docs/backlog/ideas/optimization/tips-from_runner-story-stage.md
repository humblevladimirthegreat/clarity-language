# Tips from the runner-story-stage run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `runner-story-stage.md` (planning 16:05 to 16:12 UTC, phase 1 16:12 to 16:20, phase 2 16:20 to 16:30, on 2026-12-08).
**Related:** [planning.md](../../../meta/procedures/planning.md), [planner.md](../../../../.claude/agents/planner.md)

## Problem

The run cost about 3.5M weighted tokens ($11.25): the planner 0.7M and its six research units 0.45M, the phase 1 conductor 0.5M and its three workers 0.41M, and the phase 2 conductor 0.5M and its three workers 0.96M. It took 25 minutes: planning 6.8, phase 1 7.9 and phase 2 10.4. No gap between calls in any transcript passed 3.1 minutes, and no worker held up its phase by more than about 1.5 minutes, so no cost qualifies on time.

1. **Two units of one phase each built the cloud `StageInput`, and the two disagreed (about 90k weighted tokens, about 80k of it avoidable; about 0.5 critical-path minutes).** Phase 2's V1 (`scripts/lib/run-story-record.ts`, `cloudLines`) and V2 (`scripts/runner-ui/cloud-view.ts`, `cloudStep`) ran side by side. The plan told each one to build a `StageInput` from the record's `seen` (plan item V1 (3), and the page's views bullet under *Fixed for every unit*). They mapped a parked stop differently: the CLI said `stopped at X` and the page said `parked at X`. Costs:
   - V1 calls 5 and 24 to 25: about 24k on its own builder.
   - Phase 2 conductor calls 26 to 31: about 65k after the merge, finding the mismatch, replacing V1's builder with V2's word and rewriting a test line.

   With one builder there would have been no rework. That builder could be a function in phase 1's new `scripts/lib/story-stage.ts`, which S1 owned, that both phase 2 units import. Both of the plan's checks missed this. The plan check makes sure units share no file, and the phase line says they *need none of each other's output*. Both were true, but the two units still copied one mapping. The phase 2 report's *Inefficient* line names the same cause.

## Sketch

1. **Name one owner for a mapping that two units both need.** In `.claude/agents/planner.md`, *Writing the plan*, add one sentence: when two units of one phase each turn the same input into the same value (a builder, a mapping, a format), the plan names one function for it. That function lives in a unit of an earlier phase, or in a module both import, and the other unit's items say to call it, not to build their own. [planning.md](../../../meta/procedures/planning.md) line 182 (*need none of each other's output*) could take the same clause. Confidence: medium. The fix is cheap, but a planner cannot always see a shared mapping before research.
   **Tier:** deferred: a later retro finds another phase whose units each built the same mapping or format and needed a conductor fix after the merge

## Open questions

- **Where does the rule go?** The options are `planner.md` alone, `planning.md` alone, or both. **Recommendation:** `planner.md` alone (one sentence), since the planner reads it every launch and the plan-check cannot test it. Confidence: medium.
