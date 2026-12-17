# translate-split

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

One cluster, C1: `src/interpret/translate.ts` (1751 lines), new `src/interpret/translate-steps.ts`, new `src/interpret/translate-body.ts`, the import lines of `src/interpret/translate-conditions.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-sake.ts`, `src/interpret/translate-say.ts`, and the test title in `src/interpret/translate-rows.test.ts`.

- D1 (engine-diff save before the move): C1, open; the start baseline's `--harness` saves it.
- D2 (`deps --check-move`): C1, open.
- D3 (`hygiene --check source-size`): C1, open.
- D4 (`engine-diff --diff`): C1, open.
- D5 (`round-trip --check`): C1, open.
- D6 (`npm test`): C1, open.
- D7 (`verify --changed`): C1, open.

Re-measured: banners `head 1-51 · The program 52-198 · Terms 199-433 · Rules 434-471 · Readings 472-1448 · After the readings 1449-1568 · Reading steps 1569-1751`. The *Reading steps* banner now also holds `export function translate` (1727-1751), which stays; the twelve listed functions are 1569-1725, and `deps --split` on that range gives no cycles and no load-time reads. The ten body helpers are 832-1080 (`headRules` 1015-1045 stays). No new free function or helper to add.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

- C1: `src/interpret/translate.ts`, `src/interpret/translate-steps.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-sake.ts`, `src/interpret/translate-say.ts`, `src/interpret/translate-rows.test.ts`; settles D1, D2, D3, D4, D5, D6, D7.

## Open files

none

## Facts

- `translate` (the exported entry, now under the *Reading steps* banner) stays in `translate.ts`.

## Decisions settled

- Keep `translate` in `translate.ts` though it now sits under the *Reading steps* banner: the story lists only the twelve step functions, and moving the entry would repoint every importer of `translate`. Class: local; reason: the story's list and its import-lines-only file list.
