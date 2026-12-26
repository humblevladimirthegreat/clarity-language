# full-check-variants: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1.
**Landable cut:** none (no cluster has landed yet).

## Work map

- D1 (no build and no `verify` runs the variants; `npm run full-check -- --check round-trip-variants` does): C1, open.
- D2 (a test: a rise in one key and a lost ok trip each become a failure that names the key or the trip): C1, open.
- D3 (`npm run -s deps -- --uses` finds no declaration left that only the job used): C2, open.
- D4 (no page under `docs/meta/` and no agent definition says the build or `verify` runs the variants): C3, open.
- D5 (`scripts/lib/full-check-passes.json` holds a pass for `round-trip-variants`): C1, open.
- D6 (`npm test` passes): C3, open.
- D7 (`npm run verify -- --since origin/main` passes): C3, open.

Clusters:

- C1 (D1, D2, D5): landable. The job leaves `BUILD_JOBS`, `NOT_SCOPED`, `SINCE_BUILD_JOBS` and the read records, and becomes the check, with its pass and its row in `full-check.md`.
- C2 (D3): landable. The inherited-from-main keys, the fork record, its store and its tests go.
- C3 (D4, D6, D7): landable. The pages say when the variants run now, and the epic says how a refill reads a fall.

Forecast: one phase, as the story's size says. The three clusters read about 60k tokens together, and most of it is read already.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D5): `scripts/full-check.ts`, `scripts/lib/full-check-output.ts`, `scripts/lib/full-check-output.test.ts`, `scripts/lib/full-check-passes.json`, `scripts/lib/build-jobs.ts`, `scripts/lib/changed-scope.ts`, `scripts/lib/build-job-reads.json`, `scripts/verify.ts`, `scripts/lib/verify.test.ts`, `docs/meta/full-check.md`
- C2 (D3): `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/shared-store.ts`, `scripts/lib/variant-fork-record.ts`, `scripts/lib/variant-fork-record.test.ts`, `scripts/lib/test-doc-reads.json`
- C3 (D4, D6, D7): `docs/meta/realizer.md`, `docs/meta/parser-pipeline.md`, `docs/meta/solver.md`, `docs/meta/procedures/conducting.md`, `docs/backlog/epics/full-check.md`

## Open files

None.

## Facts

- The branch forks from `main` at `1cc2bf73f`. The pass is written by hand, not by `--save-passes`, which refuses a run on a branch whose code differs from `main`'s: the job's own command ran on that commit's code before the first edit, as step 4 of the story asks.

## Decisions settled

1. **What a failure's `case` is.** Autonomous (code shape): the key alone for a rise or a new key, and the trip's ok-list line for a lost trip. A count in the case would make `--blame` take one fault for two.
2. **How a refill learns of a fall.** Autonomous (code shape): a fall is no failure, so the check passes and its note names the count of keys that fell, which the result line and `tmp/logs/full-check.json` show.
3. **What the `word test` job waits for.** Autonomous (code shape): it waited for the job that leaves (`after` in the job table), so its next predecessor is chosen by the build's measured peak.
