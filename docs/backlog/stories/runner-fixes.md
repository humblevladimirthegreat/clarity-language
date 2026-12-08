---
{
  "status": "finishing",
  "epic": "follow-ups.md",
  "priority": 5,
  "after": [
    "runner-story-stage"
  ],
  "related": [],
  "size": 6,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Fix the runner's small faults: how its locks judge their holder, the loop and merge, the cloud watcher and launch, and the runner UI.

It runs in 5 parts, in this order (1. runner-locks; 2. run-queue-loop-fixes; 3. run-story-watcher-tidy; 4. runner-ui-tidy; 5. stage-leftovers). Each part keeps its items, its change and its own Definition of Done; the story is done when every part's is met.

## Part 1: runner-locks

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

## Part 2: run-queue-loop-fixes

Fix seven small faults in the runner's loop and merge: a resume's rebase that stops loses the park, `--status` loads the backlog twice, `pick` logs busy stories as passed over, a crashed epic deletion is never staged, a leftover plan's *landed* clause depends on its entries, the stories-limit note misnames a stop, and the test world's plan-check count stays 0.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`blockers-on-main.md` P2): "when the rebase in `carryDecision` (`scripts/run-queue.ts`) stops for the user on `--resume`, the next `--resume` sees an ordinary stop, not a parked phase, so it skips the rebase and the Status note and reruns the phase with `--rest` without the user's decision on the run branch; the stop should keep the story parked until the rebase lands."
- 2026-12-07 (`runner-ui.md` P2): "`--status` in `scripts/run-queue.ts` loads the backlog twice, once for `statusLines` and once inside `runnerStatus`; pass the loaded backlog in."
- 2026-12-07 (`runner-parallel-slots.md` P3): "while a slot is busy, `pick` in `scripts/run-queue.ts` logs the busy story itself as passed over (`story one (p1): passed over` / `blocked under way in the other slot`), which is noise in the runner log; leave busy ids out of the passed-over lines it logs."
- 2026-12-08 (`runner-hardening.md` P2): "`closeEpic` (`scripts/lib/run-queue-phases.ts`) removes a finished epic's file before the done commit; a crash between the `rmSync` and that commit leaves the deletion uncommitted, and a resumed merge finds no file (`finishedEpic` answers null), so nothing stages it. Staging the deletion when the epic file is gone but still tracked would close it."
- 2026-12-08 (`last-phase-plan-cleanup.md` P1): "when the runner removes a plan its last phase left behind (`landLeftoverPlan`, `scripts/lib/run-queue-phases.ts`), it adds *plan `x.md` landed <date>* to the epic's Status line only when the plan holds *Decided by agent* entries, while `conducting.md` *Consolidate* says a landing always adds it; add the clause in every case, or say in `queues.md` *The loop* step 5 that the runner adds it only with entries."
- 2026-12-08 (`runner-one-stop.md` P2): "`storiesLimitNote` in `scripts/lib/run-queue-phases.ts` reads a signal's `stories` `0` like a file's, so its `left:` note can say the stories limit ends the run after the current story when a signal stopped it; word the note for a stop on request."
- 2026-12-08 (`runner-one-stop.md` P3): "in `scripts/lib/run-queue-world.ts`, `planCheck` counts `w.checks` only through `w.checkHook?.(w.checks++)`, so with no `checkHook` set the count stays 0 and its comment *How often the plan check ran* is wrong; count it outside the optional call."

**State at the refill (2026-12-08):** all seven stand. `carryDecision` (`scripts/run-queue.ts` line 903) calls `rebaseOntoMain` (`scripts/lib/run-queue-phases.ts` from line 527), whose every failure is a plain `tr.stop`, so the park is lost; `pickNext` (line 848) takes a story back on `--resume` only when `stopOf(r.life)?.parked` and `settled(r)` hold (line 870). `--status` (line 1338) calls `statusLines(loadBacklog(REPO_ROOT))`, and `runnerStatus` (`scripts/lib/runner-status.ts` line 98) loads it again at line 101. `pickNext`'s `held` gives busy stories *under way in another slot* (line 868) and `passedOverLines` (line 246) logs them (line 876). `closeEpic` (`run-queue-phases.ts` line 407) `rmSync`s the file (line 417) for the done commit made after it (called at line 394); `finishedEpic` (`scripts/lib/backlog.ts` line 430) and `epicFile` answer null once the file is gone. `landLeftoverPlan` (line 248) calls `withLandedPlan` (line 280) only when `decidedByAgent` finds entries (line 256), while `queues.md` *The loop* step 5 already words it that way and `conducting.md#consolidate` says a landing always adds the clause. `storiesLimitNote` (line 318) reads `refreshLimits`, which answers `stories: 0` for a signal (`scripts/run-queue.ts` line 529), and words a `0` as the limit. `planCheck` in `scripts/lib/run-queue-world.ts` (line 198) counts only inside `w.checkHook?.(w.checks++)`.

**The change.**

1. **The park survives a resume's rebase.** Give `rebaseOntoMain` a way to record its stop as a park (a `parked` option its stops pass on, or a `park` beside `tr.stop` on `QueueRun`), and have `carryDecision` use it, with the reason it gives now. The story then stays parked, so the next `--resume` takes it back through `pickNext`'s settled-park branch and `carryDecision` rebases again before the Status note and the `--rest` rerun. Add a case to `scripts/run-queue.test.ts`: a parked story whose resume rebase stops is parked after it, and a second `--resume` with the rebase passing runs the rebase, the note and the phase with `--rest`.
2. **One backlog load.** Give `runnerStatus` an optional `backlog` argument (loaded when absent), and in `--status` load it once and pass it to both.
3. **No busy story in the passed-over lines.** In `pickNext`, drop from what `passedOverLines` logs each passed-over story whose id is in `inSlot`, and an epic whose only passed-over stories are such; `noneReady`'s explanation is unchanged. Add a `scripts/run-queue-parallel.test.ts` case: with one slot busy, the log holds no `passed over` line naming the busy story.
4. **Stage a deletion a crash left.** In `closeEpic`, when `epicFile` finds no file for `story.epic` but `git ls-files --error-unmatch` finds the epic tracked in the checkout, return its path in `files` (so the done commit stages the deletion) and a line saying the deletion was carried over from a stopped merge. Add a case: the epic file removed with no commit, then the merge resumed, ends with the deletion in the done commit.
5. **The *landed* clause in every case.** Take the first option, since `conducting.md#consolidate` is the rule the conductor follows and the runner stands in for it: `landLeftoverPlan` adds *plan `x.md` landed <date>* to the epic's Status line whenever the story has an epic, with the entries beside it only when there are any (`withLandedPlan` takes the entries as optional). With no entries, a lone story, or an epic with no Status line, is no stop: the plan is removed and the log says no clause was written. Reword `queues.md` *The loop* step 5's sentence on it to say the clause is always added and the entries move with it.
6. **The note names a stop.** In `storiesLimitNote`, when `stories` is `0` (a signal, or a `--stop`, which writes `0`), word the note `; a stop on request ends this run after <id>`; the limit wording stays for a count of 1 or more.
7. **Count every plan check.** In `run-queue-world.ts`, `planCheck: () => { const count = w.checks++; return { issues: [], notes: [], ...w.checkHook?.(count) }; }`, so `checks` counts with no hook too; check that no test relied on it staying 0.

**Files:** `scripts/run-queue.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `docs/meta/procedures/queues.md` (*The loop* step 5).

**Definition of Done:** `npm test -- scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/lib/runner-status.test.ts` passes with the new cases (a resume's rebase stop leaves the story parked, no busy story in the passed-over lines, a carried-over epic deletion staged, a leftover plan with no entries gets its *landed* clause, a signal's note says *a stop on request*); `npm run -s lint:forward-links` passes; `npm run verify -- --changed` passes.

## Part 3: run-story-watcher-tidy

Tidy the cloud watcher, the cloud launch and the runner's log list: log only a stop that counts, show the branch's `cloudLog` at landing, give every git reader untrimmed output, make the launch's `status` dep required, list a watcher log once, and keep one `describe` in the status test file.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`run-story-in-cloud.md` P2): "`scripts/lib/runner-status.test.ts` has two top-level `describe` blocks, against the one-describe-per-file rule; merge them or split the file."
- 2026-12-07 (`run-story-in-cloud.md` P2): "`listLogs` in `scripts/lib/runner-status.ts` would list the watcher log of a story whose id starts with `optimize-` twice, as `optimize/<id>-cloud` and as `cloud/<id>`; leave `-cloud.log` files out of the optimize glob."
- 2026-12-07 (`run-story-in-cloud.md` P3): "`landStory` in `scripts/lib/run-story-watch.ts` does not write the branch's `cloudLog` lines (`StoryState.cloudLog`) into the watcher's log at landing, though the field's comment in `scripts/lib/backlog.ts` says the landing can show them; log them before the merge."
- 2026-12-08 (`runner-hardening.md` P1): "`launch` (`scripts/lib/run-story-launch.ts`) reads the story file's git status through an optional `LaunchDeps.status`, falling back to the real git when the root has a `.git`, because the fakes in `scripts/run-story.test.ts` assert the exact list of `deps.git` calls. Give those fakes a `status`, make the field required, and drop the `.git` fallback."
- 2026-12-08 (`runner-hardening-core.md` P1): "`scripts/lib/run-story-watch.ts` `seenLine` still logs a stop older than the record's `fired`, though W1 no longer writes it into `seen.stop`; log only a stop that counts."
- 2026-12-08 (`runner-hardening-core.md` P4): "`scripts/lib/run-story-watch.ts` (about line 380) still passes the trimming `deps.git` to `remoteTip`; harmless for a sha line, but the readers elsewhere now take an untrimmed git (`Deps.gitRaw`). Give the watcher's deps one too, so every reader gets untrimmed output."

**State at the refill (2026-12-08):** all six stand. `scripts/lib/runner-status.test.ts` has `describe("runnerStatus")` (line 66) and `describe("listLogs and readLog")` (line 222). `listLogs` (`scripts/lib/runner-status.ts` line 280) matches `^optimize-(.+)\.log$` in `tmp/logs/queue/`, the same folder `cloudLogPath` writes `<id>-cloud.log` to. `landStory` (`scripts/lib/run-story-watch.ts` line 172) logs nothing of `read?.state.cloudLog`. `LaunchDeps.status` is optional (`scripts/lib/run-story-launch.ts` line 186), with the `.git` fallback at line 253. `seenLine` (line 288) prints `b.state.stop` whatever its age, while the caller (lines 409 to 413) has already worked out `stop`, the one that counts. The watch loop passes `deps.git` to `remoteTip` (line 380); `WatchDeps` (line 31) has no `gitRaw`, while `run-queue.ts`'s `Deps` has one (line 164) and `remoteTip` defaults to `gitRaw` (`scripts/lib/run-queue-procs.ts` line 348).

**The change.**

1. `runner-status.test.ts`: wrap both blocks in one top-level `describe("runner-status", …)`, the two as nested `describe`s; merging rather than splitting keeps the shared fixtures in one file.
2. `listLogs`: skip a file ending in `-cloud.log` in the optimize loop, so each watcher log is listed once, as `cloud/<id>`; add a case with a story id `optimize-x` to the `listLogs` tests.
3. `landStory`: when it has the branch's state (`read`, or the branch it reads in `mergeBranch`), log each `cloudLog` line, prefixed `watch: <id> cloud: `, before the merge; nothing when the field is absent. A landing that finds the merge done already logs none.
4. `launch`: make `LaunchDeps.status` required, drop the `existsSync(join(root, ".git"))` fallback, pass the real `git` as `status` in `scripts/run-story.ts` where it builds the launch deps, and give each fake in `scripts/run-story.test.ts` a `status` (a clean status for the existing cases, so their asserted `deps.git` call lists stay as they are).
5. `seenLine`: take the counted `stop` (or null) as an argument instead of reading `b.state.stop`, so a stop older than the fire is not logged.
6. Add `gitRaw` to `WatchDeps`, wire the real `gitRaw` from `scripts/lib/run-queue-procs.ts` in `scripts/run-story.ts`, give the test fakes one, and pass it to `remoteTip` at line 380 and to every other reader of git output in `run-story-watch.ts` (`mainSaysDone`'s `git show` included, which already re-adds the trimmed newline).

**Files:** `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/run-story-launch.ts`, `scripts/run-story.ts`, `scripts/run-story.test.ts`.

**Definition of Done:** `npm test -- scripts/lib/runner-status.test.ts scripts/run-story.test.ts` passes, with new cases for the `optimize-x` watcher log listed once, a landing that logs the branch's `cloudLog` lines, and a watch whose branch holds a stop older than the fire logging no stop; `grep -c '^describe(' scripts/lib/runner-status.test.ts` prints `1`; `npm run verify -- --changed` passes.

## Part 4: runner-ui-tidy

Tidy the runner UI and its tests: one `RUN_QUEUE_CHILD` constant, the API's body keys and log parameters written in the server's header, a Start that says when the main checkout's `node_modules` is out of step, no unused CSS rule, and the runner's bug tests named by their bug letter.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`runner-ui.md` P2): "`RUN_QUEUE_CHILD` is defined twice, privately in `scripts/run-queue.ts` 1155 and as a local copy in `scripts/lib/runner-launch.ts`; export it from `scripts/lib/runner-lock.ts` beside `QUEUE_RELOAD_ENV` and import it in both."
- 2026-12-06 (retro of `runner-ui.md`): "the runner UI's API is described only by the summary at the top of `scripts/runner-ui.ts` (lines 6 to 9), since the plan's *The API* section went with the plan (P3). The summary names the routes and the `{ ok, message }` answer, but not each control's body keys (`when` for a stop, the run keys for the settings) or the `name` and `from` parameters of `/api/log`, which only the handlers show (lines 58 to 105); write them in that header."
- 2026-12-08 (retro of `runner-hardening-core.md`): "the runner's bug tests (bugs A to Q of `runner-hardening.md`, in `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts` and the `scripts/lib/run-queue-*.test.ts` files) do not carry their bug's letter in their names, so F3's last worker needed four greps (calls 23 to 26) to check that none was deleted. Put the letter in each test's name (`bug E: …`)."
- 2026-12-08 (`runner-dependency-sync.md` P2): "the runner UI's **Start** and **Resume** (`scripts/lib/runner-launch.ts`) check `launchRefusal` before spawning, but the launch's `npm ci` refusal (`launchSync` in `scripts/run-queue.ts`'s launcher block) comes after the spawn, so the UI says *started, pid N* and the refusal shows only in `tmp/logs/queue/runner.log`. Have `runner-launch.ts` say when `lockDrift(root)` finds the main checkout out of step, so the user knows to look at the log."
- 2026-12-08 (`runner-one-stop.md` P2): "the `.group-label` rule in `scripts/runner-ui/style.css` (line 356) is unused now that the runner UI's stop buttons have no *Stop:* group label; remove it."

**State at the refill (2026-12-08):** `QUEUE_CHILD_ENV = "RUN_QUEUE_CHILD"` is defined in `scripts/run-queue.ts` (line 1312) and `scripts/lib/runner-launch.ts` (line 13). The header of `scripts/runner-ui.ts` (lines 1 to 22) now names the `stop` body's `when`, `reload`'s `on`, and `cloud`'s and `cancel`'s `id` / `again`, but still not the `settings` body's keys (the run keys and `skipRetro`, and the standing `parallel`, handled from about line 155), `priority`'s body (`priority`, about line 177, and the key naming the story or epic), or `/api/log`'s `name` and `from` query parameters (line 239). No test name in the runner's test files carries a bug letter (`grep -rn "bug [A-Q]:" scripts --include='*.test.ts'` finds none); the bugs are lettered in `runner-hardening.md` (in `docs/backlog/done/`, `**A. …**` to `**Q. …**`). `launchRunner` (`scripts/lib/runner-launch.ts` line 28) never calls `lockDrift` (`scripts/lib/node-modules-sync.ts` line 52). `.group-label` (`scripts/runner-ui/style.css` line 356) is used by no `.ts` file under `scripts/`.

**The change.**

1. Export `QUEUE_CHILD_ENV` (value `"RUN_QUEUE_CHILD"`) from `scripts/lib/runner-lock.ts` beside `QUEUE_RELOAD_ENV` (line 49), and import it in `scripts/run-queue.ts` and `scripts/lib/runner-launch.ts` in place of their copies.
2. In the header of `scripts/runner-ui.ts`, add the `settings` body's keys (each run key and `skipRetro`, `parallel`, and what a missing key means), the `priority` body (`{ id, priority }` or the keys the handler reads, `null` clearing it), and `/api/log?name=NAME&from=BYTE` (a name `/api/logs` gives; `from` defaults to 0; a 404 for an unknown name), each read from the handler as it stands. Comment only.
3. In `launchRunner`, after the spawn succeeds, call `lockDrift(root)`; when it reports `stale`, append to the message `; the main checkout's node_modules is out of step with package-lock.json, so the launch runs npm ci first and stops if it fails: see <log>`. Add a case to `scripts/lib/runner-launch.test.ts` with a stale lock (a fake or a temp checkout whose lockfile differs) that shows the note, and one in step that does not.
4. Delete the `.group-label` rule from `scripts/runner-ui/style.css` after `grep -rn "group-label" scripts/` confirms nothing else names it.
5. For each bug A to Q of `runner-hardening.md` (read its lettered paragraphs with `git show main:docs/backlog/done/runner-hardening.md`), find its test or tests in `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts` and `scripts/lib/run-queue-*.test.ts` (the commits `git log --grep='runner-hardening'` name them) and prefix each name with `bug <letter>: `. A bug with no test is listed in the phase report, not given one here. Names only: no test body changes.

**Files:** `scripts/lib/runner-lock.ts`, `scripts/run-queue.ts`, `scripts/lib/runner-launch.ts`, `scripts/lib/runner-launch.test.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/style.css`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-queue-*.test.ts` (names only).

**Definition of Done:** `grep -rn '"RUN_QUEUE_CHILD"' scripts --include='*.ts'` finds the one definition in `scripts/lib/runner-lock.ts`; `grep -rn "group-label" scripts/` finds nothing; `grep -rhoE "bug [A-Q]:" scripts --include='*.test.ts' | sort -u` lists every letter that has a test; `npm test -- scripts/lib/runner-launch.test.ts scripts/runner-ui.test.ts scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts` passes; `npm run verify -- --changed` passes.

## Part 5: stage-leftovers

Tidy what `runner-story-stage` left: drop the `merging` status alias, write a bare-number phase as `P<n>`, and show a local slot story's stop and hold in the runner UI's backlog status cell.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`runner-story-stage.md` P1): "`storyFront` in `scripts/lib/backlog.ts` reads a story file's status `merging` as `finishing`, an alias kept only for that story's own file, which the old runner wrote; once `runner-story-stage` is `done` no story file says `merging`, so drop the alias and its test in `scripts/lib/backlog.test.ts`."
- 2026-12-08 (`runner-story-stage.md` P2): "`storyStage` (`scripts/lib/story-stage.ts`) shows a `running` story's phase as stored, so a phase stored as a bare number (older plans, and the cloud tests' `seen.phase` `"2"`) reads `2` or `branch 2` where the stage table says `P2`; prefix `P` to a phase that is all digits."
- 2026-12-08 (`runner-story-stage.md` P2): "the runner UI's backlog status cell for a local story under way ignores its slot's stop and hold, since `LiveStory` (`scripts/runner-ui/cloud-view.ts`) carries neither, so a stopped slot story reads `P2` in the backlog while its card reads `stopped at P2`; carry the slot's stop and hold on `LiveStory` and pass them to `storyStage`."

**State at the merge (2026-12-08):** `runner-story-stage` is `done`, and no file under `docs/backlog/` says `"status": "merging"`. The alias is at `scripts/lib/backlog.ts` lines 195 to 197, its test at `scripts/lib/backlog.test.ts` line 501. `storyStage` writes a running story's phase as stored at `scripts/lib/story-stage.ts` line 82. `LiveStory` (`scripts/runner-ui/cloud-view.ts` line 126) has no stop or hold, and `liveStories` builds the local entries from the slots without them (line 135).

**The change.**
1. Delete the `merging` alias and its comment in `storyFront`, and the test that pins it.
2. In `storyStage`, write a phase that is all digits as `P<n>` wherever it is shown (the `running` word and `goes on at`), with a test for `"2"`.
3. Add the slot's stop and hold to `LiveStory`, fill them in `liveStories` for a local slot, and pass them to `storyStage` where the backlog status cell is built, so a stopped or held slot story reads as its card does; test it in the runner UI's view tests.

**Files:** `scripts/lib/backlog.ts`, `scripts/lib/backlog.test.ts`, `scripts/lib/story-stage.ts` and its test, `scripts/runner-ui/cloud-view.ts` and the runner UI's view tests.

**Definition of Done:** `grep -n merging scripts/lib/backlog.ts scripts/lib/backlog.test.ts` finds nothing; `npm test -- scripts/lib/backlog.test.ts scripts/lib/story-stage.test.ts` and the runner UI's view tests pass with the new cases; `npm run verify -- --changed` passes.
