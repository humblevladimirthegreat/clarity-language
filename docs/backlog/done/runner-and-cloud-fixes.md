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
  "areas": [
    "workflow",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Small fixes and tidying in the runner and the cloud landing: robustness faults in its process and file helpers, a store-version reload that lets the stories under way finish, dead cloud state and its leftover words, one shared tip copy for landing, the optimize step's comment and the applier's commit lookup, leftover tests and names, and the runner UI's story resume and landed plans' links.

It runs in 7 parts, in this order (1. runner-robustness-fixes; 2. runner-store-reload-drain; 3. cloud-dead-state; 4. cloud-landing-fixes; 5. optimize-and-runner-help; 6. runner-tidy-comments-tests; 7. runner-ui-and-landed-plans). Each part keeps its items, its state at the refill and its change; the story is done when every bullet of its Definition of Done is met.

## Part 1: runner-robustness-fixes

Fix four small faults in the runner's process and file helpers: a result file the mtime clock stamps early, git output over 1 MB, a throw from `prepareStore` that leaves the lock behind, and a temp file a failed rename leaves.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`run-stats-schema.md` P3): `runAgent` (`scripts/lib/run-queue-procs.ts`) reads the result file only when its mtime is at or after the launch's `start`, but the file system's coarse mtime clock can stamp a file written within about 4 ms of launch a few ms earlier, so it is ignored; allow a small slack in that comparison.
- 2026-12-09 (`backlog-store-core.md` P1): `gitRaw` and `gitInput` (`scripts/lib/run-queue-procs.ts` lines 356 and 366) call `spawnSync` with its default 1 MB output buffer, so `readSnapshot` (`scripts/lib/backlog-snapshot.ts`) would throw with reason `spawn` on a snapshot file over 1 MB, such as a busy month's `events/<YYYY-MM>.json`; give the two calls a larger `maxBuffer`.
- 2026-12-10 (`backlog-store-switch.md` P3): `main` in `scripts/run-queue.ts` does not catch a throw from `prepareStore` (git failing), so the runner's lock is left with a dead pid, as after any other crash in `main`.
- 2026-12-10 (`backlog-store-cloud.md` P1): `writeAtomic` (`scripts/lib/run-queue-settings.ts`, about line 311) leaves its `<file>.<pid>.tmp` behind when the rename fails; remove the temp file in that case, with a test.
- 2026-12-09 (`browser-checks.md` P1): an install started inside an npm script (an agent under `npm run run-queue`) still inherits `npm_config_allow_scripts`, which npm exports to its children from any config file, so it can still fail with `EALLOWSCRIPTS` after `.devcontainer/post-create.sh` moves the line to the global npmrc; drop the variable from the runner's spawn environment, as `scripts/npm-ci.mjs` line 17 does for `npm ci`.

**State (added 2026-12-11):** the last item holds: `scripts/npm-ci.mjs` line 17 deletes `env.npm_config_allow_scripts`; `runAgent` (`scripts/lib/run-queue-procs.ts` line 137) spawns `claude` with an `env` built above it, which keeps the variable, and the other spawns of that file (lines 242, 450, 465, 485) pass no `env`, so they inherit `process.env` whole.

**The change.**

1. `runAgent` (`scripts/lib/run-queue-procs.ts`, the result check at line 144, `statSync(result).mtimeMs >= start.getTime()`): allow a slack of 1 s, `mtimeMs >= start.getTime() - RESULT_MTIME_SLACK_MS`, with the constant named and commented. One second is far above the coarse clock's few ms and far below any earlier run's file, which the run's own fresh result path rules out anyway. Test it in `scripts/lib/run-queue-procs.test.ts` (or the file that tests `runAgent` today) with a result file whose mtime is set (`utimesSync`) a few ms before the launch.
2. `gitRaw` and `gitInput` (`scripts/lib/run-queue-procs.ts` lines 348 and 358): pass `maxBuffer: 256 * 1024 * 1024` to both `spawnSync` calls, as one named constant, so `readSnapshot` (`scripts/lib/backlog-snapshot.ts`) reads a large `events/<YYYY-MM>.json`. Test: `gitRaw` reads a blob over 1 MB (`git hash-object -w` in a temp repo, then `cat-file -p`) and returns it whole.
3. `main` in `scripts/run-queue.ts` (line 1115): wrap the `prepareStore(…) ?? runDoctor(…)` call (line 1228) in `try`/`catch`; on a throw, print `run-queue: <message>`, remove the lock (`rmSync(lock, { force: true })`) and exit 2, as the `unready` branch below it does. A test that stubs `prepareStore` to throw is not needed if `main` cannot be driven in tests; then say so in the handoff.
4. `writeAtomic` (`scripts/lib/run-queue-settings.ts` line 321): when `renameSync` throws, remove the temp file (`rmSync(temp, { force: true })`) and rethrow. Test in `scripts/lib/run-queue-settings.test.ts`: a rename onto a path that is a directory throws, and no `<file>.<pid>.tmp` is left.
5. `npm_config_allow_scripts`: in `scripts/lib/run-queue-procs.ts`, build one child environment (a small exported `childEnv()` that copies `process.env` and deletes `npm_config_allow_scripts`, with a comment naming `scripts/npm-ci.mjs` line 17 for why) and pass it to every `spawn` of the file, `runAgent`'s `env` built from it. Test in `scripts/lib/run-queue-procs.test.ts`: with the variable set in `process.env`, `childEnv()` lacks it and keeps the rest.

**Files:** `scripts/lib/run-queue-procs.ts`, `scripts/run-queue.ts` (`main`), `scripts/lib/run-queue-settings.ts`, and their tests.

**Overlap:** `backlog-cli-and-store-fixes` (part 1, step 6) moves `git` and its types out of `scripts/lib/run-queue-procs.ts` into `scripts/lib/git-run.ts`; this story runs after it, so find `gitRaw` and `gitInput` by name in whichever file holds them then.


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

**Item** (added 2026-12-11, the retro pack under the same version raise):

- 2026-12-10 (retro of `backlog-store-cloud.md`): in a run worktree whose story raises the store version, `npm run -s token-report -- --story <id> --retro` and `npm run -s optimization-ledger -- --triage <id>` refuse with "the backlog store is at version 1 and this code is at version 2: the runner upgrades the store at its next reload" (`scripts/lib/backlog-store-clone.ts`, about line 138), so the queue's retro pack failed (`tmp/logs/queue/runner.log`, 09:57 ET). These commands only read, so give them a read of the older store, or have the queue build the pack with the main checkout's code.

**State (added 2026-12-11):** it holds. `openClone` (`scripts/lib/backlog-store-clone.ts` line 148) turns every `StoreVersionError` into a `CloneStoreError` through `otherVersion` (line 135); the `older-runner` case is line 138. The retro pack runs after the merge and before the reload, so the main checkout's code is then at the new version too and refuses the same way: building the pack with the main checkout's code would not help.

6. Give `openClone` a read-only option (`{ readOnly: true }`) that, for a store older than the code, opens it for reading instead of throwing, when the store's reader can read that version (if it cannot, keep the refusal, and say so in the handoff); a store newer than the code still refuses. A read-only store refuses `apply`. Use the option in the store reads of `token-report --story` and `optimization-ledger --triage` (find them with `npm run -s deps -- --importers scripts/lib/backlog-store-clone.ts`), and in nothing that writes. Test in `scripts/lib/backlog-store-clone.test.ts`: a store one version older opens read-only and refuses `apply`; without the option it refuses as now.

**Files:** `scripts/run-queue.ts` (`reloadSlots`, `checkStop`), `scripts/lib/run-queue-reload.ts`, `scripts/lib/run-queue-version.test.ts`, `docs/meta/procedures/queues.md` if its reload sentence differs, `scripts/lib/backlog-store-clone.ts` and its test, and the store reads of `token-report` and `optimization-ledger`.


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

**Items** (added 2026-12-11, the words the cloud record file left):

- 2026-12-10 (`backlog-store-cloud.md` P2): in a cloud session's clone, a child process's `npm run backlog` fails with a `CloneStoreError` whose hint says to run the migrate command (`scripts/lib/backlog-store-clone.ts` lines 118-132), which would make a second, real store in the clone; the hint should say that a cloud session's store is the record file on its branch and that only the runner writes it.
- 2026-12-10 (`backlog-store-cloud.md` P3): words left from the cloud record file and the state file, beside those the `backlog-store-switch.md` P4 item on state-file comments lists: the comment on `exceptCloudHolders` (`scripts/lib/run-queue-slots.ts` lines 233-235), the doc comments of `pickNext` and `noneReady` (`scripts/run-queue.ts`, about lines 880 and 956), `watchStory`'s restart doc and log lines in `scripts/lib/run-story-watch.ts`, the log lines `no cloud record for …` and `its cloud record is removed` in `scripts/lib/run-story-launch.ts`, the `cancel` stub's message in `scripts/runner-ui.test.ts` (line 73), and the comment naming `cloudLog` at `scripts/lib/run-queue-phases.ts` line 373.

**State (added 2026-12-11):** both hold. `missing` (`scripts/lib/backlog-store-clone.ts` line 119) gives the `unmigrated` and `empty` hints with `MIGRATE` in them (lines 122 and 131) whatever the clone is. The words: `scripts/lib/run-queue-slots.ts` line 250 (*held cloud record*); `scripts/run-queue.ts` lines 696 and 751 (*A held cloud record (the record's `held`, not the state file's)*); `scripts/lib/run-story-watch.ts` log lines 108, 228 and 254 (*has no cloud record*); `scripts/lib/run-story-launch.ts` lines 153, 363 and 381; `scripts/runner-ui.test.ts` line 80. The state-file comments are `drift-guards.md`'s (its *retired terms* part, which also edits the `run-queue-slots.ts` comment for its plan cite); whichever lands second rebases.

5. The cloud hint: `missing` (`scripts/lib/backlog-store-clone.ts`) first asks whether it runs in a cloud session (the same test the cloud mode uses to know it is one; find it in `scripts/lib/run-queue-modes.ts` or `scripts/lib/run-story-*.ts`), and there says that a cloud session's store is the record on its branch, which only the runner writes, with no migrate command. Test it in `scripts/lib/backlog-store-clone.test.ts`. (`backlog-cli-and-store-fixes` changes `missing`'s snapshot check; this story runs after it.)
6. The words: say what each place means now that the cloud state is the story's record in the store (*the story's cloud entry in the store*, or *its cloud record in the store* where *record* is the store's word). Where a log or refusal line changes, change the test that matches it. The `cloudLog` comment is step 1's.

**Files:** `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/stage-view.ts`, `scripts/runner-ui.test.ts`, `scripts/lib/backlog-store-clone.ts` and its test, `scripts/lib/run-queue-slots.ts`, `scripts/run-queue.ts` (comments), `scripts/lib/run-story-watch.ts`, `scripts/lib/run-story-launch.ts` and their tests.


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

**Item** (added 2026-12-11, two more test fakes that answer too much):

- 2026-12-10 (`backlog-store-cloud.md` P3): the dead-watcher test in `scripts/lib/backlog-store-startup.test.ts` uses the pid of a child that has exited, so a pid reused during the test would fail it; and the fake `fetch origin main` of `watchFakes` (`scripts/lib/run-story-watch-fakes.ts`) also sets the fetched run tip, which a test of a stale branch would not expect.

**State (added 2026-12-11):** both hold. The test *upgrades an older store past the pid file of a watcher that is dead* (`scripts/lib/backlog-store-startup.test.ts` line 123) writes the pid of an exited `spawnSync` child (line 125). The fake's `fetched` (`scripts/lib/run-story-watch-fakes.ts` line 149) is set by any `fetch`.

5. The dead watcher: have the test pass an `alive` dep (or whatever `prepareStore` uses to ask after a pid; inject one if it has none) that answers false for the pid it writes, so no real pid is read; keep one test on a real exited child only if it is the one test of the real check, and then retry it once on a reused pid.
6. The fake fetch: in step 1's work on the fake, make a `fetch origin main` set only the fetched `main`, and a `fetch` of `run/<id>` set the run tip, so a test of a stale run branch sees the tip it set.

**Files:** `scripts/lib/run-story-land.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/run-story-watch-fakes.ts`, `scripts/lib/run-story-land.test.ts`, `scripts/lib/run-story-watch.test.ts`, `scripts/lib/backlog-store-startup.test.ts` (and `scripts/lib/backlog-store-startup.ts` if it needs the `alive` dep).


## Part 5: optimize-and-runner-help

Make the optimize step's doc comment name the command it runs, and have the applier look up a deferred entry's commit on the branch it runs on. (The part's `--help` items wait for the epic `cli-spec.md`, and its numbered-step cite moved to `drift-guards.md`.)

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`runner-fable-override.md` P2): the doc comment above the optimize step in `scripts/lib/run-queue-phases.ts` (about line 748) still names `npm run optimize -- --in-place`; the call now passes `--model <model>` first.
- 2026-12-09 (`meta-docs-always-loaded.md` P3): under the queue's `--in-place`, the optimization applier runs in the run worktree rather than its own from `main`, and a deferred entry's **Applied:** lookup (`git log … main -- <tips file>`) then finds no commit; look the commit up on the branch the applier ran on.

**The change.**

1. `scripts/lib/run-queue-phases.ts`, the doc comment above the optimize step (line 851): name the command as the call at line 872 runs it, `npm run optimize -- --model <model> --in-place <id>`.
2. The deferred entry's commit under `--in-place`: in `docs/meta/procedures/optimizations.md`, step 3 of *The applier* (line 250) and the sentence at line 167, look the tips file's commit up on the branch the applier works on, `git log --diff-filter=A -1 --format=%h HEAD -- <tips file>`, not on `main`: from `main` it is the launcher's worktree branch made from `main`, which holds the same commit, and under `--in-place` it is the run branch, which holds the retro's commit while `main` does not yet. If the applier's agent file or its prompt in `scripts/optimize.ts` quotes the `main` form, change it the same way.

**Items** (added 2026-12-11, the applier's footer line and the handoff check's CLI):

- 2026-12-11 (`follow-ups-refill-2026-12-11.md` P1): `.claude/agents/optimization-applier.md` line 33 still says the `npm test` / `npm run build` failure footer always carries the rule's anchor; it does not.
- 2026-12-11 (`follow-ups-refill-2026-12-11.md` P1): `npm run -s handoff-check -- HANDOFF STORY` on a refill story prints *the story has no `## Definition of Done` bullets*, because the CLI in `scripts/lib/handoff-check.ts` (about line 112) passes the story text as it stands, while the runner (`scripts/lib/run-queue-phases.ts` line 193) first adds the epic's `### Definition of Done` with `withRefillDone`; the CLI should do the same.

**State (added 2026-12-11):** both hold. `.claude/agents/optimization-applier.md` line 33 reads *end with a failure footer (`file:line`, the fix, the rule's anchor)*. The CLI is `scripts/lib/handoff-check.ts` line 112; the runner's call is `scripts/lib/run-queue-phases.ts` line 196, with `withRefillDone` from `scripts/lib/handoff-progress.ts`.

3. `.claude/agents/optimization-applier.md` line 33: say the footer gives `file:line` and the fix, and the rule's anchor where the failing check has one. Check the footer's code (`npm run build`'s and `npm test`'s footer writers) for the exact case, and say only what it does.
4. `scripts/lib/handoff-check.ts` line 112: pass the story text through `withRefillDone(process.cwd(), <story id>, text)` as the runner does, the id from the story path's file name. Test in the file's test: a refill story whose own text has no `## Definition of Done` passes the CLI's check when its epic has one. `cli-spec-run-tools` moves this script's arguments to `defineCli`; whichever lands second keeps the other's change.

**Files:** `scripts/lib/run-queue-phases.ts`, `docs/meta/procedures/optimizations.md`, `scripts/optimize.ts` only if its applier prompt quotes the `main` form, `.claude/agents/optimization-applier.md`, `scripts/lib/handoff-check.ts` and its test.


## Part 6: runner-tidy-comments-tests

Tidy the runner's code with no change to what it does: an unused `park` parameter, a misnamed variable, and test helpers and fixtures left from before the store. (The part's *state file* comments and plan cites moved to `drift-guards.md`, whose lint finds them.)

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-switch.md` P3): `scripts/lib/run-queue-version.test.ts` copies the helpers `until` and `pending` from `scripts/run-queue-parallel.test.ts`; move both to `scripts/lib/run-queue-world.ts`.
- 2026-12-10 (`backlog-store-switch.md` P4): test fixtures left in the old format or with a dead import: `addStory` in `scripts/lib/run-story-deps.test.ts` (about line 15) still writes `status` and `priority` into its story file, and `scripts/lib/run-queue-npm-ci.test.ts` imports `putStory` without using it.
- 2026-12-10 (`backlog-store-parks.md` P2): `carried` and `takenUp` (`scripts/lib/run-queue-slots.ts`) gained an optional `park` parameter that `scripts/run-queue.ts` (about lines 819 and 910) does not pass, since it reads the park itself beside the call; pass it there or drop the parameter.
- 2026-12-10 (`backlog-store-parks.md` P4): in `scripts/lib/run-story-watch.ts` (about 297-303) the watcher's `Wait`, a stop or a park, is held in a variable named `stop`; name it for what it is.

**The change.**

1. `carried` and `takenUp` (`scripts/lib/run-queue-slots.ts` lines 366 and 390): pass the park at both calls in `scripts/run-queue.ts` (line 619, `takenUp(status, stop, this.resume)`, and line 710, `carried(r.life.status, stopOf(r.life))`), and drop the checks beside them that read the park themselves (`parkOf(r.life) === undefined` at 710; the `lifted` test at 619 only where `takenUp` with the park gives the same answer). Passing it keeps one place that decides; dropping the parameter would leave two. If a test in `scripts/run-queue-parallel.test.ts` or `scripts/lib/run-queue-slots.test.ts` changes outcome, stop and report it.
2. `scripts/lib/run-story-watch.ts` line 298: rename `stop` to `wait` (it holds a stop or a park, `waitOf`), with its uses on the lines below.
3. Move `until` and `pending` from `scripts/run-queue-parallel.test.ts` (lines 19 and 25) to `scripts/lib/run-queue-world.ts` with `npm run move-decl`, and import them in `scripts/lib/run-queue-version.test.ts` in place of its copies (lines 116 and 122).
4. `addStory` in `scripts/lib/run-story-deps.test.ts` (line 19): drop `status` and `priority` from the story file it writes, setting the priority in the store if a test needs one; drop the unused `putStory` import in `scripts/lib/run-queue-npm-ci.test.ts` (line 12).

**Items** (added 2026-12-11):

- 2026-12-11 (`backlog-store-types.md` P5): `stopEnded` in `scripts/lib/run-queue-phases.ts` (lines ~102-114) wraps `tr.stop`, so `lint:unused-results`'s return rule does not see it, and its callers still `await stopEnded(...)` without `return`; return them, or let the rule follow a local wrapper whose body returns a stop.
- 2026-12-11 (`backlog-store-folders.md` P1): `scripts/runner-ui.test.ts` line ~570 writes an epic with `**Status:** ready.` in lowercase, which `epicStatus` (`scripts/lib/epic-status.ts`) reads as no keyword; the test does not depend on it, but it should say `READY`.

**State (added 2026-12-11):** both hold. `stopEnded` is at `scripts/lib/run-queue-phases.ts` line 104, its callers `await` it at lines 113, 116, 119 and 146. The lowercase status is `scripts/runner-ui.test.ts` line 577.

5. `scripts/lib/run-queue-phases.ts`: write `return stopEnded(…)` at each of the four calls (it returns `Promise<never>`, so the control flow is the same and the return shows it); leave `lint:unused-results` as it is, since a rule that follows local wrappers is more than this item needs.
6. `scripts/runner-ui.test.ts` line 577: `**Status:** READY.` in the epic it writes.

**Files:** `scripts/run-queue.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-queue-version.test.ts`, `scripts/lib/run-story-deps.test.ts`, `scripts/lib/run-queue-npm-ci.test.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/runner-ui.test.ts`.


## Part 7: runner-ui-and-landed-plans

Give the runner UI a button that resumes a stopped story, test the runner UI's restart on a store version error, and keep the links of a landed plan's *Decided by agent* entries.

**Items** (`docs/backlog/follow-ups.md`, added 2026-12-11):

- 2026-12-11 (`story-local-stops.md`): the runner UI shows a stopped story but has no button for `npm run backlog -- resume <id>`, so with the runner running a stop is cleared only from a terminal; add one beside the story, writing as `ui` as its other buttons do.
- 2026-12-10 (`backlog-store-switch.md` P3): no test runs the real restart on a store version error (the spawn in `main` of `scripts/runner-ui.ts`, and the default `restartWatcher`).
- 2026-12-11 (`story-local-stops.md`): `withLandedPlan` (called from `landLeftoverPlan` in `scripts/lib/run-queue-phases.ts`) moves a plan's *Decided by agent* entries onto its epic's **Status:** line as they stand, so an in-page link (`](#id)`) in them points into the epic instead of the plan; pass them through `movedLinks` (`scripts/lib/backlog.ts`) as `logAgentDecisions` now does.

**State at the refill (2026-12-11):** all hold. The runner UI's `resume` request (`scripts/runner-ui.ts` line 226) resumes the runner (`deps.launch(root, { resume: true })`), not a story; the page has one runner-wide **Resume** button (`scripts/runner-ui/page.ts` lines 1091 and 1213). The UI's restart is the `spawn` at `scripts/runner-ui.ts` line 731 (with `STORE_RESTART_ENV`), decided once per process (line 617); `restartWatcher` is now in `scripts/lib/run-story-watch.ts` (line 45, the default at line 218). `withLandedPlan` is `scripts/lib/run-queue-phases.ts` line 353, called at line 329; `movedLinks` is `scripts/lib/backlog.ts` line 252.

**The change.**

1. Story resume: add a request `resume-story` with `{ id }` to `scripts/runner-ui.ts` that runs the same code as `npm run backlog -- resume <id>` (call the function the CLI calls, writing as `ui`), and a **Resume** button on each stopped story's row in `scripts/runner-ui/page.ts`, beside its other buttons, with a `confirm` naming the story. Keep the runner-wide button as it is. Test the request in `scripts/runner-ui.test.ts`: a stopped story's stop is cleared, with `by: "ui"`; a story with no stop is refused 409.
2. The restart test: in `scripts/runner-ui.test.ts`, drive the version-error path with the spawn injected (make the `spawn` at line 731 a dep if it is not) and assert it is called once with `STORE_RESTART_ENV` set, and that a second version error in the same process gives the one line saying there is none. For `restartWatcher`, test in `scripts/lib/run-story-watch.test.ts` that the default spawns a detached watcher with the mark (inject `spawn`). Real process spawns stay out of the tests.
3. `withLandedPlan`: pass `entries` through `movedLinks(entries, <plan path>, <epic path>)` before it writes them onto the **Status:** line, as `logAgentDecisions` (`scripts/lib/backlog.ts` line 242) does. Test in the file that tests `landLeftoverPlan`: an entry with `](#id)` lands in the epic as a link into the plan.

**Files:** `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui.test.ts`, `scripts/lib/run-story-watch.ts` and its test (only if `spawn` needs injecting), `scripts/lib/run-queue-phases.ts`, and the test of `landLeftoverPlan`.


## Definition of Done

- Part 1: `npm test -- scripts/lib/run-queue-settings.test.ts`
- Part 1: `npm test -- scripts/lib/run-queue-procs.test.ts`
- Part 1: `grep -c 'npm_config_allow_scripts' scripts/lib/run-queue-procs.ts` prints at least 1 (the child environment drops it).
- Part 2: `npm test -- scripts/lib/run-queue-version.test.ts`
- Part 2: `npm test -- scripts/run-queue-parallel.test.ts`
- Part 2: `npm test -- scripts/lib/backlog-store-clone.test.ts`
- Part 3: `grep -rn 'cloudError\|cloud record unusable' scripts` prints nothing.
- Part 3: `npm test -- scripts/runner-ui.test.ts`
- Part 3: `npm test -- scripts/lib/run-queue-status.test.ts`
- Part 3: `npm test -- scripts/lib/backlog-store-clone.test.ts scripts/lib/run-story-launch.test.ts`
- Part 4: `npm test -- scripts/lib/run-story-land.test.ts`
- Part 4: `npm test -- scripts/lib/run-story-watch.test.ts`
- Part 4: `npm test -- scripts/lib/backlog-store-startup.test.ts`
- Part 5: `grep -n 'main -- <tips file>' docs/meta/procedures/optimizations.md` prints nothing.
- Part 5: `npm test -- scripts/lib/handoff-check.test.ts`
- Part 6: `npm test -- scripts/run-queue-parallel.test.ts`
- Part 6: `npm test -- scripts/lib/run-queue-version.test.ts`
- Part 6: `npm test -- scripts/lib/run-story-deps.test.ts`
- Part 6: `npm test -- scripts/lib/run-queue-npm-ci.test.ts`
- Part 6: `grep -nE '^\s*(if \(.*\) )?await stopEnded' scripts/lib/run-queue-phases.ts` prints nothing.
- Part 7: `npm test -- scripts/runner-ui.test.ts scripts/lib/run-story-watch.test.ts` passes, with the new cases above.
- `npm run verify -- --changed` passes.
