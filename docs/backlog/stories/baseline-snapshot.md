---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "ledger",
  "audit": "review",
  "opportunity": "heavy-lock-outside-queue"
}
---
Keep a session's start checks off its critical path. The start baseline, and the `engine-diff` start save when the story needs one, run in a throwaway worktree of `HEAD`, so the session can edit while they wait for the heavy slot. And a full verify of a tree in any checkout of the clone serves `verify -- --baseline --reuse` in every other checkout, as `engine-diff`'s shared store already does for its records.

**Design authority:** none. This is tooling only and changes no output. [conducting.md](../../meta/procedures/conducting.md) and [interactive-implementation.md](../../meta/procedures/interactive-implementation.md) change in the same commit as the code (see **Docs**).

## Why

Every checkout of the clone shares one heavy slot (`HEAVY_SLOTS` 1, `scripts/lib/heavy-lock.mjs`). On 2026-12-11, from 12:32 to 17:20 UTC, that slot was busy 73% of the time: 216 minutes of heavy runs, 203 of them full builds. The runner had one story under way the whole time, and up to four or five other checkouts were building (`tmp/state/heavy-runs.jsonl`, `npm run machine-load -- --since 2026-12-11`). A second slot does not fit. With one slot held, memory at the 90th percentile is already 19 to 23 GB of 31, and one build peaks at 8 to 10 GB.

The ledger opportunity `heavy-lock-outside-queue` (`docs/meta/optimization-ledger.md`) measured about 43 critical-path minutes of waiting over three retros. Start baselines are the larger share, about 26 minutes: runner-and-cloud-fixes 10.4, interactive-claims P2 3.1 and P3 7.4, backlog-store-types P4 4.1 and P5 0.7. A start baseline holds the session up because it builds the tree the session edits ([quiet verification](../../meta/procedures/conducting.md#quiet-verification)). So nothing is edited until it ends, and a `verify -- --wait` that runs past the 600 s Bash cap loses more.

A story whose Definition of Done names `npm run engine-diff -- --diff` (12 of the 38 open stories) is held up a second time. Its start save, `engine-diff -- --save --reuse`, runs the engines on the working tree, so the owner makes no edit until the save ends too ([the harness diff](../../meta/procedures/conducting.md#harness-diff)). The save takes the checkout's lock after the baseline, then waits for the slot again. From 2026-12-07 to 2026-12-11, the 30 start saves that ran the engines waited 30 minutes for the slot in all, 7.8 at most, and ran 1.5 minutes each. A snapshot of the baseline alone would leave these stories waiting as long as today, since the save would queue behind the snapshot's build.

Three facts make most of this avoidable:

- A baseline and a start save need only the commit, not the working tree. In a worktree of `HEAD` they can run while the session edits.
- The runner's merge already runs a full verify on the exact tree that lands on `main` (`verifyAfterRebase` in `scripts/lib/run-queue-phases.ts`). Its record, `tmp/state/verify-last-full.json`, is written in the run worktree, which is removed after the merge. A session that then starts from that `main` builds the same tree again. runner-and-cloud-fixes' start baseline (10.4 minutes waiting, 4.9 running) was one: `main` was registry-leaf-entries' merge from two minutes before. Error keys already name no checkout (`ROOT_TOKEN` in `scripts/lib/verify.ts`), so keys from one checkout match another's.
- `engine-diff` already shares its records across the clone. Each clean save files a copy in `engine-diff/` in the common git directory, under its inputs key: a hash of the tree without the paths the engines never read (`inputsKey` and `PLAN_ONLY_PATHS` in `scripts/lib/engine-diff-record.ts`). `--save --reuse` takes a record with the same key from any checkout or branch, and it keeps the newest `SHARED_KEEP` (`scripts/engine-diff.ts`). verify can do the same.

Two other fixes were considered and left out: giving queue runs priority for the slot, and naming the slot's holder. With the slot this busy, priority only moves the wait onto other sessions, and the heavy-run log already names every holder.

## The change

1. **A shared store of full runs, as `engine-diff` has.** Every full verify that writes `verify-last-full.json` also files the same record, with the checkout's path added, in `verify-full/` in the common git directory, named by its inputs key. verify's inputs key is a hash of the tree without `REUSABLE_ROOTS` (`scripts/lib/verify-reuse.ts`: `docs/backlog/`, `docs/plans/`, `tmp/`). Make `inputsKey` take the list of paths it leaves out, so both tools share one function; `engine-diff` passes `PLAN_ONLY_PATHS` and its keys do not change. File each record atomically (written whole, then renamed), as `engine-diff` does, and keep the newest 20. A run that removes its own `verify-last-full.json` (a crash, or tracked changes outside `REUSABLE_ROOTS`) files nothing.
2. **`--reuse` reads the shared store.** `verify -- --baseline --reuse` tries the checkout's own record first, as now. When that fails, it looks up `HEAD`'s inputs key in the shared store and takes the record filed under it. A reuse from another commit writes `head` as `HEAD` in the baseline, as `engine-diff` does. Its line names where the keys came from: `verify: BASELINE reused from <sha> (<checkout folder>) …`. The jobs that read `docs/backlog/` and `docs/plans/` rerun as now. When neither record serves, it prints its own record's reason, as now, and runs the full baseline.
3. **`verify -- --baseline --snapshot` builds outside the working tree.** With `--snapshot`, a baseline that needs a full build runs it in a detached worktree of `HEAD`, not in the checkout:
   - Read `HEAD` once, when the command starts, and build that commit, even if the session commits while it runs.
   - With `--snapshot`, both reuse decisions (change 2, and change 5's for `engine-diff`) judge that commit, not the working tree, since the session may already be editing. Tracked changes in the checkout neither block a reuse nor reach the snapshot.
   - Seed the worktree the way `makeWorktree` in `scripts/lib/run-queue-procs.ts` seeds a run worktree: link `node_modules` and `.venv`, and copy `tmp/cache/` and `tmp/state/`. Run worktrees build with only that, so the snapshot will too. Put it at `tmp/worktrees/<checkout folder>.baseline` in the main checkout.
   - The snapshot holds the checkout's own heavy lock exclusive, then a slot, as a baseline in the checkout does. So the checkout's scoped checks, its full verify and `verify -- --wait` wait for it, as now. The heavy-run log line goes to the main checkout's `tmp/state/heavy-runs.jsonl` and names the checkout, not the snapshot, so `machine-load` and the retros still count it against the checkout. A heavy run refuses to start in a unit worktree. The snapshot is not a unit worktree, so it may run one. Note that setting `HEAVY_LOCK_PATH` also moves the heavy-run log (`heavyRunLogPath`), so that override alone does not meet this rule.
   - When the build ends, the baseline goes into the checkout's `tmp/state/verify-baseline.json`, with `head` set to the snapshot's commit and `ran` as now. The snapshot also files change 1's shared record; its tree is clean, so it qualifies. Then the worktree is removed, whether the build passed, failed or was stopped by a signal. A snapshot worktree left behind by a killed run is removed and made again at the next `--snapshot`.
   - `--snapshot` needs `--baseline`, and works with `--reuse`: when every run it was asked for is reused, it makes no worktree.
   - Without `--snapshot`, `--baseline` works as now.
4. **Owners and sessions edit while the baseline runs.** The procedures start the baseline with `--baseline --reuse --snapshot`, and drop the rule against editing before it ends. Scoped checks still wait for the baseline, since they need it. A commit made while the baseline runs is fine: the baseline's `head` is the commit it built, and a scoped check reads it as now.
5. **`--harness` adds the `engine-diff` start save to the snapshot.** `verify -- --baseline --reuse --snapshot --harness` also makes the start record that `engine-diff -- --save --reuse` makes today:
   - When the record can be reused for the snapshot's commit (the checkout's own record, or the shared store's for its inputs key), it is written to the checkout's `tmp/state/engine-diff.json` without running the engines.
   - Otherwise the snapshot runs `engine-diff -- --save` on its own tree, under the same hold of the checkout's lock and the same slot as its build, so the save never queues for the slot a second time. The order of the two runs inside the hold is the owner's choice.
   - The record goes into the checkout's `tmp/state/engine-diff.json`, with `head` the snapshot's commit and `clean` true. It must be written there directly: a later `--save --reuse` in the checkout would see the session's edits and run the engines on them. The save files its copy in the shared store, as every clean save does.
   - Locks: the fixed order is the harness lock, then the checkout lock, then a slot (`heavy-lock.mjs` header). With `--harness`, the snapshot first takes the checkout's own `engine-diff` harness lock (`holdHarnessLock`, in the checkout's git directory, not the snapshot's), then the checkout lock, then a slot. So `engine-diff -- --wait` in the checkout blocks until the save ends. The snapshot writes the run's line to the checkout's `tmp/state/engine-diff-run.json`, so that `--wait` prints it. A unit worktree's `--diff` reads the parent's record under the parent's heavy lock, as now, so it waits for the snapshot too.
   - `--harness` needs `--snapshot`.

**Out of scope.** The number of heavy slots, and giving any checkout priority for one. The gate's runs (ledger opportunity `gate-reruns-owner-verify`). The order of the locks in `heavy-lock.mjs`. `sweep -- --save`, whose record carries no commit; a story whose check is `sweep -- --diff` keeps today's rule. The rest of `engine-diff`: `--diff`, `--diff --save` and a save without `--harness` run as now.

## Docs

- [conducting.md](../../meta/procedures/conducting.md) *Quiet verification*: the start command becomes `npm run verify -- --baseline --reuse --snapshot`, with `--harness` when the story's Definition of Done names `engine-diff -- --diff`. The rule that the owner makes no edit until the baseline ends becomes: the owner may edit at once, and its first scoped check waits for the baseline. Keep `verify -- --wait` for an owner with nothing to do but wait.
- [conducting.md](../../meta/procedures/conducting.md) *The harness diff*: the start save is `--harness` on the start baseline, not a separate `engine-diff -- --save --reuse` on a clean tree after the baseline. Drop the `git status --short` and `git checkout -- <file>` steps, since a snapshot leaves the checkout untouched. Keep the `sweep -- --save` sentence as it is.
- [interactive-implementation.md](../../meta/procedures/interactive-implementation.md) *Building*, the baseline item: the same command, and drop the editing rule.
- The header comments of `scripts/verify.ts`, which is its `--help` (`--snapshot`, `--harness`, and where `--reuse` looks), and of `scripts/engine-diff.ts` (the shared `inputsKey`, and that a `--harness` snapshot writes the checkout's record).
- The header comment of `scripts/lib/heavy-lock.mjs` where it says which worktrees may run a heavy build and which checkout a harness lock belongs to, if the code changes there.
- `.claude/agents/phase-owner.md`, only where it states the baseline command, the start save or the editing rule. It states none of them today.

## Definition of Done

- `npm test -- scripts/lib/verify-reuse.test.ts` passes, with new tests: with no own record, the shared store's record for `HEAD`'s inputs key is reused and the baseline's `head` is `HEAD`; a commit that differs from a stored one only under `REUSABLE_ROOTS` has the same key and reuses it; a commit that differs outside them finds no record, and the full baseline runs; with `--snapshot`, a tracked edit in the checkout does not block a reuse.
- New tests of the shared store pass: a full verify files its record under its inputs key in `verify-full/` beside `verify-last-full.json`; a crash, or a tracked change outside `REUSABLE_ROOTS`, files nothing; past 20 records, the oldest are deleted.
- `inputsKey` takes the paths it leaves out, and the existing tests of `scripts/lib/engine-diff-record.ts` and `scripts/engine-diff.ts` pass unchanged, so `engine-diff`'s keys are the same as before.
- New tests of `--snapshot` pass. They stub the build through a seam the owner adds (an environment variable naming the build command, as `HEAVY_LOCK_PATH` names the lock) and use the test lock paths (`HEAVY_LOCK_PATH`, `HEAVY_SLOTS_DIR`, `HARNESS_LOCK_DIR`). They check that a tracked edit made in the checkout while the baseline runs does not reach the built tree; that the baseline lands in the checkout's `tmp/state/verify-baseline.json` with `head` set to the commit read at the start, even after a commit in the checkout; that `verify -- --wait` and `verify -- --changed` in the checkout wait for the snapshot's build; and that the snapshot worktree is gone after a passing build, a failing build and a SIGTERM.
- New tests of `--harness` pass, with the engines stubbed the same way: a reusable record is written to the checkout's `tmp/state/engine-diff.json` with no engine run; otherwise the save runs in the snapshot, under the same slot as the build (one slot taken, one heavy-run line or one per run as the owner records it, never a second wait); the checkout's record has `head` the snapshot's commit and `clean` true; `engine-diff -- --wait` in the checkout blocks until the save ends and prints its line.
- One real proof on one commit, on a clean tree: run `npm run verify -- --baseline` and `npm run engine-diff -- --save` in the checkout, and save `tmp/state/verify-baseline.json` and `tmp/state/engine-diff.json` aside. Then run `npm run verify -- --baseline --snapshot --harness` with no reuse (remove the checkout's records and the shared store's entries for this key first). The two baselines' `keys` are identical, and the two `engine-diff` records' values are identical; compare both with `node -e`. Then `npm run engine-diff -- --diff` in the checkout shows 0 differences.
- The edits under **Docs** are made.
- `npm run verify -- --changed` passes, then the phase's full `npm run verify`.
