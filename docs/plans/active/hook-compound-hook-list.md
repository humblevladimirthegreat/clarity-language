# Keep the hook list and the leaf front pattern

**Status:** IN PROGRESS, 2026-12-24, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1: C1, open. Variants round trip's output and exit code unchanged.
- D2: C1, open. Profiles before and after, both functions' time cut by more than half.
- D3: C1, open. `npm run engine-diff -- --diff`.
- D4: C1, open. `npm run round-trip -- --check`.
- D5: C1, open. The three named tests, then `npm test`.
- D6: C1, open. `npm run verify`.
- C1 (D1, D2, D3, D4, D5, D6): landable. Size ~10k; forecast one phase.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/forms/hook-compounds.ts`, `src/forms/leaf-front.ts`; settles D1, D2, D3, D4, D5 and D6.

## Open files

None.

## Facts

- The unedited code's profile and output are in `tmp/scratch/prof-before/` and `tmp/scratch/before.out`.

## Decisions settled

None; the story leaves none open.
