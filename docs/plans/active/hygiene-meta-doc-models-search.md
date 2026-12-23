# Hygiene: meta-doc wording on the models and design search pages (handoff)

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight)
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (no `meta-content` finding on the story's files): C1, open
- D2 (`npm run lint:meta-docs` passes): C1, open
- D3 (`npm run verify -- --changed` passes): C1, open
- C1 (D1, D2, D3): landable

Forecast: one phase, as the story's `size` says; one small docs-only cluster.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): `docs/meta/design-search.md` (lines 75, 179, 333), `docs/meta/model-providers.md` (lines 36, 55)

## Open files

None.

## Facts

- Docs-only: no baseline. `npm run hygiene` prints five findings a check; the whole list is in `tmp/logs/hygiene.txt`.

## Decisions settled

None; the story leaves none open.
