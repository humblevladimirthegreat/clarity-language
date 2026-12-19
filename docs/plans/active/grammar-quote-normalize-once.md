# grammar-quote-normalize-once

**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.

**Landable cut:** none (C1 not yet committed).

## Work map

- D1 (grammar-rows outputs unchanged): C1, open. The before outputs are saved in `tmp/scratch/gq-before.txt`, `tmp/scratch/gq-ft-before.txt` and `tmp/scratch/gq-sum-before.txt` (both exit codes 0).
- D2 (engine-diff shows no difference): C1, open; the start record is the `--harness` baseline.
- D3 (the three test files pass with the new tests): C1, open.
- C1 (D1, D2, D3): landable.

Forecast: one cluster, ~80k by `outline --cluster`, one phase; `size` 1 holds.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/grammar/check.ts:780-840`, `src/lint/grammar-absolutes.ts`, `src/lint/summary-verdicts.ts`, `src/grammar/check.test.ts`, `src/lint/grammar-absolutes.test.ts`; settles D1, D2, D3.

## Open files

None.

## Facts

- The story's steps 1 to 5 name every signature; no decision is left open.

## Decisions settled

None.
