---
{
  "epic": "follow-ups.md",
  "after": [
    "test-cost-engine-tests"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine",
    "workflow",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Bring the tool and runner test files under `scripts/` that run past the 5 s test cost budget (`docs/meta/code-layout.md#test-cost`) under it, or give each that must stay slow an allow row that says why.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-11 (user): test files over the 5 s test cost budget (`docs/meta/code-layout.md#test-cost`), tool tests: `scripts/unit-worktree.test.ts` 15.2 s, `scripts/engine-diff.test.ts` 12.8 s, `scripts/grammar-rows.test.ts` 9.9 s, `scripts/lib/run-story-branch.test.ts` 7.4 s, `scripts/lib/sweep.test.ts` 7.0 s, `scripts/lib/backlog-migrate.test.ts` 6.4 s, `scripts/script-help.test.ts` 5.9 s, `scripts/lint-meta-docs.test.ts` 5.7 s, `scripts/lib/heavy-lock.test.ts` 5.1 s, `scripts/lib/backlog-snapshot.test.ts` 5.1 s, `scripts/lib/backlog-store-backup.test.ts` 5.3 s, `scripts/lib/run-story-deps.test.ts` 7.2 s (seconds on a full run, which vary with load). Bring each under the budget, or give it a row in `scripts/lib/test-cost-allow.tsv` naming what it covers that a cheaper test could not.

**State at the refill (2026-12-11):** the full `npm test` of 13:19 (`tmp/logs/test-cost.txt`) flagged these files. Seconds on that run, then the time recorded in `scripts/lib/test-times.tsv`: `scripts/unit-worktree.test.ts` 22.4 (16), `scripts/engine-diff.test.ts` 18.4 (18), `scripts/lib/run-story-branch.test.ts` 13.4 (14), `scripts/lib/backlog-migrate.test.ts` 11.0 (9), `scripts/grammar-rows.test.ts` 10.7 (10), `scripts/lib/sweep.test.ts` 9.0 (11), `scripts/lib/run-story-deps.test.ts` 7.2 (7), `scripts/lib/backlog-snapshot.test.ts` 6.8 (10), `scripts/lib/heavy-lock.test.ts` 5.4 (7), `scripts/lib/backlog-store-backup.test.ts` 5.3 (9). `scripts/script-help.test.ts` now has an allow row (commit 087a3cee8), so leave it. `scripts/lint-meta-docs.test.ts` was not flagged on that run; check it once and leave it if it is under. Many of these files make `git init` repos or worktrees in temp folders, which is what the tests need (`docs/meta/code-layout.md#test-cost`, *No live state*): share one repo per file or `describe` where the tests do not change it, rather than replacing git.

**The change.** For each file, in the order listed (slowest first):

1. Run it alone with `npm test -- <file>` and read each test's duration in the output, to find which tests and which shared setup take the time. A file's budget counts its tests' seconds in a full `npm test` (`scripts/lib/test-times-reporter.mjs`), not loading.
2. Make it faster without covering less. Try these in order: build an expensive fixture once per file or `describe` (`before`, a module-level memo) instead of once per test; use a smaller fixture or input set where a test only needs a few cases to show its point; call the function in process instead of spawning a CLI or `tsx` subprocess, except where the spawn itself is what is being tested; swap `git` work in a temp repo for an in-memory stand-in only where the test is not about git; put files that pay for the same expensive build at load into one shard group (`// test-shard-group: NAME`, `docs/meta/code-layout.md#test-hooks`). Never drop an assertion or a case that covers something no other test covers: removing or weakening a check is on the always-review list.
3. If a file cannot get under 5 s without losing coverage, add a row to `scripts/lib/test-cost-allow.tsv` (`path<TAB>reason`) naming what it covers that a cheaper test could not, like the `scripts/script-help.test.ts` row.
4. If a file now runs under 5 s on a full run with no change, write that in the commit and leave it.

Commit each file's speed-up on its own, so a regression can be traced to one change. Once every file is done, run a full `npm test`, then `npm run test-times -- --write`, and commit `scripts/lib/test-times.tsv` alone.

**Files:** the test files above, their fixtures and helpers, `scripts/lib/test-cost-allow.tsv`, `scripts/lib/test-times.tsv`. Nothing in the runner's own code changes: only the tests do.

## Definition of Done

- A full `npm test` passes, and its `warning: test cost:` lines (`tmp/logs/test-cost.txt`) name none of the files above.
- Each row this story adds to `scripts/lib/test-cost-allow.tsv` has a reason naming what the file covers that a cheaper test could not.
- `npm run verify -- --changed`
