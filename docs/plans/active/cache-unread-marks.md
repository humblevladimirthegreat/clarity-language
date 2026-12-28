# The marks of files a test did not read

**Status:** IN PROGRESS, 2026-12-28, phase 1.
**Landable cut:** none (no cluster is committed yet)

**Files:** `scripts/lib/test-cache.ts`, `scripts/lib/doc-reads.ts`, `scripts/test-doc-reads.ts`, `scripts/lib/full-check-records.ts`, `scripts/lib/test-cache.test.ts`, `scripts/lib/test-doc-reads.json`, `docs/meta/test-caches.md`

## Work map

- D1 (the test in `test-cache.test.ts`): C1, open
- D2 (`test-caches.md#result-cache`): C1, open
- D3 (`moved-inventory.test.ts` recorded again, `read-records` names no file for it): C1, open
- D4 (the count of test files run after a change to `drill-sets.ts`, in the last commit): C1, open; before the change 246 of 960, 179 of them with no key
- D5 (`npm test`): C1, open
- D6 (`verify --since origin/main`): C1, open

- C1 (D1, D2, D3, D4, D5, D6): landable. The marks go, the key holds each file the code names, and a path in backticks inside a quoted note is no name. Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D6): `scripts/lib/test-cache.ts`, `scripts/lib/doc-reads.ts`, `scripts/test-doc-reads.ts`, `scripts/lib/full-check-records.ts`, `scripts/lib/test-cache.test.ts`, `scripts/lib/test-doc-reads.json`, `docs/meta/test-caches.md`

## Open files

None.

## Facts

- The two probes are `tmp/scratch/marks-cost.ts` (the cost of each way over the merges since the records were last made whole) and `tmp/scratch/edit-count.ts` (the tests a one-file change runs).

## Decisions settled

- **The marks go** (autonomous, the choice the story leaves to the owner). Over the 46 merges since `943fe58bd`, a full `npm test` runs 13,803 test files with the marks as they are, 16,364 with a closure hash beside them, and 16,447 with no marks. The hash saves next to nothing, since the closure of 650 of the 781 tests with a key had changed within three days. It would also keep a mark after a change to a data file that decides what is read.
- **A path in backticks inside a string is no name** (autonomous, code shape). 2,028 of the 2,644 extra runs come from one note of a grammar row that quotes `src/generic-ui/host.ts` in backticks, which the scan took for the end of a template. The scan already means to leave the rows' cites out.
