# forms-drill-all-flag handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

**Landable cut:** none (C1 not started).

## Work map

- D1 (output without `--all` byte-identical, before files saved in `tmp/scratch/`): C1, before files saved, after check open.
- D2 (`--drill closed.pronoun --all` writes more than three differences when the count is over 3): C1, open.
- D3 (`--all` without `--drill` refused): C1, open.
- D4 (`npm test -- src/forms/drill.test.ts` passes with the new case): C1, open.
- D5 (`npm run -s typecheck` passes): C1, open.

- C1 (D1, D2, D3, D4, D5): landable.

Forecast: one phase (cluster ~23k by `outline --cluster`); `size` 1 holds.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/forms/drill.ts`, `scripts/forms.ts`, `src/forms/drill.test.ts`; settles D1, D2, D3, D4, D5.

## Open files

None.

## Facts

- `closed.pronoun` is row-driven now (0 differences), so D2 holds vacuously for it; `closed.discourseHook` has one differing text (`zumxual blayan vezuvel.`, realize stage), which the new test repeats four times to fill `rest`.

## Decisions settled

None.
