# runner-state-table: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).

**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | The table is a JSON file of places, events, next places and acts; one pure function applies it | C2 | open |
| D2 | Every change of a story's `life` goes through that function; a lint fails on a write that doesn't | C2 | open |
| D3 | A test fails on a pair with neither a row nor a reason, and on a place nothing reaches or leaves | C2 | open |
| D4 | A row for a restart wherever a process can die; a test kills the runner at each and starts a new one | C3 | open |
| D5 | A phase cut off by a restart goes on as its rest, its prompt naming the changed and unchecked files | C3 | open |
| D6 | An impossible event stops its own story with the pair in the message; the other slot goes on | C3 | open |
| D7 | One module says whether a process is alive; every lock, lease and pid file asks it; the zombie follow-up is gone | C1 | open |
| D8 | Every recording replays with the same acts, but the marked faults, which are mended | C3 | open |
| D9 | A store of the version before opens, and a story under way in it goes on | C2 | open |
| D10 | `queues.md` and `stops.md` describe the places by the table's names | C5 | open |
| D11 | `npm run verify -- --changed` passes | C5 | open |

- C1 (D7): landable. A leaf: it shares no file with the others but `runner-lock.ts`, whose lock lines (`RunStep`) C2 and C3 leave alone. Split in two by size (~138k): C1a the module and the callers in `.ts`, C1b `heavy-lock.mjs`, `mem-guard.mjs` and the two heartbeats.
- C2 (D1, D2, D3, D9): landable. The table, its function, the store's commands on it, the lint, the store's version.
- C3 (D4, D5, D6, D8): landable. The runner sends its steps as events, each act it takes is held to the table's row, and the seven marked faults are mended.
- C4 (D2, D4): landable. The acts of the end steps and the merge held to the table, the cloud landing and the session build checked against it; what C3 leaves.
- C5 (D10, D11): landable. The pages, the follow-ups the story settles, the landing.

**Files:** `scripts/lib/story-states.json`, `scripts/lib/story-states.ts`, `scripts/lib/backlog-commands.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-store-version.json`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-taken-up.ts`, `scripts/lib/run-queue-stop-now.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/run-queue.ts`, `scripts/conduct.ts`, `scripts/lib/run-recorder.ts`, `scripts/lib/run-replay.ts`, `scripts/lib/run-recording-schema.ts`, `scripts/lib/run-recording-world.ts`, `scripts/lib/run-recordings/`, `scripts/lib/live-process.mjs`, `scripts/lib/runner-lock.ts`, `scripts/lib/live-locks.ts`, `scripts/lib/heavy-lock.mjs`, `scripts/lib/mem-guard.mjs`, `scripts/lib/runner-ui-lifetime.ts`, `scripts/lib/plan-record-file.ts`, `scripts/lib/launch-requests.ts`, `scripts/lib/run-queue-grant.ts`, `scripts/optimize.ts`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/stops.md`, `docs/meta/procedures/backlog-store.md`, `docs/meta/run-recordings.md`, `docs/backlog/follow-ups.md`

**Forecast:** 4 phases, the story's size. C1 is a leaf's; C2 with this map is phase 1; C3 (about 200k) phase 2; C4 phase 3; C5 and the landing end phase 3 or make phase 4.

## Done items that hold

- none

## Closed files

- none

## Clusters left

1. C1 (D7): the files above from `live-process.mjs` to `optimize.ts`, with `scripts/lib/test-tmpdir.ts`, `scripts/lib/run-story-record.ts`, `scripts/lib/run-story-land.ts` (the one `alive` call) and their tests.
2. C2 (D1, D2, D3, D9): `scripts/lib/story-states.json`, `scripts/lib/story-states.ts`, `scripts/lib/backlog-commands.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/backlog-store.ts`, and a lint `scripts/lint-life-writes.ts`.
3. C3 (D4, D5, D6, D8): `scripts/lib/run-queue-phases.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-taken-up.ts`, `scripts/lib/run-queue-stop-now.ts`, `scripts/conduct.ts`, the recorder and the replay.
4. C4 (D2, D4): the merge half of `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-story-land.ts`, `scripts/lib/run-story-session.ts`.
5. C5 (D10, D11): `docs/meta/procedures/queues.md`, `docs/meta/procedures/stops.md`, `docs/meta/procedures/backlog-store.md`, `docs/meta/run-recordings.md`, `docs/backlog/follow-ups.md`.

## Open files

- none

## Facts

- A story's `life` is written only by the store's `apply` of a command (`applyCommand`, `backlog-commands.ts`), through the transitions of `run-queue-life.ts`. The finer steps (`rebase`, `gate`, `fix`) are only in the runner's lock (`deps.step`), so a restart does not know them.
- The phase owner's start is not on the record: `phase-started` is sent once it has returned.
- `deps.step(id, …)` is the recorded act `step`. It comes just where a new place begins: before the rebase, the owner, the gate, the fix, the audit, the retro, the merge and the optimize.
- Four follow-ups are this story's: the zombie one of 2026-12-26, the one of 2026-12-25 on the cut-off phase, and the two of 2026-12-27 from `runner-recordings` (an abort that fails, packages not installed).

## Decisions settled

1. **Where a story's place is kept, and how a recording shows it.** (review later, high) The place is on the story's record, so it outlives the machine. It is written only where the rest of the life does not say it already (`rebasing`, `phase`, `phase-over`, `gate`, `fix`, `gate-again`, `optimizing`); every other place follows from the life's fields, so the two can't disagree. The runner writes it at the moments it shows a step, so the recorded act `step` stands for both and no recording gains an act. Rejected: the runner's lock, which a new launch overwrites and a hand may delete; a place on every record, a second copy of what `status`, `end`, `stop` and `park` say.
2. **How the runner is held to the table's acts.** (review later, medium) The runner keeps its own code for each step, but takes an act only when the row that led to its place lists it, and each act of the row before the next event. So every replay proves the table's acts, and the control flow the recordings guard stays as it is. Rejected: a loop that only looks up acts and calls them, a rewrite of the phases and the merge for the same behavior; acts that nothing checks, which would drift.
3. **Marks and overlays.** (autonomous) A stop and a park are places that remember the one under them (`back`). A cut, a pause and an abort are events that leave the place as it is, since the runner carries them out at its next boundary.
