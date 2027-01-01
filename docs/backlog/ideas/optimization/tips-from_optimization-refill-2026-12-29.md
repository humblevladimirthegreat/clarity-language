# Tips from optimization-refill-2026-12-29

**Status:** IDEA, 2026-12-31 (retro of `optimization-refill-2026-12-29.md`).
**Related:** [a docs-only story](../../../../.runner/rules/conducting.md#docs-only), [`scripts/verify.ts`](../../../../scripts/verify.ts)

One phase with four scouts, then the auditor: 3.8M weighted tokens, $12.28, 45 minutes for the phase. The owner's own work took 15 of those minutes and scout S1 took 29. The effort (`high`) fitted. Savings are estimates.

## Problem

Time findings:

3. **The final check ran twice on one docs-only change** (P1 calls 37 and 38): **about 5.2 critical-path minutes and 30k weighted avoidable** (high confidence).
   - `verify -- --changed` took 300 s, 3 minutes of it waiting for memory before five test files. `verify -- --since main`, run right after the commit, covered the same files and the branch's other commits in 75 s.
   - The epic's recipe asks for the first, `conducting.md#docs-only` for the second. It is finding 4 of `tips-from_optimization-refill-2026-12-25.md` again.
   - **Should have cost:** the second check alone. `backlog-only-scoped-check`, written by this refill, drops most lints but keeps the memory wait, so it does not remove this cost.

Below the threshold:

- `guard-worktree-cd` refused the scouts' first `cd <wt> && …; …` calls 5 times (about 25k): the brief asked for that form, and the hook wants `( cd <wt> && … )`.
- S4 lost one turn (calls 13 and 14) to a shell function named `g`, which is an alias in this shell.
- The four scouts each read the epic's charter to refill sections (about 66k carried), which the brief asked for and most of which they needed.
- S3 ended 22 minutes before S1. The owner had nothing to do until all four files were in, so it cost nothing beyond S1's own length.

## Sketch

3. **For finding 3:** the fix is already an item of `docs/backlog/follow-ups.md` (`tips-from_optimization-refill-2026-12-25.md` sketch 5): one `verify -- --since main` in the refill recipes, in place of both checks. This run adds 5.2 critical-path minutes to its evidence. Write no second item.
   - **Confidence:** high
   - **Tier:** needs-user: it removes a check the recipes and their Definitions of Done name
   - **Probe:** `phase-owner: bash /verify -- --since main/`
