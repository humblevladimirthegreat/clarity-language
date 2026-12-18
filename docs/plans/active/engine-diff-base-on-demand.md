**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).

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

1. **C1 shared modules.** `scripts/lib/shared-store.ts` (the compute lock `underFlock`, moved from `scripts/lib/sweep-base.ts` by `move-decl` and given a `who` label), `scripts/lib/sweep-base.ts`, `scripts/lib/verify-snapshot.ts` (`SnapshotNeeds.suffix`, used by `runSnapshot` for its make and remove), `scripts/lib/git-scenes/verify-snapshot.ts`, `scripts/lib/git-answers/verify-snapshot.json`, `scripts/lib/verify-snapshot.test.ts`, `scripts/lib/heavy-lock.mjs` (header comment: the lock order). Settles D4 (snapshot part), D8 (part).
2. **C2 base choice.** `scripts/lib/engine-diff-base.ts` (new: `chooseBase`, `baseLine`, `computeBase`), `scripts/lib/engine-diff-base.test.ts` (new), `scripts/lib/engine-diff-record.ts` (`recordProvenance` and `RecordOrigin` go), `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`, `scripts/lib/git-scenes/engine-diff.ts`, `scripts/lib/git-answers/engine-diff.json`. Settles D1, D2, D3, D4, D5, D6, D7, D8.
3. **C3 docs.** `scripts/hooks/procedure-at-edit.mjs` (the `engine-diff` text, lines 164-172), `docs/meta/procedures/conducting.md` (`#harness-diff`, line 340), `.claude/agents/worker.md` (line 28); then the phase-end verify. Settles D9, D10.

## Open files

None.

## Facts

- `--diff` settles its base under the checkout's harness lock and before the heavy lock, and passes it to the re-runs under the heavy lock in the environment; the re-run under the slot never computes.
- Lock order: the harness lock, then the store's compute lock (`compute.lock` in the `engine-diff` store folder), then the checkout lock, then a slot. The compute is a child of `engine-diff.ts`, marked by `SNAPSHOT_NEEDS_ENV`, that runs `snapshotBaseline` save-only with the suffix `.engine-diff.baseline`; it takes the checkout lock and a slot itself, and the compute lock is let go when it ends, before the diff's own heavy lock.

## Decisions settled

1. **Compute as its own heavy run.** The base compute runs in a child under the compute lock and frees the lock before the diff takes its own heavy lock, rather than computing inside the diff's slot with the lock held through the diff. Class: autonomous (code shape). Reason: the lock never waits holding a slot, and another checkout waiting on the same base waits only for the compute.
2. **A record that names no commit.** Outside a unit, a record with no `head` gives no base commit, so the base is the fork from main, as with no record. Class: autonomous (code shape). Reason: such a record is never reused (`toSaved`), so it cannot name what a diff compares with.
3. **The parent's record is copied.** When the parent's record serves, it is written as the unit's own record, so the re-run under the heavy lock reads the record the choice settled on even if the parent saves meanwhile. Class: autonomous (code shape). Reason: `--save --reuse` already keeps a reusable parent record the same way.
