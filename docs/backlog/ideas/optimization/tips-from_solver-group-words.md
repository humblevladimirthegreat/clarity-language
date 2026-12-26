# Tips from solver-group-words

**Status:** IDEA, 2026-12-26 (retro of `solver-group-words.md`).
**Related:** [the laws](../../../meta/solver.md#laws), [the truth check](../../../meta/solver.md#truth-check), [conducting.md](../../../meta/procedures/conducting.md)

One phase, no subagents: 1.64M weighted tokens, $5.06, 62 minutes, all on the critical path. The effort (`high`) fitted: the pages settled the readings, the owner chose how to build them, and nothing was redone. All calls are of the phase 1 owner (`a5af2f58`). Savings are estimates.

## Problem

1. **Read-by blocks went stale after a new law exception: about 9.8 minutes avoidable** (high confidence), and about 45k tokens.
   - Call 59 ran `page-readers -- --write`. Call 62 then added an exception to `src/solver-laws/lists.ts` that quotes two pages, which made their read-by blocks stale.
   - The full `verify` (call 65, 5.2 minutes) failed on those two blocks alone. So the Done item's `verify -- --since origin/main` had no pass to reuse and ran whole (call 66, 9.8 minutes). Had the full `verify` passed, `--reuse` would have met the item at once.
   - The exception's quote also failed its test twice (calls 62 and 63), about 45k for the extra turn. The first quote ended in a colon, and the second changed the link from the page's own text.

## Sketch

1. **For finding 1:** in `docs/meta/procedures/conducting.md` (the closing steps' full `verify`) and `.claude/agents/phase-owner.md` (*Check a cluster scoped*): when the full `verify` failed only on stale generated blocks and a Done item names `verify -- --since`, regenerate, commit and run the full `verify` again, then the Done item with `--reuse`. Here that would have taken about 5.2 minutes in place of 9.8, since the scoped check ran its 145 test files in one shard.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes the rule that a phase runs the full verify again only when no later step runs one`
   - **Probe:** `phase-owner: bash /verify -- --since/`

## Open questions

1. **What should follow a full `verify` that failed only on stale blocks?**
   - (a) The full `verify` again, as sketch 1 says.
   - (b) `--since` runs only what the failed run did not pass. This is faster still, but a reuse that takes part of a failed run could hide an error.
   - **Recommendation:** (a) (medium confidence); OPT-230, applied, warns at the edit that caused this failure.
