# runner-recordings: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 done
**Landable cut:** C2: D2 and D6 hold through it

## Work map

- D1 (one schema; a page that explains the format; no TypeScript name in a recording): C1 wrote all three; the page still lacks real runs and the list of gaps (C4). Open.
- D2 (the test world writes a recording; a replay names the first act that differs): C1. Holds.
- D3 (scenes for each step of the loop, each stop and park, cut, pause, abort, reload, restart; the page lists the gaps): C2 did 43 scenes, C5 the rest, C4 the list. Open.
- D4 (real runs from the store, with a test that each holds nothing private): C3. Open.
- D5 (every recording replays; a known fault is marked): holds for C2's scenes; C5 and C3 add recordings. Open.
- D6 (in `npm test`, within the per-test budget, no process): C1. Holds, and each new recording must keep it.
- D7 (`npm run verify -- --changed` passes): each cluster. Open.

- C1 (D1, D2, D6): landable. Done: the format, the recorder, the replay, the page.
- C2 (D3, D5): landable. Done: 43 scenes, the restart mid-phase marked as a fault.
- C5 (D3, D5): landable. The scenes left.
- C3 (D4, D5): landable. Real runs from the store.
- C4 (D1, D3, D7): landable. The page's two sections and the landing.

## Done items that hold

- D2: `scripts/lib/run-replay.test.ts`, "names the first act that differs"
- D6: the same file, 49 tests in about 3 s with no process; a test file may take 5 s, so split the file by folder if C5 and C3 bring it near that

## Closed files

- `scripts/lib/run-recording-schema.ts`
- `scripts/record-runs.ts`
- `AGENTS.md`

## Clusters left

1. C5 (D3, D5): `scripts/lib/run-recording-scenes.ts`, `scripts/lib/run-recordings/scenes/`. Scenes to add, with the test that stages each:
   - refill with its audit, and a restart in the audit: `scripts/run-queue-standing.test.ts` and `scripts/lib/git-scenes/run-queue-standing.ts` (`putStanding`, `REFILL_STORY`)
   - cut; cut now with and without a commit for the landable cluster; abort; abort with the retro: `scripts/run-queue-cut.test.ts`, `scripts/run-queue-stop-now.test.ts`
   - a story taken up into the cloud: `scripts/lib/run-queue-cloud-fill.test.ts` (`cloudCap`)
   - the driver session gone: before a phase, and during one: `scripts/run-queue-driver.test.ts` (`transport: "session"`, `driverQuiet`, `driverGone`)
   - stops: no `effort`, `npm ci` fails (`scripts/lib/run-queue-npm-ci.test.ts`), dirty run worktree, dirty main checkout, the run merger's result does not parse, a failed usage reading, an abort that can't be carried out, a cut now that fails the gate, two story stops in a row stopping the runner
   - parks: a `PARKED` report with only a `- Blocked:` line, `haltOnPark`, a refused rebase at the take-up of an answered park, an epic's park
   - `stories` counted down, `stopAt`, `stopAfter`, `forceNext`, `focusEpic`; `parallel` lowered, with and without `now`; an automatic reload; a raised store version
   - restarts while a story waits in its slot, in the handoff's fix and after a park
2. C3 (D4, D5): `scripts/lib/run-recording-real.ts`, `scripts/record-runs.ts`, `scripts/lib/run-replay.test.ts`, `scripts/lib/run-recordings/real/`.
3. C4 (D1, D3, D7): `docs/meta/run-recordings.md` (`#scenes`, `#real-runs`), then the landing.

## Open files

- `scripts/lib/run-recording-scenes.ts`: C5's scenes go into `RUN_SCENES`.
- `scripts/lib/run-replay.test.ts`: C3's test that a real recording holds nothing private.
- `docs/meta/run-recordings.md`: `#real-runs` says only where they come from, and `#scenes` lacks the list of what no scene covers.

## Facts

- `type RunScene = { shows: string; ids?: string[]; opts?: WorldOptions; set?: (w: World) => void; play?: (r: Recorder) => Promise<unknown> }`; with no `play`, `runToIdle(r, { resume?, ceiling? })` runs. In the same file: `does(kind, ...words)` picks an act, `dies(where, at, set?)` makes a restart scene, `stops(shows, set)` a stop that `set`'s returned function mends before a `--resume`, `mainMoves`, `movesAfterPhase1`, `movesBeforeMerge`, `mergerSays`, `failing`.
- `Recorder` (`scripts/lib/run-recorder.ts`): `launch`, `command` (as the user), `files(write)`, `signal`, `time(at)`, `dieAt(at)`, `reached(at)`, `poll("slots" | "marks")`. Seeding the store behind its back (`w.limits = …`, `seedState`, `putStory`) is seen only before the recording starts, in `set`: during `play` send a command.
- `replayRun(recording, { fixed? }): Promise<Difference | null>`, `differenceLine(name, difference)`; `linesOf(recording, fixed)`.
- Record with `npm run record-runs -- NAME…` or `-- --all`; `--all` keeps the two files that mark a fault, `restart-phase` and `restart-phase-2`. Naming one of them records it again and drops its mark.
- A scene that records but replays with a difference has so far meant an answer given before the runner was at rest. The recorder now gives one answer at a time.
- `scripts/lib/main-commit-scan.test.ts` reads the strings of the scenes file: write no `"commit"` or `"add"` there. Made-up project files end in `.txt`, since a test refuses a `.ts` name in a recording.
- C3's plan: read one story's events from the store (`storeFor(root).events({ kind: "story", id })`), derive a scene from them (outcomes from `phase-ended` and `parked`, main's moves from `rebase before phase N` and a repeated `rebase` step, a verify from the `verify` step, times and usage readings from the entries), record it through the world, and refuse to write it unless its `record` acts match the store's in kind and order. Header `from: "store"`, with `left_out`. Replace decision texts, reasons, session ids, commit ids and costs.
- Real runs to choose from, by `npm run backlog -- state-log <id>`: parked `claims-intermediate-first`, stopped and resumed `runner-pause-now` and `prose-in-step-judge-intermediate-1`, refill `hygiene-refill-2026-12-25`, conflict at the merge `summaries-owned-text` (check its run merger's result file in the main checkout's `tmp/logs/queue/` first; the match is by the file's name only). They ran on older code, so a run whose acts today's runner no longer takes is passed over for a newer one.

## Decisions settled

- The shape of a line (autonomous): an **event** is what the runner met, an **act** what it did, one JSON object a line, after a header line and the start (settings, records, files). Acts are compared whole, but for `call` and a measured time.
- Git (autonomous): git's writes are acts, by their arguments. Its answers to questions are events, written only when an answer changes, so a runner may ask in another order.
- Files (autonomous): what an agent, a check or the user wrote is part of its event, as path and text, since the runner's real input is those files.
- A known fault (autonomous): a line before the acts holds why and the lines a fixed runner would give, and the replay runs either way. For a restart mid-phase the marked line starts the phase with `rest` and `ended`, as `stops.md#an-ended-phase` treats a phase with no report; `runner-state-table` may settle it otherwise.
- Prompts and log wording are never acts (autonomous).
