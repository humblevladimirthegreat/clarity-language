---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-shard-load"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
A full `npm test` skips a test file whose inputs are unchanged since it passed: `lean-tests.md#result-cache`.

## Definition of Done

- A read hook records every file under the repo root each test file reads in a passing full run, its import closure included, and a full run skips a file whose recorded inputs, Node version and `package-lock.json` are unchanged (`lean-tests.md#result-cache`).
- A file with no record runs; a skipped file's times and keys carry over; the run's summary counts the files skipped.
- `--no-cache` runs every file; `npm run release` and `verify --baseline` pass it; a passed-through environment variable turns the cache off. Each has a test.
- A test edits a file one cached test reads and shows that test runs again, and the others skip.
- A second full run with no change takes under 20 s of test time; the handoff gives both runs' seconds.
- `docs/meta/code-layout.md` describes the cache, `--no-cache`, and where it lives.
- `npm run verify -- --since main` passes.
