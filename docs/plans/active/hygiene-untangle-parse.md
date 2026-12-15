**Status:** IN PROGRESS, 2026-12-15, phase 1 preflight

## Work map

- D1 (`hygiene --check smells` lists none of the story's files): clusters C1–C5.
- D2 (engine-diff saved before the first edit, no change after the last): start record from the phase 1 baseline's `--harness`; the diff runs after C5.
- D3 (`round-trip --check` passes): after C5.
- D4 (`npm test` passes): after C5, the full verify's test job.
- D5 (`verify --changed` passes, run once, last): after C5.

Clusters, each one file and its tests, sharing no file:

- C1 `src/parse/construction-trace.ts`: split `featureConstructions` (line 82, complexity 90).
- C2 `src/parse/morph-gloss-labels.ts`: split `numberLabel` (line 381, 86) and `xPieces` (line 459, 62).
- C3 `src/parse/morph-gloss.ts`: split `sensePieces` (line 471, 63).
- C4 `src/parse/resolve.ts`: split `bindContentPointer` (line 607, 75).
- C5 `src/parse/slot-match.ts`: split `slotMatches` (line 140, 80).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1, C2, C3, C4, C5 as in the work map, then the checks of D2–D5.

## Open files

None.

## Facts

- The baseline reused the engine-diff record of `0fb10db07d7b`, the branch's fork.
- These six are the only smells findings in the story's files.

## Decisions settled

None; the story leaves no decision open.
