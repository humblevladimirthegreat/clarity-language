# solver-group-words: handoff

**Status:** IN PROGRESS, 2026-12-25, phase 1.

**Landable cut:** none (C1 is under way).

## Work map

- D1: `zogozel vehohel.` no longer answers `zogozelx vehohel.` with *yes*, nor `zazozon vozuyel.` `zazozon vozuyelx.`, with a solver test. C1, open.
- D2: the mark comes off `KNOWN_BREAKS`, and `npm run solver-laws -- --jobs 9` passes. C1, open.
- D3: `npm run verify -- --since origin/main` passes. C1, open.

Clusters:

- C1 (D1, D2, D3): landable. `src/interpret/match.ts`, `src/interpret/solve-questions.ts`, `src/interpret/solve.ts`, `src/interpret/translate.ts`, `src/interpret/translate-facts.ts`, a test beside them, `src/solver-laws/lists.ts`, `docs/meta/solver.md`, `docs/meta/interpreter.md`.

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1, with the files above.

## Open files

None.

## Facts

- `claimHits` (`src/interpret/solve-questions.ts`) fits every claim a question asks to its source claim through `fitsQuestion`, so what a word adds is best compared in `match()`.
- A name with `-x` has the mark `with(P)` (`src/interpret/translate-marks.ts`), which stays as it is.

## Decisions settled

- **Where the group is compared** (autonomous, code shape): in the matcher, not as a row 100 mark. A mark belongs to a whole reading, so it can't tell the cats from the dogs in one sentence.
- **What a denial of a group denies** (autonomous, combining readings): `zogozelx vehohel vul.` goes on answering `zogozel vehohel.` with *no*, as *no cats sit* does, while a denied joint act (`zazozon vozuyelx vul.`) leaves open that Azozon sings alone, since `-x` on the verb says "this is no solo" (`collectives.md#verbs-v`).
