# runner-state-table: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 done.

**Landable cut:** none (C1's new `driver.json` stops code still on the old version, see Open files)

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | The table is a JSON file of places, events, next places and acts; one pure function applies it | C2 | open |
| D2 | Every change of a story's `life` goes through that function; a lint fails on a write that doesn't | C2 | open |
| D3 | A test fails on a pair with neither a row nor a reason, and on a place nothing reaches or leaves | C2 | open |
| D4 | A row for a restart wherever a process can die; a test kills the runner at each and starts a new one | C3 | open |
| D5 | A phase cut off by a restart goes on as its rest, its prompt naming the changed and unchecked files | C3 | open |
| D6 | An impossible event stops its own story with the pair in the message; the other slot goes on | C3 | open |
| D7 | One module says whether a process is alive; every lock, lease and pid file asks it; the zombie follow-up is gone | C1, C4 | the locks are done; the heartbeat's old readers are left |
| D8 | Every recording replays with the same acts, but the marked faults, which are mended | C3 | open |
| D9 | A store of the version before opens, and a story under way in it goes on | C2 | open |
| D10 | `queues.md` and `stops.md` describe the places by the table's names | C5 | open |
| D11 | `npm run verify -- --changed` passes | C5 | open |

- C1 (D7): not landable (code of before the merge throws on the new `driver.json`; C4 mends it). Built in phase 1.
- C2 (D1, D2, D3, D9): landable. The table, its function, the store's commands on it, the lint, the store's version.
- C3 (D4, D5, D6, D8): landable. The runner sends its steps as events, each act it takes is held to the table's row, and the seven marked faults are mended.
- C4 (D2, D4, D7): landable. The heartbeat's old readers, the acts of the end steps and the merge held to the table, the cloud landing and the session build checked against it; what C3 leaves.
- C5 (D10, D11): landable. The pages, the follow-ups the story settles, the landing.

**Files:** `scripts/lib/story-states.json`, `scripts/lib/story-states.ts`, `scripts/lib/backlog-commands.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-store-version.json`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-taken-up.ts`, `scripts/lib/run-queue-stop-now.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/run-queue.ts`, `scripts/conduct.ts`, `scripts/lib/run-recorder.ts`, `scripts/lib/run-replay.ts`, `scripts/lib/run-recording-schema.ts`, `scripts/lib/run-recording-world.ts`, `scripts/lib/run-recordings/`, `scripts/lib/live-process.mjs`, `scripts/lib/runner-lock.ts`, `scripts/lib/live-locks.ts`, `scripts/lib/heavy-lock.mjs`, `scripts/lib/mem-guard.mjs`, `scripts/lib/runner-ui-lifetime.ts`, `scripts/lib/plan-record-file.ts`, `scripts/lib/launch-requests.ts`, `scripts/lib/run-queue-grant.ts`, `scripts/optimize.ts`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/stops.md`, `docs/meta/procedures/backlog-store.md`, `docs/meta/run-recordings.md`, `docs/backlog/follow-ups.md`

**Forecast:** 4 phases, the story's size. C1 is a leaf's; C1 with this map was phase 1; C2 (~66k) and the start of C3 (~132k, split below) are phase 2; the rest of C3 and C4 phase 3; C5 and the landing phase 4.

## Done items that hold

- none

## Closed files

- `scripts/lib/live-process.mjs`
- `scripts/lib/live-process.d.mts`
- `scripts/lib/live-process-fake.ts`
- `scripts/lib/runner-lock.ts`
- `scripts/lib/live-locks.ts`
- `scripts/lib/heavy-lock.mjs`
- `scripts/lib/mem-guard.mjs`
- `scripts/lib/heartbeat.ts`
- `scripts/lib/run-queue-grant.ts`
- `scripts/lib/runner-ui-lifetime.ts`
- `scripts/lib/plan-record-file.ts`
- `scripts/lib/run-story-record.ts`
- `scripts/lib/test-tmpdir.ts`
- `scripts/optimize.ts`

## Clusters left

1. C2 (D1, D2, D3, D9): `scripts/lib/story-states.json`, `scripts/lib/story-states.ts`, `scripts/lib/backlog-commands.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/backlog-store.ts`, and a lint `scripts/lint-life-writes.ts`.
2. C3 (D4, D5, D6, D8): `scripts/lib/run-queue-phases.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-taken-up.ts`, `scripts/lib/run-queue-stop-now.ts`, `scripts/conduct.ts`, the recorder and the replay. Split it: first `moved` at each step, the restarts and the seven faults; then the acts held to the rows, and the test that kills the runner at each place.
3. C4 (D2, D4, D7): `scripts/lib/launch-requests.ts` (Open files), the merge half of `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-story-land.ts`, `scripts/lib/run-story-session.ts`.
4. C5 (D10, D11): `docs/meta/procedures/queues.md`, `docs/meta/procedures/stops.md`, `docs/meta/procedures/backlog-store.md`, `docs/meta/run-recordings.md`, `docs/backlog/follow-ups.md`.

## Open files

- `scripts/lib/launch-requests.ts` (`beatSchema`, near line 107): `beat` now writes the holder and a steady stamp into the driver session's heartbeat file, whose old schema is strict. At this story's merge the running runner, and a `conduct` of another story on an older branch, still have the old code in memory, and under the session transport they would throw on the file. Keep the driver session's heartbeat file as old code reads it (`pid`, `at`) and put the rest in a file beside it, or show that no old reader can meet it.

## Facts

- A story's `life` is written only by the store's `apply` of a command (`applyCommand`, `backlog-commands.ts`), through the transitions of `run-queue-life.ts`. The finer steps (`rebase`, `gate`, `fix`) are only in the runner's lock (`deps.step`), so a restart does not know them.
- The phase owner's start is not on the record: `phase-started` is sent once it has returned.
- `deps.step(id, …)` is the recorded act `step`. It comes just where a new place begins: before the rebase, the owner, the gate, the fix, the audit, the retro, the merge and the optimize.
- Follow-ups still to remove as their fix lands: the one of 2026-12-25 on the cut-off phase, and the two of 2026-12-27 from `runner-recordings` (an abort that fails, packages not installed).
- `live-process.mjs`: `holderOf(pid?, machine?): Holder`, `holderState(holder, machine?): "alive" | "dead" | "elsewhere"`, `stillHeld(holder, machine?): boolean`, `steadyStamp(machine?): SteadyStamp`, `sinceStamp(stamp, machine?): number | null`; `Holder` is `{ pid; start?; boot?; host? }`. `RunnerLock.pidStart` is now `start`. `live-process-fake.ts` has the tests' machine.

**The design of the table**, from this phase's reading of `run-queue-phases.ts`, `run-queue-taken-up.ts`, `backlog-commands.ts` and `run-queue-life.ts`. None of it is built.

- **The file**, `scripts/lib/story-states.json`: `places` (each with `says`, its `status`, and `kept: false` with `record: <place>` for one that only the runner's memory holds), `events` (each with `says`), `acts` (each with `says`), `sets` (named groups of places), `rows` (`{ at: [places or sets], on: [events], next, acts }`; `next` may be `same` or `back`) and `impossible` (`{ at, on, why }`). Each pair is in just one of the two.
- **The function**, in `scripts/lib/story-states.ts`: `follow(place, event)` gives `{ next, acts }` or `{ impossible: why }`. `placeOf(life)` gives the place of any life: with a stop, `stopped`, or `stopped-and-parked` while a decision is open; with a park, `parked`, or `answered` once it is lifted; else the base place. `back` is the base place. `moveLife(run, event, change)` follows the table, runs the transition `change`, sets or drops `life.place`, and throws when `placeOf` of the result is not the row's `next`, so table and transitions check each other. `applyCommand` (its `withLife`, `finished` and `cloud-copied`) goes through it alone.
- **Base places.** By `status`: todo: `waiting`, `taking-up` (with `takenUp`). planned: `ready`. running: `before-phase`, `gate-owed` (`gateOwed`), `phases-done` (`finished` holds `phase`), and by the new optional `life.place`: `rebasing`, `phase`, `phase-over`, `gate`, `fix`, `gate-again`. finishing: `closing` (no `end`), and by `end.step`: `audit`, `retro`, `merge-rebase`, `merge-verify`, `merging`, `folding`, `cleaning-up`. done: `done`, and by the new optional `place`: `optimizing`. Not kept: `waiting-for-slot`, `waiting-for-usage`, `waiting-for-driver`. A story a session build holds is `in-session` (`record.sessionBuild`), one in the cloud `in-cloud`.
- **Events from commands.** `taken-up`; `planned`; `run-started`; `phase-started` → `owner-returned` (`phase` to `phase-over`); `phase-ended` → `phase-finished`, `last-phase-finished` (`next` null with `finished`), `phase-left` (neither) or `gate-put-off` (`gateOwed`); `phase-skipped` → the first two; `finishing` → `phases-over`; `step-begun` → `<step>-begun`; `done` → `merged`; `marked-done` → `done-by-hand`; `stopped`; `stop-cleared` → `resumed` (`back`); `parked`; `decision-answered` → `answered` or `last-answered`; `park-cleared` (`back`); `cut-set`, `cut-cleared`, `pause-set`, `abort-set` leave the place; `aborted` → `waiting`; `spend-recorded`, `session-added`, `session-corrected`, `merge-waited`, `refill-recorded`, `held`, `hold-lifted`, `session-joined`, `session-spent` → `noted` (`same`); `session-claimed`, `session-ended`, `cloud-launched`, `cloud-copied` (the copy's own place), `cloud-ended`; `removed`.
- **Events from the runner:** a new command `{ kind: "moved", id, event, restarted?: true }`, which with `restarted` follows `restart` first. It is sent just before each `deps.step(id, …)`, by one method that does both. The events by call site in `run-queue-phases.ts`: line 1078 `rebase-started`, 1080 `rebased`, 160 `phase-launched`, 277 `gate-started`, 282 `fix-launched`, 307 `gate-started` (from `fix`, to `gate-again`), 312 `gate-passed`, 273 and 303 none, 1222 `optimize-started`; the audit, the retro and the merge are on the record by `step-begun`. `run-queue-stop-now.ts` 352 and 354 run the gate for a cut now. The recorder and the replay take a `moved` for no act of its own, and fail when the next act is not its story's `step`.
- **Restart rows** (`restart`: a slot takes the story on where its record left it, in a new process, or once a stop, a park, a pause or a wait is over): `phase`, `fix` → `before-phase`, acts `rest`, `cut-off` (the launch's `rest` and `ended`); `gate`, `gate-again`, `phase-over` → `before-phase`, `rest`; `rebasing` → `before-phase`, `check-packages`; `gate-owed` → itself, `run-gate`; `audit`, `retro` → themselves, done again; `merge-rebase`, `merge-verify`, `folding`, `cleaning-up` → themselves; `merging` → itself, after a look at whether main holds the branch (`mergeLanded`); `optimizing` → `done` (its tips file waits for `npm run optimize`); `ready`, `taking-up`, `before-phase`, `closing` → themselves.
- **The runner's side:** `QueueRun` keeps each slot's place and the acts its last row still owes. `follow` there throws `ImpossibleEvent`, whose message names the pair; the slot catches it, and the store's refusal of one, and stops that story alone (`stop(…, "story")`), or ends the slot with a log line when the story is done.
- **The store:** version 18, whose step changes no record (as `pauseNowAndGateOwed`, step 16, did), since a life with no `place` has one by `placeOf`. A test opens a version 17 store with a story at each status, and the runner goes on with it.
- **The lint**, `scripts/lint-life-writes.ts`: outside `story-states.ts`, `run-queue-life.ts`, `backlog-commands.ts` and the tests, no code calls a transition of `run-queue-life.ts` or builds a `life`. Today's sites to allow or move: `backlog-migrate.ts:113`, `backlog-legacy.ts:205`, `backlog-record.ts:209`, `backlog-store-seed.ts`, `run-queue-store.ts:106` (reads).
- **The seven faults** (`grep '"fault"' scripts/lib/run-recordings/scenes/*.jsonl`): five are the restart rows above with a check of the packages before each phase; `stop-install` is that check after a resume; `stop-abort` is `pickNext` in `run-queue.ts`, which takes up a stopped story whose abort failed. Put each `should` in place of its lines and take the mark out.
- **The prompt** of a cut-off phase is `endedText` in `scripts/conduct.ts` (called near line 366 with `args.left`); it names the leaves' worktrees but not the run worktree's changed files, which D5 wants.

## Decisions settled

1. **Where a story's place is kept, and how a recording shows it.** (review later, high) The place is on the story's record, so it outlives the machine. It is written only where the rest of the life does not say it already (`rebasing`, `phase`, `phase-over`, `gate`, `fix`, `gate-again`, `optimizing`); every other place follows from the life's fields, so the two can't disagree. The runner writes it at the moments it shows a step, so the recorded act `step` stands for both and no recording gains an act. Rejected: the runner's lock, which a new launch overwrites and a hand may delete; a place on every record, a second copy of what `status`, `end`, `stop` and `park` say.
2. **How the runner is held to the table's acts.** (review later, medium) The runner keeps its own code for each step, but takes an act only when the row that led to its place lists it, and each act of the row before the next event. So every replay proves the table's acts, and the control flow the recordings guard stays as it is. Rejected: a loop that only looks up acts and calls them, a rewrite of the phases and the merge for the same behavior; acts that nothing checks, which would drift.
3. **Marks and overlays.** (autonomous) A stop and a park are places that remember the one under them (`back`). A cut, a pause and an abort are events that leave the place as it is, since the runner carries them out at its next boundary.
4. **No host in the landing, optimize and watcher files.** (autonomous) They record pid, start and boot, and honour a host when one is there. Writing it would let the lock of a rebuilt container hold up every landing, as nobody could say that its holder is dead.
