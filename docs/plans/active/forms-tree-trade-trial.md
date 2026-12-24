# Forms tree trade trial: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1.
**Landable cut:** none (no cluster has landed yet).

## Work map

- D1: the three steps of the trial in `tmp/scratch/trial`. C1, open.
- D2: the counts and each failure named, in the phase report. C1, open.
- D3: the gaps as stories of `forms-from-rows.md`, and the next trial after them. C2, open.
- D4: nothing of the trade merged, the scratch worktree removed. C2, open.
- D5: `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed`. C2, open.

Clusters:

- C1 (D1, D2): landable (it changes no file of the branch).
- C2 (D3, D4, D5): landable.

Forecast: one phase, as sized. The branch changes only Markdown under `docs/backlog/` and `docs/plans/`, so it is docs-only and takes no baseline.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): the trial, in the scratch worktree; reads its logs only.
2. C2 (D3, D4, D5): `docs/backlog/stories/` (new story files), `docs/backlog/epics/forms-from-rows.md` (the table of stories).

## Open files

None.

## Facts

- The second run of 2026-12-21, for comparison: 11 build jobs failed, 2732 oracle cases changed.

## Decisions settled

None. The story leaves no decision open: a gap ends in stories without a priority (the user's word, 2026-12-24).
