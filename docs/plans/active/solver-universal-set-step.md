# One step for a closed universal's set

**Status:** IN PROGRESS, 2026-12-23, phase 1.
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (`steps.test.ts`, `translate-universals.test.ts`, `translate-hooked-join.test.ts`, the last two unchanged): C1, open.
- D2 (`engine-diff -- --diff` with zero differences): C1, open.
- D3 (`round-trip -- --check`): C1, open.
- D4 (`npm test`): C1, open.
- D5 (`verify -- --changed`): C1, open.
- C1 (D1, D2, D3, D4, D5): landable. The step, its writers, the flags and the tests, about 28k by `outline --cluster`.

Forecast: 1 phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `src/interpret/steps.ts`, `src/interpret/steps.test.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-steps.ts`, `src/interpret/translate.ts`.

## Open files

None.

## Facts

- `universalSet(list)` returns `{ row, leftovers, … }`, told apart by `row`: 8 (*every K but X*, its `kind`), 88 (no kind), 89 (the role compound), 92 (the hook and its landmark).
- `Every` and `HeadShape` carry `row` in place of `anyKind`, `domain` and `bound`.

## Decisions settled

- The general change, (a): the user, 2026-12-23.
- `universalRange`, `universalDomain` and `universalBound` stay in `steps.ts` as the unexported cases of `universalSet` (autonomous): the `keys` cells of rows 8, 88, 89 and 92 in `src/grammar/` name them, so no grammar row changes.
