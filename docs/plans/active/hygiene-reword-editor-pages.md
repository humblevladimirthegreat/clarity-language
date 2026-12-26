# Reword the flagged sentences on eight editor pages

**Status:** IN PROGRESS, 2026-12-26, phase 1.
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (no finding on the story's files): C1, open.
- D2 (`lint:meta-docs` passes): C1, open.
- D3 (`verify -- --changed` passes, run once, last): C1, open.
- C1 (D1, D2, D3): landable. One sentence at each line the story lists; Markdown only, one phase, as `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): `docs/meta/form-tables.md`, `docs/meta/forms-drill.md`, `docs/meta/knowledge-store.md`, `docs/meta/releases.md`, `docs/meta/procedures/final-phase.md`, `docs/meta/procedures/decisions.md`, `docs/meta/procedures/backlog.md`, `docs/meta/procedures/ideas.md`

## Open files

None yet.

## Facts

- The story is docs-only: no baseline and no full verify.
- `npm run hygiene` prints the first few findings; all of them are in `tmp/logs/hygiene.txt`.

## Decisions settled

None: the story leaves none open.
