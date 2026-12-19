# Keep the test doc-reads record current at each merge

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from one follow-up item the retro tiered *needs-user*.

**Related:** [`scripts/lib/test-doc-reads.json`](../../../../scripts/lib/test-doc-reads.json), [`scripts/test-doc-reads.ts`](../../../../scripts/test-doc-reads.ts), [`scripts/lib/run-queue-slots.ts`](../../../../scripts/lib/run-queue-slots.ts) (`MERGE_SAFE_PATHS`), [result cache](../../../meta/test-caches.md#result-cache).

## Problem

- 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_gap-classes-carry-consumers.md` sketch 1): `scripts/lib/test-doc-reads.json` has no current record for many test files: `npm run -s test-doc-reads` lists 51 `not recorded` files today. Nothing on `main` keeps the record current. The retro tiered it "needs-user: the run queue's merge step is runner machinery".

Still so on 2026-12-18: `npm run -s test-doc-reads` prints 53 lines with `not recorded`. A test with no current record runs for any doc change in `verify --changed` (the `--changed` help, `scripts/verify.ts:156`) and always runs in a full `npm test` (the result cache), so each missing record costs every scoped check and every full run. `scripts/lib/test-doc-reads.json` is already in `MERGE_SAFE_PATHS` (`scripts/lib/run-queue-slots.ts:46`), so two runs may both change it.

## Sketch

1. Record the missing files once: `npm run test-doc-reads -- --write` on the files it lists.
2. Have the run queue's merge step (`scripts/run-queue.ts` or `scripts/lib/run-queue-*.ts`) run `npm run -s test-doc-reads -- --write FILE…` on each test file the story's branch changed that has no current record, and commit the record with the merge.

## Open questions

1. **Where the record is kept current.** (a) The merge step, as sketched (runner machinery, the user's call); (b) the phase owner's end of phase, in `conducting.md`, so a story records its own tests before its full verify; (c) a check that fails a story whose changed tests lack a record. **Recommendation:** (b) with (c) as its check: the story that changes a test records it where its owner already runs tests, and the runner stays as it is (confidence: medium).
2. **Step 1 alone.** Recording the 53 files once needs no ruling and fits a follow-ups story or an open hygiene story (`hygiene-test-cost-slowest.md` and `hygiene-split-resolve-read-test.md` already run `test-doc-reads -- --write` on their own files); without step 2 or its replacement the list grows back.
