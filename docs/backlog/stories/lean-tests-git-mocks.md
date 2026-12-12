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
- Each test of such a module passes a `node:test` mocked function as its `GitRun`, except one test a module against a real `git init` repo; no test checks git's own behaviour (`docs/meta/testing.md#lean-tests`).
- The backlog store's tests open SQLite in `:memory:` unless a file is their subject.
- Any mocking package added is named in the handoff with the library `node:test`'s mock could not stand in for.
- Test files that build a real git repo take at most 15 s together in a full run (50 s at the epic's measure); the handoff gives the before and after `npm run test-times -- --areas` lines.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.

## Open decisions

1. **How to read D5.** This measure counts every test file that runs `git init` or `git clone`: 37 files, 92.9 s before the story. It is now 18.4 s across 34 files. The story's 15 s is 30 % of the epic's 50 s; 30 % of 92.9 s is 27.9 s.
   - (a) Hold this measure to 15 s. Another phase cuts about 3.5 s more, from backlog-migrate (4.0 s), unit-worktree (2.8 s) and the files near 1 s.
   - (b) Hold this measure to 30 % of its before figure, 27.9 s. D5 holds at 18.4 s.
   **Recommendation:** (b), medium confidence. The 15 s was 30 % of a 12-file measure, and full-run seconds move with the machine's load (about 9 in this run).

   **User decision (2026-12-12):** (b), medium confidence. The 15 s was 30 % of a 12-file measure, and full-run seconds move with the machine's load (about 9 in this run).

2. **How to read D6.** These story tests are in the per-test warnings at load 9:
   - `backlog.test.ts` backup/restore, 1.1 s.
   - Three modules' one real-repo tests, 0.5 to 0.6 s each, all under 0.4 s when run alone.
   - (a) A module's one real-repo test may show in the warnings when it is under 0.5 s alone. Backup/restore moves onto a mocked git, since `backlog-store-backup.test.ts` already tests the real clone. That needs `backlog.ts`'s `snapshotGit` to take its `input` from the caller.
   - (b) All of them may show.
   - (c) None may show: (a), plus allow rows or further cuts for the three.
   **Recommendation:** (a), medium confidence. D2 keeps one real-repo test per module, and each costs less than the budget when run alone.

   **User decision (2026-12-12):** (a), medium confidence. D2 keeps one real-repo test per module, and each costs less than the budget when run alone.
