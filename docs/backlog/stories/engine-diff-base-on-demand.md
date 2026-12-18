---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
**Design authority:** none (tooling only; what a diff reports for a given base is unchanged)

**Problem.** `npm run engine-diff -- --diff` in a unit worktree refuses (exit 2) whenever the record it reads ran on a commit other than the one the unit forked from (`recordProvenance` in `scripts/lib/engine-diff-record.ts`). A unit forks from its owner's HEAD at `npm run unit-worktree -- add` time (`tmp/state/unit-fork.json`). The owner's start record, written by `--harness` on its start baseline, is of the story's fork from `main` (`engineStartCommit` in `scripts/lib/verify-snapshot.ts`). So once the owner has committed anything, every unit that has no record of its own is refused. The worker then follows the edit-time hook's `engine-diff` text (`scripts/hooks/procedure-at-edit.mjs`): copy its changed files aside under `tmp/scratch/`, restore them, run `--save`, and copy them back. That costs several turns and one heavy run of about 80 s. A slip in it leaves a base that already holds the worker's own edit, and the diff then cannot show it.

Reproduction, from a phase-3 leaf of `forms-by-id` on 2026-12-17: `npm run engine-diff -- --diff` in `tmp/worktrees/forms-by-id.C6` → exit 2, `engine-diff: the parent checkout's record …/.claude/worktrees/forms-by-id/tmp/state/engine-diff.json ran on 822b0719, but this worktree forked from 7722dcf7; it is a stale copy`.

**Evidence.** From `tmp/state/heavy-runs.jsonl`, 2026-12-07 to 2026-12-18:
- Unit worktrees ran `engine-diff --diff` 51 times. 10 were refused (exit 2), in 4 stories, and 8 of those 10 were followed by a hand-run save in the same unit. Phase owners ran it 150 times and were never refused.
- The refusal texts in the session transcripts are all this stale-copy case, among them the two stories running on 2026-12-17.
- `--diff` never looks in the clone's shared store (`ENGINE_DIFF_STORE`, `scripts/lib/shared-store.ts`). Only `--save --reuse` does, and the verify snapshot's `reuseEngineRecord`.

**Goals.** `--diff` never refuses for want of a base. When no record it holds serves, it finds or computes the base itself, with no files set aside and no second command. A computed base serves every checkout of the clone through the shared store, and is computed at most once.

**The change.** When `--diff` starts, it settles on a **base commit**:
- in a unit worktree, its fork commit (`forkCommit` in `scripts/engine-diff.ts`);
- elsewhere, the commit of the record it holds, as now (a record from an older commit is normal there);
- with no record outside a unit worktree, the fork from `main` (`engineStartCommit`), as the start save uses.

A new `--base REF` names the base instead, as `npm run sweep -- --diff --base REF` does. It then takes the first base record that serves:

1. **The record it reads now**, own or the parent's (`unitRecord`), when it ran on the base commit, or when its `inputs` key equals the base commit's engine-inputs key (`treeInputsKey` with `PLAN_ONLY_PATHS`). The second case covers an owner whose commits since its fork changed no engine input.
2. **The shared store's record** for the base commit's key, judged as `--save --reuse` judges a shared record (`reusable`). It is written to the checkout's own record file named for the base commit, as `reuseEngineRecord` does.
3. **A computed record**: `engine-diff --save` with the base commit's own code, in a snapshot worktree of it, under the heavy slot. The verify snapshot's save-only path (`snapshotBaseline` / `runSnapshot` with `{ build: false, save: true, saveAt }`) may do this. The snapshot's suffix must differ from `.baseline`, so it never meets a start baseline's snapshot (`makeSnapshot` and `snapshotPath` take a suffix). A clean save files itself in the store. The compute holds a clone-wide lock and looks in the store again first, as `scripts/lib/sweep-base.ts` does, so units that diff at once against the same base compute it once. The lock never holds a heavy slot while it waits.

Then it diffs as now, and prints one line saying where the base came from (the record, the store, or computed). A unit's own diff still compares with its fork commit, so it shows only the unit's change. The engine-diff behaviour that stays as it is: the phase-start save by `--harness`, `--save`, `--save --reuse`, `--wait`, and what a diff prints for a given base.

## Definition of Done
- In a unit worktree whose parent's record ran on another commit than the unit's fork, `npm run engine-diff -- --diff` exits 0 or 1 with the diff against the unit's fork commit, never 2, where it exited 2 before (the reproduction above).
- `--diff` takes a record held in the checkout, or the parent's, whose `inputs` key equals the base commit's, with no store read and no compute.
- With no record that serves, `--diff` takes the shared store's record for the base commit's key when one is reusable, writes it as the checkout's record, and runs no save.
- With no record in the store either, `--diff` computes the base in a snapshot worktree of the base commit under the heavy slot, files it in the store, and then diffs. Two units that diff at once against the same base compute it once: the second waits for the clone-wide lock and takes the stored record. The snapshot is removed whether the save passed, failed or was stopped by a signal.
- `--base REF` names the base commit, and its `--help` says so. `--diff` outside a unit worktree with no record diffs against the fork from `main`.
- Each `--diff` prints one line naming its base commit and where its record came from.
- Exit 2 on `--diff` is left only for a bad argument and a base compute that failed. `--help`'s exit codes say so.
- Tests cover the choice of base record (own or parent record by commit, by inputs key, the store, a compute, and another checkout filing it meanwhile) in process, on fakes or recorded git (`npm run record-git`), and none starts a real engine run.
- Every instruction to set edits aside and save on a stale copy is gone, and each says `--diff` finds or computes its base: the `engine-diff` text in `scripts/hooks/procedure-at-edit.mjs`, `docs/meta/procedures/conducting.md#harness-diff`, and any agent file under `.claude/agents/` that gives it (`grep -rn "stale copy" .claude docs/meta scripts/hooks`).
- `npm run verify -- --since origin/main` reports no new error.

Effort is `xhigh` because the compute adds a clone-wide lock beside the heavy slot and the harness lock (locks and concurrency), where a wrong order deadlocks or computes a base twice, and no check would show it.
