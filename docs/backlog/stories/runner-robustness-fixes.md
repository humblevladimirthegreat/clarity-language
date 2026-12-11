---
{
  "epic": "follow-ups.md",
  "after": [
    "registry-leaf-entries",
    "backlog-store-folders",
    "backlog-store-types"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Fix four small faults in the runner's process and file helpers: a result file the mtime clock stamps early, git output over 1 MB, a throw from `prepareStore` that leaves the lock behind, and a temp file a failed rename leaves.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`run-stats-schema.md` P3): `runAgent` (`scripts/lib/run-queue-procs.ts`) reads the result file only when its mtime is at or after the launch's `start`, but the file system's coarse mtime clock can stamp a file written within about 4 ms of launch a few ms earlier, so it is ignored; allow a small slack in that comparison.
- 2026-12-09 (`backlog-store-core.md` P1): `gitRaw` and `gitInput` (`scripts/lib/run-queue-procs.ts` lines 356 and 366) call `spawnSync` with its default 1 MB output buffer, so `readSnapshot` (`scripts/lib/backlog-snapshot.ts`) would throw with reason `spawn` on a snapshot file over 1 MB, such as a busy month's `events/<YYYY-MM>.json`; give the two calls a larger `maxBuffer`.
- 2026-12-10 (`backlog-store-switch.md` P3): `main` in `scripts/run-queue.ts` does not catch a throw from `prepareStore` (git failing), so the runner's lock is left with a dead pid, as after any other crash in `main`.
- 2026-12-10 (`backlog-store-cloud.md` P1): `writeAtomic` (`scripts/lib/run-queue-settings.ts`, about line 311) leaves its `<file>.<pid>.tmp` behind when the rename fails; remove the temp file in that case, with a test.

**The change.**

1. `runAgent` (`scripts/lib/run-queue-procs.ts`, the result check at line 144, `statSync(result).mtimeMs >= start.getTime()`): allow a slack of 1 s, `mtimeMs >= start.getTime() - RESULT_MTIME_SLACK_MS`, with the constant named and commented. One second is far above the coarse clock's few ms and far below any earlier run's file, which the run's own fresh result path rules out anyway. Test it in `scripts/lib/run-queue-procs.test.ts` (or the file that tests `runAgent` today) with a result file whose mtime is set (`utimesSync`) a few ms before the launch.
2. `gitRaw` and `gitInput` (`scripts/lib/run-queue-procs.ts` lines 348 and 358): pass `maxBuffer: 256 * 1024 * 1024` to both `spawnSync` calls, as one named constant, so `readSnapshot` (`scripts/lib/backlog-snapshot.ts`) reads a large `events/<YYYY-MM>.json`. Test: `gitRaw` reads a blob over 1 MB (`git hash-object -w` in a temp repo, then `cat-file -p`) and returns it whole.
3. `main` in `scripts/run-queue.ts` (line 1115): wrap the `prepareStore(…) ?? runDoctor(…)` call (line 1228) in `try`/`catch`; on a throw, print `run-queue: <message>`, remove the lock (`rmSync(lock, { force: true })`) and exit 2, as the `unready` branch below it does. A test that stubs `prepareStore` to throw is not needed if `main` cannot be driven in tests; then say so in the handoff.
4. `writeAtomic` (`scripts/lib/run-queue-settings.ts` line 321): when `renameSync` throws, remove the temp file (`rmSync(temp, { force: true })`) and rethrow. Test in `scripts/lib/run-queue-settings.test.ts`: a rename onto a path that is a directory throws, and no `<file>.<pid>.tmp` is left.

**Files:** `scripts/lib/run-queue-procs.ts`, `scripts/run-queue.ts` (`main`), `scripts/lib/run-queue-settings.ts`, and their tests.

## Definition of Done

- `npm test -- scripts/lib/run-queue-settings.test.ts`
- `npm test -- scripts/lib/run-queue-procs.test.ts`
- `npm run verify -- --changed`
