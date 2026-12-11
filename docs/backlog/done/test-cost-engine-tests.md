---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine",
    "learner",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Bring the engine and learner test files that run past the 5 s test cost budget (`docs/meta/code-layout.md#test-cost`) under it, or give each that must stay slow an allow row that says why.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-11 (user): test files over the 5 s test cost budget (`docs/meta/code-layout.md#test-cost`), engine tests: `src/claritish-editor/data.test.ts` 13.0 s, `src/round-trip/round-trip.test.ts` 10.4 s, `src/interpret/translate.test.ts` 8.1 s, `src/interpret/accounting.test.ts` 7.2 s, `src/interpret/solve.test.ts` 7.0 s, `src/interpret/solve-rounds.test.ts` 6.4 s, `src/parse/allstar/fast-first.test.ts` 6.0 s, `src/lexicon-published-lint.test.ts` 5.6 s, `src/parse/gloss-inverse.test.ts` 10.2 s (seconds on a full run, which vary with load). Bring each under the budget, or give it a row in `scripts/lib/test-cost-allow.tsv` naming what it covers that a cheaper test could not.

**State at the refill (2026-12-11):** each file was still flagged by the full `npm test` of 13:19 (`tmp/logs/test-cost.txt`). Seconds on that run, then the time recorded in `scripts/lib/test-times.tsv`: `src/claritish-editor/data.test.ts` 11.7 (16), `src/interpret/translate.test.ts` 8.8 (8), `src/parse/allstar/fast-first.test.ts` 8.8 (10), `src/interpret/solve.test.ts` 8.1 (9), `src/parse/gloss-inverse.test.ts` 7.1 (8), `src/round-trip/round-trip.test.ts` 6.5 (12), `src/interpret/accounting.test.ts` 6.3 (7), `src/interpret/solve-rounds.test.ts` 6.3 (8), `src/lexicon-published-lint.test.ts` 5.2 (9). None has a row in `scripts/lib/test-cost-allow.tsv`. `src/interpret/solve-browser.test.ts` is recorded at 21 s but was not flagged on that run, so check it as well. The `src/interpret/` solver files may share their setup; if they all build the same solver tables, a shard group may be enough.

**The change.** For each file, in the order listed (slowest first):

1. Run it alone with `npm test -- <file>` and read each test's duration in the output, to find which tests and which shared setup take the time. A file's budget counts its tests' seconds in a full `npm test` (`scripts/lib/test-times-reporter.mjs`), not loading.
2. Make it faster without covering less. Try these in order: build an expensive fixture once per file or `describe` (`before`, a module-level memo) instead of once per test; use a smaller fixture or input set where a test only needs a few cases to show its point; call the function in process instead of spawning a CLI or `tsx` subprocess, except where the spawn itself is what is being tested; swap `git` work in a temp repo for an in-memory stand-in only where the test is not about git; put files that pay for the same expensive build at load into one shard group (`// test-shard-group: NAME`, `docs/meta/code-layout.md#test-hooks`). Never drop an assertion or a case that covers something no other test covers: removing or weakening a check is on the always-review list.
3. If a file cannot get under 5 s without losing coverage, add a row to `scripts/lib/test-cost-allow.tsv` (`path<TAB>reason`) naming what it covers that a cheaper test could not, like the `scripts/script-help.test.ts` row.
4. If a file now runs under 5 s on a full run with no change, write that in the commit and leave it.

Commit each file's speed-up on its own, so a regression can be traced to one change. Once every file is done, run a full `npm test`, then `npm run test-times -- --write`, and commit `scripts/lib/test-times.tsv` alone.

**Files:** the nine test files above (and `src/interpret/solve-browser.test.ts` if it is over), their fixtures and helpers, `scripts/lib/test-cost-allow.tsv`, `scripts/lib/test-times.tsv`.

## Definition of Done

- A full `npm test` passes, and its `warning: test cost:` lines (`tmp/logs/test-cost.txt`) name none of the files above.
- Each row this story adds to `scripts/lib/test-cost-allow.tsv` has a reason naming what the file covers that a cheaper test could not.
- `npm run verify -- --changed`
