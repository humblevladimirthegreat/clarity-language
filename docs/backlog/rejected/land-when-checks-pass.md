# Land when the close's checks pass

**Status:** REJECTED, 2026-12-16 (user). Reason: the waste came from one story's wording, not a rule. `rulings-roles-intention.md` is the only story with a `**Phases:**` line, and its phase 1 is the only one of 422 phase reports to hand off with nothing but the landing left. No runner code reads a phase plan (`size` only feeds forecasts), so an owner whose Done items hold already lands. `planning.md#phases` now says a phase plan is a forecast. Skipping the full verify in a landing-only phase was weighed too and dropped, since such phases are that rare. Written by the follow-ups refill `follow-ups-refill-2026-12-16` from a retro's tip on `rulings-roles-intention`.

**Related:** [planning.md#phases](../../../.runner/node_modules/story-runner/docs/planning.md#phases), [conducting.md#a-plan-that-lands](../../../.runner/node_modules/story-runner/docs/conducting.md#a-plan-that-lands)

## Problem

A story may plan its close and landing as a phase of its own. When the phase before it has already passed the close's checks (the full verify, `engine-diff --diff`) and its owner still has context left, the story pays a whole phase start (a fresh owner reading the handoff, the brief, a baseline wait) only to rerun checks that just passed and land.

## Sketch

Add a rule to `planning.md#phases` and `conducting.md#a-plan-that-lands`: an owner whose phase has passed every check the close runs, and has context left, lands the story in that phase, even when the story planned the landing for the next phase. The handoff's Status line names the planned phase it skipped.

## Open questions

1. **May an owner override the story's phase plan?** Today the plan is the story's, and an owner departs from it only through an open decision.
   - (a) Yes, for the landing only, under the rule above.
   - (b) No: a story writer plans fewer landing phases instead (`planning.md#phases` says when a close needs its own phase).
   - (c) Yes, but only when the story marks its landing phase as optional.

   **Recommendation:** (c): the story's writer keeps control of the plan, and the runner's phase count stays what the story says unless the story allows less. Confidence: low.

2. **Does the runner accept a story that lands before its last planned phase?** Its phase reports and the `size` it counts may assume the planned number of phases; this needs a check of the runner's code before the rule is written. No basis to choose yet.
