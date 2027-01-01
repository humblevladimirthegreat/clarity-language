---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "ledger",
  "audit": "review",
  "opportunity": "scoped-verify-misses-indirect-tests"
}
---
A story of standing epic `optimization.md` (kind `ledger`, audit `review`), from the 2026-12-31 refill (scouts S3 and S4): a scoped check of a change to the engine also runs the six tests that pin what the engine writes, and a scoped check of many test files no longer runs out of memory. It takes the ledger opportunity `scoped-verify-misses-indirect-tests`.

It adds tests to a check and takes none away. The check's result line then counts more test files, and nothing else it prints changes.

## Part 1: The tests that pin the engine's output

`changedScope` (`scripts/lib/changed-scope.ts:153`) selects a changed source's own test and the tests that import it directly. `changedReach` (`scripts/lib/changed-reach.ts`) adds the tests beside its importers, and only names the rest. A test that pins what the engine writes reaches the engine through other modules, so it fails only in the full `verify`, and the owner then pays for a second one.

One such test is handled already: `ROUND_TRIP_RATCHET_TEST`, selected for any change under `ROUND_TRIP_FOLDERS` (lines 134 to 136 and 197). Do the same for these six:

- `src/argument/ending.test.ts`
- `src/knowledge/stored-hashes.test.ts`
- `src/truth-check/truth-check.test.ts`
- `src/game/pack.test.ts`
- `src/round-trip/round-trip.test.ts`
- `src/agent/permissions/check.test.ts`

1. Put the tests in one list, with the ratchet's, and select them where the ratchet is selected, for a change under the same folders. Each entry has a comment with the run in which only the full `verify` caught it.
2. In a wave (while the run's unit worktrees exist, `wave` in `runChanged`, `scripts/verify.ts:516`), leave the six out, as the doc-reading tests are left out then: each leaf's check must stay small, and the phase's full `verify` runs them. The ratchet stays as it is.
3. Time the six in one shard, as a scoped check runs them, and drop from the list any that takes more than 15 s there, naming it in the commit message.
4. The edit-time warnings that name some of these tests (OPT-291, OPT-314 and OPT-320 in the ledger) tell an agent to run them by hand. Where a warning says only that, and the scoped check now runs the test, take the test out of the warning and say so in the commit message. The ledger itself changes only through its script.

## Part 2: The number of shards

`testJob` (`changed-scope.ts:120`) sets `TEST_SHARDS` to 1 for any number of test files, and a shard's heap is capped at 2 GB (`HEAP_MB`, `scripts/test.mjs`). Two scoped checks ran out of heap and gave no result. Part 1 adds files to that one shard, so this goes with it.

1. Measure how much heap each test file keeps: a full `npm test -- --memory`, which takes no file names, then `npm run test-times -- --memory`.
2. Have `testJob` choose the number of shards by the number of files: 1 up to a limit, then the fewest that keep each shard well under the cap. Start from a limit of about 100 files and 2 shards, and go to 4 only when the measurement asks for it, since four shards may hold up to 8 GB in one test slot.
3. Its doc comment gives the limit and the measurement behind it.

**Files:** `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `scripts/verify.ts` for the wave, `scripts/verify.test.ts` if it pins a selection, and `scripts/hooks/edit-advice.mjs` with its test, which hold the warnings.

## Evidence

Scout files `docs/plans/run-state/optimization-refill-2026-12-29/S3.md` (`## scoped-check-runs-pinned-tests`) and `S4.md` (`## scoped-check-more-shards`, from `tips-from_event-roots-walking-walks.md` sketch 5 and `tips-from_every-day-and-per-day.md` sketch 4).

- **The opportunity:** 9 retros, about 960k weighted tokens and 47.8 critical-path minutes. Five of the nine, with about 625k and 31.8 minutes, are failures of these six tests. The others the ledger names (`translate-although`, `word-shape`, `scope-profiles`, `claims-brief`) this story does not catch.
- **How often they are left out:** with each of 539 sources under `src/forms/`, `src/parse/`, `src/grammar/`, `src/interpret/` and `src/realize/` changed alone, the scoped check leaves out each of the six for 323 to 429 of them, and 4.2 of the six on average.
- **Their cost:** all six take 10.5 s of wall time and 38 s of CPU in four shards (one run). In one shard, as a scoped check runs them, they take longer. That was not timed.
- **The shards:** two scoped checks ran out of heap, 376 files after 327 s and 217 files after 224 s: about 8 to 11 critical-path minutes and 127k weighted tokens together. A later check of 201 files passed in one shard.

The sketches on shards are for the user because "it changes how a check runs, which is on no unattended list".

## Definition of Done

- `npm test -- scripts/lib/changed-scope.test.ts scripts/verify.test.ts` passes, with cases for an engine source (the listed tests added), the same in a wave (left out), a page and a script (none added), and the number of shards below and above the limit.
- With a scratch edit to a source under `src/interpret/` that changes what a stored pack holds, `npm run verify -- --changed` fails on `src/knowledge/stored-hashes.test.ts`; the edit is undone after.
- One list of over 200 test files gives the same pass and fail for each test with `TEST_SHARDS=1` and with the number `testJob` now picks, and no shard runs out of heap with the latter.
- The commit message names the time of the six tests in one shard, the time of `npm run verify -- --changed` on one engine edit before and after, and the heap per shard that set the limit.
- `npm run verify` passes.
