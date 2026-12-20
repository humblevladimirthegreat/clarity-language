**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).

**Landable cut:** none (C1 not yet built).

## Work map

- D1 (`engine-diff --diff` shows no difference): C1, open.
- D2 (`round-trip --check` shows no change): C1, open.
- D3 (`forms -- --drill --compare` exits 0): C1, open.
- D4 (the four named test files pass with the new test, timed with `--times` before and after): C1, open.
- D5 (`npm test` passes): C1, open.
- C1 (D1, D2, D3, D4, D5): landable (one memo change with its test; output unchanged).

Forecast: one cluster, `outline --cluster` ~56k, so one phase, as the story's `size` of 1 says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/forms/code-respell.ts` (shared code tables memo, story step 1), `src/parse/gloss-inverse.ts` (split `lazyGlossIndex` into a code part memoized per code-tables object and a per-tables part, steps 2 and 3), `src/parse/gloss-inverse.test.ts` (the new test, step 4), `scripts/lib/test-cost-allow.tsv` (step 5, only if `src/forms/drill.test.ts` then fits its budget). Checks: `src/forms/drill.test.ts`, `src/parse/gloss-index-lazy.test.ts`, `src/forms/code-respell.test.ts`. Settles D1, D2, D3, D4 and D5 together.

## Open files

None.

## Facts

- The baseline started with `--harness`, so the engine-diff start record is the branch's fork from `main`.

## Decisions settled

None yet; the story leaves no design decision open (the fingerprint of step 1 is the owner's implementation choice among the ones the story names).
