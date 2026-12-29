# Tips from engine-follow-ups-2026-12-28

**Status:** IDEA, 2026-12-28 (retro of `engine-follow-ups-2026-12-28.md`).
**Related:** [quiet verification](../../../../.runner/node_modules/story-runner/docs/conducting.md#quiet-verification), [the edit-time hook](../../../../.runner/node_modules/story-runner/docs/queues.md#the-edit-time-hook)

Three phases, 13 subagents: 18.2M weighted tokens, $55.60, 234 minutes of phases. The effort (`xhigh`) fitted: the story settles readings where a mistake passes unseen, and no phase was redone. Savings are estimates.

## Problem

Time findings:

4. **Both owners with leaves kept a cluster that then waited for the last leaf** (high confidence on the cause, medium on the saving). In a driver worktree the owner goes on only once the slowest leaf of its message has reported.
   - Phase 1 wrote *Meanwhile I'll do C1 myself* (call 27). C1 began 83 minutes later (calls 40 to 63, about 8 minutes). Eight leaves filled the cap, but C1 could have joined C3, which took 28 minutes of the 82.
   - Phase 2 kept C2 beside C4 and C10, and waited 30 minutes. C2 then took about 10 (calls 53 to 71, its scoped check included).
   - About 18 critical-path minutes. `phase-owner.md` and `conducting.md#quiet-verification` already say to start such a cluster as a leaf.
   - The wait also outlived the owner's 1-hour cache: phase 1's call 35 cost 349k, about 320k of it avoidable, though only if the owner makes a call sooner.

Not findings:

- **Phase 3's failed full `verify`.** Its report says that two lints of a few seconds would have shown both failures. `lint fallbacks` would have; `lint form literals` failed on a file that exists only while the site builds, so a round of fixes was needed either way.
- **C9's 82 minutes,** the longest leaf: one hard fault in the plan search.
- **C5's wait for the recall runs:** C9 ran longer.
- **Procedure text in the owners' context:** the hook's sections came to 9k to 10k tokens a phase, about 123k weighted over three. How much of it did not bear on the work was not measured.
- **The approach:** no root-cause idea was written, and the story ran near its size.

## Sketch

5. **For finding 4, the blocked wait itself:** try one phase whose driver-worktree owner starts its leaves with `run_in_background`, works on its own cluster, and waits in foreground Bash calls until the reports are in, never ending its turn. If that works, change the *Driver worktree* rule in `runner/agents/phase-owner.md` and the matching paragraph of `conducting.md#quiet-verification`.
   - **Confidence:** medium-low: in phase 1 the reports came as messages beside the tool results, inside the turn, but this run started no leaf in the background
   - **Tier:** `needs-user: it reverses a rule of the driver session that rests on how the harness delivers reports, and needs a trial run`

## Open questions

- **Finding 4: is the warning enough?** The `kept-cluster` warning (OPT-290) saves the kept cluster's minutes, not the owner's cache or the wait for the slowest leaf. **Recommendation:** try sketch 5 if the user agrees (medium confidence).
