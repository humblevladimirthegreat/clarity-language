---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "one-reader",
  "audit": "review"
}
---
Give `git ls-files` one reader: a module of its own that every other file calls, with a row in `COMMAND_OWNERS`, so that no two scripts read a file name differently.

**Why `xhigh`:** one caller is runner machinery (`scripts/lib/run-queue-branch-files.ts`, which commits a run's files), another decides what an aborted story deletes (`scripts/lib/story-abort.ts`), and a reader that drops a path fails no check.

**Findings:**

- ``many-readers: scripts/backlog.ts:511: `git ls-files` is taken apart in 10 files (scripts/flashcards.ts:55, scripts/lib/backlog-migrate.ts:256, scripts/lib/backlog-migrate.ts:436, scripts/lib/grammar-git.ts:31, scripts/lib/meta-docs-code-cites.ts:397, scripts/lib/meta-docs-pages.ts:34, scripts/lib/meta-docs-tasks.ts:38, scripts/lib/story-abort.ts:97, scripts/rename-language.ts:107, scripts/unit-worktree.ts:344): give it one reader``
- ``many-readers: scripts/lib/main-commit.ts:41: `git ls-files --stage` is taken apart in 3 files (scripts/lib/run-queue-branch-files.ts:25, scripts/lib/test-cache.ts:105): give it one reader``

**What a first reading found.** The readers differ in four ways, for step 1 to confirm on recorded output:

- **A name with an accent.** `scripts/flashcards.ts:55`, `scripts/backlog.ts:511`, `scripts/lib/grammar-git.ts:31`, `scripts/lib/meta-docs-code-cites.ts:397`, `scripts/lib/story-abort.ts:97` and `scripts/unit-worktree.ts:344` ask without `-z` and split at newlines, so they take git's quoted `"caf\303\251.md"` for the name. The right answer is the name itself, as the readers with `-z` give it. No tracked file has such a name today.
- **A name that starts or ends with a space.** `scripts/lib/backlog-migrate.ts:256` and `:436` trim each name. The right answer keeps the space.
- **Git fails.** `backlog.ts:511` and `story-abort.ts:97` go on as if nothing were tracked, so a done or aborted story would keep its run state on `main` and say nothing. The others throw, return the failure, or give `undefined`. A failure must reach the caller.
- **A path in a merge conflict** has an index entry for each side. `scripts/lib/main-commit.ts:41` takes stage 0 alone, `run-queue-branch-files.ts:25` the last entry of any stage, and `parseLsFiles` in `scripts/lib/test-cache.ts` the last one too, though the disk's hash then replaces it.

**The change.**

1. Before the first edit, run each reader on one recorded output of a repo that holds a name with a space, one with an accent, one that starts with a space, a renamed file, a path in conflict, and an empty answer. List each case where two readers disagree, with the answer that is right, in the handoff and in the last commit's message.
2. Add `scripts/lib/git-files.ts`, in the shape of `scripts/lib/git-status.ts`: it takes a `GitRun` and always asks with `-z`. It needs a function for the tracked paths under some pathspecs, one for the untracked paths git does not ignore, one for both, and one for the index entries with mode, hash and stage. Each throws on a git failure, or has a form that returns it for a caller that words the failure itself.
3. Call it from every place `npm run lint:command-readers -- --list` prints with `git ls-files`: the 14 of the findings, and three that only ask whether something is tracked (`scripts/lib/backlog-store-clone.ts:120`, `run-queue-branch-files.ts:61`, `scripts/lib/run-story-land.ts:153`). `parseLsFiles` moves to the new module.
4. Add the row `git ls-files` to `COMMAND_OWNERS` (`scripts/lib/command-readers.ts`). It covers `git ls-files --stage` and `--error-unmatch` too, since a row covers the command with more flags.
5. The arguments git is asked with change, so record the scenes again (`npm run record-git -- MODULE`). A recording may differ only in the arguments of the `ls-files` calls and in how git writes the answer to them.

`git diff --name-only` stays as it is: the same scripts read it, but its shared reader, `changedFiles`, is in `scripts/lib/run-queue-procs.ts`, which two stories of `provider-agnostic.md` edit.

**Files:** `scripts/lib/git-files.ts` and its test (new), `scripts/lib/command-readers.ts`, `scripts/backlog.ts`, `scripts/flashcards.ts`, `scripts/rename-language.ts`, `scripts/unit-worktree.ts`, and in `scripts/lib/` `backlog-migrate.ts`, `backlog-store-clone.ts`, `grammar-git.ts`, `main-commit.ts`, `meta-docs-code-cites.ts`, `meta-docs-pages.ts`, `meta-docs-tasks.ts`, `run-queue-branch-files.ts`, `run-story-land.ts`, `story-abort.ts` and `test-cache.ts`; their git scenes and recordings

## Definition of Done

- `npm run -s hygiene -- --check many-readers` names no `git ls-files` command.
- `npm run lint:command-readers` passes with the row `git ls-files`, and its `--list` shows the command in `scripts/lib/git-files.ts` alone.
- The last commit's message lists each case where the old readers disagreed, with the answer that is right, and a test of the new module holds each one.
- Output changes only in the cases listed.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
