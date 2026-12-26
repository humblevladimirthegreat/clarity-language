# Handoff: solver-say-contrary

**Status:** IN PROGRESS, 2026-12-26, phase 1.
**Landable cut:** C1: D1 and D2 hold on `main` before any edit; D3 to D6 are its proof runs.

## Work map

- D1 (neither order answers the other, with a solver test): C1, holds
- D2 (`solver-laws -- --law differ` on the two statements): C1, holds
- D3 (`engine-diff -- --diff`): C1, to run
- D4 (`round-trip -- --check`): C1, to run
- D5 (`npm test`): C1, to run
- D6 (`verify -- --since origin/main`): C1, to run

- C1 (D1, D2, D3, D4, D5, D6): landable. No engine edit: `solver-every-order` (`8ac88283a`) landed the fix after this story was written. Only the story file changes.

Forecast: one phase.

## Done items that hold

- D1: `reading.mjs probe` answers *unknown* both ways; the test is *marks: what a say goes against* in `src/interpret/translate-marks.test.ts`, from `8ac88283a`.
- D2: `differ: 1 tried, 0 new, 0 known, 0 excepted`, run in phase 1.

## Closed files

None.

## Clusters left

- C1: `docs/backlog/stories/solver-say-contrary.md` (one line on what fixed it), then the runs of D3 to D6.

## Open files

None.

## Facts

- `contraryToSay` (`src/interpret/translate-cover.ts`) writes *contrary to* and a noun before the say word as the mark `contrary(D)`; after the say word it stays in the act's term. `docs/meta/solver.md#marks` says so.
- The same holds of `hwuvum`, `hwudam`, and a say word or `uom blerulal` first in the clause (probed).
- Beside it, not this fault: in `zazozon vowurol hwuvam blalazun uom blerulal.` the parser puts `uom blerulal` on `blalazun`, and the solver leaves it out and says so (`dropped hookJob:extraNoun`), as it does `aen blohahal` there.

## Decisions settled

None: the story leaves none open.
