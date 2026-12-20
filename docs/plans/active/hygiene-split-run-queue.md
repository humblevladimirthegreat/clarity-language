**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).
**Landable cut:** none (C1 not yet built).

## Work map

- D1 (`hygiene --check source-size` lists none of the story's files): C1, open.
- D2 (`npm test` passes): C1, open.
- D3 (`verify --changed` passes, run once, last): C1, open.
- C1 (D1, D2, D3): landable.

Forecast: one cluster, `scripts/run-queue.ts` (1615 lines, ~17k tokens read in ranges) and the new `scripts/lib/run-queue-taken-up.ts`; one phase, matching `size` 1.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1: move the *Order taken up* methods of `QueueRun` (`seqOf`, `writeTakenUp`, `nextTakenUp`, `giveUpSlot`, `spend`, `usageReport`, `gitMain`, `stop`, `scopeOf`, `stopped`, `resumable`, `park`, `skip`, `checkStop`, `halt`, `advance`; `scripts/run-queue.ts:1065-1355`) to `scripts/lib/run-queue-taken-up.ts` with `move-decl --method`. Files: `scripts/run-queue.ts`, `scripts/lib/run-queue-taken-up.ts` (new). Settles D1, D2, D3.

## Open files

none.

## Facts

- `move-decl --method` refuses private members: `nextTakenUp` (1097), `scopeOf` (1216), `stopped` (1224) are private methods of the group, and the group reads the private fields `lastTakenUp` (307) and `storyStopped` (241).
- Approach check: not called for (one case, no recipe).

## Decisions settled

- Drop `private` from `lastTakenUp`, `storyStopped`, `nextTakenUp`, `scopeOf` and `stopped` before the move, so the whole group moves as the story names it (implementation detail, owner's: a modifier on a signature line, nothing the runner does changes).
