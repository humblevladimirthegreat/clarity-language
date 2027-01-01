# Handoff: scoped-check-runs-pinned-tests

**Status:** IN PROGRESS, 2027-01-01, phase 1 at preflight.
**Landable cut:** none (nothing is built yet)

**Files:** `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/hooks/edit-advice.mjs`, `scripts/hooks/edit-advice.test.ts`, `scripts/lib/test-doc-reads.json`

## Work map

- D1 (the tests pass, with cases for an engine source, a wave, a page, a script and the shard count): C1, open.
- D2 (an engine edit that changes a stored pack fails `verify -- --changed` on `stored-hashes.test.ts`): C1, open.
- D3 (over 200 test files give the same pass and fail in one shard and in the number picked, with no shard out of heap): C1, open.
- D4 (the commit message names the three measurements): C1, open.
- D5 (`npm run verify` passes): C1, open.
- C1 (D1, D2, D3, D4, D5): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): measure (the six tests in one shard, `verify -- --changed` on one engine edit, the heap each test file keeps), then the pinned list, its wave rule and the shard count in `scripts/lib/changed-scope.ts`, the call and the help text in `scripts/verify.ts`, the warnings in `scripts/hooks/edit-advice.mjs`, and their tests.

## Open files

None.

## Facts

- `planShards` (`scripts/lib/test-shards.ts`) puts every file that imports the sentence parser in the first k shards, k at most one less than the shard count when both kinds are present: with 2 shards all parser files still share one heap, so the count must be measured on a real mix of files.
- Forecast: one cluster, one phase, as the story's `size` says.

## Decisions settled

- The shard count and its limit, autonomous: the story asks for the fewest shards the measurement allows, so the measurement settles them.

