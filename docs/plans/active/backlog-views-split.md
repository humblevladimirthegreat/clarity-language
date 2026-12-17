# backlog-views-split

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

One cluster, C1: the move-decl split of `scripts/backlog.ts` into `scripts/lib/backlog-views.ts`, with the import line of `scripts/lib/backlog-migration-views.ts`.

- D1: `deps --check-move` prints nothing. C1, open.
- D2: `npm run typecheck` passes. C1, open.
- D3: `hygiene --check source-size` lists no file of this story. C1, open.
- D4: `backlog next`, `show optimization-refill-2026-12-16`, `graph --epic optimization.md` unchanged (`cmp`). C1, open; before outputs saved under `tmp/scratch/bvs/`.
- D5: `npm test` passes. C1, open.
- D6: `verify --changed`, then full `verify`. C1, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `scripts/backlog.ts`, new `scripts/lib/backlog-views.ts`, `scripts/lib/backlog-migration-views.ts`; settles D1, D2, D3, D4, D5, D6.

## Open files

None.

## Facts

- `scripts/backlog.ts` is still 1765 lines; the story's `--split` check on 62-63,113-113,719-1055 reruns clean (no cycles, no load-time reads), so the declaration list of the story's move-decl command stands.

## Decisions settled

None: the story leaves no decision open.
