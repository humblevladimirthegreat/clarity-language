**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight)

**Landable cut:** none (C1 not yet built)

## Work map

- D1 (hygiene meta-size lists none of the story's files): C1, open.
- D2 (`npm run lint:meta-docs` passes): C1, open.
- D3 (`npm run verify -- --changed` passes, run once, last): C1, open.
- C1 (D1, D2, D3): landable.

Forecast: one phase (C1 is a trim of one page plus five size records, well under 20k).

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

- C1: `docs/meta/flashcards.md`, `scripts/lib/meta-docs-sizes.json`; settles D1, D2, D3. Records for `agent-permissions.md`, `structure-highlighting.md`, `design-search.md`, `parser-pipeline.md` via `npm run lint:meta-docs -- --record`; trim `flashcards.md` about 80 tokens, or raise its record.

## Open files

none

## Facts

- Records are written only by `npm run lint:meta-docs -- --record PAGE`.

## Decisions settled

none yet
