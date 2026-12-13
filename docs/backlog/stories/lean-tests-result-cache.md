---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-shard-load"
  ],
  "related": [
    "lean-tests-recorded-git"
  ],
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
A full `npm test` skips a test file whose inputs are unchanged since it passed: `lean-tests.md#result-cache`.

## Definition of Done

- A test file's key hashes its import closure, the non-imported files the doc-reads map records for it, and the inputs every test shares, from `git ls-files -s` and the hashes of edited files only (`lean-tests.md#result-cache`).
- The import scan caches each file's imports by blob hash; a non-literal dynamic `import()` or an unresolved path makes a test file uncacheable, and it always runs. Each case has a test.
- The doc-reads map records reads under `data/` and every other tracked file, not only `docs/`, recorded one test file a process; a full run records nothing.
- A file runs when its key differs, it has no passing key, its doc-reads record is missing or stale, or it failed last time; a skipped file's times and keys carry over; the run's summary counts the files skipped.
- The shards are packed from the files that run, and a run that skips every parser-building file builds no parser.
- `--no-cache` runs every file; `npm run release` and `verify --baseline` pass it; a passed-through environment variable, `TEST_BUDGETS=1` included, and `--budgets` turn the cache off, since the suite record and the per-test budget need every file's times. Each has a test.
- A test edits a source one cached test imports, and a data file another reads, and shows those two run again and the rest skip.
- The check, from start to the packed shards, takes under 1 s on a full checkout with a warm cache and under 3 s with a cold one; the handoff gives both.
- A second full run with no change takes under 20 s in all; the handoff gives both runs' seconds.
- `docs/meta/testing.md` describes the cache, its key, `--no-cache`, and where it lives.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.
