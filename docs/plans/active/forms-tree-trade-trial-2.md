# forms-tree-trade-trial-2: the trial again

**Status:** IN PROGRESS (2026-12-25, phase 1, preflight)

**Landable cut:** none (nothing is on the branch but this handoff)

## Work map

- D1 (the trial's three steps in a scratch worktree): C1, open.
- D2 (the counts beside the third run's 9 and 3, each failure sorted): C1, open.
- D3 (every gap in a story of `forms-from-rows.md`, and a next trial after them, or no gap): C2, open.
- D4 (nothing of the trade merged, the scratch worktree removed): C2, open.
- D5 (`npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass): C2, open.

Clusters:

- C1 (D1, D2): landable. The trial, all in `tmp/scratch/trial`, detached; it edits no tracked file of the branch.
- C2 (D3, D4, D5): landable. The gap stories and the next trial, or the finding that there is none.

Forecast: 1 phase, as sized. The story is docs-only on the branch, so it starts no baseline.

## Done items that hold

None yet.

## Closed files

None.

## Clusters left

1. C1 (D1, D2): no file of the branch.
2. C2 (D3, D4, D5): `docs/backlog/epics/forms-from-rows.md` (the table under `## Stories`), and new files under `docs/backlog/stories/`.

## Open files

None.

## Facts

- Known before the trial: `src/root-tails.test.ts` fails of the trade itself (the story names it). `src/flashcards.test.ts` failed at the last phase of `forms-trade-source-text`, since the retie does not move the join of a dictionary compound (`docs/meta/procedures/retie.md#closed-forms`, *Not respelled*; idea `compound-joins-follow-their-ending.md`).
- `pack-hashes` goes stale under a trade (the report of `forms-trade-generators`).

## Decisions settled

None: the story leaves none open.
