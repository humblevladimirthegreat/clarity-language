# one-reader-per-command

**Status:** IN PROGRESS, 2026-12-24, phase 1.
**Landable cut:** C4: D1, D2, D3, D4, D5, D6, D7, D8, D9 and D10 hold through it.

## Work map

- D1, D2: C1, done.
- D3, D4, D5, D9, D10: C4, done.
- D6, D7: C3, done.
- D8: C2, done.
- D11, D12: C5, open.

Clusters:

- C1 (D1, D2): landable. The finder and its test.
- C2 (D7, D8): landable. The callers of `git status`.
- C3 (D6, D7): landable. The lint and its place in the build.
- C4 (D3, D4, D5, D9, D10): landable. The hygiene check, the epic and the meta pages.
- C5 (D11, D12): landable. The landing: no file of its own.

## Done items that hold

- D1: `scripts/lib/command-readers.test.ts`.
- D2: run on a checkout of `90a4849d2`, the finder marks `git status` as taken apart in `scripts/verify.ts` (404, 665, 721), `scripts/engine-diff.ts` (343), `scripts/unit-worktree.ts` (132, 480), `scripts/lib/test-cache.ts` (123), `scripts/lib/run-queue-procs.ts` (574), `scripts/lib/worktree-gc.ts` (207), `scripts/lib/run-story-session.ts` (113) and `scripts/lib/backlog-epic-move.ts` (94), and in no other file. It lists the seven that only ask whether anything changed as not taking it apart.
- D3: the check gives 7 findings, six of them *one reader*, and counts 55 of 465 calls whose command it cannot name:
  - `git diff --name-only`, 12 files: **one reader**. Seven of them ask without `-z` and would misread a name with an accent; `changedFiles` in `scripts/lib/run-queue-procs.ts` is the start of it.
  - `git ls-files`, 10 files: **one reader**. Some ask with `-z` and some split lines.
  - `git worktree list --porcelain`, 7 files: **one reader**. Most share `parseWorktrees`, but each runs the command itself, and `scripts/unit-worktree.ts` reads the lines on its own.
  - `git ls-files --stage`, 3 files: **one reader**. All read the same `-z` record.
  - `git ls-tree --name-only`, 3 files: **one reader**. None asks with `-z`.
  - `git ls-remote`, 3 files: **one reader**. Each looks up one ref's commit.
  - `git ls-tree`, 3 files: **leave**. Only `scripts/lib/backlog-snapshot.ts` reads its fields; the other two hash whole lines and drop some.
- D4: `npm run -s hygiene -- --help` lists `many-readers`; its row is in `hygiene-checks.md`.
- D5: `hygiene.md`: the charter bullet with the exception under it, the `one-reader` row, the grouping and the ranking.
- D6: `scripts/lint-command-readers.test.ts`.
- D7: the build's `lint typed` job runs it as `lint command readers`, and it finds nothing on the repo.
- D8: the tests of the callers pass. Seven recordings changed (`conduct`, `land`, `forms-drill-last`, `run-story-launch`, `run-story-launch-flow`, `cli-run-story`, `optimize`), only in `--porcelain` to `--porcelain=v1 -z` and in the NUL that ends an entry.
- D9: `code-layout.md#one-reader`.
- D10: `npm run lint:meta-docs` passes.

## Closed files

- `scripts/lib/command-names.ts`
- `scripts/lib/command-readers.ts`
- `scripts/lib/command-readers.test.ts`
- `scripts/lint-command-readers.ts`
- `scripts/lint-command-readers.test.ts`
- `scripts/lint-typed.ts`
- `scripts/lint-fallbacks.ts`
- `scripts/lib/git-status.ts`
- `scripts/lib/git-status.test.ts`
- `scripts/lib/test-git.ts`
- `scripts/hygiene.ts`
- `scripts/hygiene.test.ts`
- `docs/backlog/epics/hygiene.md`
- `docs/meta/hygiene-checks.md`
- `docs/meta/code-layout.md`

## Clusters left

1. C5 (D11, D12): the full `verify`, `npm run build`, `npm run verify -- --since origin/main`, then the landing (`conducting.md#a-plan-that-lands`).

## Open files

None.

## Facts

- `git-status.ts` exports `statusEntries`, `readStatus` (git's failure as a value, for a caller with its own words), `treeIsClean`, `statusLines` and `changedPaths`.
- The finder's own program takes about 10 s; inside `lint typed` it shares the programs already built.

## Decisions settled

- **The finder reads types, not names** (autonomous). A handed-in runner can have any name (`run(entry.path, "status", …)`), so a finder that matches names passes it unseen. The TypeScript checker resolves the callee, and a runner is known by its declaration or by its type.
- **The lint is a part of the build's `lint typed` job, under a label of its own** (autonomous). It needs a type-checker program, which is most of such a lint's cost, and that job has built it already. `npm run lint:command-readers` runs it alone.
- **A function that reads the text itself is the command's reader, and its callers are not** (autonomous). Without this, each caller of `statusEntries` counted as running `git status`.
- **Two scripts' failure messages change** (autonomous). `release.ts` and `rename-language.ts` throw when `git status` itself fails, and that message now names the new arguments, the folder and the reason. The other five keep their words. `land.ts` lists a changed path as it is, where git put one with a space in quotes.
