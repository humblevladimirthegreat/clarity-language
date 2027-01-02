# Handoff: checks follow-ups 2027-01-01

**Status:** IN PROGRESS, 2027-01-01, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (Part 1, every item): C1, C2, C3, C4, C9; open.
- D2 (Part 1, a test each): C1, C2, C3, C4; open.
- D3 (the last line of 1 MB): C1; open.
- D4 (a lexicon edit's scoped check ends): C9; open. Three shards for a long list landed in `ebb6d73b0`, so what is left is the measured run.
- D5 (`npm test -- --memory`): C2; open.
- D6 (the peak of each step at 16 GB): C4; open.
- D7 (Part 2, every item): C5, C6, C7; open.
- D8 (Part 2, a test each): C5, C6, C7; open.
- D9 (both type checks agree): C6; open.
- D10 (`run-bundled.test.ts`): C7; open.
- D11 (Part 3, every item): C8; open.
- D12 (Part 3, a test each): C8; open.
- D13 (build and test pass): C9; open.
- D14 (`verify -- --changed`): C9; open.

Clusters:

- C1 (D1, D2, D3): landable. `scripts/test.mjs` and `scripts/build.mjs` end once their output is written.
- C2 (D1, D2, D5): landable. `childExecArgv` in `scripts/lib/shares.ts` drops the shard's memory preload.
- C3 (D1, D2): landable. `scripts/test-doc-reads.ts` names a test that starts node without the recorder.
- C4 (D1, D2, D6): landable. Each step's peak measured one job at a time, and the highest lowered.
- C5 (D7, D8): landable. `ROWS_FRAME_KEY`, the marks lint's inputs, and a build check of `READER_JOBS`.
- C6 (D7, D8, D9): landable. The incremental type check of `src/grammar/index.ts`.
- C7 (D7, D8, D10): landable. `scripts/lib/run-bundled.mjs` renames each bundle into place.
- C8 (D11, D12): landable. `scripts/lib/meta-docs-identifiers.ts`, `scripts/lint-anchors.ts`, `scripts/page-refs.ts`.
- C9 (D1, D4, D13, D14): landable. The lexicon edit's scoped check, the full verify, the landing.

Forecast: one phase, as the story's size says.

**Files:** `scripts/test.mjs`, `scripts/build.mjs`, `scripts/test-doc-reads.ts`, `scripts/lib/doc-reads-preload.cjs`, `scripts/lib/shares.ts`, `scripts/lib/shares.test.ts`, `scripts/lib/build-jobs.ts`, `scripts/lib/changed-scope.ts`, `scripts/lint-ageben-marks.ts`, `scripts/lib/retie-inputs.ts`, `scripts/lib/verify-reuse.ts`, `scripts/lib/build-job-cache.ts`, `src/grammar/index.ts`, `scripts/lib/run-bundled.mjs`, `scripts/lib/meta-docs-identifiers.ts`, `scripts/lint-anchors.ts`, `scripts/page-refs.ts`, `scripts/lib/meta-docs-code-cites.ts`, `docs/meta/test-caches.md`

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1 to C9, in order, as the map lists them.

## Open files

None.

## Facts

None yet.

## Decisions settled

None yet. The story leaves no decision open: each item says what its check should do, and the user reviewed the story.
