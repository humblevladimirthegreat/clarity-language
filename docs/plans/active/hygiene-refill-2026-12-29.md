# hygiene-refill-2026-12-29

**Status:** IN PROGRESS, 2026-12-31, phase 1.
**Landable cut:** none (C1, the only cluster, is not committed yet).

## Work map

The Definition of Done is the one of `hygiene.md#refill`, its bullets in order.

- D1 (C1): open. `S.md` quotes every finding a story holds and counts the rest.
- D2 (C1): open. At most 6 stories, each of one kind, size at most 2, no two naming the same file.
- D3 (C1): open. Each story has no priority, a label its tier allows, its findings and proof commands.
- D4 (C1): open. The backlog tests and `npm run verify -- --changed` pass after the last edit.

- C1 (D1, D2, D3, D4): landable.

**Files:** `docs/backlog/stories/hygiene-*.md`, `docs/plans/run-state/hygiene-refill-2026-12-29/S.md`, this handoff. Forecast: one phase.

## Done items that hold

None.

## Closed files

None.

## Clusters left

1. C1 (D1, D2, D3, D4): run `npm test` and `npm run hygiene -- --json`, group and rank the findings, write the stories and `S.md`.

## Open files

None.

## Facts

- Docs-only: every file is Markdown outside `docs/grammar/`, so the phase's end runs `npm run verify -- --since main` and starts no baseline.

## Decisions settled

None: the refill's section leaves no decision open.
