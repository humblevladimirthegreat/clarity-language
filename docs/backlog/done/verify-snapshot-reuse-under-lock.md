---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `other`, audit `review`), from the 2026-12-24 refill (scout S4): `tips-from_tsx-cache-per-checkout.md` sketch 2 and its open question 1. A start baseline that waited for the heavy lock looks again for a record to reuse before it builds, since the run it waited for may have filed one.

**Why review:** the sketch's needs-user reason is "it changes what an existing verify mode does by default, which no unattended kind covers". In the case it speeds up, the run prints today's `verify: BASELINE reused from …` line where it now builds and prints `verify --snapshot: baseline of … written to …`. In every other case the output is the same.

## The change

`npm run verify -- --baseline --reuse --snapshot [--harness]` calls `snapshotBaseline` (`scripts/lib/verify-snapshot.ts:229`). It calls `decide(head)` once, which makes every reuse it may (`decideSnapshot`, `scripts/verify.ts`), puts what is left in `SNAPSHOT_NEEDS_ENV`, waits in `await heavy(root, { env })` and goes straight to `runSnapshot`. A re-run under the lock reads its needs from the environment and skips `decide`, so the second lookup must be a call of its own.

1. Give `snapshotBaseline` an optional argument, a function `(head, needs) => SnapshotNeeds | Promise<SnapshotNeeds>`, called after `await heavy(root, { env })` and before `runSnapshot`. It returns the needs still left; when neither `build` nor `save` is, `snapshotBaseline` returns 0 and makes no snapshot. With no such argument nothing changes: `scripts/engine-diff.ts:625` calls `snapshotBaseline` too and passes none.
2. In `scripts/verify.ts` (the call in `main`, line 807), pass one only with `--reuse`. It looks again only for what `needs` holds: the baseline through `reuseLastFull(head)`, and with `--harness` the start record through `reuseEngineRecord(REPO_ROOT, needs.saveAt ?? head)`, printing the line it returns. When the save is served, drop `saveAt` with it.
3. When the second lookup finds nothing it prints nothing: `reuseLastFull` prints a `verify: no reuse: …` line, which the first lookup has printed already. Give it a way to stay silent on that path.
4. The reuse's reruns (about 10 s) run with the heavy lock held. The tips file weighs this against releasing the lock first and recommends it, medium: 10 s of the slot in place of a build of about 5 minutes. Check that no step of the reruns waits for the lock the process holds.

The second lookup accepts only what the first would accept, so no check is weakened.

**Files:** `scripts/lib/verify-snapshot.ts`, `scripts/verify.ts`, `scripts/lib/verify-snapshot.test.ts` with its scenes in `scripts/lib/git-scenes/verify-snapshot.ts`. The open story `tooling-notes-follow-ups-2026-12-24` edits `scripts/verify.ts` too, elsewhere in the file; the one built second rebases.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23-2/S4.md`, `## verify-snapshot-reuse-under-lock`.

- In phase 1 of `tsx-cache-per-checkout` the start baseline waited 352 s for another checkout's start baseline of the same commit, then built that commit again for 312 s: about 5 critical-path minutes, where a reuse takes about 10 s.
- Of 406 `--snapshot` runs since 2026-12-07 in the main checkout's `tmp/state/heavy-runs.jsonl`, 49 waited 30 s or more while another checkout's `--snapshot` run finished, 23 of them since 2026-12-22. They then ran 312 minutes in all. That is an upper bound on the gain: the log names no commit, so how many had the same inputs is not known, and one run of 7,451 s holds a 2-hour stop of the machine.
- `engine-diff --diff` already looks again under the lock for its base (`filed meanwhile`, `scripts/lib/engine-diff-base.ts:98`).

## Definition of Done

- A test in `scripts/lib/verify-snapshot.test.ts` files the record while the lock is awaited: no snapshot is made, no build starts, and the exit code is 0. A second covers a run that needs both the build and the save, with only one of them served.
- A test in which nothing is filed meanwhile makes the same calls and prints the same lines as before the change, with one `no reuse` line and not two, and a call without the new argument behaves as before.
- `npm test -- scripts/lib/verify-snapshot.test.ts scripts/verify.test.ts` passes.
- `npm run verify` passes.
