# Split the types of the grammar rows

**Status:** IN PROGRESS, 2027-01-01, phase 1.
**Landable cut:** none (nothing built yet)

## Work map

- D1 (`hygiene -- --check source-size` lists none of the story's files): C1, open.
- D2 (`deps -- --check-move` shows no change to a moved body): C1, open.
- D3 (`grammar-rows -- --lint` and `lint:meta-docs` pass): C1, open.
- D4 (`engine-diff -- --save --reuse` before the first edit, `engine-diff -- --diff` with no change after the last): C1, the save started before the first edit.
- D5 (`round-trip -- --check` passes): C1, open.
- D6 (`npm test` passes): C1, open, by the full verify.
- D7 (`verify -- --changed` passes, run once, last): C1, open, by the full verify.

- C1 (D1, D2, D3, D4, D5, D6, D7): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: the two moves with `move-decl` (31 names to `src/grammar/claim-types.ts`, 22 to `src/grammar/solver-types.ts`), the banners by hand, the lint's `EXEMPT` list, and each mention of a moved name. **Files:** `src/grammar/types.ts`, `src/grammar/claim-types.ts`, `src/grammar/solver-types.ts`, `src/lint/grammar-literals.ts`, `src/lint/grammar-literals.test.ts`, `src/forms/map.ts`, `docs/meta/form-tables.md`, `docs/meta/grammar-tables.md`, `docs/meta/design-search.md`, and the import lines of about 200 importers under `src/` and `scripts/`.

## Open files

None.

## Facts

- Dry runs of both moves pass. Forecast: one phase, as the story's `size` says.

## Decisions settled

None; the story leaves none open.
