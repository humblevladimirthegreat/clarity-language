# Tips from optimization-refill-2026-12-25

**Status:** IDEA, 2026-12-26 (retro of `optimization-refill-2026-12-25.md`).
**Related:** [a docs-only story](../../../../.runner/rules/conducting.md#docs-only), [the refill's work](../../../../.runner/node_modules/story-runner/docs/standing-epics.md#refill-work), [`scripts/verify.ts`](../../../../scripts/verify.ts)

One phase with four scouts, then the auditor: 4.7M weighted tokens, $15.16, 52 minutes for the phase. The owner's own work took 13 of those minutes and scout S1 took 39. The effort (`high`) fitted: the recipe is settled, and the owner ranks the candidates and writes the stories. Savings are estimates.

## Problem

4. **The final check ran three times on one docs-only change** (P1 calls 39, 40, 42 and 43): **about 60k weighted and 4.7 critical-path minutes avoidable** (high confidence on the cause).
   - `verify -- --changed` (call 39, 209 s) ran no test file. `verify -- --since main` (call 40, 229 s) then covered the same files and the doc-reading tests: `--since` is `--changed` plus the branch's commits. The epic's recipe asks for the first, and `conducting.md#docs-only` for the second.
   - In call 40 the commit had failed on a `git reset` of a path no longer in the tree, and the check followed after a `;`. It passed on the uncommitted files. The owner committed the same files, could not tell whether `--since` had covered them, searched the code (call 42, 32k) and ran it again (call 43, 28k, 62 s). The help text does say it, but the owner's grep matched an earlier `--since` and cut off before that line.

Below the threshold:

- `backlog -- new` printed 27k characters over five stories (call 37, 21k carry).
- The auditor spent about 54k (calls 22 to 24) on one count, 185 readings against 226, that S2 had reported wrongly. Checking it was its job, and it moved the story to `review`.
- The missing `xstate` package failed S4's scoped check, off the critical path. `lock-drift-checks-folders.md` now covers it.

## Sketch

5. **For finding 4, the double check:** in the *Refill* section of `docs/backlog/epics/optimization.md` and its Definition of Done, have the owner remove the scouts' worktrees and run `npm run verify -- --since main` once, in place of `verify -- --changed` followed by it. The refill sections of `agent-ideas.md`, `follow-ups.md`, `full-check.md` and `hygiene.md` name `--changed` too.
   - **Confidence:** medium
   - **Tier:** needs-user: it removes a check the recipes and their Definitions of Done name; an item of `hooks-and-procedure-follow-ups-2027-01-01.md` already asks for it
   - **Probe:** `phase-owner: bash /verify -- --since main/`

## Open questions

1. **Does the check of sketch 5 run before or after the commit?** (a) Before: a failure is fixed without a second commit, and `--since` covers uncommitted files. (b) After: the result plainly belongs to the commit. **Recommendation:** (a), joined to the commit with `&&`, so that neither goes ahead when the other fails (medium confidence).
