# one-reader-per-command

**Status:** IN PROGRESS, 2026-12-24, phase 1.
**Landable cut:** none (nothing is built yet).

## Work map

- D1 (the finder names each kind of runner and tells taking apart from the rest): C1, open.
- D2 (the finder on `90a4849d2` lists the eight files): C1, open.
- D3 (`many-readers` runs on the repo, each finding marked here): C4, open.
- D4 (`hygiene --help` and the row of `hygiene-checks.md`): C4, open.
- D5 (the charter bullet, the `one-reader` row and the refill's line in `hygiene.md`): C4, open.
- D6 (the test of `lint:command-readers`): C3, open.
- D7 (the build runs the check, and only `git-status.ts` runs `git status`): C2 and C3, open.
- D8 (the seven files' tests, and what changes in their recordings): C2, open.
- D9 (`code-layout.md`): C4, open.
- D10 (`npm run lint:meta-docs`): C4, open.
- D11 (`npm run build`): the landing, open.
- D12 (`npm run verify -- --since origin/main`): the landing, open.

Clusters:

- C1 (D1, D2): landable. The finder and its test, a module nothing else reads yet.
- C2 (D7, D8): landable. `treeIsClean` and `statusLines` in `git-status.ts`, its eight callers, their scenes and recordings.
- C3 (D6, D7): landable. `COMMAND_OWNERS`, the lint, its place in the build.
- C4 (D3, D4, D5, D9, D10): landable. The hygiene check, the epic and the two meta pages.

Forecast: C1 about 60k of context, C2 40k, C3 25k, C4 35k: one phase, two if the finder needs much narrowing. The story's size of 2 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `scripts/lib/command-readers.ts`, `scripts/lib/command-readers.test.ts` (both new).
2. C2: `scripts/lib/git-status.ts`, `scripts/lib/git-status.test.ts`, `scripts/unit-worktree.ts` (lines 120 to 131, 475), `scripts/conduct.ts` (301), `scripts/land.ts` (48), `scripts/release.ts` (112), `scripts/rename-language.ts` (205), `scripts/lib/forms-drill-last.ts` (18), `scripts/lib/land-branch.ts` (51), `scripts/lib/run-story-launch.ts` (212), and the recordings under `scripts/lib/git-answers/` that hold their calls.
3. C3: `scripts/lint-command-readers.ts` and its test (new), `scripts/lint-typed.ts`, `scripts/lint-typed.test.ts`, `scripts/lint-fallbacks.ts` (229 to 254), `scripts/lib/build-jobs.ts` (135), `scripts/lib/build-job-reads.json`, `scripts/lib/changed-scope.ts` (75), `package.json`, `docs/meta/test-caches.md` (34).
4. C4: `scripts/hygiene.ts`, `scripts/hygiene.test.ts`, `docs/backlog/epics/hygiene.md`, `docs/meta/hygiene-checks.md`, `docs/meta/code-layout.md` (43 to 51).

## Open files

None.

## Facts

- Baseline of the phase's start commit is built (`verify --baseline`).
- `scripts/unit-worktree.ts:475` runs `git status` itself with `statusArgs()`: it moves to `statusEntries` too, or D7 fails.

## Decisions settled

- **The finder reads types, not text** (autonomous). A handed-in runner can have any name (`run(entry.path, "status", …)`), so a finder that matches names passes it unseen. The TypeScript checker resolves the callee, and a runner is known by its declaration or by its `GitResult`.
- **The lint joins the build's `lint typed` job, under a label of its own** (autonomous). It needs a type-checker program, which is most of the cost of such a lint, and `lint typed` holds the one the build already makes. `npm run lint:command-readers` runs it alone.
