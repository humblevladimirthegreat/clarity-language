---
{
  "epic": "follow-ups.md",
  "after": [
    "registry-leaf-entries",
    "backlog-store-folders",
    "backlog-store-types",
    "backlog-cli-and-store-fixes",
    "verify-and-token-report-fixes",
    "backlog-and-procedure-notes"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Small fixes and tidying in the runner and the cloud landing: robustness faults in its process and file helpers, a store-version reload that lets the stories under way finish, dead cloud state, one shared tip copy for landing, help and comments that say what the code does, and stale comments and tests.

It runs in 6 parts, in this order (1. runner-robustness-fixes; 2. runner-store-reload-drain; 3. cloud-dead-state; 4. cloud-landing-fixes; 5. optimize-and-runner-help; 6. runner-tidy-comments-tests). Each part keeps its items, its state at the refill and its change; the story is done when every bullet of its Definition of Done is met.

## Part 1: runner-robustness-fixes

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


## Part 2: runner-store-reload-drain

Make a merge that raises the backlog store's version let the other stories under way finish and merge before the runner reloads, as `backlog-store.md` says, instead of ending them at their next phase and then refusing to upgrade.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-switch.md` P4): with `parallel` above 1, a merge that raises the backlog store's version ends each other running story at its next phase (`reloadCheck` in `scripts/lib/run-queue-phases.ts` adds it to `reloadSlots`, and the slot ends with `SlotEnd("reload")` in `scripts/run-queue.ts`), leaving it `running`, and `prepareStore` (`scripts/lib/backlog-store-startup.ts`) then refuses to upgrade with a story under way, so the reloaded runner stops; the epic `backlog-store.md` has the runner let the stories under way finish and merge before it reloads. Read from the code only: first reproduce it in `scripts/lib/run-queue-version.test.ts` with a two-phase second story, then fix it.

**State at the refill (2026-12-11):** `reloadCheck` (`scripts/lib/run-queue-reload.ts` line 110) records `reload-owed` on the merged story's record for a raised store version (`mergedStoreVersions`, line 166) as for a story's `reload` flag. `QueueRun.reloadSlots` (`scripts/run-queue.ts` line 283) then names every busy slot but the owing story's, and `checkStop` (line 1015) throws `SlotEnd("reload")` at that slot's next phase (line 1030), leaving the story `running`. At the reload, `prepareStore` (`scripts/lib/backlog-store-startup.ts` line 88) refuses to upgrade an older store while a story is under way (lines 78-80, 123), so the new runner stops.

**The change.**

1. Reproduce first, in `scripts/lib/run-queue-version.test.ts`: with `parallel` 2, a first story whose merge raises the store version (as the file's existing raised-version tests do) and a second story with two phases running beside it. Assert that the second story is not ended at its next phase, that it runs to its merge, and that the runner reloads only after it merged. The test fails on today's code; if it passes, stop and report the item as fixed.
2. Tell a store reload apart from a flag's: a store reload is owed when the store on disk is at a version above the one this process loaded (`STORE_VERSION`, read as `prepareStore` reads it). Take that check, not a new field on the `reload-owed` event, so the store's record format stays as it is.
3. In `reloadSlots`, return an empty set while a store reload is owed, so `checkStop` ends no slot for it; a flag's reload keeps today's behaviour (the story's own `reload` asks for the new code at once).
4. Check that `next` starts no new story while `reloadAfter` is set (the loop in `scripts/run-queue.ts`); once the last busy slot merges, the loop exits `RELOAD_EXIT` as it does today, and `prepareStore` upgrades with no story under way.
5. Bring `reloadCheck`'s and `reloadSlots`'s doc comments and the reload sentence of `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*) in line, if that page says other.

**Files:** `scripts/run-queue.ts` (`reloadSlots`, `checkStop`), `scripts/lib/run-queue-reload.ts`, `scripts/lib/run-queue-version.test.ts`, and `docs/meta/procedures/queues.md` if its reload sentence differs.


## Part 3: cloud-dead-state

Remove what the cloud end no longer needs: the flush `cloudFinish` repeats before the push, and the cloud state `unusable` with its `cloudError`, which nothing produces now that the status reads the store.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-cloud.md` P2): `cloudFinish` (`scripts/lib/run-queue-phases.ts` lines 373-375) still calls `tr.flush(id)` before the push, which `CloudMode.push` now does itself, and its comment names the story's `cloudLog`; drop the call and bring the comment in line.
- 2026-12-10 (`backlog-store-cloud.md` P3): the cloud state `"unusable"` and the field `cloudError` are never produced now that `storyView` reads the store (`BacklogStoryView`, `scripts/lib/run-queue-status.ts` lines 135-137 and 185); delete them with their readers in `scripts/runner-ui/cloud-view.ts` (`CloudState` line 30, lines 174 and 220) and `scripts/runner-ui/page.ts` (lines 101 and 769-770), and their tests in `scripts/runner-ui.test.ts` (lines 918-920) and `scripts/lib/run-queue-status.test.ts`.

**State at the refill (2026-12-11):** `cloudFinish` is at `scripts/lib/run-queue-phases.ts` line 423, its `tr.flush(id)` at line 427 under the comment *Logged before the flush, so the story's cloud log file ends with it*; `CloudMode.push` flushes at `scripts/lib/run-queue-modes.ts` line 200. The dead state sits at `scripts/lib/run-queue-status.ts` lines 133-140 and 197, `scripts/runner-ui/cloud-view.ts` lines 35, 200 and 246, `scripts/runner-ui/page.ts` lines 134-135 and 972-973, `scripts/runner-ui.test.ts` lines 1061-1063, and `scripts/lib/run-queue-status.test.ts` lines 238 and 419. Line numbers have moved since the items were written; find each by name.

**The change.**

1. In `cloudFinish`, drop `tr.flush(id)` and rewrite its comment: the log line goes before the push, which flushes the story's log itself (`CloudMode.push`). Keep the log call where it is.
2. Remove `"unusable"` from the `cloud` union of `BacklogStoryView` and the field `cloudError` with its doc comment, and the `cloudError: null` that `backlogView` sets.
3. In `scripts/runner-ui/cloud-view.ts`, remove `"unusable"` from `CloudState` and the branches that read it (the `cloud record unusable` text and the `unusable` test in the launch-button check); in `scripts/runner-ui/page.ts`, remove `cloudError` from the page's story type and the `error` class and title it sets. Update the `stage-view.ts` doc comment that names `cloud record unusable` (line 132).
4. Remove the tests of the dead state in `scripts/runner-ui.test.ts` and the `cloudError` reads in `scripts/lib/run-queue-status.test.ts`.

**Files:** `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/stage-view.ts`, `scripts/runner-ui.test.ts`.


## Part 4: cloud-landing-fixes

Share one tip copy between the cloud landing by hand and the watcher, merge only the tip the record holds, and make the cloud fake answer git from what a test really merged and pushed.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-cloud.md` P3): the landing's `--land` by hand and the watcher each have a private `copyTip` (`scripts/lib/run-story-land.ts`, `scripts/lib/run-story-watch.ts`), and the landing's copies the record but not the session's new log lines; share one copy so a hand landing logs them too.
- 2026-12-10 (`backlog-store-cloud.md` P3): `mergeBranch` (`scripts/lib/run-story-land.ts`) makes the run worktree from `origin/run/<id>` as last fetched, which can be newer than `cloud.tip` when the session pushed after the last copy; check the two agree, or copy that tip, before the merge.
- 2026-12-10 (`backlog-store-parks.md` P3): the cloud fake in `scripts/lib/run-story-watch-fakes.ts` answers every `merge-base --is-ancestor` ok and `ls-remote` of any ref with the run tip, so a landing test that does not wrap git (as `confirming` in `scripts/lib/run-story-land.test.ts` does) finds every begun landing step already done; make the fake answer from what the test merged and pushed.

**The change.**

1. Make the fake honest first, so the steps below are tested against it: in `scripts/lib/run-story-watch-fakes.ts` (the `git` fake, `ls-remote` at line 162), answer `merge-base --is-ancestor A B` from the commits the test merged into `main` and pushed (a set the fake's `merge` and `push` fill), and `ls-remote` of a ref from the refs the test pushed, the run tip only for `run/<id>`. Fix each test in `scripts/lib/run-story-land.test.ts` and `scripts/lib/run-story-watch.test.ts` that relied on the old answers; `confirming` (line 80 of the land test) may then lose what it wraps, but keep it where it states a case on purpose.
2. One `copyTip`: keep the watcher's (`scripts/lib/run-story-watch.ts` line 154), which also tells a fresh copy apart, export it, and have it return the session's new log lines (`newLogLines`, used at line 289) beside the tip, so both callers log them. Replace the landing's private `copyTip` (`scripts/lib/run-story-land.ts` line 243) with a call to it that keeps the landing's exit codes (2 for a retry, 3 through `failed` for a stop) and logs the new lines as the watcher does.
3. In `mergeBranch` (`scripts/lib/run-story-land.ts` line 271), make the run worktree from `cloud.tip`, the commit the record copied, not from `origin/run/<id>` (line 291): the landing merges what the record says was checked, and a later push is the next landing's. When `cloud.tip` is undefined, refuse with exit 2 and a line naming the copy, since `landStory` copies first (line 144).
4. Tests: a hand landing logs the new log lines; a push after the last copy does not change what `mergeBranch` merges.

**Files:** `scripts/lib/run-story-land.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/run-story-watch-fakes.ts`, `scripts/lib/run-story-land.test.ts`, `scripts/lib/run-story-watch.test.ts`.


## Part 5: optimize-and-runner-help

Make the optimize launcher's and the runner's help and comments say what the code does, and have the applier look up a deferred entry's commit on the branch it runs on.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`runner-fable-override.md` P2): the doc comment above the optimize step in `scripts/lib/run-queue-phases.ts` (about line 748) still names `npm run optimize -- --in-place`; the call now passes `--model <model>` first.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run optimize -- --help` leaves out four exit-1 cases: the main checkout off `main`, the tips file not on `main`, `git worktree add` refused, and a tips file outside the main checkout.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run run-queue -- --help` names only part of what `--status` prints.
- 2026-12-09 (`meta-docs-always-loaded.md` P3): under the queue's `--in-place`, the optimization applier runs in the run worktree rather than its own from `main`, and a deferred entry's **Applied:** lookup (`git log … main -- <tips file>`) then finds no commit; look the commit up on the branch the applier ran on.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): the comment at line 71 of `scripts/optimize.ts` names step 6 of *The applier* (`docs/meta/procedures/optimizations.md`) for the result file, which is step 7.

**The change.**

1. `scripts/lib/run-queue-phases.ts`, the doc comment above the optimize step (line 851): name the command as the call at line 872 runs it, `npm run optimize -- --model <model> --in-place <id>`.
2. `scripts/optimize.ts` line 71: the result file is step 7 of *The applier* in `docs/meta/procedures/optimizations.md` (line 271); change *step 6* to *step 7*.
3. `scripts/optimize.ts`, the header's exit paragraph (line 26): add the four exit-1 cases `apply` returns (lines 189-208, 224): a tips file outside the main checkout, `git worktree add` refused, the tips file not on `main`, and the main checkout off `main`. `--help` prints this header, so nothing else changes.
4. `scripts/run-queue.ts` line 13: make the `--status` line name all it prints (`main`, line 1131): the backlog by top-level item with each story's stage and stop and each park's decisions (`statusLines`, `scripts/lib/run-queue-status.ts`), the standing settings and the limits (`settingsStatusLines`), and the runner's line (`runnerLine`, `scripts/lib/runner-status.ts`: whether it runs, its stories and any stale-code note).
5. The deferred entry's commit under `--in-place`: in `docs/meta/procedures/optimizations.md`, step 3 of *The applier* (line 250) and the sentence at line 167, look the tips file's commit up on the branch the applier works on, `git log --diff-filter=A -1 --format=%h HEAD -- <tips file>`, not on `main`: from `main` it is the launcher's worktree branch made from `main`, which holds the same commit, and under `--in-place` it is the run branch, which holds the retro's commit while `main` does not yet. If the applier's agent file or its prompt in `scripts/optimize.ts` quotes the `main` form, change it the same way.

**Files:** `scripts/lib/run-queue-phases.ts`, `scripts/optimize.ts`, `scripts/run-queue.ts` (header), `docs/meta/procedures/optimizations.md`.


## Part 6: runner-tidy-comments-tests

Tidy the runner's code with no change to what it does: comments that still name a story's state file or cite a plan, an unused `park` parameter, a misnamed variable, and test helpers and fixtures left from before the store.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-switch.md` P3): `scripts/lib/run-queue-version.test.ts` copies the helpers `until` and `pending` from `scripts/run-queue-parallel.test.ts`; move both to `scripts/lib/run-queue-world.ts`.
- 2026-12-10 (`backlog-store-switch.md` P4): comments still name a story's state file where the state is the store's record now: `scripts/run-queue.ts` (58-59, 177, 256, 290, 408, 880, 985, 1017, 1025, 1051, 1189, 1220), `scripts/lib/runner-status.ts` (155), `scripts/lib/run-queue-slots.ts` (234, 248), `scripts/lib/run-queue-phases.ts` (476, 667, 674), `scripts/lib/run-queue-standing.ts` (18), `scripts/token-report.mjs` (48).
- 2026-12-10 (`backlog-store-switch.md` P4): test fixtures left in the old format or with a dead import: `addStory` in `scripts/lib/run-story-deps.test.ts` (about line 15) still writes `status` and `priority` into its story file, and `scripts/lib/run-queue-npm-ci.test.ts` imports `putStory` without using it.
- 2026-12-10 (`backlog-store-cloud.md` P2): `scripts/lib/run-story-deps.ts` lines 1 and 117 cite `run-story-in-cloud.md, section 3` from code; a comment cites no story, so cite the section of `cloud-runs.md` that holds it now.
- 2026-12-10 (`backlog-store-cloud.md` P3): `scripts/lib/run-queue-slots.ts` (lines 233-235) and `scripts/lib/runner-lock.ts` (line 141) cite the plans `cloud-launch-hold.md#spec` and `run-story-in-cloud.md` from code; cite the sections of `docs/meta/procedures/cloud-runs.md` instead.
- 2026-12-10 (`backlog-store-parks.md` P2): `carried` and `takenUp` (`scripts/lib/run-queue-slots.ts`) gained an optional `park` parameter that `scripts/run-queue.ts` (about lines 819 and 910) does not pass, since it reads the park itself beside the call; pass it there or drop the parameter.
- 2026-12-10 (`backlog-store-parks.md` P4): the header comment of `scripts/run-queue.ts` (about lines 58-60) says each status change commits the story file and its state file, and that a stop commits it; under the store neither commits.
- 2026-12-10 (`backlog-store-parks.md` P4): in `scripts/lib/run-story-watch.ts` (about 297-303) the watcher's `Wait`, a stop or a park, is held in a variable named `stop`; name it for what it is.

**State at the refill (2026-12-11):** the line numbers in the items have moved. `grep -n 'state file' scripts/run-queue.ts scripts/lib/runner-status.ts scripts/lib/run-queue-slots.ts scripts/lib/run-queue-phases.ts scripts/lib/run-queue-standing.ts scripts/token-report.mjs` lists the comments today (`scripts/run-queue.ts` 59-60, 81, 182, 236, 688, 759, 790, 798, 824, 1008, 1039; `runner-status.ts` 292; `run-queue-slots.ts` 251, 284; `run-queue-phases.ts` 710, 717; `run-queue-standing.ts` 17; `token-report.mjs` 56). `grep -rn 'run-story-in-cloud\|cloud-launch-hold' scripts` lists the plan cites (`run-story-deps.ts` 1 and 119, `run-queue-slots.ts` 252, `runner-lock.ts` 143, `run-queue-phases.ts` 419, `run-queue-modes.ts` 109).

**The change.**

1. Each *state file* comment: say *record* (the story's record in the store) where the code reads or writes the store. In `scripts/run-queue.ts` lines 58-61, the header: a status change and a stop write the record in the store and commit nothing (`backlog.md`, *The store*). Leave `scripts/token-report.mjs` line 56 saying *state file* only where the code still reads one for an old story, and say *record, or the state file of a story that still has one* there, as `backlog.md` does.
2. Each plan cite from code (`run-story-in-cloud.md…`, `cloud-launch-hold.md#spec`): cite the section of `docs/meta/procedures/cloud-runs.md` (or `queues.md`) that holds the rule now; find it with `grep -n` on the cited rule's words.
3. `carried` and `takenUp` (`scripts/lib/run-queue-slots.ts` lines 366 and 390): pass the park at both calls in `scripts/run-queue.ts` (line 619, `takenUp(status, stop, this.resume)`, and line 710, `carried(r.life.status, stopOf(r.life))`), and drop the checks beside them that read the park themselves (`parkOf(r.life) === undefined` at 710; the `lifted` test at 619 only where `takenUp` with the park gives the same answer). Passing it keeps one place that decides; dropping the parameter would leave two. If a test in `scripts/run-queue-parallel.test.ts` or `scripts/lib/run-queue-slots.test.ts` changes outcome, stop and report it.
4. `scripts/lib/run-story-watch.ts` line 298: rename `stop` to `wait` (it holds a stop or a park, `waitOf`), with its uses on the lines below.
5. Move `until` and `pending` from `scripts/run-queue-parallel.test.ts` (lines 19 and 25) to `scripts/lib/run-queue-world.ts` with `npm run move-decl`, and import them in `scripts/lib/run-queue-version.test.ts` in place of its copies (lines 116 and 122).
6. `addStory` in `scripts/lib/run-story-deps.test.ts` (line 19): drop `status` and `priority` from the story file it writes, setting the priority in the store if a test needs one; drop the unused `putStory` import in `scripts/lib/run-queue-npm-ci.test.ts` (line 12).

**Files:** `scripts/run-queue.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-modes.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-watch.ts`, `scripts/token-report.mjs`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-queue-version.test.ts`, `scripts/lib/run-story-deps.test.ts`, `scripts/lib/run-queue-npm-ci.test.ts`.


## Definition of Done

- Part 1: `npm test -- scripts/lib/run-queue-settings.test.ts`
- Part 1: `npm test -- scripts/lib/run-queue-procs.test.ts`
- Part 2: `npm test -- scripts/lib/run-queue-version.test.ts`
- Part 2: `npm test -- scripts/run-queue-parallel.test.ts`
- Part 3: `grep -rn 'cloudError\|cloud record unusable' scripts` prints nothing.
- Part 3: `npm test -- scripts/runner-ui.test.ts`
- Part 3: `npm test -- scripts/lib/run-queue-status.test.ts`
- Part 4: `npm test -- scripts/lib/run-story-land.test.ts`
- Part 4: `npm test -- scripts/lib/run-story-watch.test.ts`
- Part 5: `npm run optimize -- --help` names the four exit-1 cases.
- Part 5: `npm run run-queue -- --help` names each part `--status` prints.
- Part 5: `grep -n 'main -- <tips file>' docs/meta/procedures/optimizations.md` prints nothing.
- Part 6: `grep -rn 'run-story-in-cloud\|cloud-launch-hold' scripts` prints nothing.
- Part 6: `npm test -- scripts/run-queue-parallel.test.ts`
- Part 6: `npm test -- scripts/lib/run-queue-version.test.ts`
- Part 6: `npm test -- scripts/lib/run-story-deps.test.ts`
- Part 6: `npm test -- scripts/lib/run-queue-npm-ci.test.ts`
- `npm run verify -- --changed` passes.
