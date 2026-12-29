HANDOFF

- Incidents: a mismatch between two rules. The phase owner's file says an owner never pushes, while `docs/meta/code-layout.md#runner-edge` says a story that changes the runner pushes it and then updates. The handoff takes the second for the runner's clone alone, in the last phase (C7), after the runner's own checks and never forced. Nothing has been pushed, so the user can still decide otherwise. C1 was split when 73k of context was left: the edit hook is now C2. The runner's commit `e64e32b` is only in the clone in the container's own layer, with a bundle of it in `tmp/state/story-runner.bundle` of the run worktree.
- Checks: verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (docs-only branch). In the runner's clone: typecheck and lint pass, 2675 tests pass.
- Inefficient: the map cost about 225k of context. Whole outlines, the state table and `settings.json` were printed where a grep would have done, and hooks added long procedure sections to small calls.
- Same fix again: none
- Approach check: none
- Resized: runner-changes-anywhere from 3 to 5 by the map forecast: about 720k over seven clusters, driven by the second worktree with its own install and by the landing's journal step. No other story of the epic is like it.
