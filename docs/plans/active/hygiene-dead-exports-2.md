# Dead exports, part 2: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (no story file listed by `dead-exports`): C1, open.
- D2 (`engine-diff` saved before the first edit, no change after the last): C1, start record saved, diff open.
- D3 (`round-trip -- --check`): C1, open.
- D4 (`npm test`): C1, open.
- D5 (`verify -- --changed`): C1, open; the full `verify` meets it.

- C1 (D1, D2, D3, D4, D5): landable. The six deletions in `scripts/lib/design-search/estimate.ts`, `src/forms/word-codes.ts` and `src/grammar/types.ts`, about 4k.

Forecast: 1 phase, as sized.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `scripts/lib/design-search/estimate.ts:61-62`, `src/forms/word-codes.ts:60-67`, `src/grammar/types.ts:19`, `src/grammar/types.ts:1053`.

## Open files

None.

## Facts

- All six names were checked again on this branch and none has gained a user; only the line numbers in `src/grammar/types.ts` moved.

## Decisions settled

None; the story leaves none open.
