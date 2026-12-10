---
{
  "status": "running",
  "epic": "backlog-store.md",
  "priority": 1.5,
  "after": [
    "backlog-store-core"
  ],
  "related": [],
  "size": 5,
  "defer_until": null,
  "reload": true,
  "global": true,
  "parked": true
}
---
Part 1, the store (backlog-store.md#part-1-the-store), its second story (backlog-store.md#two-stories): everything moves to the store at once. The story file's type split from the record's and the loose state-file readers and writers deleted; the loop, the CLI and the runner UI on the store, one write per step, the test world on the in-memory store; the `priority`, `skip-retro`, `show`, `state-log`, `backup`, `restore` and `migrate --write` commands and the runner UI's writes; what a status change used to commit moved onto the run branch; the backup after each push; the no-store messages; the version check after a merge and the reload a raised version forces; the migration that strips the fields, run by the reloaded runner (backlog-store.md#migration); the cloud launch refused until Part 2; the procedure docs. The plan never cuts the switch: *Two stories* lists what its first plan must hold and the little that may go to a carryover. Its proofs are the part's **Proof** list under *Of `backlog-store-switch`*.

## Open decisions

Both come from W1, the phase's tail, which must make `loadBacklog` the join of the story files with `storeFor(root).all()`. Neither can be fixed inside W1's **May edit** list, and each fix changes units or files the plan fixed, so the conductor settled neither. W1's implementation of item (1) is kept as `docs/plans/run-state/backlog-store-switch/w1-item1.patch`; item (2) (`QueueRun.apply`, `setStatus`, `spend`) was not started.

1. **How `loadBacklog` reaches the store: a module cycle.** `backlog.ts` cannot import `backlog-store-for.ts`. The path is `backlog.ts` → `backlog-store-for.ts` → `backlog-store-legacy.ts` → `backlog-commands.ts` → `backlog-record.ts` → `run-queue-life.ts` → `backlog.ts`, and three modules on it read a binding of the next at module load (`run-queue-life.ts` the state schemas of `backlog.ts`, `backlog-record.ts` the `lifeSchema`, `backlog-commands.ts` constants of `backlog.ts`). With the import in place, loading `backlog.ts` first throws `Cannot access 'stepCostSchema' before initialization`, and `run-queue-life.ts` first throws `Cannot access 'lifeSchema' before initialization`. I saw both errors again with W1's patch applied. The real store needs the same rules, so the cycle stays after `legacyStore` is deleted.
   - **(a)** Take the rules side off `backlog.ts`: move the eight state constants (`phaseCostSchema`, `stepCostSchema`, `stopSchema`, `refillSchema`, `HOLD_WHYS`, `heldSchema`, `MERGE_STEPS`, `stateFileSchema`) and `priorityProblem` to a new leaf module that `backlog.ts` re-exports; `run-queue-life.ts`, `backlog-record.ts` and `backlog-commands.ts` import them from the leaf; `run-queue-life.ts` also loses `readStory` (`loadRun` moves to a file-side module) and its path through `run-queue-state.ts`. This is a new unit before W1 that edits two files the plan reserves from every unit, and files phase 3's X1 holds.
   - **(b)** A hook: `backlog.ts` holds a provider that `backlog-store-for.ts` sets when it loads, and `loadBacklog` throws when none is set. Every entry script and test that calls `loadBacklog` must then import `backlog-store-for.ts` first.
   - **(c)** Leave `backlog.ts` without the store and put the joined loader in a module above both; the 12 files that call `loadBacklog` change their import. This goes against the plan's settled choice to keep the loaders' names.
   - **Recommendation:** (medium) (a). The cycle is confirmed and (a) is the only layout that loads from every entry without a load-order rule. Nobody has probed that W1's list of moves is complete, which is why it is not high; the new unit should start with an import probe from each entry.

2. **The store over today's files refuses fixtures the old readers took.** `legacyStore` reads each story through `loadRun`, as the plan asked, and `loadRun` refuses a `planned` or `running` story with no state file, a `planned` one with `phases` and no `phase`, and a `todo` one whose state file has `phase`, `phases`, `rest` or `costs`. Today's `loadBacklog` checks none of that. With the join patched in and the store side loaded first, a full `npm test` fails 40 tests in 12 files (on the unpatched tree all pass): `scripts/backlog.test.ts`, `scripts/run-story.test.ts`, and under `scripts/lib/` `backlog.test.ts`, `backlog-legacy.test.ts`, `backlog-migrate.test.ts`, `run-queue-merge.test.ts`, `run-queue-slots.test.ts`, `run-queue-status.test.ts`, `run-story-launch.test.ts`, `runner-launch.test.ts`, `runner-status.test.ts`, `token-report.test.ts`. A few of the 40 may come from the probe's preload reaching child processes. Two, in `scripts/lib/backlog.test.ts`, assert checks the join drops by design. So the route's premise, that nothing changes for a test that still seeds files, does not hold, and `legacyStore.apply` refuses every command in a folder that holds one such story.
   - **(a)** The unit that lands the join also reseeds those tests to states a record accepts and changes the two assertions. The 12 files are on the lists of phase 2 and phase 3 units, and W1 grows past one unit.
   - **(b)** Make `legacyStore` lenient: it hands back a status, priority and `skipRetro` for a story whose lifecycle does not parse, unchecked. It cannot hold `todo` with phases as a record, so its type is untrue for those stories, and some tests change anyway.
   - **(c)** `loadBacklog` keeps today's file reader while the folder's store is the legacy fallback, and joins only over a provided or real store. Phase 2's units then move their own tests onto the join as they seed them, as the plan already has them do, and phase 3's `BACKLOG_STORE_DEFAULT=none` run finds what is left. The contract's line for `loadBacklog` changes, and `legacyStore.apply` still refuses in a folder with a loose fixture.
   - **Recommendation:** (medium) (c). It keeps the route's premise and every later unit's file list as planned, where (a) does phase 2's test work early in a unit that does not hold those files. W1's worker recommended (a), also at medium. (c) has not been probed, and it still needs decision 1, since `loadBacklog` must ask the seam whether a store was provided.
