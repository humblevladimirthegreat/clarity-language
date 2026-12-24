# verify-snapshot-reuse-under-lock

**Status:** IN PROGRESS (2026-12-24, phase 1, preflight)

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1: the tests that file the record while the lock is awaited (nothing left to run; one of the two needs served). C1, open.
- D2: the test in which nothing is filed meanwhile, and the call without the new argument. C1, open.
- D3: `npm test -- scripts/lib/verify-snapshot.test.ts scripts/verify.test.ts`. C1, open.
- D4: the full `npm run verify`. C1, open.

Clusters:

- C1 (D1, D2, D3, D4): landable.

Forecast: one phase. C1 is about 95k by `outline --cluster`, read by slices; the story's `size` of 1 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4): `scripts/lib/verify-snapshot.ts` (`snapshotBaseline`), `scripts/verify.ts` (`reuseLastFull`, `rerunReaders`, `decideSnapshot`, `main`, the `--snapshot` help), `scripts/lib/git-scenes/verify-snapshot.ts` with its recording, `scripts/lib/verify-snapshot.test.ts`, `scripts/verify.test.ts`.

## Open files

None.

## Facts

- The story's step 4 holds: the process that looks again runs under the slot with `HEAVY_LOCK_HELD=1` and `TEST_SLOT_HELD=1`, so `holdHeavyLock` and `holdTestSlot` return at once in a rerun's children.

## Decisions settled

- **The reruns of the second lookup read the snapshot's commit** (autonomous, code shape). `rerunReaders` runs in the checkout when its tree is clean, which was right while HEAD had just been read. After a wait the session may have committed, so a HEAD that is no longer the commit judged also takes a snapshot; without it the baseline could take keys from the session's own work.
- **The second lookup drops the re-run marks from the environment** (autonomous, code shape). A rerun's tests must not inherit `VERIFY_SNAPSHOT_HEAD` and `VERIFY_SNAPSHOT_NEEDS`, which `engine-diff` reads as an order to run; `runSnapshot` drops them for its commands already.
- **The second lookup is silent on both `no reuse` lines** (autonomous, code shape): no record, and a rerun job that failed with no error line, which the first lookup may have printed too.
