**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (grammar-rows `--rulings --check --render --prose` and `--teaching` output and exit codes unchanged): C1, open. Before outputs saved in `tmp/scratch/se-before.txt` and `tmp/scratch/se-teach-before.txt`, both exit 0.
- D2 (`engine-diff --diff` shows no difference): C1, open. Start record taken by the baseline's `--harness`.
- D3 (`npm test -- src/grammar/teaching.test.ts src/grammar/check.test.ts` passes with the new test): C1, open.
- C1 (D1, D2, D3): landable.

Forecast: one phase (C1 is two files, well under 100k), matching `size` 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/grammar/teaching.ts` (memo `EXAMPLES` in `citedExamples`, `ReadonlyArray` examples field), `src/grammar/teaching.test.ts` (new memo test). Settles D1, D2, D3.

## Open files

None.

## Facts

- `checkGrammarFiles` (`src/grammar/check.ts:97-101`) caches one `sectionsOf` object per page, so a memo keyed by that object hits across cites.
- The test helper `sectionsFrom` in `teaching.test.ts` builds a new object per call, so the memo misses there; the new test holds one object across calls.

## Decisions settled

None open: the story fixes the design.
