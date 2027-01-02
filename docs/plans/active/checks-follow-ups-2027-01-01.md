# Handoff: checks follow-ups 2027-01-01

**Status:** IN PROGRESS, 2027-01-01, phase 1 done.
**Landable cut:** C8: D3, D7, D8, D9, D10, D11 and D12 hold through it.

## Work map

- D1 (Part 1, every item): C1, C2, C3 done; C4 and C9 left.
- D2 (Part 1, a test each): C2, C3 done; C4 adds its own.
- D3 (the last line of 1 MB): C1; holds.
- D4 (a lexicon edit's scoped check ends): C9; open.
- D5 (`npm test -- --memory`): C2 holds the fix; the whole run is C9's.
- D6 (the peak of each step at 16 GB): C4; measured, not lowered.
- D7 (Part 2, every item): C5, C6, C7; holds.
- D8 (Part 2, a test each): C5, C6, C7; holds.
- D9 (both type checks agree): C6; holds.
- D10 (`run-bundled.test.ts`): C7; holds.
- D11 (Part 3, every item): C8; holds.
- D12 (Part 3, a test each): C8; holds.
- D13 (build and test pass): C9; open.
- D14 (`verify -- --changed`): C9; open.

Clusters:

- C1 (D3): landable. Dropped: fixed before the story began.
- C2 (D1, D2, D5): landable. Done.
- C3 (D1, D2): landable. Done.
- C4 (D1, D2, D6): landable. The test step's peak on a machine of 16 GB.
- C5 (D7, D8): landable. Done.
- C6 (D7, D8, D9): landable. Done.
- C7 (D7, D8, D10): landable. Done.
- C8 (D11, D12): landable. Done.
- C9 (D1, D4, D5, D13, D14): landable. The measured runs, the full verify, the landing.

**Files:** `scripts/build.mjs`, `scripts/lib/build-jobs.ts`, `scripts/lib/build-jobs.test.ts`, `scripts/test.mjs`

## Done items that hold

- D3: `src/define-cli.test.ts` and the measured run under `## Dropped` of the story.
- D7, D8, D9, D10: phase 1, by `scripts/lib/verify-reuse.test.ts`, `src/lint/grammar-literals.test.ts`, `scripts/lib/run-bundled.test.ts`, and both type checks run after an edit of five files of `src/parse/` (no error in either).
- D11, D12: phase 1, by `scripts/lib/meta-docs-identifiers.test.ts`, `scripts/lint-anchors.test.ts`, `scripts/page-refs.test.ts`.

## Closed files

- `scripts/lib/shares.ts`, `scripts/lib/shares.test.ts`
- `scripts/test-doc-reads.ts`, `scripts/lib/doc-reads.ts`, `scripts/lib/doc-reads.test.ts`, `scripts/lib/doc-reads-preload.cjs`
- `scripts/lib/retie-inputs.ts`, `scripts/lint-ageben-marks.ts`, `scripts/lib/verify-reuse.ts`, `scripts/lib/verify-reuse.test.ts`, `scripts/lib/build-job-cache.ts`
- `src/grammar/index.ts`, `src/grammar/types.ts`, `src/lint/grammar-literals.ts`, `src/lint/grammar-literals.test.ts`
- `scripts/lib/run-bundled.mjs`, `scripts/lib/run-bundled.test.ts`
- `scripts/lib/meta-docs-identifiers.ts`, `scripts/lib/meta-docs-identifiers.test.ts`, `scripts/lint-anchors.ts`, `scripts/lint-anchors.test.ts`, `scripts/page-refs.ts`, `scripts/page-refs.test.ts`
- `docs/meta/test-caches.md`

## Clusters left

1. C4 (D1, D2, D6): `scripts/build.mjs` (the `env` of the `test` entry in `job()`: `TEST_SHARDS: process.env.TEST_SHARDS ?? "4"`), `scripts/lib/build-jobs.ts` (`jobsAtOnce`, the comment above the `test` row), `scripts/lib/build-jobs.test.ts`. Where the build runs one job at a time, give the test job three shards, by a function beside `jobsAtOnce` with a test. Facts has the peaks.
2. C9 (D1, D4, D5, D13, D14), no files of its own:
   - `npm test -- --memory` passes whole (D5).
   - D4: with an uncommitted edit of one English gloss in `data/lexicon-published.csv`, `npm run verify -- --changed` ends with a result and no shard out of heap; then restore the file. Three shards for a list over 100 files landed in `ebb6d73b0`, whose message gives 191 s for a lexicon edit's 427 files. Add the item to the story's `## Dropped` with that commit and the run's figure.
   - Try the build's new failure once: take `lint workarounds` out of `READER_JOBS`, run `BUILD_SKIP_TEST=1 npm run build`, see `✗ reader jobs` with its line, and put it back.
   - The full verify, then the landing.

## Open files

None.

## Facts

- The peaks of each step, one job at a time with nothing cached (`BUILD_JOBS_AT_ONCE=1 BUILD_NO_CACHE=1 TEST_NO_CACHE=1 npm run verify -- --baseline --snapshot`, anonymous memory as the guard counts it, 2027-01-01), in MB: the whole 9,036, reached in the test step; `test` 8,214 (four shared shards of 1,276 to 2,017 and the own-process shard's children), `docs:publish` 5,227, `word test` 4,444, `lint typed` 3,261, `tsc` 2,768, `lint meta docs` 1,162, `grammar rows` 1,023, every other job under 800. `verify` itself holds about 820 beside each.
- That run was stopped at the 15 minute cap of a heavy run in its test step, beside another story's work, so this checkout has no baseline yet: start one with `npm run verify -- --baseline --reuse --snapshot`.
- The sampler: `node tmp/scratch/peaks.mjs ID OUT.json` in the background, then the run with `STORY_PROBE=ID` in its environment. The test job runs alone after every other job in any build, so a plain full verify with `TEST_SHARDS=3 TEST_NO_CACHE=1` measures its step.
- The phase's full verify, on the commit before `99ec74d62`, failed on `scripts/lib/epic-folders.test.ts` alone, which that commit fixes (its test, the type check, eslint and `lint anchors` pass). It is C9's full verify that shows the branch green.
- Beside another story's leaves, a full verify was stopped once at the machine's memory floor; `BUILD_JOBS_AT_ONCE=3` let the next one finish, in 622 s.
- Three shards hold more files each under the 2,048 MB heap cap of `scripts/test.mjs` (`HEAP_MB`). When a shard runs out of heap in C4's run, run the four shards fewer at a time instead, which keeps each one's files as they are.
- `scripts/build.mjs` runs in plain Node: a module that imports the runner's TypeScript is loaded there with `await import(…)`, after the runner's plain exports.
- `GrammarFileWith<K>` in `src/grammar/types.ts` types a grammar file whose importers read a table from it by name.
- No file was deleted.

## Decisions settled

- Each grammar file states `GrammarFile` as its type in place of `satisfies` (autonomous, code shape): the general change for both errors of the item, and it makes the type check faster.
- `unlistedReaders` counts a glob from a folder above the backlog by the files the job then read (autonomous, code shape): `lint typed` and `lint runner edge` glob the checkout and read nothing there.
- `page-refs` marks a cite in a data file or a test's data `(data)` (autonomous, code shape).
