**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (source-size lists none of the story's files): C1, C2; open
- D2 (check-move shows only signature, call-site and `this` lines): C1, C2; open
- D3 (engine-diff saved before the first edit, no change after the last): C2; the save is the start baseline's `--harness`
- D4 (round-trip check): C2; open
- D5 (`npm test`): C2; open, met by the full verify
- D6 (`verify -- --changed`, once, last): C2; open, met by the full verify

Clusters:

- C1 (D1, D2): landable. The *Units* group of `src/interpret/read.ts` to `src/interpret/read-units.ts`, with the comments that name a moved function's file.
- C2 (D1, D2, D3, D4, D5, D6): landable. Seven reading methods and four rank methods of `Translator` to `src/interpret/translate-reading.ts` and `src/interpret/translate-rank.ts`, with the comments that name them.

Forecast: one phase. Both moves are the tool's, so neither file is read whole.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): `src/interpret/read.ts`, `src/interpret/read-units.ts` (new); importers `src/interpret/read-terms.ts`, `src/interpret/translate-members.ts`, `src/realize/grounds-offset.ts`.
2. C2 (D1, D2, D3, D4, D5, D6): `src/interpret/translate.ts`, `src/interpret/translate-reading.ts` (new), `src/interpret/translate-rank.ts` (new).

## Open files

None.

## Facts

- Each `move-decl --dry-run` passes. `Translator.likely` becomes `translatorLikely`, since `likely` is taken in its new file.

## Decisions settled

- Autonomous: comments elsewhere that place a moved function in `read.ts` or `translate.ts` are repointed to its new file, though the story says only import lines change elsewhere, since a comment left behind names the wrong file. No code or row field changes.
