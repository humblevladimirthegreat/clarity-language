HANDOFF

C2 (D4) and C3 (D1, D3) are done, as commits 11cb59f and 739f87b on the branch `ageben/runner-changes-anywhere` of the runner's clone. Nothing is pushed. C4 is next. The landable cut is C2: a story with `target` has no landing until C4 and C5.

- Incidents: none. The hook, `target` and `rehearse` work in this project only after C7's update. The rehearsal ran on the shell sample, not yet on this project.
- Checks: `verify --since main: PASS, 0 new`, since this branch changes docs only (`.runner/rules/conducting.md#docs-only`). In the runner's worktree: type check and lint pass, 2,687 of 2,687 tests pass.
- Inefficient: the context passed the threshold (303k) in C3, before its last fixes. The new sample test ran five times on its own, three of them at or near its 50 s limit, before I saw that a rehearsal, a heavy run, was waiting for free memory. All of the runner's tests ran three times, about 3 min each, over small lint-like findings.
- Same fix again: none
- Approach check: none
- Resized: none
