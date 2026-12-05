# Tips from the grammar-tables-spans-causation run

**Status:** IDEA, 2026-12-05. Written by the run reviewer after the queued run of `grammar-tables-spans-causation.md` (planning and phases P1 to P4, 2026-12-05 05:47 to 07:08).
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#rebase-before-the-final-check)

## Problem

The run cost about 8.8M weighted tokens: the planner 0.8M, the two plan checkers 0.7M, and the four conductors with their 13 workers 7.2M (P1 2.5M, P2 2.2M, P3 1.3M, P4 1.2M). It took 81 minutes: planning 13, P1 16, P2 23.5, P3 14 and P4 15. The workers in each phase ran at once and finished within about 2 minutes of each other. Their costs are spread over many small calls, with no large reads. One of the given session ids (`ddb22582…`) has no transcript.

## Open questions

- **When `main` has moved, should the rebase keep the merge commits?** Even a needed rebase flattens the `unit-worktree merge` commits. The options are: (a) `git rebase --rebase-merges origin/main` in `conducting.md` *Rebase before the final check*; (b) `git merge origin/main` instead of a rebase; (c) leave it as it is, since the trees match and the flattening only loses history. **Recommendation:** (a), as a `needs-user` change to the procedure, since it keeps the history and the force-with-lease push as they are. Confidence: low. No run has yet needed a real rebase.
