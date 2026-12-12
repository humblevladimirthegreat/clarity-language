---
{
  "epic": "lean-tests.md",
  "after": [],
  "related": [
    "lean-tests-trim-tooling",
    "lean-tests-trim-workflow"
  ],
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
A module's mocked git answers come from its real-repo test's recording, so a mock cannot drift from what git prints: `lean-tests.md#git-mocks`, and the rule in `docs/meta/testing.md#lean-tests` (a real repo only where a module writes to it or parses git's multi-line output).

## Problem

A `mockGit` test checks that a module asks git for the arguments it expects and handles the text it expects back. It never checks that those arguments make git print that text. Each answer was pasted from a real run once, or made up (`abc`, `c0ffee`, `aaa1` stand for hashes in several files). A change of arguments (`-z` dropped, `--untracked-files=all` added, a `--format` changed) or a newer git's output leaves every mocked test passing while the module breaks. The real-repo tests that remain run the module's real commands, but nothing ties their output to the mocked answers.

## Design

- **Recorded answers.** A new `scripts/lib/git-answers.ts` wraps a real `GitRun` (and `GitInputRun`) so that a module's real-repo test records each command it runs and git's result. At the test's end it compares the record with a committed file per module, `scripts/lib/git-answers/<module>.json`: each command's arguments, `ok`, its output and, on a failure, its `reason`. `UPDATE_GOLDEN=1`, the repo's existing switch for golden files, writes the file instead. A difference fails the test and names the command, the recorded output and git's live output.
- **Repeatable output.** The recorder replaces the repo's path and the temp folder with placeholders. The real test builds its repo with `testRepo` (`scripts/lib/test-repo.ts`) with fixed `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE`, so commit and tree hashes are the same on every run. Anything that still varies (a worktree's path, object counts from `push`) is normalised by a rule per command, written in the module with a comment saying why. A rule that hides the whole output is not allowed.
- **Mocked tests answer from the file.** `gitAnswers(module)` returns the recorded table in the shape `mockGit` takes. A mocked test that needs a case the real test does not run (a conflict, a missing ref, an empty repo) either grows the real test to run that command once on its repo, when that costs one or two processes, or keeps a hand-written answer with a comment naming the command and git version it was taken from.
- **The git version.** The file records `git --version` from when it was written. A comparison on another version fails with both versions named; the fix is to rerun with `UPDATE_GOLDEN=1` and review the diff.

## Definition of Done

- `scripts/lib/git-answers.ts` records a real-repo test's commands and compares them with `scripts/lib/git-answers/<module>.json`, writes the file under `UPDATE_GOLDEN=1`, and normalises the repo path and the temp folder; its own test covers a match, a difference (the failure names the command and both outputs), the write, and a version mismatch.
- The first three modules adopt it: `run-queue-procs.ts`'s `mergeOverlap` (`scripts/lib/run-queue-dirty.test.ts`), `main-commit.ts` (`scripts/lib/main-commit.test.ts`) and `backlog-areas.ts` (`scripts/lib/backlog-areas.test.ts`). Each module's mocked tests answer from its recorded file, and its made-up hashes are gone.
- The handoff, after those three, lists each mocked scenario the recordings could not cover and what was done with it (the real test grown, or a hand-written answer kept with its comment), so the user can judge whether to roll out further.
- Every other module that has both a real-repo test and mocked tests of the same commands adopts it the same way. The handoff lists each module adopted and each one left, with why.
- Every made-up hash or git output left in a mocked test (`abc`, `c0ffee`, `aaa1`, `"1".repeat(40)` and the like) is replaced by a recorded one, or the test's comment names why it needs none (a value the module only passes through).
- The suite starts no more `git` processes than before the story, measured with `npm run test-processes` if that tool exists by then, else the process-logging preload the handoff names. The handoff gives both counts.
- `docs/meta/testing.md#lean-tests` says that a mocked git answer comes from the module's recorded file, and how to refresh one (`UPDATE_GOLDEN=1` on the real-repo test).
- `npm run verify -- --since main` passes.
