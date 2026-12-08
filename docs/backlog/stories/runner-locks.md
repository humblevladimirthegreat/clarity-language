---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [
    "runner-story-stage"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make the runner lock and the merge lock judge their holder right (a live pid of another user, a reused pid) and take a stale merge lock over with no window, and show an unusable lock or cloud record as unusable in `--status` and the runner UI instead of as missing.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`run-story-in-cloud.md` P1): "`alive(pid)` in `scripts/lib/runner-lock.ts` (~36) treats an `EPERM` from `process.kill(pid, 0)` as a dead process, so `withMergeLock` would take over a lock held by a live process of another user; count `EPERM` as alive."
- 2026-12-07 (`runner-hardening.md` P1): "`alive()` (`scripts/lib/runner-lock.ts`) reads a pid as alive whenever `process.kill(pid, 0)` succeeds, so a dead holder's pid that the system has given to another process reads as alive, and the runner lock or merge lock it names is never taken over. It needs a reused pid; checking the process's start time against the lock's would close it."
- 2026-12-07 (`runner-hardening.md` P1): "the merge lock's takeover in `withMergeLock` (`scripts/lib/runner-lock.ts`) reads the holder again and then removes the file, a time-of-check/time-of-use window: a second waiter that took the lock over between the read and the `rmSync` loses its lock, and two merges run at once. It needs two waiters within microseconds of each other; an atomic rename of the stale file before the removal would close it."
- 2026-12-08 (`runner-hardening.md` P2): "`readCloudRecordChecked` (`scripts/lib/run-story-record.ts`) and `readLockChecked` (`scripts/lib/runner-lock.ts`) return the file and zod's issue paths for a record or lock that does not parse, but no caller shows them yet; `--status` and the runner UI still show such a file as missing."

**State at the refill (2026-12-08):** `alive` (`scripts/lib/runner-lock.ts` line 68) still catches every error as dead and trusts any successful `process.kill(pid, 0)`. `withMergeLock` (line 128) re-reads the holder (line 155) and then `rmSync`s the file (line 157), so the window is narrowed but not closed. `readLockChecked` (line 176) and `readCloudRecordChecked` (`scripts/lib/run-story-record.ts` line 67) are called only by `readLock` (line 199) and `readCloudRecord` (line 81), which turn an unusable file into null; `runnerStatus` (`scripts/lib/runner-status.ts` line 98, `readLock` at 100) and `storyView` (`scripts/lib/run-queue-status.ts` line 145, `readCloudRecord` at 149) show it as missing.

**The change.**

1. In `alive`, return `true` when `process.kill(pid, 0)` throws with `code === "EPERM"` (the process exists but belongs to another user), `false` only for `ESRCH` and any other error.
2. Give `alive` an optional `since` (the time the holder last wrote its lock) and read a pid as reused when its process started after it: a live holder started before every write it made, so a process younger than the lock's last write is another process on the same pid. Use the lock file's mtime as `since` for both locks, since the runner lock's `started` is the run's start, which a reload's new child keeps, and so cannot serve. Read the process start from `/proc/<pid>/stat` (field 22, clock ticks since boot, with the boot time from `/proc/stat` `btime`), with a slack of about 2 s for the tick rounding; where `/proc` is not there, fall back to the pid check alone. Pass `since` in `isRunning` (line 283) and in `withMergeLock`'s holder check (line 148); the landing lock (`takeLandingLock`, `scripts/lib/run-story-record.ts` line 159) uses `alive` the same way, so give it the same `since`.
3. Close the takeover window in `withMergeLock` with a takeover guard rather than the item's rename: a rename alone can move away a fresh lock that another waiter took between its read and the rename, so it narrows the window without closing it. A waiter that judges the lock stale creates `merge.lock.takeover` beside it with `openSync(…, "wx")`; only the guard's holder re-reads the holder and removes the stale lock, then removes the guard and loops to take the lock with `wx` as now. A waiter that finds the guard waits as for a held lock; a guard older than `MERGE_LOCK_WRITING_MS` is a crashed taker's and is removed. Log lines stay as they are.
4. Show the unusable files. In `runnerStatus`, call `readLockChecked` and, when it is not `ok`, set a new `lockError: string | null` on `RunnerStatus` (beside `settingsError`, line 70) to its `why`; in `storyView`, call `readCloudRecordChecked` and show such a record as `cloud: "unusable"` with its `why` in a new `cloudError` field, instead of `null`. Print each in `--status` (`scripts/run-queue.ts` line 1338, through `runnerLine` and `statusLines`) and show it in the runner UI (`scripts/runner-ui/page.ts`, `scripts/runner-ui/cloud-view.ts`) the way `settingsError` shows.
5. Tests: in `scripts/lib/runner-lock.test.ts`, `alive` with a stubbed `process.kill` throwing `EPERM` (alive) and `ESRCH` (dead), a holder whose process started after the lock's mtime (dead), and two waiters taking over one stale merge lock where only one holds it after (drive the guard with a fake clock or a hook between the read and the removal); in `scripts/lib/runner-status.test.ts` and `scripts/lib/run-queue-status.test.ts`, a lock and a cloud record that do not parse show their `why`.

**Files:** `scripts/lib/runner-lock.ts`, `scripts/lib/runner-lock.test.ts`, `scripts/lib/run-story-record.ts` (the landing lock and the checked record), `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/run-queue.ts` (`--status` lines), `scripts/runner-ui/page.ts`, `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui.test.ts`.

**Definition of Done:** `npm test -- scripts/lib/runner-lock.test.ts scripts/lib/runner-status.test.ts scripts/lib/run-queue-status.test.ts scripts/runner-ui.test.ts` passes with the new cases; `npm test -- scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/run-story.test.ts` passes unchanged; `npm run verify -- --changed` passes.
