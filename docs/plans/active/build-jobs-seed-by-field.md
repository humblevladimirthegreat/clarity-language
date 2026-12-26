# Build jobs seeded by a field of the job table

**Status:** IN PROGRESS (2026-12-26, phase 1)

**Landable cut:** none (no cluster is committed yet)

Story: `build-jobs-seed-by-field.md`. The idea holds: `grammar rows`, `lint agent summaries` and `lint ageben` each still make their own call to `useLookaheadCache`, and the table lists `tmp/cache/lookahead.json` by hand for each.

## Work map

- D1 (the idea is built): C1, C2. Open.
- D2 (no script a build job runs calls `useLookaheadCache` for the build's sake): C1. Open.
- D3 (a test: a new lookahead file alone runs no job again and empties no page cache): C1. Open.
- D4 (the commit message gives each measured job's user CPU, with and without the file): C2. Open.
- D5 (`npm run build` passes with the same findings): C2, by the full verify. Open.
- D6 (`npm test`): C2, by the full verify. Open.
- D7 (`npm run verify -- --changed`): C2, by the full verify. Open.

- C1 (D1, D2, D3): landable. The field, a preload that only seeds, `PageCache`, and the three scripts on it. `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-cache.ts`, `scripts/lib/page-cache.ts`, a new `scripts/lib/lookahead-seed.ts` beside `scripts/lib/lookahead-preload.ts`, `scripts/lib/changed-scope.ts`, `scripts/grammar-rows.ts`, `scripts/lint-agent-summaries.ts`, `scripts/lint-ageben-docs.ts`, `package.json`, `docs/meta/parser-pipeline.md`, `docs/meta/test-caches.md`, and the tests beside them.
- C2 (D1, D4, D5, D6, D7): landable. The field on each other job that a measurement shows gains 10% user CPU; the jobs' reads recorded again (`scripts/lib/build-job-reads.json`). `scripts/lib/build-jobs.ts`.

Forecast: 1 phase, the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1, then C2, with the files above.

## Open files

None.

## Facts

- Jobs whose imports reach the sentence parser, to measure in C2: `lint sidebar`, `lint cheat sheets`, `lint table sources`, `lint game`, `page readers`, `grammar exceptions`, `unassigned rows`, `claims`, `claims for the solver`, `word test`, `docs:publish`, `flashcards`, beside the three that seed today.
- `takeAmbiguityReports` (`src/parse/sentence-shapes.ts`) is the one reader of the ALL(*) ambiguity reports, and only `scripts/grammar-check.ts` calls it.

## Decisions settled

- **One field or by hand** (story decision 1): the field. Autonomous, General fix or case by case.
- **Which jobs take the field** (story decision 2): those that gain at least 10% user CPU. Autonomous, Code shape.
- **How a job that must not be seeded is kept from it** (story decision 3): a test over the imports of each job with the field, since the reports have one reader. Autonomous, Code shape.
- **How the field reaches the job:** `BUILD_JOBS` is the table with each seeded row expanded (the `--import` argument, and the lookahead file among its `caches`), so the build, `verify`, `build-job-reads` and the job's key all read one row and none can forget it. Autonomous, Code shape.
