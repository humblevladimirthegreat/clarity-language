# site-data-one-process: handoff

**Status:** IN PROGRESS, 2027-01-01, phase 1 (preflight).

**Landable cut:** none (C1 is not built yet).

**Files:** `scripts/lib/site-data.ts`, `scripts/lib/site-data.test.ts`, `scripts/publish-docs-extras.mjs`, `docs/grammar/.vitepress/lib/made-data.ts`, `docs/grammar/.vitepress/lib/{search-examples,translation-reference,llm-context,english-helper,flashcards,wizard,claritish-editor}.data.ts`, `scripts/lib/build-jobs.ts`, `scripts/lib/build-jobs.test.ts`, `docs/meta/test-caches.md`, `docs/meta/parser-pipeline.md`

## Work map

- D1 (same site before and after): C1, open.
- D2 (each JSON file equals its loader's data; a missing file throws): C1, open.
- D3 (build job tests; a second build skips `docs:publish`, an edit of a file only the new process reads runs it): C1, open.
- D4 (times and peak memory in the commit message): C1, open.
- D5 (`npm run verify` passes): C1, open.

- C1 (D1, D2, D3, D4, D5): landable. All of the story, about 25k of files, one phase.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: every file above.

## Open files

None.

## Facts

- A job's reads are recorded by each run of it (`scripts/lib/doc-reads-preload.cjs`), which follows a Node child through `NODE_OPTIONS`, the modules it loads included. A read under `tmp/` outside the row's `caches` and `outputs` makes the job run on every build (`recordedReason`, `recordOf` in `scripts/lib/build-job-cache.ts`).

## Decisions settled

- **The command `npm run build-job-reads` is gone** (788bf1ef1: each run records its own reads), and with it `build-job-reads.json`. The story's step 6 is then only the page. Autonomous: the record it asks for is made by the build itself.
- **The seeded child stays out of the key through the row's `caches`**, which takes `tmp/cache/lookahead.json` without `seeds`; the folder of JSON files goes under the row's `outputs`, since the job writes it. Autonomous.
