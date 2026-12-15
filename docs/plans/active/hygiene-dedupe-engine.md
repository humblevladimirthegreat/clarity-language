# hygiene-dedupe-engine handoff

**Status:** IN PROGRESS, 2026-12-15, phase 1 (preflight).

## Work map

- D1 (`hygiene --check copies` lists none of the story's files): C1, C2, C3; open.
- D2 (`engine-diff` saved before the first edit, `--diff` shows no change after the last): saved by the phase 1 baseline's `--harness`; diff at the phase's end; open.
- D3 (`round-trip --check` passes): after C3; open.
- D4 (`npm test` passes): open.
- D5 (`verify --changed` passes, run once, last): open.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1, `src/find/edits.ts`, `src/find/rewrite.ts`: one word-patch loop (`applyWordChanges` and `rewrite.ts:365-375`), one span-patch filter (`rewrite.ts:408-420`, `:445-457`); D1.
2. C2, `src/interpret/translate-helpers.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-sake.ts`, `src/interpret/translate-say.ts`: one reading-end helper, one denied-member helper; D1.
3. C3, `src/parse/morph-gloss-tables.ts`, `src/realize/details.ts`: `details.ts` imports the extra-noun table; D1, D3.

## Open files

none

## Facts

none yet

## Decisions settled

none
