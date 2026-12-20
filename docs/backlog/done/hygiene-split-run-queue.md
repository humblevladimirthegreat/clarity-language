---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "split",
  "audit": "review"
}
---
Split `scripts/run-queue.ts`, 115 lines over the 1500-line ceiling, by moving one of the `QueueRun` class's method groups to a file of its own, with no change to what the runner does.

**Findings:**

- `source-size: scripts/run-queue.ts:1501: 1615 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`


**The change.**

1. Measure with `npm run -s deps -- scripts/run-queue.ts`. Its banner groups today: head 1-130, *Dependencies* 131-228, *The loop* 229-1064, *Order taken up* 1065-1355, *Command line* 1356-1615.
2. Move the methods of *Order taken up* (1065-1355: `seqOf`, `advance`, `resumable`, `usageReport` and the rest of the group) to a new file `scripts/lib/run-queue-taken-up.ts` with `npm run move-decl -- --method`, so `run-queue.ts` falls to about 1320 lines. The new file imports `QueueRun` as a type only and gets a leading doc comment of one or two lines. The group reads `INDEX_LOCK_RETRIES` and `INDEX_LOCK_PAUSE_MS` from *Dependencies*: import them, and check with `npm run -s deps -- --split` and `npm run lint:load-order` that no load-time read crosses a cycle.
3. Only signature, call-site and `this` lines change; importers change only their import lines. Check the move with `npm run -s deps -- --check-move HEAD:scripts/run-queue.ts scripts/run-queue.ts scripts/lib/run-queue-taken-up.ts`.

**Files:** `scripts/run-queue.ts`, `scripts/lib/run-queue-taken-up.ts` (new)

## Definition of Done

- `npm run -s hygiene -- --check source-size` lists none of the story's files.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
