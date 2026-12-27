# One reader for `git ls-files`: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (`many-readers` names no `git ls-files`): C2, open.
- D2 (`lint:command-readers` passes with the row, `--list` shows the command in `scripts/lib/git-files.ts` alone): C2, open.
- D3 (the last commit's message lists each case, a test of the new module holds each one): C1 the test, C2 the message, open.
- D4 (output changes only in the cases listed): C2, open.
- D5 (`npm test` passes): C2, open.
- D6 (`npm run verify -- --changed` passes, run once, last): C2, open.

- C1 (D3): landable. The module `scripts/lib/git-files.ts`, its scenes (`scripts/lib/git-scenes/git-files.ts`, recorded in `scripts/lib/git-answers/git-files.json`) and its test.
- C2 (D1, D2, D3, D4, D5, D6): landable. Every caller, the row, the caches' `SHARED_INPUTS`, the fakes and recordings that answer `ls-files`, and `docs/meta/test-caches.md`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (settles D3 with C2): `scripts/lib/git-files.ts`, `scripts/lib/git-files.test.ts`, `scripts/lib/git-scenes/git-files.ts`, `scripts/lib/git-answers/git-files.json`, `scripts/lib/test-doc-reads.json`.
2. C2 (settles D1, D2, D3, D4, D5, D6): `scripts/lib/command-readers.ts`, `scripts/backlog.ts`, `scripts/flashcards.ts`, `scripts/rename-language.ts`, `scripts/unit-worktree.ts`, and in `scripts/lib/` `backlog-migrate.ts`, `backlog-store-clone.ts`, `grammar-git.ts`, `main-commit.ts`, `meta-docs-code-cites.ts`, `meta-docs-pages.ts`, `meta-docs-tasks.ts`, `run-queue-branch-files.ts`, `run-story-land.ts`, `story-abort.ts`, `test-cache.ts`, `build-job-cache.ts` (its `SHARED_INPUTS` names the readers); the fakes `run-queue-world.ts` and `build-job-cache.test.ts`; the tests that pin the arguments (`scripts/backlog-done.test.ts`, `scripts/lib/run-queue-branch-files.test.ts`, `scripts/lib/run-story-land.test.ts`); `scripts/lib/git-answers/*.json` by `npm run record-git`; `docs/meta/test-caches.md`.

## Open files

None.

## Facts

Each old reader was run on one recorded repo before any edit. Where two of them disagree, with the answer that is right:

1. **A name git quotes** (an accent). Without `-z`, `backlog.ts`, `story-abort.ts`, `flashcards.ts` and `unit-worktree.ts` take `"caf\303\251.md"` for the name; `grammar-git.ts` and `meta-docs-code-cites.ts` then drop the file, since the quoted name is no page and names no file. Right: `café.md`.
2. **A name that starts or ends with a space.** `backlog-migrate.ts` trims both ends, in both places; the readers without `-z` that go through the trimming `git` lose the space that ends the last name. Right: the name as it is.
3. **A path in conflict, listed as a path.** Git lists it once for each side. The two readers in `backlog-migrate.ts` hold a set and give it once, every other gives it three times, and `commitFiles` then refuses it as *given twice*. Right: once.
4. **A path in conflict, its index entry.** `main-commit.ts` finds none, `run-queue-branch-files.ts` and `test-cache.ts` take the last side's. Right: it has no entry of its own, only the sides' (the decision below); `test-cache.ts` keeps its answer, since `git status` names the path and the disk's hash replaces it.
5. **Git fails.** `backlog.ts`, `story-abort.ts` and `tracked` in `run-queue-branch-files.ts` go on as if nothing were tracked. Right: the failure reaches the caller. The others that throw do it in five wordings.

A renamed file, a name with a space inside and an empty answer read the same in every reader.

## Decisions settled

- **What a commit helper does with a path in conflict** (autonomous, code shape; the story asks the owner for the right answer). `commitFiles` and `commitChanges` refuse it before they change anything, naming the path. Today, during a merge, git refuses their commit and their undo then loses the conflict: `commitFiles` leaves the file's deletion staged, `commitChanges` leaves the other side staged. Taking stage 0 alone in both would spread the first. A conflict left by `git stash apply`, where the commit went through, is now refused too: nothing here stashes, and a refusal loses nothing.

## Decisions for the user

None.
