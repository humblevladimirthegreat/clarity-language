HANDOFF

C4 (D5, D7, D9) is done, as commit e1520a8 on the branch `ageben/runner-changes-anywhere` of the runner's clone. Nothing is pushed. C5 is next, designed in the handoff and not begun. The landable cut stays C2: until C5, nothing asks for the update after a runner change has landed.

- Incidents: phase 2's closed files own-install.ts and runner-worktree.ts, and the sample story change-the-runner, got additions that C4 needed (the link put back, the landing's ref, the rest of its phase); none was wrong. C4 raises the store's version to 19, so C7's update upgrades the store.
- Checks: `verify --since main: PASS, 0 new`, since this branch changes docs only (`.runner/rules/conducting.md#docs-only`). In the runner's worktree: type check and lint pass, 2,701 of 2,701 tests pass.
- Inefficient: C5's files were read before the context warning (305k) came, so the next owner reads part of them again; the handoff holds the design made from them. The merge's code and the whole test world were read in large slices.
- Same fix again: none
- Approach check: none
- Resized: none
