# hygiene-meta-doc-engine-pages: handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.

**Landable cut:** none (C1 not yet built).

## Work map

- D1 (`hygiene --check meta-content` lists none of the story's files): C1, open.
- D2 (`npm run lint:meta-docs` passes): C1, open.
- D3 (`npm run verify -- --changed` passes, run once, last): C1, open.
- C1 (D1, D2, D3): landable.

Docs-only story (Markdown outside `docs/grammar/`). Forecast: one phase, C1 small (five sentence edits), matching `size` 1.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (D1, D2, D3): `docs/meta/hygiene-checks.md:27-28`, `docs/meta/interpreter-hosts.md:34`, `docs/meta/mind-map.md:12`, `docs/meta/structural-search.md:48`.

## Open files

none.

## Facts

- `COPY_TOKENS` is exported from `scripts/lib/hygiene-linters.ts`.
- `interpreter.md` has the heading `## Parse or reading` (anchor `parse-or-reading`).
- `interpreter.md` and `structure-highlighting.md` do not change.

## Decisions settled

none; the story leaves no decision open.
