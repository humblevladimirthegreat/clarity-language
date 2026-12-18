# hygiene-dead-code-engine handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).

**Landable cut:** none (C1 not yet committed).

## Work map

- D1 (`hygiene --check dead-exports` lists none of the story's files): C1, open.
- D2 (`engine-diff` saved before the first edit, `--diff` shows no change): C1, open; the start record is the `--harness` save on phase 1's baseline.
- D3 (`round-trip -- --check` passes): C1, open.
- D4 (`npm test` passes): C1, open.
- D5 (`verify -- --changed` passes, run once, last): C1, open.
- C1 (D1, D2, D3, D4, D5): landable.

Forecast: one phase (one cluster of eight small deletions, no fixed phases).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1 to D5 by id: D1, D2, D3, D4, D5): delete the twelve dead exports.
  - `src/find/english.ts:19` drop `ENTRY_KINDS` from the re-export list (keep `type EntryKind`), and the import if unused.
  - `src/game/build.ts:32` drop `export { pathPages };` (the import stays: used at lines 44, 45, 125).
  - `src/lint/allowlist.ts:15` delete the `Checkpoint` type with its doc comment.
  - `src/parse/llm-examples.ts:43` drop `export { splitFreeEnglish };` (keep the import if used).
  - `src/parse/morph-gloss.ts:178` delete `parseForGloss` with its doc comment.
  - `src/parse/tokenize.ts:183` drop `export type { TokenPayload };`.
  - `src/realize/meaning.ts:13` drop `AnaphorKind`, `LinkKind`, `PairKind`, `ReadingId`, `SharedRole` from the `export type` list; `FrameFamily` and `NumberStem` stay.
  - `src/realize/numbers.ts:140` delete `numberOnRLeaf` with its doc comment.

## Open files

None.

## Facts

- Preflight check: `deps --uses` finds no reference to `Checkpoint`, `parseForGloss`, `numberOnRLeaf`; no file imports any of the re-exported names from the story's files; no doc outside `docs/plans/` names a code symbol among them (the `docs` hits for `Checkpoint` are the English word, and `pathPages` is declared in `docs/grammar/.vitepress/lib/reading-order.ts`, which `src/game/build.ts` imports).

## Decisions settled

None: the story leaves no decision open.
