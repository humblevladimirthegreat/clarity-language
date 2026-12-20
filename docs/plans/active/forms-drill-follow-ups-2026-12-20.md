# forms-drill-follow-ups-2026-12-20: handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (`npm test -- scripts/lib/forms-drill-run.test.ts`): C1, open.
- D2 (`forms --drill closed.turn closed.discourseHook` prints a line for each set and the summary): C1, open.
- D3 (the three ending sets' drill shows no differing text the trade causes): C3, open.
- D4 (`forms --drill --compare` after the save): C3, open.
- D5 (`npm test -- src/forms/drill.test.ts`, Part 2): C3, open.
- D6 (`engine-diff --diff`, Part 2): C3, open.
- D7 (`npm test -- src/parse/gloss-inverse.test.ts`): C2, open.
- D8 (`npm test -- src/forms/drill.test.ts` passes, and faster than before): C2, open.
- D9 (`engine-diff --diff`, zero differences, Part 3): C2, open.
- D10 (`npm run verify -- --changed`): C3 (each cluster checks it; it holds once the last does), open.

- C1 (D1, D2): landable.
- C2 (D7, D8, D9): landable.
- C3 (D3, D4, D5, D6, D10): landable.

Forecast: one phase (C1 ~15k, C2 ~35k as a leaf, C3 ~40k plus a bisect that costs time, not tokens; no fixed phase: one engine's tooling, no grammar row). `size` 1 stands.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (Part 1, D1, D2): `scripts/forms.ts` (the drill loop of `main`, 186-206), `scripts/lib/forms-drill-run.ts` (new), `scripts/lib/forms-drill-run.test.ts` (new).
2. C2 (Part 3, D7, D8, D9), a leaf: `src/parse/gloss-inverse.ts` (`buildSeriesGlossIndex` 441, `indexHookedJoinForms` 528, `RootFills` 207), `src/parse/gloss-inverse.test.ts`.
3. C3 (Part 2, D3, D4, D5, D6, D10): `src/forms/drill.ts` (`wordTrade` 127, `forward` 149, `tradedTables` 196), or the file the bisect between `e67df7f39` and `4db2036ce` names; `src/forms/drill-baseline.json`, saved last, after C1 and C2 are on the branch.

## Open files

none.

## Facts

- The full drill (`npm run forms -- --drill`) takes about 8 minutes; one set about two minutes.
- Approach check: preflight: not called for, the work list is three different changes, not cases of one recipe.

## Decisions settled

- **C3's baseline save goes last** (autonomous, Code shape): the story's Part 3 (C2) changes the gloss index every traded tables object builds, so the drill baseline is saved after it is on the branch, and `--compare` then holds for the tree that lands.
