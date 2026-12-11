---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "size": 1,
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
Keep a session's start baseline off its critical path. The baseline builds in a throwaway worktree of `HEAD`, so the session can edit while the baseline waits for the heavy slot. And a full verify of a tree in any checkout of the clone serves `verify -- --baseline --reuse` in every other checkout.

**Design authority:** none. This is tooling only and changes no output. [conducting.md](../../meta/procedures/conducting.md) and [interactive-implementation.md](../../meta/procedures/interactive-implementation.md) change in the same commit as the code (see **Docs**).

## Why

Every checkout of the clone shares one heavy slot (`HEAVY_SLOTS` 1, `scripts/lib/heavy-lock.mjs`). On 2026-12-11, from 12:32 to 17:20 UTC, that slot was busy 73% of the time: 216 minutes of heavy runs, 203 of them full builds. The runner had one story under way the whole time, and up to four or five other checkouts were building (`tmp/state/heavy-runs.jsonl`, `npm run machine-load -- --since 2026-12-11`). A second slot does not fit. With one slot held, memory at the 90th percentile is already 19 to 23 GB of 31, and one build peaks at 8 to 10 GB.

The ledger opportunity `heavy-lock-outside-queue` (`docs/meta/optimization-ledger.md`) measured about 43 critical-path minutes of waiting over three retros. Start baselines are the larger share, about 26 minutes: runner-and-cloud-fixes 10.4, interactive-claims P2 3.1 and P3 7.4, backlog-store-types P4 4.1 and P5 0.7. A start baseline holds the session up because it builds the tree the session edits ([quiet verification](../../meta/procedures/conducting.md#quiet-verification)). So nothing is edited until it ends, and a `verify -- --wait` that runs past the 600 s Bash cap loses more.

Two facts make most of this avoidable:

- A baseline needs only the commit, not the working tree. In a worktree of `HEAD` it can build while the session edits.
- The runner's merge already runs a full verify on the exact tree that lands on `main` (`verifyAfterRebase` in `scripts/lib/run-queue-phases.ts`). Its record, `tmp/state/verify-last-full.json`, is written in the run worktree, which is removed after the merge. A session that then starts from that `main` builds the same tree again. runner-and-cloud-fixes' start baseline (10.4 minutes waiting, 4.9 running) was one: `main` was registry-leaf-entries' merge from two minutes before. Error keys already name no checkout (`ROOT_TOKEN` in `scripts/lib/verify.ts`), so keys from one checkout match another's.

Two other fixes were considered and left out: giving queue runs priority for the slot, and naming the slot's holder. With the slot this busy, priority only moves the wait onto other sessions, and the heavy-run log already names every holder.

## The change

1. **A shared record of full runs.** Every full verify that writes `verify-last-full.json` also writes the same record into the main checkout's `tmp/state/verify-full/<head sha>.json`, with the checkout's path added. Find the main checkout the way `heavyRunLogPath` does. Write each file atomically (a temporary file, then a rename), since checkouts write at the same time. Keep the newest 30 files and delete the older ones. A run that removes its own `verify-last-full.json` (a crash, or tracked changes outside the reusable roots) writes no shared record.
2. **`--reuse` reads the shared records.** `verify -- --baseline --reuse` tries the checkout's own record first, as now. When that fails, it tries the shared records, newest first, with the same rule (`reuseDecision` in `scripts/lib/verify-reuse.ts`), and takes the first that passes. Its line names where the keys came from: `verify: BASELINE reused from <sha> (<checkout folder>) …`. The jobs that read `docs/backlog/` and `docs/plans/` rerun as now. When no record passes, it prints its own record's reason, as now, and runs the full baseline.
3. **`verify -- --baseline --snapshot` builds outside the working tree.** With `--snapshot`, a baseline that needs a full build runs it in a detached worktree of `HEAD`, not in the checkout:
   - Seed the worktree the way `makeWorktree` in `scripts/lib/run-queue-procs.ts` seeds a run worktree: link `node_modules` and `.venv`, and copy `tmp/cache/` and `tmp/state/`. Run worktrees build with only that, so the snapshot will too. Put it at `tmp/worktrees/<checkout folder>.baseline` in the main checkout.
   - The build holds the checkout's own heavy lock exclusive, then a slot, as a baseline in the checkout does. So the checkout's scoped checks, its full verify and `verify -- --wait` wait for it, as now. The heavy-run log line goes to the main checkout's `tmp/state/heavy-runs.jsonl` and names the checkout, not the snapshot, so `machine-load` and the retros still count it against the checkout. A heavy run refuses to start in a unit worktree. The snapshot is not a unit worktree, so it may run one. Note that setting `HEAVY_LOCK_PATH` also moves the heavy-run log (`heavyRunLogPath`), so that override alone does not meet this rule.
   - When the build ends, the baseline goes into the checkout's `tmp/state/verify-baseline.json`, with `head` set to the snapshot's commit and `ran` as now. The snapshot also writes change 1's shared record; its tree is clean, so it qualifies. Then the worktree is removed, whether the build passed, failed or was stopped by a signal. A snapshot worktree left behind by a killed run is removed and made again at the next `--snapshot`.
   - `--snapshot` needs `--baseline`, and works with `--reuse`: a reuse that passes makes no worktree.
   - Without `--snapshot`, `--baseline` works as now.
4. **Owners and sessions edit while the baseline runs.** The procedures start the baseline with `--baseline --reuse --snapshot`, and drop the rule against editing before it ends. Scoped checks still wait for the baseline, since they need it. A commit made while the baseline runs is fine: the baseline's `head` is the commit it built, and a scoped check reads it as now.

**Out of scope.** The number of heavy slots, and giving any checkout priority for one. The gate's runs (ledger opportunity `gate-reruns-owner-verify`). The order of the locks in `heavy-lock.mjs`. The `engine-diff --save --reuse` start save keeps its clean-tree rule ([commits](../../meta/procedures/conducting.md#commits)), so a story whose Definition of Done names a harness diff still makes no edit until its start save ends. A snapshot for that save is a separate change.

## Docs

- [conducting.md](../../meta/procedures/conducting.md) *Quiet verification*: the start command becomes `npm run verify -- --baseline --reuse --snapshot`. The rule that the owner makes no edit until the baseline ends becomes: the owner may edit at once, and its first scoped check waits for the baseline. Keep `verify -- --wait` for an owner with nothing to do but wait. In *Commits*, the harness start save keeps its rule. Drop its `git checkout -- <file>` for a generated file the baseline's build rewrote, since a snapshot baseline leaves the checkout untouched.
- [interactive-implementation.md](../../meta/procedures/interactive-implementation.md) *Building*, the baseline item: the same command, and drop the editing rule.
- The header comment of `scripts/verify.ts`, which is its `--help`: `--snapshot`, and where `--reuse` looks.
- The header comment of `scripts/lib/heavy-lock.mjs` where it says which worktrees may run a heavy build, if the code changes there.
- `.claude/agents/phase-owner.md`, only where it states the baseline command or the editing rule. It states neither today.

## Definition of Done

- `npm test -- scripts/lib/verify-reuse.test.ts` passes, with new tests: with no own record, a shared record that passes the rule is reused; a shared record whose diff to `HEAD` touches a path outside the reusable roots is passed over for an older one that passes; when no record passes, the full baseline runs.
- New tests of the shared record pass: a full verify writes `tmp/state/verify-full/<sha>.json` beside `verify-last-full.json`; a crash, or a tracked change outside the reusable roots, writes none; past 30 records, the oldest are deleted.
- New tests of `--snapshot` pass. They stub the build through a seam the owner adds (an environment variable naming the build command, as `HEAVY_LOCK_PATH` names the lock) and use the test lock paths (`HEAVY_LOCK_PATH`, `HEAVY_SLOTS_DIR`). They check that a tracked edit made in the checkout before the baseline starts does not reach the built tree; that the baseline lands in the checkout's `tmp/state/verify-baseline.json` with `head` set to the snapshot's commit; that `verify -- --wait` and `verify -- --changed` in the checkout wait for the snapshot's build; and that the snapshot worktree is gone after a passing build, a failing build and a SIGTERM.
- One real proof on one commit: run `npm run verify -- --baseline` in the checkout and save its `tmp/state/verify-baseline.json` aside, then run `npm run verify -- --baseline --snapshot`. The `keys` of the two baselines are identical; compare them with `node -e`.
- The edits under **Docs** are made.
- `npm run verify -- --changed` passes, then the phase's full `npm run verify`.
