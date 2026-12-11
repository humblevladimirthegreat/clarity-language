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
Tidy the backlog CLI and store around their edges and close the store's test gaps.

It runs in 2 parts, in this order (1. backlog-cli-fixes; 2. backlog-store-test-gaps). Each part keeps its items, its state at the refill and its change; the story is done when every bullet of its Definition of Done is met.

## Part 1: backlog-cli-fixes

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


## Part 2: backlog-store-test-gaps

Close the backlog store's test gaps and two small behaviour slips: cover `spent`, a refused record and an untracked state file in the migration, keep the store's own fields through a cloud copy, call a lifted park answered, and drop a builder only tests use.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`backlog-store-core.md` P2): the fixture of `scripts/lib/backlog-legacy-fixture.ts` has no state file with `spent`, so `scripts/lib/backlog-migrate.test.ts` covers `spent` in a second checkout with no repository; give one fixture story a state file with `spent`.
- 2026-12-09 (`backlog-store-core.md` P2): `migrateDryRun` (`scripts/lib/backlog-migrate.ts`) has a branch for a record `backlogRules` refuses that no test reaches, since no file content was found that `loadBacklog` and `loadRun` accept and the rules refuse; test it with a `readLegacy` result passed in, or delete the branch if it cannot happen.
- 2026-12-10 (`backlog-store-parks.md` P2): `move` in `scripts/lib/backlog-migrate.ts` deletes a state file git does not track on disk only, before `commitFiles`, and `undo` restores it on a failed move; no test in `scripts/lib/backlog-migrate.test.ts` covers a migration with such a file.
- 2026-12-10 (`backlog-store-switch.md` P2): `refillFront` in `scripts/lib/backlog-standing.ts` has no caller left but tests (six loop tests build a `Story` from it), beside `refillFileFront`, which the refill writes with; move it to test support or have the tests build on `refillFileFront` with `status: "todo"`.
- 2026-12-10 (`backlog-store-parks.md` P2): `cloud-copied` (`scripts/lib/backlog-commands.ts`) replaces a cloud story's `life` whole, keeping only a matching park's answers, so it would drop a `reloadOwed` or a journal `end` the store set on that story before a later copy; keep them as the park's answers are kept, with a test.
- 2026-12-10 (`backlog-store-parks.md` P2): `storyStage` (`scripts/lib/story-stage.ts`) says `parked at …` for a lifted park, which `blockers` no longer counts, until the take-up's `park-cleared` removes it; say the park is answered instead.

**State at the refill (2026-12-11):** every item still holds. `migrateDryRun` is at `scripts/lib/backlog-migrate.ts` line 60 (its `backlogRules` calls at lines 106 and 123); `move` at line 331, with `undo` at line 339. `refillFront` (`scripts/lib/backlog-standing.ts` line 251) is imported only by tests: `scripts/run-queue-standing.test.ts` line 12, `scripts/run-queue-parallel.test.ts` line 8, `scripts/lib/backlog.test.ts` line 35, `scripts/lib/backlog-refill.test.ts` line 11, `scripts/lib/backlog-standing.test.ts` line 16. The `cloud-copied` case of `scripts/lib/backlog-commands.ts` (line 429) builds `life` from `c.life`, keeping only the store's own `spent` entries and a matching park's answers. `storyStage` is at `scripts/lib/story-stage.ts` line 82, its doc at line 75.

**The change.**

1. `scripts/lib/backlog-legacy-fixture.ts`: give one fixture story a state file with a `spent` list, and move the `spent` case of `scripts/lib/backlog-migrate.test.ts` from its second checkout onto the fixture.
2. `scripts/lib/backlog-migrate.ts` `migrateDryRun` (line 60): add a test in `backlog-migrate.test.ts` that passes a `readLegacy` result holding a record `backlogRules` refuses (inject it the way the function's options allow, adding an option for the legacy read if it has none) and checks the refusal is reported; if no option can carry such a record and no file can produce one, delete the branch instead and say so in the commit.
3. `backlog-migrate.test.ts`: a migration with a state file git does not track, checking that `move` (line 331) deletes it on success and that `undo` (line 339) puts it back when the move fails (inject the failure at `commitFiles`).
4. `scripts/lib/backlog-standing.ts`: delete `refillFront` (line 251) and have the five test files build `{ ...refillFileFront("opt.md"), status: "todo", priority: null }`; if a test's `Story` type needs more than that, put a `refillStory` helper in the test file that needs it.
5. `scripts/lib/backlog-commands.ts` `cloud-copied` (line 429): keep the fields the store sets on the record's `life` while the story is in the cloud (the reload owed and the journal or landing entries; read `scripts/lib/backlog-record.ts` for their names) when the copied `life` does not carry them, as the park's answers are kept; test it in `scripts/lib/backlog-commands.test.ts`.
6. `scripts/lib/story-stage.ts` `storyStage` (line 82): for a park whose every decision is answered (one `blockers` no longer counts), give `park answered` (or the word the runner UI uses for a lifted park) instead of `parked at X`; update the doc at line 75 and add a case to `scripts/lib/story-stage.test.ts`.

**Files:** `scripts/lib/backlog-legacy-fixture.ts`, `scripts/lib/backlog-migrate.ts`, `scripts/lib/backlog-migrate.test.ts`, `scripts/lib/backlog-standing.ts`, the five test files of step 4, `scripts/lib/backlog-commands.ts`, `scripts/lib/backlog-commands.test.ts`, `scripts/lib/story-stage.ts`, `scripts/lib/story-stage.test.ts`.


## Definition of Done

- Part 1: `npm test -- scripts/backlog.test.ts scripts/lib/backlog-store-cli.test.ts scripts/lib/backlog-snapshot.test.ts scripts/lib/backlog-doctor.test.ts scripts/lib/backlog-store-clone.test.ts` passes, with the new cases above.
- Part 1: `npm run -s deps -- --importers scripts/lib/run-queue-procs.ts` does not list `scripts/lib/backlog-store.ts`.
- Part 2: `npm test -- scripts/lib/backlog-migrate.test.ts scripts/lib/backlog-commands.test.ts scripts/lib/story-stage.test.ts scripts/lib/backlog-standing.test.ts scripts/lib/backlog.test.ts scripts/lib/backlog-refill.test.ts scripts/run-queue-standing.test.ts scripts/run-queue-parallel.test.ts` passes, with the new cases above.
- Part 2: `grep -rn 'refillFront\b' scripts` prints nothing.
- `npm run verify -- --changed` passes.
