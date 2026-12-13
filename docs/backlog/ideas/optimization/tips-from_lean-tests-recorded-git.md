# Tips from the lean-tests-recorded-git build

**Status:** IDEA, 2026-12-13. Retro of `lean-tests-recorded-git` (phase 2, a session build in session `4d8cb877`, 23 leaves, 36.3M weighted tokens, 207 min). The `--land` gate skipped the retro, but the build was unusual: it crashed the container once and was resumed, four leaves needed continuations, and checks that ran late found errors.

**Related:** `scripts/unit-worktree.ts`

## Problem

4. **`unit-worktree merge` re-picked a leaf's pre-rebase commits after the story branch was rebased (about 160k weighted tokens and 3 minutes).** `pendingOn` (`scripts/unit-worktree.ts` line 137) picks `rev-list --right-only --cherry-pick HEAD...<branch>`. A story commit whose rebase changed its patch (here `testing.md`) no longer matches its old copy, so it is picked again and conflicts. The owner aborted (main call 307), checked by hand with `git cherry` (calls 309 to 311), cherry-picked by hand after that, and reran a test and test-doc-reads that had run on the half-applied tree. The merge should have cost one call.

## Sketch

4. **Merge from the fork point** (`scripts/unit-worktree.ts`, `pendingOn`). Pick `rev-list --reverse --no-merges <fork>..<branch>`, with `<fork>` the `head` in the unit's `tmp/state/unit-fork.json`. Keep the current `HEAD...<branch>` form only when that file is missing. Add a test with a story commit that a rebase changed. Confidence: high. **Tier:** needs-user: it changes which commits the merge tool picks. **Probe:** `bash /cherry-pick --abort/`
