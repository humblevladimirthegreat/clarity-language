# A phase owner that works while its leaves do

**Status:** IDEA, 2027-01-01. Written by `follow-ups-refill-2027-01-01` from a follow-up of `optimization-refill-2026-12-29`. It changes the runner, in its own repository.

**Related:** `agents/phase-owner.md` (*Driver worktree*) and `docs/conducting.md#long-checks` of the runner; `tips-from_engine-follow-ups-2026-12-28.md`, where it was found.

## Problem

A phase owner that runs under the driver session starts its leaves in the foreground and waits until the slowest one is done. Its own cluster waits with it, or goes to one more leaf that reads its files anew. The rule is there for a reason: once such an owner ends its turn, no notice reaches it, so a leaf left in the background could be lost.

The item, as it was found:

- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_engine-follow-ups-2026-12-28.md` sketch 5): a phase owner in a driver worktree waits blocked on its leaves, since `.runner/node_modules/story-runner/agents/phase-owner.md` (*Driver worktree*) forbids `run_in_background` for them. Try one phase whose owner starts its leaves in the background, works on its own cluster, and waits in foreground Bash calls until the reports are in, never ending its turn; if the reports arrive inside the turn, change that rule and the matching paragraph of `conducting.md#quiet-verification` (medium-low confidence). Needs-user reason: "it reverses a rule of the driver session that rests on how the harness delivers reports, and needs a trial run".

## Sketch

Keep the reason and change the rule: the owner starts its leaves in the background, works on its own cluster, and then waits in foreground Bash calls until each leaf has reported. It never ends its turn in between. This holds only if the reports of background leaves arrive inside a turn that is still going, which nobody has tried under the driver session.

## Open questions

1. **Do the reports arrive inside the turn?** One trial answers it: a phase of a story whose clusters share no file, run by the driver session with this rule in its prompt. **Recommendation:** try it before anything is written, on a story where a lost leaf costs little (high).
2. **What if they arrive only now and then?** (a) Keep today's rule. (b) Have each leaf write its report to a file that the owner waits for. **Recommendation (medium-low):** (a), since (b) needs a second way for a leaf to report, with its own faults.
