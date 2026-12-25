# Build jobs that parse seed from the lookahead cache by the job table

**Status:** IDEA, 2026-12-25.

**Related:** [parser-pipeline.md#lookahead-cache](../../../meta/parser-pipeline.md#lookahead-cache), [test-caches.md#build-job-cache](../../../meta/test-caches.md#build-job-cache), [`scripts/lib/build-jobs.ts`](../../../../scripts/lib/build-jobs.ts), `build-jobs-seed-lookahead.md`, `lint-ageben-seed-lookahead.md`.

## Problem

A build job that parses starts with a cold sentence parser unless its script opts in, and each job was given the same fix by hand: `grammar rows` and `lint agent summaries` (`build-jobs-seed-lookahead` C1), then `lint ageben` (`lint-ageben-seed-lookahead` C1). Each time the fix is the same pieces:

- `useLookaheadCache(undefined, { save: false })` in the script, after its arguments are parsed;
- `tmp/cache/lookahead.json` in the job's `caches` in `BUILD_JOBS`, without which each save of the file runs the job again;
- the job's name in the *Opt-in* bullet of `parser-pipeline.md`, and its reads recorded again.

A script with a page cache of its own needs one more: the file among the paths `PageCache` counts as covered, without which each save empties the cache. Nothing fails when a piece is forgotten: the job only runs more often than it needs to.

## The general change

- **One field in the job table** (`seeds: true`) from which the build starts the job with a preload that seeds only, as `scripts/lib/lookahead-preload.ts` does for the test shards, and from which the job's key leaves the lookahead file out. No script then calls `useLookaheadCache` for the build's sake.
- **`PageCache` leaves the lookahead file out itself**, since the file changes no result.
- **A job that reads ALL(\*) ambiguity reports never takes the field,** since a seeded parser skips them. No build job reads them today, only `grammar-check`.

Not known yet: which other jobs parse enough to gain. The gain also depends on the saved file: `lint ageben` took about 25% less user CPU with a file that held every state it needs, and about 7% less with one that held few.
