# Runner: stop at a time, stop after a story

**Status:** READY, 2026-12-08, planned by the run queue.

**Story:** `runner-stop-at-time-and-story.md`

**Related:** [queues.md](../../meta/procedures/queues.md), [code-layout.md](../../meta/code-layout.md), `scripts/run-queue.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/runner-lock.ts`, `scripts/runner-ui.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

Two phases. Phase 1 lays the data: the two run keys and their parser, the launch flags and the launch-time clearing, a DOM-free helper module that resolves a time of day and decides when a stop holds, the lock's record of a fired mark, and the docs written to the story's design. Phase 2 wires it: the loop's start check, the runner UI (time picker, **Stop after** buttons, status rows) and the `--status` lines. Each unit writes the tests for what it builds (`runner-stop-at-time-and-story.md#definition-of-done`). At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story is runner tooling only (design authority *none*). No unit touches `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/` or `src/realize/`, and none adds a doc example, so there is no style tail, no recall check (paused) and no round-trip check.

### Fixed for every unit

Where the code stands today (checked 2026-12-08).

- **Settings** (`scripts/lib/run-queue-settings.ts`, 297 lines): `STOP_WHENS` 15 (`now`, `after-story`, `clear`), `RunLimits` 46 (`ceiling`, `stories`, `reload`, `skipRetro`), `RunnerSettings` 64, `runKeys` 76, `NO_RUN_KEYS` 82, `stopLimits` 95–99, `countedMerge` 102, `parseSettings` 146–172 (returns the settings or a message string; `stories` refusal at 166), `formatSettings` 175 (writes every known key), `LaunchFlags` 180, `launchSettings` 189–202 (line 200 sets a `stories` of `0` to `null` unless `reloaded`), `writeAtomic` 205–210, `readSettings` 213, `askRunner` 222–229, `settingsStatusLines` 232–239, `writeSettings` 242, `setRunKeys` 252–264 (absent key keeps the file's value, `null` clears), `setStandingKeys` 270–280, `limitsLine` 286–290 (`stories N left`, `, retro skipped`, `, reload asked`).
- **CLI** (`scripts/lib/run-queue-args.ts`, 77 lines): `logStamp` 9–23 (`2026-12-05 10:34 ET`, local zone), `QueueArgs` 25–36, `parseArgs` 39–77, `--stop` 45–50 (looks ahead for a `STOP_WHENS` word), value flags 53–72 (`argv[++i]`, a check, a throw with `USAGE`). `scripts/run-queue.ts` (1470 lines, ceiling 1500): `main()` from 1328, `parseArgs` 1332, `--status` 1340–1345, stop and reload 1346–1354 (`askStop(REPO_ROOT, args.when ?? "now")` 1347), `LaunchFlags` 1355, `launchRefusal` 1356, `launchSettings` 1365, the `stories 0` launch log 1427, `writeSettings` 1432. The reload marker is `QUEUE_RELOAD_ENV` (`RUN_QUEUE_RELOADED`, `scripts/lib/runner-lock.ts` 49), read at `run-queue.ts` 1339.
- **Lock** (`scripts/lib/runner-lock.ts`, 345 lines): `RunnerLock` 21 (zod schema, `merged` 34, `stories` 35), `USAGE` 167–169, `readLockChecked` 176, `readLock` 199, `lockText` 205, `writeLock` 216, `HeldLock` 225–240 (`merged`, `stories`, `step`, `staleCode`, `handOver`), `takeLock` 247 (a reload's child keeps the start and merged ids), `launchRefusal` 294–307, `askStop` 312–333 (only while the runner runs).
- **The loop** (`scripts/run-queue.ts`): `QueueDeps.now()` 152; `carried(status, stop)` 258–272; `refreshLimits` 529–532 / `readLimits` 535–551; `run()` 698–745 (calls `fill()` at 704 while `exit` is null; the graceful ends at 733–737 give `exit ??= 0`); `fill()` 755–806: the busy branch 758–764 (holds while `stories <= busy`, a reload or `reloadAfter`; `logHold` 812 with text from `heldReason`, `scripts/lib/run-queue-slots.ts` 296), the pick 767–769 (`pickNext` 852–886: a carried story first 868–870, a settled parked one under `--resume` 874–875, else `next()` 876, which also returns a refill), the no-busy branch 770–786 (`stories === 0` ends with 0 and `…; <id> is next` 774–777), a stopped pick 787–803, `start(id, resumed, unblocked)` 804 / 823–838. `checkStop` 1193–1213 and `stop(id, reason, parked)` 1155–1181 (a park throws `SlotEnd("parked")` and `run()` goes on, 726–729; a recorded stop exits 3). A carryover is written by `accept()` (`scripts/lib/run-queue-planning.ts` 413–432) with `after: [parent]` and goes first among ties once the parent is done.
- **Status:** `--status` prints `statusLines` (`scripts/lib/run-queue-status.ts`), `settingsStatusLines` and `runnerLine(runnerStatus(root))` (`scripts/lib/runner-status.ts`, 316 lines: `RunnerStatus` 66, `runnerStatus` 102, `runnerLine` 212–217, `lockLine` 236–243). `RunnerStatus` carries `settings` and `stories` (the slot ids).
- **Runner UI:** `scripts/runner-ui.ts` (498 lines): `STORY_ID` 51, `ACTIONS` 53, `control()` 127–157, `stop` 131–138, `settings()` 165–182 (`setRunKeys` 172), `skipRetro()` 214–237 (the per-story route to copy). `scripts/runner-ui/index.html`: the settings form 20–25, stop buttons 27–28. `scripts/runner-ui/page.ts` (1033 lines): `renderStatus` 306–320, `storyCard` 395– (badges into `.slot-head` 399), `storyMarks` 554, `skipRetroToggle` 563–582, the backlog row's id cell 653 (`storyIdCell` 732), `renderStoryActions` 808–815, `settingsInputs` 932–937, `press` 943, `renderControls` 947–957, `applySettings` 969–975, the stop buttons 990–995. `scripts/runner-ui/settings-form.ts` (87 lines): `SETTINGS_FIELDS` 11, `settingsBody` 24, `refreshedInputs` 66, `stopPressed` 79, `stopWhen` 85. `scripts/runner-ui/story-marks.ts` (26 lines). The backlog JSON leaves `done` stories out, so every backlog row is a story not `done`. The page bundles `page.ts` with esbuild, so what it imports must use no Node API. Tests: `scripts/runner-ui.test.ts` (654 lines): the server at 109– (settings 194–244, stop 265–282, skip-retro 307), the DOM-free helpers at 481–.
- **Tests:** the loop's harness is `scripts/lib/run-queue-world.ts` (319 lines): `world(ids, opts)` 138, `limitsOf` 128, `w.limits` (the settings text), `w.afterPhase`, `w.gate(id, phase)`, `WorldOptions.carryover` (the planner hands back `alpha-rest`, 229–231), `addLone` 317; `scripts/lib/run-queue-stops.test.ts` and `scripts/lib/run-queue-stop-slots.test.ts` show the style. `scripts/run-queue.test.ts` is past the 1500-line ceiling (1547): add no test to it.

The decisions the units build on:

- **The keys.** `RunLimits` gains `stopAt: string | null` (an ISO timestamp with its zone, as `Date.prototype.toISOString` writes it) and `stopAfter: string | null` (a story id, the pattern of `STORY_ID`). `NO_RUN_KEYS` sets both `null`; `formatSettings` writes both; `parseSettings` refuses `stopAt must be null or an ISO timestamp, such as 2026-12-08T18:00:00.000Z` and `stopAfter must be null or a story id`. `setRunKeys` takes both. `limitsLine` adds `, stop at <logStamp>` and `, stop after <id>` while each is set.
- **The launch** (`runner-stop-at-time-and-story.md#stop-at-a-time`, `#stop-after-a-story`): a `--ceiling` or `--stories` launch replaces `ceiling`, `stories` and `skipRetro` as today but keeps `stopAt` and `stopAfter` from the file ([Open decisions](#open-decisions) 1). After `launchSettings`, a launch other than a reload's clears a `stopAt` at or before now, and a `stopAfter` whose story is `done`; any launch, a reload's included, clears a `stopAfter` that names no story file (deleted). Each clearing is logged, as the `stories 0` line at 1427 is. `--stop-at HH:MM` sets `stopAt` to the next moment that time of day comes round in the machine's local time, after the clearing.
- **`--stop`.** `--stop after-story` with no id lowers `stories` as today. `--stop after-story <id>` writes `stopAfter` (through `setRunKeys`, whether or not the runner is running), leaves `stories` alone, and refuses an id with no open story (`run-queue: no open story <id>`). `--stop clear` sets `stories` to `null` and `stopAfter` to `null`; it leaves `stopAt`. `--stop now` is unchanged.
- **The helper module**, new `scripts/lib/runner-stops.ts`, DOM-free and with no Node import (the page bundles it):
  - `nextTimeOfDay(hhmm: string, now: Date): Date | null`: the next moment the local time of day `HH:MM` comes round after `now` (today when it is still ahead, else tomorrow; equal to now counts as tomorrow); `null` for a malformed time.
  - `stopAtLabel(iso: string, now: Date): string`: `today 18:00`, `tomorrow 07:30`, or the date and time when neither (a hand-edited key), local time.
  - `startHold(limits, { now, underWay: string[], fired: string | null }): { hold: string | null; fires: string | null }`: whether a new story may start. `hold` is a reason line when `stopAt` is at or before `now` (`stop at <iso> passed`), or when `stopAfter` is set and is in `underWay` or equals `fired` (`stop after <id>`); `null` otherwise. `fires` is the `stopAfter` id when it is in `underWay` (so the caller records it), else `null`.
  - `stopNotes(settings, { running: boolean, underWay: string[], fired: string | null, now: Date, stamp: (iso: string) => string }): string[]`: the status words. While `stopAt` is set: `stop at <stamp>`, or, once passed with the runner running, `stopping at <stamp>`. While `stopAfter` is set: `stopping after <id>` when it is under way or fired, `stop after <id> (waiting)` while the runner runs and it is not, `stop after <id>` otherwise. The CLI passes `logStamp`, the page `stopAtLabel`.
- **The lock.** `RunnerLock` gains `stopAfter: string | null`, its own line `stop-after <id>` in `lockText`, parsed by `readLockChecked`; `HeldLock` gains `stopAfter(id: string | null)`; a reload's child keeps it, as it keeps the merged ids. `RunnerStatus` gains `stopAfterFired: string | null` from the lock.
- **The start check** (phase 2). A **start** is a pick that is not taken up: a story is taken up when `carried(status, stop)` holds for it, or it is a parked story `--resume` takes up; everything else from `next()`, a refill included, is a start. At each pick `fill()` reads the settings (`refreshLimits`), clears a `stopAfter` that names no story file (logged), and asks `startHold` with the slot ids and the fired id. When `fires` names the marked story, the runner records it (`HeldLock.stopAfter`, kept in memory too) and logs `run-queue: <id> is under way; stop after <id>: no new story starts`. When `hold` is set and the pick is a start: with slots busy it starts nothing (logged once through `logHold`); with none busy it exits 0, logging `run-queue: <hold>; <next id> is next`, and, for a fired `stopAfter`, first clears `stopAfter` in the settings file (through `setRunKeys`) and logs that. A taken-up story starts whatever the hold. `checkStop` is not touched: neither stop ends a slot at a step boundary.

### Phases

- **Phase 1, the keys, the flags and the docs.** Units: A1, A2, D1. Then the steps in [after each merge](#after-each-merge).
  - Ownership: A1 holds the settings, the CLI, the launch in `run-queue.ts` and the new helper module; A2 holds the lock and `runner-status.ts`; D1 holds `queues.md` and `README.md`. They share no file.
  - A2 adds a lock line and a status field that read nothing of A1's types; D1 writes from the story and the decisions above, not from A1's diff.
  - The phase ends here because every phase-2 unit compiles against A1's keys and helper module and A2's lock field.
  - `brief` warns `split` on A1 and A2. They stand: A1's keys, flags and helper module are one interface that each of its files reads, and no part of it tests without the rest; A2's lock field and the status field that reads it are a few lines each, and a unit apiece would cost two cold starts for one small change.
- **Phase 2, the loop, the page and `--status`.** Units: L1, U1, S1. Then the steps in [after each merge](#after-each-merge), then [the Definition of Done](#the-definition-of-done).
  - Ownership: L1 holds the loop (`run-queue.ts`, its deps and the test world) and a new loop test file; U1 holds the runner UI's files and `scripts/runner-ui.test.ts`; S1 holds `runner-status.ts` and its test. They share no file.
  - Each reads only phase 1's merged keys, helpers and lock field: U1 and S1 call `stopNotes`, and the fired id they show is the lock's, which L1 writes through the `HeldLock.stopAfter` that A2 added.
  - `brief` warns `split` on L1 and U1. They stand: L1's items change one control flow (`fill()` and the pick) and the tests that pin it, and its other files only carry a deps member to it; U1's files are one page (its markup, script, DOM-free helpers, styles and server route) and its tests, and each item needs the others to show anything.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, and the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**A1 The run keys, the flags, the launch and the helper module** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*, *The settings file*, for today's behavior); `docs/meta/code-layout.md` (*Splitting a file*, only if `scripts/run-queue.ts` would pass 1500 lines).
(1) New `scripts/lib/runner-stops.ts` with `nextTimeOfDay`, `stopAtLabel`, `startHold` and `stopNotes` exactly as [fixed for every unit](#fixed-for-every-unit) gives them, and no Node import. Its tests in new `scripts/lib/runner-stops.test.ts`: a time later today, a time already past (tomorrow), the time equal to now, a malformed time, the label for today and tomorrow, `startHold` for a future and a passed `stopAt`, a `stopAfter` not under way, under way (fires), and fired; `stopNotes` for each case. Build every `Date` from local fields (`new Date(2026, 11, 8, 17, 0)`), so the tests pass in any time zone.
(2) The keys (`runner-stop-at-time-and-story.md#shared-rules`): `stopAt` and `stopAfter` in `RunLimits`, `NO_RUN_KEYS`, `runKeys`, `parseSettings` (the refusals in the decisions), `formatSettings`, `setRunKeys`, `limitsLine`; `stopLimits(…, "clear")` also sets `stopAfter` to `null`. Update the doc comments.
(3) The launch: keep both keys across a `--ceiling` or `--stories` launch; add a pure `clearedStops(limits, { now, reloaded, storyStatus: (id) => "done" | "open" | "missing" }): { limits; notes: string[] }` beside `launchSettings` that applies the launch clearing in the decisions, and call it in `main()` after `launchSettings`, logging each note (the story's status comes from the loaded backlog). `--stop-at HH:MM` in `parseArgs` (`QueueArgs.stopAt`, the `HH:MM` text, refused when malformed with `--stop-at takes HH:MM, not X`), resolved in `main()` with `nextTimeOfDay(args.stopAt, new Date())` after the clearing. `--stop after-story <id>`: `parseArgs` takes a word after `after-story` that does not start with `--` as `QueueArgs.stopAfter`; `main()` writes it as the decisions say. Put that write and its refusal in a function in `run-queue-settings.ts` (`markStopAfter(root, id, open: boolean)`) so `main()` grows by a few lines only.
(4) Tests in `scripts/lib/run-queue-settings.test.ts`: the parser refuses a bad `stopAt` (not a string, no zone, not a date) and a bad `stopAfter` (a number, a path), and round-trips good ones; `clearedStops` clears a passed `stopAt` and keeps it on a reload, keeps a future one, clears a `stopAfter` on a `done` story (not on a reload) and on a missing one (also on a reload); `--stories 2` keeps both keys; `--stop clear` clears `stopAfter` and keeps `stopAt`; `markStopAfter` writes the key and refuses a story that is not open. In `scripts/lib/run-queue-args.test.ts`: `--stop-at 07:30`, `--stop-at 7h` refused, `--stop after-story x`, `--stop after-story` alone.
Run `npm test -- scripts/lib/runner-stops.test.ts scripts/lib/run-queue-settings.test.ts scripts/lib/run-queue-args.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/runner-stops.ts`, `scripts/lib/runner-stops.test.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-args.ts`, `scripts/lib/run-queue-args.test.ts`, `scripts/run-queue.ts`.

**A2 The lock's fired mark and its status field** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*, the lock's description).
(1) As the decisions' *The lock* bullet gives it: `RunnerLock.stopAfter` with its `stop-after <id>` line in `lockText` and `readLockChecked` (a lock with no such line reads `null`), `HeldLock.stopAfter(id)` writing it, and `takeLock` keeping it for a reload's child as it keeps the merged ids. Update the lock's doc comment at the top of the file (13–17) and `USAGE` 167–169 for `--stop-at HH:MM` and `--stop [now|after-story [<id>]|clear]`.
(2) `RunnerStatus.stopAfterFired` in `scripts/lib/runner-status.ts`, read from the lock (`null` with no runner). Change no status line: S1 does that in phase 2.
(3) Tests: in `scripts/lib/runner-lock.test.ts`, the line round-trips, a lock without it reads `null`, a reload's lock keeps it and a fresh launch's does not; in `scripts/lib/runner-status.test.ts`, `runnerStatus` carries it.
Run `npm test -- scripts/lib/runner-lock.test.ts scripts/lib/runner-status.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/runner-lock.ts`, `scripts/lib/runner-lock.test.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`.

**D1 The docs: queues.md and the README** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/procedures/queues.md` (the sections below); `docs/meta/doc-style.md` for wording.
(1) Edit `docs/meta/procedures/queues.md` as `runner-stop-at-time-and-story.md#docs` lists, to the design of `runner-stop-at-time-and-story.md#shared-rules`, `runner-stop-at-time-and-story.md#stop-at-a-time` and `runner-stop-at-time-and-story.md#stop-after-a-story` and the decisions in [fixed for every unit](#fixed-for-every-unit) and [Open decisions](#open-decisions): *The settings file*'s example block and its run keys (`stopAt`, `stopAfter`: what each holds, when the runner reads them, the launch clearing, that a `--ceiling` or `--stories` launch keeps them, and that the runner itself clears a fired `stopAfter`, added to the closing paragraph's list of who writes the file); *Starting, stopping, resuming*: the launch line and a `--stop-at HH:MM` bullet, the **Graceful stop** bullet (`after-story <id>`, `clear` clearing the mark, the two new stops, what counts as starting a story), the `--status` bullet; the runner UI paragraph (the time picker and its resolved label, the **Stop after** button in the backlog row and on the slot card with its pressed state, the status rows `stop at` / `stopping at` and `stop after` / `waiting` / `stopping after`, and that pressing a pressed **Stop now** sends `clear`, which also clears the mark). Read *The loop* and *Stops* for a sentence the new stops change (a park of the marked story, a recorded stop of it) and fix it there. Keep line numbers out of the prose.
(2) `README.md` 16: add the two new stops to the `--stop` line's comment or a line of their own, in the file's style.
Run `npm run verify -- --changed`.
**May edit:** `docs/meta/procedures/queues.md`, `README.md`.

**L1 The loop's start check** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*The loop*, *Stops*, *The settings file*); `docs/meta/code-layout.md` (*Splitting a file*: `scripts/run-queue.ts` must stay under 1500 lines).
(1) The start check exactly as the decisions' *The start check* bullet gives it, in `fill()`, with `startHold` from `scripts/lib/runner-stops.ts` and the clock from `this.deps.now()`. `pickNext` (or `fill`) tells a start from a take-up. Hold the fired id in memory and in the lock (`HeldLock.stopAfter` through a new `QueueDeps` member wired in `main()`, faked in the world), and read it back from the lock at a reload's start. A park of the marked story ends its slot as a park does today; since its id is fired, no story starts after it and the run exits 0 once the other slots end. A recorded stop of it exits 3 as any recorded stop does and leaves `stopAfter` set ([Open decisions](#open-decisions) 2). Keep `checkStop` as it is. Put the hold logic in helpers outside `run-queue.ts` (in `scripts/lib/runner-stops.ts` or `scripts/lib/run-queue-slots.ts`) so `run-queue.ts` stays under 1500 lines; when it still would pass, move a method out first with `npm run move-decl -- --method`, as `code-layout.md` says.
(2) Update `run-queue.ts`'s header comment (usage 7–8, the graceful stop near 57) and the doc comments of `fill` and `pickNext`.
(3) Tests in new `scripts/lib/run-queue-stop-later.test.ts` (import `world`, `limitsOf` from `./run-queue-world.ts` and `QueueRun` from `../run-queue.ts`, as `run-queue-stops.test.ts` does), each `runner-stop-at-time-and-story.md#definition-of-done` loop bullet: a `stopAt` that passes while a story is under way (move `w.deps.now` past it from `w.afterPhase`): the story finishes and merges, no new story starts, exit 0, no stop recorded; with `parallel` 2, `stopAfter` on one story holds the other slot's next start once the marked story is under way, both finish, exit 0, and `stopAfter` is `null` in `w.limits`; a mark on a story not ready keeps the run going and stays set; a park of the marked story (a BLOCKED phase) ends the run with exit 0 once the other slot ends; a carryover from the marked story's planner (`WorldOptions.carryover`) is not run; a mark on a story already under way stops new starts; a `stopAfter` naming no story is cleared at the next pick; a carried (`running`, no slot) story is still taken up under a passed `stopAt`; a refill counts as a start. Add a hook to `scripts/lib/run-queue-world.ts` only where none reaches a case, keeping its fields' behavior.
Run `npm test -- scripts/lib/run-queue-stop-later.test.ts scripts/lib/run-queue-stops.test.ts scripts/lib/run-queue-stop-slots.test.ts scripts/run-queue-parallel.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/run-queue.ts`, `scripts/lib/run-queue-deps.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/runner-stops.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/run-queue-stop-later.test.ts`.

**U1 The runner UI: the time picker, the Stop after button and the status rows** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*, the runner UI paragraph).
(1) The time picker (`runner-stop-at-time-and-story.md#stop-at-a-time`): a `<input type="time" id="stop-at">` in the settings form of `index.html`, with a label beside it showing `stopAtLabel` of the file's `stopAt` (empty while unset). A change resolves the value with `nextTimeOfDay(value, new Date())` in the browser, posts `{ stopAt: <iso> }` to `settings` (a cleared picker posts `null`); `SETTINGS_FIELDS`, `settingsBody` and `refreshedInputs` in `settings-form.ts` gain `stopAt` (the input shows the local `HH:MM` of the key). `runner-ui.ts`'s `settings()` passes `stopAt` to `setRunKeys`, which refuses a bad one with the parser's message.
(2) The **Stop after** button (`runner-stop-at-time-and-story.md#stop-after-a-story`): in each backlog row's id cell (beside the no-retro box), on each slot card's head, and in the story viewer's actions, for a story not `done`; `aria-pressed` true while the file's `stopAfter` is that id. A press posts `{ name, on }` to a new `stop-after` route in `ACTIONS`: `on` true writes `stopAfter` = name (moving the mark), `on` false clears it only when it names that story; it refuses a name that fails `STORY_ID` or names no open story in the backlog, and writes through `setRunKeys`. Put the pressed-state and body logic in a DOM-free helper in `story-marks.ts` (`stopAfterPressed(id, settings)`, `stopAfterBody(id, pressed)`), and style the pressed button as the stop buttons are.
(3) The status rows: `renderStatus` shows a row per line of `stopNotes(status.settings, { running, underWay: status.stories, fired: status.stopAfterFired, now: new Date(), stamp: (iso) => stopAtLabel(iso, new Date()) })`, labelled `stop`.
(4) Tests in `scripts/runner-ui.test.ts`: the `settings` route writes and clears `stopAt` and refuses a bad one; the `stop-after` route sets the mark, moves it to another story, clears it on the marked story, ignores a clear for a story not marked, refuses an unknown or `done` story; `stopAfterPressed`, `stopAfterBody`, and `settingsBody` / `refreshedInputs` for `stopAt`.
Run `npm test -- scripts/runner-ui.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/settings-form.ts`, `scripts/runner-ui/story-marks.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui/style.css`, `scripts/runner-ui.test.ts`.

**S1 The `--status` stop lines** (phase 2).
Agent `worker`, `model: sonnet`, effort `medium`. Procedure: `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*, the `--status` bullet).
(1) `runnerLine` in `scripts/lib/runner-status.ts` prints, after the lock line, one line per `stopNotes(settings, { running, underWay: stories, fired: stopAfterFired, now: new Date(), stamp: logStamp })` while the runner runs or a key is set (`--status` already shows the keys on its `limits:` line through `limitsLine`; these lines add the stopping and waiting words). Keep the clock injectable for the tests.
(2) Tests in `scripts/lib/runner-status.test.ts`: a future `stopAt`, a passed one with the runner running (`stopping at`), a `stopAfter` waiting, under way and fired, none set (no line).
Run `npm test -- scripts/lib/runner-status.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`.

### After each merge

1. `npm run test-doc-reads -- --write` for any new test file that `npm run test-doc-reads` lists as reading a doc.
2. The full `npm run verify` against the phase's baseline. It runs the tests, so run no separate `npm test`.
3. Phase 2 only: reread the `queues.md` lines D1 wrote against what phase 2 settled (the log and status words, the route name, any decision logged), and fix what drifted, as one commit.

### The Definition of Done

At the end of phase 2, the story's Definition of Done (`runner-stop-at-time-and-story.md#definition-of-done`): the tests its first bullet lists are in `scripts/lib/runner-stops.test.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-args.test.ts`, `scripts/lib/run-queue-stop-later.test.ts` and `scripts/runner-ui.test.ts`, and `npm run verify -- --since origin/main` passes.

### Rule digest (pasted into every brief)

> - The design is the story's (`runner-stop-at-time-and-story.md`); the names, shapes and rules in the plan's [fixed for every unit](#fixed-for-every-unit) list are settled. Neither new stop ends a slot at a step boundary: `checkStop` and the `stories` key keep their behavior.
> - `scripts/lib/runner-stops.ts` is bundled into the runner UI's page: it imports no Node module.
> - A unit that needs to change a file beyond its **May edit** list stops and reports.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names. Never read `scripts/run-queue.ts`, `scripts/run-queue.test.ts` or `scripts/runner-ui/page.ts` whole.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`).
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for each test file you wrote or changed (files, never a directory); never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports added or changed, with their signatures), **expected errors** (each with what clears it), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- **Each unit:** its scoped check, `npm run verify -- --changed`, and the test files its items name, before its commit.
- **After each phase's merge:** the steps in [after each merge](#after-each-merge); in phase 2, then [the Definition of Done](#the-definition-of-done).

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. A unit that changes nothing makes no commit.

- **Phase 1:** about five: A1, A2, D1, the test-doc-reads record if any, the consolidation.
- **Phase 2:** about six: L1, U1, S1, the test-doc-reads record if any, the `queues.md` touch-up, the consolidation (the plan's removal when it lands).

Messages start `runner-stop-at-time-and-story A1:` and so on (`runner-stop-at-time-and-story phase 1:` for a consolidation), then the co-author line. The story asks for `queues.md` in the same change as the code: D1's commit lands with the code in the run's one merge into `main`.

## Open decisions

1. **A `--ceiling` or `--stories` launch and the two new keys.**
   - Either flag replaces all the run keys today, so a launch with one would wipe a `stopAfter` the user set from the page while the runner was stopped, which the story clears only when it fires, its story is deleted, or a launch finds it `done`.
   - **Recommendation:** both flags keep `stopAt` and `stopAfter` from the file; the launch clearing rules alone remove them. D1 says so in *The settings file*.
   - Class: autonomous.
2. **A recorded stop of the marked story.**
   - The story says it stops the runner as any stop does, but not whether the mark clears.
   - **Recommendation:** the mark stays, since it has not fired: after `--resume` the marked story is taken up again, and once it finishes the runner stops as the mark asks.
   - Class: autonomous.
3. **A marked story in the cloud.**
   - A story run in the cloud is never in one of the runner's slots.
   - **Recommendation:** only the runner's own slots count as under way, so the mark waits (`stop after <id> (waiting)`) and the local runner keeps going; it clears at a launch once the story is `done`. D1 notes it in one clause.
   - Class: autonomous.
