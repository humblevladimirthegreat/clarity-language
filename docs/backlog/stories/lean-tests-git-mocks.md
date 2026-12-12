---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-budgets"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Mock git through `GitRun` with `node:test`'s mock, and SQLite in memory: `lean-tests.md#git-mocks`.

## Definition of Done

- No source under `scripts/` or `src/` spawns `git` but `scripts/lib/git-run.ts`; each module that runs git takes a `GitRun` (`lean-tests.md#git-mocks`).
- Each test of such a module passes a `node:test` mocked function as its `GitRun`, except one test a module against a real `git init` repo; no test checks git's own behaviour (`docs/meta/code-layout.md#lean-tests`).
- The backlog store's tests open SQLite in `:memory:` unless a file is their subject.
- Any mocking package added is named in the handoff with the library `node:test`'s mock could not stand in for.
- Test files that build a real git repo take at most 15 s together in a full run (50 s at the epic's measure); the handoff gives the before and after `npm run test-times -- --areas` lines.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.
