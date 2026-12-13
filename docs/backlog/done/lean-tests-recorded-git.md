---
{
  "epic": "lean-tests.md",
  "after": [],
  "related": [
    "lean-tests-trim-tooling",
    "lean-tests-trim-workflow",
    "lean-tests-result-cache"
  ],
  "size": 3,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
No test starts git. Each git answer a test gives a module is recorded from real git by `npm run record-git`, outside the suite, and replayed exactly, so real git runs only when a module's commands, its scene or git's version change: `lean-tests.md#recorded-git`, built on the `GitRun` seam of `lean-tests.md#git-mocks`.

## Problem

A `mockGit` test checks that a module asks git for the arguments it expects and handles the text it expects back. It never checks that those arguments make git print that text. Each answer was pasted from a real run once, or made up (`abc`, `c0ffee`, `aaa1` stand for hashes in several files). `mockGit` answers by prefix and can fall back, so a command that gains an argument (`--untracked-files=all`) still gets the old answer. A change of arguments or a newer git's output leaves every mocked test passing while the module breaks.

To catch that, each module keeps a real-repo test (`docs/meta/testing.md#lean-tests`), 37 test files in all, 28 of them beside mocked tests. Those run real git on every `npm test`, though a module's git calls rarely change, and still cover only the one case each runs: a conflict, a missing ref or an empty repo is answered by hand.

## Definition of Done

- `scripts/lib/git-replay.ts` and `npm run record-git` (`scripts/record-git.ts`) record and replay scenes as `lean-tests.md#recorded-git` says. Replay's test covers an exact match, a call that differs (the failure names both calls and the fix), a call past the end, a recorded call never made, and a call that differs only in folder, in runner or in input.
- The recorder's test covers the placeholders, a refused rule that hides a whole output, and `--check` on a match, on a changed output (naming the call and both outputs) and on another git version (naming both).
- `npm run record-git -- --all` run twice in a row leaves no diff.
- A suite test with no git fails on a scene file edited since its recording, naming the module and the command to run.
- The first three modules adopt it: `run-queue-procs.ts`'s `mergeOverlap` (`scripts/lib/run-queue-dirty.test.ts`), `main-commit.ts` (`scripts/lib/main-commit.test.ts`) and `backlog-areas.ts` (`scripts/lib/backlog-areas.test.ts`). Their real-repo tests become scenes, each mocked case a scene replays, and their test files start no git.
- The handoff, after those three, lists each pilot module's scenes, and each hand-written answer kept with why, so the user can judge the rollout.
- Every other module whose tests start git or give it a hand-written answer adopts it the same way. The handoff lists each module adopted and each test file left `// test-git: real`, with why.
- `npm run lint:test-git` fails on a test file that starts git without `// test-git: real`, as `lean-tests.md#recorded-git` says; the build runs it, and its test covers a marked file and an unmarked one.
- No `mockGit` answer is left in a test but one for a failure no scene can make git give, each with a comment naming why; no made-up hash or git output (`abc`, `c0ffee`, `aaa1`, `"1".repeat(40)` and the like) is left.
- `npm run release` runs `npm run record-git -- --all --check`.
- A full `npm test` starts git only in the `// test-git: real` files, measured with `npm run test-processes` if that tool exists by then, else the process-logging preload the handoff names. The handoff gives the git process counts before and after the story.
- `docs/meta/testing.md#lean-tests` says that a test replays recorded git and starts it only in a `// test-git: real` file; how to record (`npm run record-git -- <module>`) and when (replay's failure, an edited scene, a new git); and no longer asks a module that writes to the repo or parses multi-line output to keep a real-repo test.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.
