# Handoff: hygiene-trim-queues-engine-pages

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight)
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (`hygiene -- --check meta-size` lists none of the eleven pages): C1 and C2, open
- D2 (every sentence of the old `queues.md` stands on one of the five pages): C1, open
- D3 (every task of the five pages prints, `lint:meta-docs` passes): C1, open
- D4 (`npm test` passes): C1 and C2, open
- D5 (`verify -- --changed`, last): C1 and C2, open

Clusters:

- C1 (D1, D2, D3, D4, D5): landable. The split of `docs/meta/procedures/queues.md` into `docs/meta/procedures/runner-ui.md`, `docs/meta/procedures/driver-session.md`, `docs/meta/procedures/stops.md` and `docs/meta/procedures/slots.md`, with every link to a moved id under `docs/`, `.claude/agents/`, `scripts/`, `README.md` and `.gitattributes`, the row of `AGENTS.md`, and the records in `scripts/lib/meta-docs-sizes.json` and `scripts/lib/meta-docs-task-sizes.json`. The links are rewritten by one script, so the cluster's context is about the moved sections (20k tokens), not the whole page.
- C2 (D1, D4, D5): landable. `docs/meta/interpreter-hosts.md`, `docs/meta/interpreter.md`, `docs/meta/solver-jobs.md`, `docs/meta/hygiene-checks.md`, and the records of those and of `docs/meta/structural-search.md` and `docs/meta/wizard-game.md`.

Forecast: one to two phases, as the story's size says.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

- C1 (D1, D2, D3, D4, D5): the queues split, with the files its line of the work map names
- C2 (D1, D4, D5): the six engine and tool pages, with the files its line of the work map names

## Open files

none

## Facts

- The seven pages' findings were checked at the phase's start and stand; `queues.md` has grown since the refill, to about 39000 tokens.

## Decisions settled

none
