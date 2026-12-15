**Status:** IN PROGRESS, 2026-12-15, phase 1 (preflight). *Decided by agent:* none.

## Work map

- D1 `readiness()` returns kinded blocks, text unchanged (`next --explain` before/after): C1, open
- D2 unit test in `scripts/lib/backlog.test.ts`, one story per block: C1, open
- D3 no block decided from its text (`PRIORITY_BLOCKS` gone, no `startsWith`/regex): C1 (lib readers), C2 (`stage-view.ts`), open
- D4 runner API schema `{ kind, text }`; `runner-ui.test.ts` badge cases: C2, open
- D5 block line leads with its kind's chip: C2, open
- D6 `run-queue --status` prints `no priority` / the item's kind; `notReady` gone: C2, open
- D7 `queues.md#the-runner-ui`, `backlog.md#ready-and-next` describe the kinds: C3, open
- D8 `npm run verify --since origin/main` passes: last, open

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, kinded blocks and the lib readers** (D1, D2, D3): new `scripts/lib/block-kinds.ts`; `scripts/lib/backlog.ts` (readiness 365-480, storyReport and explainNext 545-700); `scripts/lib/backlog.test.ts`; `scripts/lib/backlog-queue.ts` (forcedPick, forceNextWaits, skippedFor 283-395); `scripts/lib/run-queue-store.ts` (asideDoneAfter); `scripts/lib/run-queue-planning.ts:67`; `scripts/lib/run-story-launch.ts:147`; `scripts/backlog.ts:848` (show); tests comparing blocks as strings: `scripts/run-queue-cloud.test.ts:186`, `scripts/lib/run-queue-slots.test.ts:252`, `scripts/lib/backlog-queue.test.ts:157`, `scripts/lib/run-queue-status.test.ts:274-282`.
2. **C2, item kind, status and runner UI** (D3, D4, D5, D6): `scripts/lib/run-queue-status.ts` (+ test), `scripts/lib/runner-api.ts` (blocks schema 187, `notReady` 222), `scripts/runner-ui/stage-view.ts` (shownBlocks, itemReadiness 140-166), `scripts/runner-ui/backlog-panel.ts` (readinessBadge 136, block line 310), `scripts/runner-ui.test.ts:920-936`.
3. **C3, docs** (D7): `docs/meta/procedures/queues.md#the-runner-ui`, `docs/meta/procedures/backlog.md#ready-and-next`.

## Open files

None.

## Facts

- `next --explain` before any edit: 17 lines, sha256 `d8518e34661306af9d90c9201ed05999982aac1b58ce9bab1f3dd08870983096` (`tmp/scratch/block-kinds/explain-before.txt`).
- `scripts/lib/run-story-session.ts` has its own `BlockKind` (claim blocks); the new one is a different type of the same name, in another module.

## Decisions settled

1. **Where the kinds live** (autonomous): `BLOCK_KINDS` (urgency order), `BlockKind`, `Block = { kind; text; on? }` and the item-kind rule go in a new node-free `scripts/lib/block-kinds.ts`, re-exported from `backlog.ts` beside `NO_PRIORITY`, since `runner-api.ts` and `stage-view.ts` are bundled for the browser and `backlog.ts` imports `node:fs`.
2. **One item-kind rule** (autonomous): `run-queue --status` prints the item's kind by the same rule as the badge (rule 4, `itemKind` in `block-kinds.ts`), so the two never disagree.
