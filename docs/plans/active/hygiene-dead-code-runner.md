**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.

**Landable cut:** none (C1 not yet built).

## Work map

- D1 (`hygiene --check dead-exports` lists none of the story's files): C1, open.
- D2 (`engine-diff --save --reuse` before, `--diff` after show no change): C1, open.
- D3 (`round-trip -- --check` passes): C1, open.
- D4 (`npm test` passes): C1, open.
- D5 (`verify -- --changed` passes, run once, last): C1, open.

- C1 (D1, D2, D3, D4, D5): landable.

Forecast: one phase (C1 is six small deletions, under 10k by `outline --cluster`); the story's `size` of 1 stands.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

- C1: delete the 7 dead exports. Files: `src/interpret/list-walk.ts`, `src/lint/grammar-absolutes.ts`, `scripts/lib/checkouts.ts`, `scripts/lib/run-queue-park.ts`, `scripts/lib/run-queue-state.ts`, `scripts/runner-ui/live-log-view.ts`.

## Open files

none.

## Facts

- `deps --uses` at preflight: `mainCheckoutOf`, `settled`, `Limits`, `points`, `readingWords` have 0 references; `quotes` has only the `{@link quotes}` at `src/lint/grammar-absolutes.ts:277`; `LiveTurn` is a re-export entry, no top-level declaration.

## Decisions settled

none.
