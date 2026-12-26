# claims-solver-in-shares: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (nothing is built yet).

## Work map

- D1 (same output, exit code and passes file before, with `--jobs 1` and with the job's `--jobs`): C1, open
- D2 (the same with two claims made false): C1, open
- D3 (the five test files pass, with the three new cases): C1, open
- D4 (the commit message names time, CPU and peak memory for each count): C1, open
- D5 (`npm run verify` passes): C1, open

One cluster, since every file serves the one flag. Forecast: one phase, as sized.

- C1 (D1, D2, D3, D4, D5): landable. `scripts/claims.ts`, `scripts/lib/claims-run.ts`, `scripts/lib/claims-shard.ts` (new), `scripts/lib/claims-shard.test.ts` (new), `scripts/lib/claims-run.test.ts`, `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-reads.json` and `scripts/lib/test-doc-reads.json` (each written by its command).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: the files above.

## Open files

None.

## Facts

- `claims-solver.ts` imports `claims-run.ts` for its types alone, and the key's scan leaves type imports out, so an edit to `claims-run.ts` changes no key of `tmp/cache/claims-solver.json`.
- 89 of the 503 or more filed claims are the solver's.

## Decisions settled

The story leaves these to measurement, all autonomous:

- How many processes the job takes: open, by the story's step 5.
- From how many claims forks pay: open, by the story's step 4.
