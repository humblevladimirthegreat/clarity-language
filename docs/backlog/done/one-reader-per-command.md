---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
Written at the user's request of 2026-12-24. The user asked how the hygiene refill could have noticed eight ways of reading `git status`, was shown three ideas, and asked for all three in one story: a hygiene check that groups code by the outside command it reads, a kind of story that the user reviews for its findings, and a build check that refuses new code that goes round a shared reader. The details under **Design** are the writer's.

Effort is `xhigh` because a reader the finder does not see passes every check unseen, and because the story edits `scripts/conduct.ts`, which is runner machinery.

**Design authority:** none. No form or reading changes.

## Problem

Until 2026-12-24, eight scripts each took the output of `git status` apart in their own way. Some read the first path wrong, and so did the build's and the tests' caches, which could then skip a check whose input had changed. They now share `scripts/lib/git-status.ts`. Nothing we have would have found them, and nothing stops a ninth.

- **`copies` cannot see them.** It looks for a stretch of 100 tokens (`COPY_TOKENS`) that stands in two places. Each reader was a few lines, written in its own words. On the code before the fix (`90a4849d2`), the eight readers and the cache's module held no shared stretch at 70 tokens. At 50 there were 4, none about status, and at 25 there were 30, of which the one about status was inside `scripts/verify.ts`.
- **A shared reader was there and was passed by.** `statusEntries` has existed since 2026-12-07, and new code went on reading the output by itself.

A rough probe on 2026-12-24 grouped the code outside tests by the git command it runs. On the code before the fix it listed `git status --porcelain` with 9 files. On the code after it, these had three or more files that seem to take the output apart:

| Command | Files | What to know |
|---------|-------|--------------|
| `git ls-files` | 11 | |
| `git diff --name-only` | 11 | 7 files ask without `-z`, so git writes a name with an accent as `"\303\251.md"` and they would take that for the name. No tracked file has such a name today. A shared reader exists: `changedFiles` in `scripts/lib/run-queue-procs.ts` |
| `git log --format` | 10 | most give a format of their own, so they are not one command |
| `git branch` | 6 | |
| `git ls-tree --name-only`, `git worktree list --porcelain`, `git for-each-ref --format`, `git ls-remote` | 3 each | |

The probe is only a sign of what is there. It asked whether a function that runs a command also splits some text, so it counted `scripts/release.ts`, which only asks whether `git status` is empty, and code that has a property named `status`.

## Example

The hygiene check, which blocks nothing:

```
many-readers: scripts/flashcards.ts:54: `git diff --name-only` is taken apart in 11 files (scripts/forms.ts:239, scripts/test-doc-reads.ts:50, …): give it one reader
```

The build check, on a new script that reads `git status` by itself:

```
scripts/new.ts:12: command-reader: `git status` is read only by scripts/lib/git-status.ts: call statusEntries, changedPaths or treeIsClean
```

## Design

1. **The finder.** `scripts/lib/command-readers.ts` lists each place under `src/` and `scripts/` that runs an outside command, and says whether the place takes the output apart.
   - It leaves out test files, git scenes, test fakes and generated code.
   - It reads calls through a git runner (`git`, `gitRaw`, `cleanGit`, one handed in as a `GitRun`, and a file's own wrapper round one of these) and through `child_process`.
   - A command's name is its program, its subcommand and the flags that set the shape of what it prints. A format string is part of the name, so two `git log` calls with different formats are two commands. `-z` is not part of it, since asking with and without it is a way in which readers differ.
   - A place takes the output apart when the text of the result reaches a split, a slice, a pattern or a parser. The finder follows the result itself and does not judge by what else the function does. Printing the text, comparing it with nothing, and using it whole (a commit's id) are not taking it apart.
   - A call whose command it cannot name (built from a variable) is listed as such, so the count of what it cannot see is known.
2. **The hygiene check.** An entry `many-readers` of `CHECKS` in `scripts/hygiene.ts`: one finding for each command that three or more files take apart, naming every place. A command with an owner (4) gives none. Run it on the repo first and mark each finding *one reader* or *leave*, with why. Narrow the finder until most findings are worth a fix ([adding a check](../../meta/hygiene-checks.md#adding-a-check)).
3. **The kind.** `docs/backlog/epics/hygiene.md` gains:
   - a `many-readers` bullet in its charter, and there the one exception to *output never changes*;
   - a row `one-reader` in `## Kinds`, tier `review`: one function in the module that owns the command reads it, and every other file calls that. The phase owner first runs the old readers on the same recorded output (a name with a space, one with an accent, one that starts with a space, a rename, an empty answer) and lists each case where they disagree, with the answer that is right. About 2 commands at most. It ends by giving the command an owner (4);
   - in *The stories*, `many-readers` is `one-reader`, ranked right after an `other` story of possible bugs, since two readers that disagree are a bug in one of them.

   The refill only groups the findings, as it does the others. It does not compare the readers.
4. **The build check.** `COMMAND_OWNERS`, a table beside the finder, gives a command the one module that may run it and the functions to call instead. `npm run lint:command-readers`, a build job, fails on any other file that runs an owned command, whether or not it takes the output apart, and on a row whose module no longer runs its command. The rule has no exception to judge: a caller that needs something else gets a function in the owning module.
5. **The first row** is `git status`, owned by `scripts/lib/git-status.ts`. Seven files still run it to ask whether anything changed: `scripts/conduct.ts`, `scripts/land.ts`, `scripts/release.ts`, `scripts/rename-language.ts`, `scripts/lib/forms-drill-last.ts`, `scripts/lib/land-branch.ts` and `scripts/lib/run-story-launch.ts`. The module gains `treeIsClean` for them, and takes `statusLines` from `scripts/unit-worktree.ts` for the ones that print the changes. What each script prints and decides stays the same.

**Left out:** fixing the other commands in the table, which the next hygiene refill turns into `one-reader` stories; and two functions of ours that work out the same thing in different ways, which no command name ties together.

## Files

`scripts/lib/command-readers.ts` and its test (new), `scripts/lint-command-readers.ts` (new), `scripts/hygiene.ts`, `scripts/hygiene.test.ts`, `scripts/lib/git-status.ts`, `scripts/lib/git-status.test.ts`, `scripts/unit-worktree.ts`, the seven files of step 5 with their git scenes and recordings, `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-reads.json`, `package.json`, `docs/backlog/epics/hygiene.md`, `docs/meta/hygiene-checks.md`, `docs/meta/code-layout.md`.

## Definition of Done

- A test shows that the finder names a command run through each kind of runner in step 1, a file's own wrapper among them, and that it tells taking the output apart from printing it, comparing it with nothing and using it whole.
- Run on the code of `90a4849d2`, the finder lists `git status` with every one of the eight files that read it by themselves: `scripts/verify.ts`, `scripts/engine-diff.ts`, `scripts/unit-worktree.ts`, and in `scripts/lib/` `test-cache.ts`, `run-queue-procs.ts`, `worktree-gc.ts`, `run-story-session.ts` and `backlog-epic-move.ts`. The handoff holds the list.
- `npm run -s hygiene -- --check many-readers` runs on the repo, and the handoff marks each finding *one reader* or *leave* with why. Most are *one reader*, and the calls the finder cannot name are counted.
- `npm run -s hygiene -- --help` lists `many-readers`, and `docs/meta/hygiene-checks.md` has its row.
- `hygiene.md` has the charter bullet with its exception, the `one-reader` row and the refill's line.
- A test shows that `npm run lint:command-readers` fails on a file that runs an owned command, on one that runs it through a wrapper of its own, and on a row whose module no longer runs its command.
- The build runs the check, and no file but `scripts/lib/git-status.ts` runs `git status`, tests and git scenes left out.
- The tests of the seven files pass, and any change to a recorded answer is only in the arguments of the `git status` call and in how git writes the answer to them.
- `docs/meta/code-layout.md` says, beside [workarounds](../../meta/code-layout.md#workarounds), that a command with an owner is read only there and how to give a command one.
- `npm run lint:meta-docs` passes.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
