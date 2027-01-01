# Handoff: hygiene-dead-exports-3

**Status:** IN PROGRESS, 2026-12-31, phase 1

**Landable cut:** none (C1 is not built yet)

## Work map

- D1 (`hygiene --check dead-exports` lists none of the story's files): C1, open.
- D2 (`engine-diff` saved before the first edit, no change after the last): C1, saved, diff open.
- D3 (`round-trip -- --check` passes): C1, open.
- D4 (`npm test` passes): C1, open.
- D5 (`verify -- --changed` passes): C1, open; the full `verify` meets it.
- C1 (D1, D2, D3, D4, D5): landable.

Forecast: one phase, as sized.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): delete the nine exports and what only they use. Files: `scripts/lib/checkouts.ts`, `scripts/lib/git-run.ts`, `scripts/lib/models/adapters/openai-compatible.ts`, `scripts/lib/models/names.ts`, `src/plan/unknowns.ts`, `scripts/lib/test-git.ts` (names `gitInput`).

## Open files

None.

## Facts

- `npm run -s deps -- --uses NAME` shows no reference to any of the nine.

## Decisions settled

None.
