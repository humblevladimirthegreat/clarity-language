**Status:** IN PROGRESS, 2026-12-18, phase 1 ended after the preflight and the design below (its context ran out before C1); phase 2 starts C1.

## Work map

- D1 (a unit's `--diff` against its fork, never exit 2 on the parent's record of another commit): C2, open.
- D2 (a held record, own or the parent's, whose `inputs` key equals the base commit's serves with no store read and no compute): C2, open.
- D3 (the shared store's reusable record for the base key, written as the checkout's record, no save): C2, open.
- D4 (compute in a snapshot of the base under the heavy slot, filed in the store; a clone-wide lock so two units compute once; the snapshot removed on pass, fail or signal): C1 (snapshot suffix), C2 (lock, compute), open.
- D5 (`--base REF` and its `--help`; outside a unit with no record, the fork from main): C2, open.
- D6 (one line naming the base commit and where its record came from): C2, open.
- D7 (exit 2 only for a bad argument and a failed base compute; `--help`'s exits say so): C2, open.
- D8 (tests of the base choice, in process on fakes or recorded git, no real engine run): C1, C2, open.
- D9 (no instruction to set edits aside on a stale copy; each says `--diff` finds or computes its base): C3, open.
- D10 (`npm run verify -- --since origin/main` reports no new error): phase end, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 shared modules.** Settles D4 (snapshot part), D8 (part).
   - `scripts/lib/shared-store.ts:1-80`: receive `underFlock` from `scripts/lib/sweep-base.ts:66-86` by `npm run -s move-decl`; export it, add a `who` label for its two messages (now `sweep --diff: …`), and add `LOCK_NAME` (`compute.lock`, `sweep-base.ts:27-28`) as a shared constant. New imports: `spawn`, `spawnSync`, `closeSync`, `openSync`, `hasFlock` (heavy-lock.mjs, which imports no store: no cycle).
   - `scripts/lib/sweep-base.ts:66-86,128`: import it, pass `"sweep --diff"`.
   - `scripts/lib/verify-snapshot.ts:56-60,246-317`: `SnapshotNeeds` gains `suffix?: string`; `runSnapshot` passes `needs.suffix ?? SNAPSHOT_SUFFIX` to both `makeSnapshot` calls (273, 294) and `removeSnapshot` (313). Header (1-23): add that `engine-diff --diff` runs this save-only path for a base it lacks, with its own suffix.
   - `scripts/lib/git-scenes/verify-snapshot.ts` (scenes `fromUnit`, `fakeSys`, `leftBy` at 58-131) and `scripts/lib/verify-snapshot.test.ts:18-92`: one scene of `snapshotBaseline` from `wt/unit` with `VERIFY_SNAPSHOT_HEAD` and `VERIFY_SNAPSHOT_NEEDS` `{build:false,save:true,suffix:".engine-diff.baseline"}` in the fake env: a passing save, a failing one (exit 3), a SIGTERM one; each adds and removes `tmp/worktrees/unit.engine-diff.baseline`, the passing one writes the record with `head` the given commit. Then `npm run record-git verify-snapshot`.
   - `scripts/lib/heavy-lock.mjs:64-70` (header comment only): the lock order becomes the harness lock, then a store's compute lock, then the checkout lock, then a slot.
2. **C2 base choice.** Settles D1, D2, D3, D4, D5, D6, D7, D8.
   - New `scripts/lib/engine-diff-base.ts`: `BASE_SUFFIX = ".engine-diff.baseline"`, `BASE_LOG_REL = "tmp/logs/engine-diff-base.log"`, `BASE_ENV = "ENGINE_DIFF_BASE"`; `chooseBase(sha, kinds, deps)` shaped like `baseCounts` in `sweep-base.ts:46-57`, deps `{ held: { saved, parent }, key(): string|null (lazy), readStore(key), write(record), locked(body), compute(sha) }`: (1) held record with every kind and `head === sha`, or `clean === true` and `inputs === key()`: serves with no store read; a parent's is written as the unit's own (decision 3); (2) `reusable(stored, { head: sha, clean: true, inputs: key }, kinds)` (`engine-diff-record.ts:239`): written as `{ ...stored, head: sha, clean: true, inputs: key }`; (3) `locked`: read the store again (filed meanwhile, written), else `compute(sha)`. Sources: own record, parent record, store (ran on X), filed meanwhile, computed. `baseLine` prints one line, for example `engine-diff: base 1234abcd (this unit's fork), computed now`; outside a unit the record's commit keeps `commitsSince`'s text (`engine-diff.ts:350-359`, the wording of `recordProvenance`, `engine-diff-record.ts:278-284`). `computeBase(root, sha)`: spawns `[process.execPath, ...process.execArgv, process.argv[1], "--save"]` in `root` with `SNAPSHOT_HEAD_ENV = sha` and `SNAPSHOT_NEEDS_ENV = {build:false,save:true,suffix:BASE_SUFFIX}`, stdout to `BASE_LOG_REL`, stderr inherited (the slot waits show), SIGTERM and SIGHUP forwarded as `sweep-base.ts:99-106`; throws on a non-zero exit.
   - New `scripts/lib/engine-diff-base.test.ts`: `chooseBase` on fakes, as `sweep-base.test.ts` does: own and parent record by commit, by inputs key, a record lacking a kind, the store, a compute, filed meanwhile, a failed compute (lock let go, throws), and two calls at once on one fake lock and store computing once; `baseLine`'s texts.
   - `scripts/engine-diff.ts`: after `cli.parse` in `main` (505-573), a run with `SNAPSHOT_NEEDS_ENV` set is a compute's child: `process.exit(await snapshotBaseline(ROOT, () => ({ build: false, save: false })))`. New flag `base` (`value: "REF"`, refused without `--diff`; an unresolvable ref exits 2). For `--diff`: after `holdHarnessLock` and before `holdHeavyLock`, take `BASE_ENV` when set, else settle (in a unit with no own record, `waitForParentLock` first unless `underHeavyLock()`; base commit: `--base` (`rev-parse --verify REF^{commit}`), else in a unit `forkCommit` (334-339), else the record's `head`, else `engineStartCommit(ROOT, HEAD)`) and set `BASE_ENV` to `{ sha, line }`; `locked` is bare under a held heavy lock, else `underFlock` on `compute.lock` in `sharedStoreDir(ROOT, ENGINE_DIFF_STORE)`. Under the heavy lock read `unitRecord(ROOT).path` and diff; print the base line where `provenance` was (564-572), last, so `--wait` shows it. `late` (518-548) stays for `--save` only. `judgeRecord` and `recordOrigin` (341-383) go. Help: `--diff` (462-471) and `exits` (494-502): 2 is a bad argument or a failed base compute. Header (20-41): the base choice.
   - `scripts/lib/engine-diff-record.ts:244-285`: `RecordOrigin` and `recordProvenance` go (only `engine-diff.ts` and `engine-diff.test.ts:24,207-231` use them).
   - `scripts/engine-diff.test.ts:207-231` (the provenance test) goes; `385-431` (`lockWait`, `reuseWait`) stay, now `--save`'s sequence. `scripts/lib/git-scenes/engine-diff.ts:118-135`: comment only, unless a scene is added (then `npm run record-git engine-diff`).
3. **C3 docs.** Settles D9, D10.
   - `scripts/hooks/procedure-at-edit.mjs:164-172`: drop the stale-copy sentence and `--save --reuse` before the first edit; say `--diff` needs no save first, finds the base's record (checkout, parent, store) or computes it once, names it on its last line; `--save` only before a second engine edit; Bash timeout 600000 ms, and `--wait` if the call moves to the background.
   - `docs/meta/procedures/conducting.md:340`: replace *A leaf in a worktree reads the parent checkout's `engine-diff` record* with the base choice.
   - `.claude/agents/worker.md:28`: `engine-diff --diff` may also compute its base.
   - Then the phase-end `npm run verify -- --since origin/main` (D10).

## Open files

None.

## Facts

- The re-runs: `holdHarnessLock` and `holdHeavyLock` each re-run the whole script (`process.argv`) under flock and exit with its code, so `main` runs four times: the first pass, under the harness lock (`HARNESS_LOCK_HELD`), under the checkout lock (`HEAVY_CHECKOUT_HELD`), under the slot (`HEAVY_LOCK_HELD`). `underHeavyLock()` (`engine-diff.ts:386`) is true for the last two.
- Lock order: the harness lock, then the store's compute lock, then the checkout lock, then a slot. The compute child inherits `HARNESS_LOCK_HELD`, so `snapshotBaseline` takes no harness lock in it; it takes the checkout lock (a unit's is its owner's) and a slot itself; the compute lock is let go when it ends, before the diff's own heavy lock. `runSnapshot` strips `SNAPSHOT_HEAD_ENV` and `SNAPSHOT_NEEDS_ENV` from the save's environment, so the save in the snapshot is no compute child.
- The compute's save runs the base commit's own code in the snapshot; its clean record files itself in the store (`writeShared`), and `runSnapshot` writes it to the checkout's `tmp/state/engine-diff.json` as `{ ...saved, head: sha, clean: true }`, keeping `inputs`.
- `inUnitWorktree` is path-based (`wave-active.ts:14-15`): a path ending in `.baseline` is no unit, so the suffix keeps that ending.
- `reuseEngineRecord` (`verify-snapshot.ts:146-160`) does own-then-store for a commit with its own wording; `chooseBase` does not call it.
- The phase-start baseline ran without `--harness`: this story changes no engine output.

## Decisions settled

1. **Compute as its own heavy run.** The base compute runs in a child under the compute lock and frees the lock before the diff takes its own heavy lock, rather than computing inside the diff's slot with the lock held through the diff. Class: autonomous (code shape). Reason: the lock never waits holding a slot, and another checkout waiting on the same base waits only for the compute.
2. **A record that names no commit.** Outside a unit, a record with no `head` gives no base commit, so the base is the fork from main, as with no record. Class: autonomous (code shape). Reason: such a record is never reused (`toSaved`), so it cannot name what a diff compares with.
3. **The parent's record is copied.** When the parent's record serves, it is written as the unit's own record, so the re-run under the heavy lock reads the record the choice settled on even if the parent saves meanwhile. Class: autonomous (code shape). Reason: `--save --reuse` already keeps a reusable parent record the same way.
