# runner-state-table: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 2 done.

**Landable cut:** none (C1's new `driver.json` stops code still on the old version, see Open files)

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | The table is a JSON file of places, events, next places and acts; one pure function applies it | C2, C4 | holds; that the runner takes just the row's acts is untested (C4) |
| D2 | Every change of a story's `life` goes through that function; a lint fails on a write that doesn't | C2 | holds |
| D3 | A test fails on a pair with neither a row nor a reason, and on a place nothing reaches or leaves | C2 | holds |
| D4 | A row for a restart wherever a process can die; a test kills the runner at each and starts a new one | C3 | holds |
| D5 | A phase cut off by a restart goes on as its rest, its prompt naming the changed and unchecked files | C3 | holds |
| D6 | An impossible event stops its own story with the pair in the message; the other slot goes on | C3 | holds |
| D7 | One module says whether a process is alive; every lock, lease and pid file asks it; the zombie follow-up is gone | C1, C4 | the locks are done; the heartbeat's old readers are left |
| D8 | Every recording replays with the same acts, but the marked faults, which are mended | C3 | holds |
| D9 | A store of the version before opens, and a story under way in it goes on | C2, C3 | holds |
| D10 | `queues.md` and `stops.md` describe the places by the table's names | C5 | open |
| D11 | `npm run verify -- --changed` passes | C5 | open |

- C1 (D7): not landable (code of before the merge throws on the new `driver.json`; C4 mends it). Built in phase 1.
- C2 (D1, D2, D3, D9): landable. Built in phase 2.
- C3 (D4, D5, D6, D8, D9): landable. Built in phase 2.
- C4 (D1, D7): landable. The heartbeat's old readers, the acts of the runner held to the rows, and the waits' places used or taken out.
- C5 (D10, D11): landable. The pages, the landing.

**Files:** `scripts/lib/story-states.json`, `scripts/lib/story-states.ts`, `scripts/lib/backlog-commands.ts`, `scripts/lib/backlog-store.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-stop-now.ts`, `scripts/run-queue.ts`, `scripts/conduct.ts`, `scripts/lib/run-queue-places.test.ts`, `scripts/lint-life-writes.ts`, `scripts/lib/launch-requests.ts`, `scripts/lib/heartbeat.ts`, `scripts/lib/live-process.mjs`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/stops.md`, `docs/meta/procedures/backlog-store.md`, `docs/meta/run-recordings.md`, `docs/backlog/follow-ups.md`

**Forecast:** 3 phases of the story's 4: C4 and C5 fit phase 3 together.

## Done items that hold

- D1: `scripts/lib/story-states.test.ts`, phase 2.
- D2: `npm run lint:life-writes` (a build job) with `scripts/lint-life-writes.test.ts`, and `moveLife` behind every command, phase 2.
- D3: `scripts/lib/story-states.test.ts`, phase 2.
- D4: `scripts/lib/run-queue-places.test.ts`, *a runner killed*, phase 2.
- D5: `scripts/conduct.test.ts`, *under --ended*, and the kill test, phase 2.
- D6: `scripts/lib/run-queue-places.test.ts`, *an event that can't come where a story is*, phase 2.
- D8: `scripts/lib/run-replay.test.ts`; seven scenes recorded again with their fault mended, phase 2.
- D9: `scripts/lib/backlog-store.test.ts`, *the upgrade from version 17 to 18*, and `scripts/lib/run-queue-places.test.ts`, *a story under way in a store of the version before*, phase 2.

## Closed files

- `scripts/lib/live-process.mjs`
- `scripts/lib/live-process.d.mts`
- `scripts/lib/live-process-fake.ts`
- `scripts/lib/runner-lock.ts`
- `scripts/lib/live-locks.ts`
- `scripts/lib/heavy-lock.mjs`
- `scripts/lib/mem-guard.mjs`
- `scripts/lib/run-queue-grant.ts`
- `scripts/lib/runner-ui-lifetime.ts`
- `scripts/lib/plan-record-file.ts`
- `scripts/lib/run-story-record.ts`
- `scripts/lib/test-tmpdir.ts`
- `scripts/optimize.ts`
- `scripts/conduct.ts`
- `scripts/lib/backlog-commands.ts`
- `scripts/lib/backlog-store.ts`
- `scripts/lib/backlog-store-seed.ts`
- `scripts/lib/run-queue-life.ts`
- `scripts/lib/run-queue-taken-up.ts`
- `scripts/lib/run-queue-modes.ts`
- `scripts/lib/run-recorder.ts`
- `scripts/lib/run-replay.ts`
- `scripts/lib/run-recording-world.ts`

## Clusters left

1. C4 (D1, D7): `scripts/lib/launch-requests.ts` with `scripts/lib/heartbeat.ts` (Open files); a test of the acts in `scripts/lib/run-queue-places.test.ts`; the waits' places in `scripts/lib/story-states.json`, `scripts/run-queue.ts:937-960`, `scripts/lib/run-queue-stop-now.ts:154-172` and `scripts/lib/run-queue-phases.ts:416-457`.
2. C5 (D10, D11): `docs/meta/procedures/queues.md`, `docs/meta/procedures/stops.md`, `docs/meta/procedures/backlog-store.md`, the landing.

## Open files

- `scripts/lib/launch-requests.ts` (`beatSchema`, line 107; `beat`, line 178; its read, line 191): `beat` now writes the holder and a steady stamp into the driver session's heartbeat file, whose old schema is strict. At this story's merge the running runner, and a `conduct` of another story on an older branch, still have the old code in memory, and under the session transport they would throw on the file. Keep the driver session's heartbeat file as old code reads it (`pid`, `at`) and put the rest in a file beside it, or show that no old reader can meet it.
- `scripts/lib/run-queue-places.test.ts`: add the test of the acts (Decisions settled, 2). In the run with no kill, walk the acts and the store's events together: each act between two events is one that the row of the last event lists. The recorded acts stand for the table's so: the worktree → `make-worktree`; `git rebase` → `rebase`; a phase → `launch-owner`, `launch-rest` with `ended`, `launch-fix` with a fix; the checks `verify` and `test` after a phase → `run-gate`; the agents → `run-audit` and `run-retro`; `verify` in the merge → `run-verify`; `git merge --no-ff` → `merge`; `fold-run-state` → `fold`; `git worktree remove` and `git branch -d` → `clean-up`; `git fetch origin main` and the push → `push-main`; the process `optimize` → `optimize`.
- `scripts/lib/story-states.json`: `paused`, `waiting-for-slot`, `waiting-for-usage` and `waiting-for-driver` (`kept: false`), with the events `usage-short`, `driver-gone`, `held-back`, `slot-given-up` and `wait-over`, are rows no code asks yet. Have the runner ask `rowOf` as it begins and ends a wait (`waitInSlot`, `phaseHolds`, `waitHere`, `giveUpSlot`), or take them out.
- `scripts/lib/story-states.ts` (line 2) and `scripts/lint-life-writes.ts` (its first line and `ANCHOR`) cite the section *The loop* of `docs/meta/procedures/queues.md`. When C5 writes the section on places, point them at it.
- `docs/meta/procedures/stops.md:13-22` (*A phase ended partway*): line 20 still says that the runner reads the last `spent` entry marked `interrupted`; it now reads the place `cut-off`. A gate put off is `gate-owed`, and a restart at any step is a row of the table.

## Facts

- The table's function, `scripts/lib/story-states.ts`: `follow(place: Place, event: StoryEvent): Follows`, where `type Follows = { next: Next; acts: readonly StoryAct[] } | { impossible: string }` and `type Next = Place | "same" | "back" | "copied"`; `rowOf(place: Place, event: StoryEvent): { next: Next; acts: readonly StoryAct[] }`, which throws `ImpossibleEvent`; `placeOf(life: Life): Place`; `basePlace(life: Life): Place`; `isKept(place: Place): boolean`; `isWritten(place: Place): boolean`; `moveLife(run: StoryRun, event: StoryEvent, change?): StoryRun`; `PLACES`, `STORY_EVENTS`.
- `eventOf(life: Life, c: Command): StoryEvent | null` (`backlog-commands.ts`) says what each command is to the table. The runner's own steps are the command `{ kind: "moved", id, event }`, its events in `MOVES`, sent by `QueueRun.moved(id, event)`; `QueueRun.apply` asks the table first and throws `ImpossibleEvent`, which `start` turns into a stop of that story (`impossible`, `run-queue-taken-up.ts`).
- A `moved`, and `optimize` on a `done`, are no act of a recording.
- `done` with `optimize: true` is the event `merged-to-optimize`, which leaves the story at `optimizing`; the spend of step `optimize` there is `optimize-over`. `merge(tr, id, { push, optimize })` decides it by `optimizeDue`.
- The kill test ends the runner at each recorded act of two stories in about 4 s (`run-recorder.ts`, `dieAt`).
- The store is at version 18; its step `placesInLives` gives a claimed story `in-session` and a phase that ended partway `cut-off`.
- Follow-ups gone: 2026-12-25 on the cut-off phase, the two of 2026-12-27 from `runner-recordings`, 2026-12-26 on zombies. New: the spend of an owner whose runner dies in the gate.

## Decisions settled

1. **Where a story's place is kept, and how a recording shows it.** (review later, high) The place is on the story's record, so it outlives the machine. It is written only where the rest of the life does not say it already (`cut-off`, `rebasing`, `phase`, `phase-over`, `gate`, `fix`, `gate-again`, `in-session`, `optimizing`); every other place follows from the life's fields, so the two can't disagree. The runner writes it at the moments it shows a step, and no recording gains an act. Rejected: the runner's lock, which a new launch overwrites and a hand may delete; a place on every record, a second copy of what `status`, `end`, `stop` and `park` say.
2. **How the runner is held to the table's acts.** (review later, medium) The runner keeps its own code for each step, and a test holds the acts it takes to the row that led to its place. So the control flow the recordings guard stays as it is. Rejected: a loop that only looks up acts and calls them, a rewrite of the phases and the merge for the same behavior; acts that nothing checks, which would drift.
3. **Marks and overlays.** (autonomous) A stop and a park are places that remember the one under them (`back`). A cut, a pause and an abort are events that leave the place as it is, since the runner carries them out at its next boundary. A stopped story whose park is answered has a place of its own (`stopped-and-answered`), since only a resume lets it go on.
4. **No host in the landing, optimize and watcher files.** (autonomous) They record pid, start and boot, and honour a host when one is there. Writing it would let the lock of a rebuilt container hold up every landing, as nobody could say that its holder is dead.
5. **A phase cut off is a place.** (autonomous) `cut-off` replaces the reading of the last `spent` entry marked `interrupted`, so a crash, a pause now and a driver's loss all go on by one row.
6. **A cloud story has the place its branch's life says.** (autonomous) A copy is the event `copied`, whose next place is the copied life's own; a session build's story is `in-session` from its claim to its landing.
7. **A failed abort keeps its story stopped.** (autonomous) It is known by the reason of its stop (`abortFailed`), and only a resume takes the story up again.
8. **One write says a step's end and what follows.** (autonomous) Where a crash between two writes lost or repeated a step, the two are now one: `done` with `optimize`, the optimize's spend as its end, a retro over once its exit is recorded. The audit may run again after a crash between its spend and its outcome, which repeats a judgment and changes nothing.
