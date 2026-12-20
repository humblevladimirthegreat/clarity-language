# Design search: candidates that change rows or fill a cell

**Status:** IDEA (2026-12-20). From two follow-ups of `design-search-oracle` and `design-search-dossier` (phase 1), taken up by the refill `follow-ups-refill-2026-12-20` (area 4).

**Related:** [design search](../../meta/design-search.md) (its candidate file and *Moves*); code `scripts/lib/design-search/build.ts` (`candidateMoves`, `applyCandidate`, `notBuildable`), `scripts/lib/design-search/exceptions.ts` (`exceptionsPass`), `scripts/lib/design-search/build-run.ts` (`buildQueue`), `scripts/engine-diff.ts` (`--forms`).

## Problem

A searched candidate can only respell members a set already has, so most of what the search finds can be neither built nor judged:

- **Row-only changes.** The audit ranks 76 improvements on the tree as it stands, every one an exceptions change (*allow*, *move*, *drop*) that edits rows. `exceptionsPass` (`exceptions.ts:173`) gives a change a `candidate` only when it respells (the *move* branch at 216 and 221); the *drop* (229) and *allow* (233) changes carry none. So `tmp/state/design-search/candidates.json` saves an empty ranking, and `buildQueue` (`build-run.ts:51`) refuses at line 59 with *the saved audit holds no buildable recommendation*. The exceptions pass never reaches the oracle or the dossier.
- **Fills.** A fill gives a new job an open or free cell (`design-search.md#moves`). `candidateMoves` (`build.ts:50`) throws at 57 on a job the set has not, and `notBuildable` judges only traded sets, so a fill cannot be written as a candidate, built or judged, though feature mode searches them.
- **Time.** `engine-diff --forms` refuses `--jobs` (`engine-diff.ts:618`) and records every kind in one process, twice; a full run with `sub` and `solve` takes far longer than a `--save`.

The candidate type already has a `rows` part (`remove`, `add`; `cost.ts:65`), which only the structural builds use (`structuralOracle`, `build-run.ts:125`).

## Sketch

- An exceptions change writes its candidate as rows: *drop* removes the member's row (or the member from its set row), *allow* replaces the closed row with the allowed one its rule predicts, and *move* keeps its trade. The in-process build (`applyCandidate`, as it already scores one) takes `rows` beside `trade`, so a row-only candidate is built and judged as a trade is.
- A fill is a candidate with an added member: a `trade` entry for a job the set has not, or a new `add` part per set, which `candidateMoves`, `movedTables` and `notBuildable` read as a member to add.
- `engine-diff --forms` takes `--jobs`, as `runEngines` already does for `--save`.

## Open questions

1. What row does each exceptions change write? *Allow* and *drop* each have several readings (the row edited in place, or one removed and one added). **Recommendation:** none yet; the dossier's needs should decide it.
2. How does the candidate file spell a fill: a `trade` entry for a new job, or a separate `add` part? A new part changes the candidate file's format (`design-search.md`). **Recommendation:** a separate `add` part, low: a trade that silently adds a member hides a typo in a job name, which `candidateMoves` now catches.
3. Is the in-process build right for a row change, or does it need a worktree build as the structural pass uses? **Recommendation:** in process where the row change only edits rows the engine reads at load, medium.
