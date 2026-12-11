---
{
  "epic": "follow-ups.md",
  "after": [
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
Tidy the backlog CLI and store around their edges: a `migrate` report on stdout, one backlog load per command, one copy of the cloud refusal, snapshot checks that read only what they need, and the store's `git` out of the runner's process module.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`backlog-store-core.md` P2): `main` in `scripts/backlog.ts` prints every result with a nonzero code on stderr, so a `migrate` report that exits 1 goes to stderr whole; print the report on stdout and only the failing lines on stderr.
- 2026-12-09 (`backlog-store-core.md` P2): `run` in `scripts/backlog.ts` calls `loadBacklog` before its switch, so `migrate` loads the backlog twice, once more inside `readLegacy`; skip the first load for commands that do not use it.
- 2026-12-10 (`backlog-store-cloud.md` P3): `turnDown` (`scripts/backlog.ts`) copies the ownership refusal's text from `scripts/lib/backlog-commands.ts` to refuse a story in the cloud before it writes the epic; export the line from one place, and test a refill story in the cloud and `--reverted`.
- 2026-12-10 (`backlog-store-switch.md` P1): with no database, `openClone` (`scripts/lib/backlog-store-clone.ts`) asks whether the clone has a snapshot with `readSnapshot`, which reads every blob (hundreds of git calls on a full snapshot); export a check that the ref exists from `scripts/lib/backlog-snapshot.ts` and use it there.
- 2026-12-10 (`backlog-store-parks.md` P4): the doctor's default `snapshot` dep (`doctorDeps` in `scripts/lib/backlog-doctor.ts`) runs `readSnapshot`, one `git cat-file` per blob of the backup, at every runner start; the backup check needs only the `events/` files.
- 2026-12-09 (`backlog-store-core.md` P1): `scripts/lib/backlog-store.ts` imports `git` from `scripts/lib/run-queue-procs.ts` for `storePath`, which loads `scripts/conduct.ts` and its chain in every importer of the store; move the git call types and `git` into a small module of their own that both import.

**State at the refill (2026-12-11):** every item still holds. `main` in `scripts/backlog.ts` (line 1088) prints every line on stderr when the code is nonzero (line 1090). `run` (line 1026) calls `loadBacklog(root)` at line 1055 before its `switch`, for every command not returned before it, `migrate` among them. `turnDown` (line 736) writes its own copy of the refusal (line 746) of `backlogRules`' `the story is in the cloud, and its session owns its run` (`scripts/lib/backlog-commands.ts` line 490). `missing` in `scripts/lib/backlog-store-clone.ts` (line 119) asks `readSnapshot(root, git) !== null` (line 126); `readSnapshot` (`scripts/lib/backlog-snapshot.ts` line 252) runs one `git cat-file` per blob after `refCommit` (line 136, not exported). `doctorDeps` (`scripts/lib/backlog-doctor.ts`, `snapshot` at line 288, and the override at line 299) reads the whole snapshot for `backupDistance` (line 255), which uses only its events' last `seq`. `scripts/lib/backlog-store.ts` line 12 imports `git` from `scripts/lib/run-queue-procs.ts` (line 368, with `GitFailure`, `GitResult` and `GitRun` at lines 299 to 308).

**The change.**

1. `scripts/backlog.ts` `main` (line 1088): print the lines on stdout always, and on stderr only the lines that state the failure; the simplest rule that fits every command is that `run` returns `{ lines, errors, code }`, with `errors` the lines it built from an error or a refusal. Keep every existing caller's text the same.
2. `scripts/backlog.ts` `run` (line 1055): load the backlog only in the `case`s that use it, or make `backlog` a lazy getter (`let backlog; const get = () => (backlog ??= loadBacklog(root))`), so `migrate` loads it once, inside `readLegacy`.
3. `scripts/lib/backlog-commands.ts`: export the refusal text (say `CLOUD_OWNED = "the story is in the cloud, and its session owns its run"`) and use it at line 490 and in `turnDown` (`scripts/backlog.ts` line 746).
4. `scripts/lib/backlog-snapshot.ts`: export `hasSnapshot(repo, git)` built on `refCommit` (line 136), and use it in `missing` (`scripts/lib/backlog-store-clone.ts` line 126).
5. `scripts/lib/backlog-snapshot.ts`: add a reader of the snapshot's events alone (`ls-tree` of the `events/` path, then `cat-file` on those blobs only, or on the newest one when the files sort by `seq`), and give `doctorDeps` (`scripts/lib/backlog-doctor.ts` lines 288 and 299) a dep that returns the backup's last event `seq` (null with no snapshot) through it; `backupDistance` (line 255) uses that.
6. Move `git`, `GitFailure`, `GitResult` and `GitRun` from `scripts/lib/run-queue-procs.ts` (lines 299 to 368) into a new `scripts/lib/git-run.ts` with `npm run move-decl`, and have `run-queue-procs.ts` re-export nothing: its importers' import lines change to the new module (`npm run -s deps -- --importers scripts/lib/run-queue-procs.ts` lists them). `backlog-store.ts` line 12 then imports from `git-run.ts`.
7. Tests: `scripts/lib/backlog-store-cli.test.ts`, a `run` of `migrate` whose report exits 1 returns the report in `lines` and only the failing lines in `errors`; `scripts/backlog.test.ts`, `turn-down` of a story in the cloud refused with the shared text, and with `--reverted`; `scripts/lib/backlog-snapshot.test.ts`, `hasSnapshot` and the events reader on a snapshot with several events; `scripts/lib/backlog-doctor.test.ts`, the backup check on the new dep.

**Files:** `scripts/backlog.ts`, `scripts/lib/backlog-commands.ts`, `scripts/lib/backlog-snapshot.ts`, `scripts/lib/backlog-store-clone.ts`, `scripts/lib/backlog-doctor.ts`, `scripts/lib/backlog-store.ts`, `scripts/lib/run-queue-procs.ts`, new `scripts/lib/git-run.ts`, the importers of the moved declarations, and the tests named above.

## Definition of Done

- `npm test -- scripts/backlog.test.ts scripts/lib/backlog-store-cli.test.ts scripts/lib/backlog-snapshot.test.ts scripts/lib/backlog-doctor.test.ts scripts/lib/backlog-store-clone.test.ts` passes, with the new cases above.
- `npm run -s deps -- --importers scripts/lib/run-queue-procs.ts` does not list `scripts/lib/backlog-store.ts`.
- `npm run verify -- --changed` passes.
