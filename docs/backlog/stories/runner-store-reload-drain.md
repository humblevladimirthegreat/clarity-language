---
{
  "epic": "follow-ups.md",
  "after": [
    "registry-leaf-entries"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make a merge that raises the backlog store's version let the other stories under way finish and merge before the runner reloads, as `backlog-store.md` says, instead of ending them at their next phase and then refusing to upgrade.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-switch.md` P4): with `parallel` above 1, a merge that raises the backlog store's version ends each other running story at its next phase (`reloadCheck` in `scripts/lib/run-queue-phases.ts` adds it to `reloadSlots`, and the slot ends with `SlotEnd("reload")` in `scripts/run-queue.ts`), leaving it `running`, and `prepareStore` (`scripts/lib/backlog-store-startup.ts`) then refuses to upgrade with a story under way, so the reloaded runner stops; the epic `backlog-store.md` has the runner let the stories under way finish and merge before it reloads. Read from the code only: first reproduce it in `scripts/lib/run-queue-version.test.ts` with a two-phase second story, then fix it.

**State at the refill (2026-12-11):** `reloadCheck` (`scripts/lib/run-queue-reload.ts` line 110) records `reload-owed` on the merged story's record for a raised store version (`mergedStoreVersions`, line 166) as for a story's `reload` flag. `QueueRun.reloadSlots` (`scripts/run-queue.ts` line 283) then names every busy slot but the owing story's, and `checkStop` (line 1015) throws `SlotEnd("reload")` at that slot's next phase (line 1030), leaving the story `running`. At the reload, `prepareStore` (`scripts/lib/backlog-store-startup.ts` line 88) refuses to upgrade an older store while a story is under way (lines 78-80, 123), so the new runner stops.

**The change.**

1. Reproduce first, in `scripts/lib/run-queue-version.test.ts`: with `parallel` 2, a first story whose merge raises the store version (as the file's existing raised-version tests do) and a second story with two phases running beside it. Assert that the second story is not ended at its next phase, that it runs to its merge, and that the runner reloads only after it merged. The test fails on today's code; if it passes, stop and report the item as fixed.
2. Tell a store reload apart from a flag's: a store reload is owed when the store on disk is at a version above the one this process loaded (`STORE_VERSION`, read as `prepareStore` reads it). Take that check, not a new field on the `reload-owed` event, so the store's record format stays as it is.
3. In `reloadSlots`, return an empty set while a store reload is owed, so `checkStop` ends no slot for it; a flag's reload keeps today's behaviour (the story's own `reload` asks for the new code at once).
4. Check that `next` starts no new story while `reloadAfter` is set (the loop in `scripts/run-queue.ts`); once the last busy slot merges, the loop exits `RELOAD_EXIT` as it does today, and `prepareStore` upgrades with no story under way.
5. Bring `reloadCheck`'s and `reloadSlots`'s doc comments and the reload sentence of `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*) in line, if that page says other.

**Files:** `scripts/run-queue.ts` (`reloadSlots`, `checkStop`), `scripts/lib/run-queue-reload.ts`, `scripts/lib/run-queue-version.test.ts`, and `docs/meta/procedures/queues.md` if its reload sentence differs.

## Definition of Done

- `npm test -- scripts/lib/run-queue-version.test.ts`
- `npm test -- scripts/run-queue-parallel.test.ts`
- `npm run verify -- --changed`
