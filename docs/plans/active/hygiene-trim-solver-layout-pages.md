# Handoff: hygiene-trim-solver-layout-pages

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (no page of the six, nor a new one, in the `meta-size` findings): C1 and C2, open.
- D2 (`lint:meta-docs` passes): C1 and C2, open.
- D3 (the report lists each paragraph a task no longer loads and each record raised): C2, open.
- D4 (`npm test` passes): C2, open.
- D5 (`verify -- --changed` passes, run once, last): C2, open; the full `verify` meets it.

- C1 (D1, D2): landable. Steps 1 and 2 of the story: `solver.md` to `truth-check.md`, `generic-ui.md` to `generic-ui-adapters.md`, *Encoding* divided, the links rewritten by one script, the `AGENTS.md` rows.
- C2 (D1, D2, D3, D4, D5): landable. Steps 3 to 6: the tags and trims of the four tagged pages, the records, the before and after of each task.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): `docs/meta/solver.md`, `docs/meta/generic-ui.md`, `docs/meta/truth-check.md` (new), `docs/meta/generic-ui-adapters.md` (new), `AGENTS.md`, `docs/meta/grammar-tables.md`, `docs/meta/full-check.md`, `docs/meta/plan-planner.md`, `docs/meta/plan-executor.md`, `docs/meta/code-layout.md`; comments only in `src/truth-check/`, `src/solver-laws/`, `src/generic-ui/`, `src/grammar/types.ts`, `src/interpret/solve-details.test.ts`, `scripts/truth-check.ts`, `scripts/solver-laws.ts`, `scripts/grammar-rows.ts`, `scripts/lib/truth-check-run.ts`.
2. C2 (D1, D2, D3, D4, D5): `docs/meta/code-layout.md`, `docs/meta/procedures/standing-epics.md`, `docs/meta/procedures/fresh-reader.md`, `docs/meta/procedures/design-search.md`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`.

## Open files

None.

## Facts

- Forecast: one phase, about 35k tokens of pages, within the story's size of 2.

## Decisions settled

- *Encoding* is divided at the seams its bullets have, as the story says; which bullet goes under which heading is autonomous.

## Decisions for the user

None.
