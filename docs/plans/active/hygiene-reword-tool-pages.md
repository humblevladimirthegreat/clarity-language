# Handoff: hygiene-reword-tool-pages

**Status:** IN PROGRESS, 2026-12-31, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

**Files:** `docs/meta/full-check.md`, `docs/meta/plan-planner.md`, `docs/meta/test-caches.md`

## Work map

- D1 (`hygiene -- --check meta-content` lists none of the three files): C1, open.
- D2 (`lint:meta-docs` passes): C1, open.
- D3 (`verify -- --changed` passes, run once, last): C1, open.

- C1 (D1, D2, D3): landable. The five sentences of the story, and one more on `full-check.md` line 39 (*25 to 35 minutes*), which `ageben-marked-in-tests` brought in.

Forecast: one phase, as sized.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `docs/meta/full-check.md` lines 39 to 52, `docs/meta/plan-planner.md` line 116, `docs/meta/test-caches.md` line 34.

## Open files

None.

## Facts

- `PASSES_LIMIT_DAYS` is in `.runner/node_modules/story-runner/src/lib/check-passes.ts`.

## Decisions settled

- **The sixth sentence.** Autonomous: the time in the `form-trades` bullet goes too, since D1 asks that no finding be left on the story's files.
