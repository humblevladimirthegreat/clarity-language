# runner-idle-and-pause: handoff

**Status:** IN PROGRESS (2026-12-19, phase 2 done: C5, C7; phase 1 did C1, C2, C3, C4)
**Landable cut:** none (C1 drops the 0-stories row from the runner card until C6 shows `idleLine`, and C2 to C5 and C7 wait on C8)

Story: `runner-idle-and-pause.md`. Design authority: the story's `## The design`; decision 1 is the user's (a): the ceiling check and a failed usage reading idle the story in its slot.

Forecast: 4 phases at phase 1 (size 3). Phase 2 left C6 for want of context (about 100k with its tests, 95k left), so now: P3: C6. P4: C8, the core (split at the driver seam into C8a and C8b over P4 and P5 if it will not fit). Then C9 and the landing. phaseCap is 8.

## Work map

- D1 (`parallel` takes 0: schema, `--parallel`, `backlog next`, runner UI control, refusal message; settings test): C2, holds.
- D2 (at `parallel 0` no story starts and the runner stays alive; parallel test): C8, open.
- D3 (lowering to 0: slots given up before the next fresh phase; a story past its phases keeps its slot through its merge): C8, open.
- D4 (raising from 0 carries the idle stories on first, within `PARALLEL_POLL_MS`): C8, open.
- D5 (`next`, `next --count`, `next --slots`, `next --explain`, the runner UI's next card say nothing starts at `parallel 0`): C5 built the CLI views with their test; C6 (the UI card), open.
- D6 (the `parallel` verdict: no lowering advice at 0, the samples with no story under way as their own line): C1 built it in `parallel-advice.ts` with its tests; C6 shows `idleLine` in `--status` and the runner card, open.
- D7 (room = `parallel` minus slots minus claims, in the runner and every view; tests in `backlog-queue.test.ts` and `run-queue-parallel.test.ts`): C5 built the views with the `backlog-queue.test.ts` test; C8 (the runner's `fill`, the `run-queue-parallel.test.ts` test), open.
- D8 (a claim leaving no room ends nothing; `run-story --session` prints the one line): C5 built the line with its test; C8 (the runner keeps every slot beside such a claim, with its test), open.
- D9 (a lowered `parallel` owes slots; a claim released lowers it; a later claim adds nothing): C8, open.
- D10 (each *exits* row of the idle table exits, at once when the slots are empty): C8, open.
- D11 (each *idles* row idles; a story ready while idle starts within a poll): C8, open.
- D12 (a pending reload and a raised store version acted on at once while idle): C8, open.
- D13 (`--status` and the runner card name the idle reason; the log says it once per change): C6 (status, card), C8 (the log, writing the reason), open.
- D14 (a start, a resume and a reload under `session` neither wait for nor need a heartbeat): C8, open.
- D15 (the driver check before each agent launch, not before a phase's rebase): C8, open.
- D16 (no driver at a launch: the story waits in its slot, nothing recorded, `--status` shows `waiting for the driver session`, the launch goes out once a heartbeat appears): C6 (status), C8 (the wait), open.
- D17 (a launch given up on the driver's side: no runner stop, wait for a driver, rerun a phase owner or fix as a rest with its worktree kept, any other agent from its start, the breaker does not count it): C8, open.
- D18 (`launch-driver wait` prints each line of the driver's table, keeps and resets the idle-wait count, returns early 2 minutes after a seen runner is gone but not during a reload's restart): C3, holds.
- D19 (after a phase ends partway: worktrees keep their edits, `unit-worktree gc` keeps them, the spend is written marked `interrupted`, no *dirty run worktree* stop): C4 built the gc test, C7 the mark's schema at store version 15; C8 (the rest), open.
- D20 (the ended phase goes on as a `--rest` with no rebase, its prompt naming the ended phase and each unit worktree with branch and state; a test of the prompt): C4 built the prompt and its test; C8 (the launch), open.
- D21 (decision 1 built, a test of each case): C8, open.
- D22 (`conducting.md#resuming` says how an owner takes up an ended phase's unit worktrees): C9, open.
- D23 (`queues.md` sections and `cloud-runs.md#a-session-build-claim` teach the changes): C9, open.

- C1 (D6): not landable (the runner card drops the 0-stories row until C6 shows `idleLine`).
- C2 (D1): not landable (the loop still starts the first story at `parallel 0` until C8).
- C3 (D18): not landable (`queues.md#the-driver-session` still teaches one wait until C9).
- C4 (D19, D20): not landable (`--ended` has no launcher until C8).
- C5 (D5, D7, D8): not landable (the runner's own `fill` counts no claims until C8).
- C6 (D5, D6, D13, D16): not landable (lock lines no runner writes until C8).
- C7 (D19): not landable (a store version raised for a mark no runner writes until C8).
- C8 (D2, D3, D4, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D19, D20, D21): not landable (`queues.md` and `conducting.md` teach the old runner until C9).
- C9 (D22, D23): landable.

## Done items that hold

- D1: C2 (`run-queue-settings.test.ts`, `run-queue-args.test.ts`, `backlog.test.ts`, `runner-ui.test.ts`).
- D18: C3 (`scripts/launch-driver.test.ts`, 14 tests).

## Closed files

- `scripts/lib/parallel-advice.ts`, `scripts/lib/parallel-advice.test.ts` (C1)
- `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-args.ts`, `scripts/lib/run-queue-args.test.ts`, `scripts/lib/backlog-cli.ts`, `scripts/backlog.test.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui/advice-view.ts` (C2)
- `scripts/launch-driver.ts`, `scripts/launch-driver.test.ts` (C3)
- `scripts/conduct.ts`, `scripts/conduct.test.ts`, `scripts/lib/worktree-gc.test.ts`, `scripts/lib/git-scenes/conduct.ts`, `scripts/lib/git-scenes/worktree-gc.ts`, `scripts/lib/git-answers/conduct.json`, `scripts/lib/git-answers/worktree-gc.json` (C4)
- `scripts/lib/backlog-queue.ts`, `scripts/lib/backlog-queue.test.ts`, `scripts/lib/backlog-views.ts`, `scripts/lib/run-story-session.ts`, `scripts/lib/run-story-session.test.ts` (C5)
- `scripts/lib/backlog-schemas.ts`, `scripts/lib/backlog-store-version.json`, `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-store.test.ts`, `scripts/lib/backlog-store-startup.test.ts`, `scripts/lib/run-queue-state.ts` (C7)

## Clusters left

1. **C6** (D5 UI card, D6 display, D13 display, D16 display): `scripts/lib/runner-lock.ts` (`RunnerLock` 14-30, schema 39-53, `lockText` 341-355, `HeldLock` 383-407, `takeLock` 409-474) and its test, `scripts/lib/run-queue-status.ts` (`nextViews` 321-340, `statusLines` 407-448) and its test, `scripts/lib/runner-status.ts` (`AdviceView` 149, `loadOf` 151-167, `RunnerStatus` 83-132, `runnerStatus` 304-406, `runnerLine` 474-502) and `scripts/lib/runner-status.test.ts`, `scripts/lib/runner-api.ts` (the advice schema near 213), `scripts/runner-ui/status-panel.ts` (`adviceRows`), `scripts/runner-ui/cards.ts` (`slotCards` 157-200, `nextCard` 214-236), and `scripts/runner-ui.test.ts` where the card's tests sit. About 100k by `outline --cluster` with its tests whole.
2. **C8, the core** (D2, D3, D4, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D19, D20, D21): `scripts/run-queue.ts` (`Deps` 132-201, `logged` 366-409, `run`/`loop`/`raised`/`fill`/`start`/`pickNext`/`mayStart`/`noneReady` 489-845, `spend` 912-943, `stop` 983-1029, `main` 1260-1404 with `awaitDriver` at 1358-1361), `scripts/lib/run-queue-modes.ts`, `scripts/lib/run-queue-phases.ts` (`runPhases` 53-231: the driver check 95-102, the reading and ceiling 106-113, a given-up launch 146-147, the dirty check 165-176 and 213; `PhaseLaunch` 241-262; `rebaseBeforePhase` 806-831), `scripts/lib/run-queue-slots.ts` (`heldReason` 323-333, `carried` 354-373), `scripts/lib/run-queue-procs.ts` (`AgentRun` 62-65, the session launch 300-332, `PhaseRun` 389-430, and where conduct's flags are built for `--ended`), `scripts/lib/run-queue-world.ts` (the driver fakes 189-195, 337-338, 511-518, 598), `scripts/lib/launch-requests.ts` (runner's side: delete `awaitDriver` 379-399, `DRIVER_WAIT_MS`, and `DRIVER_FIX` once unused), and the tests: `scripts/run-queue-parallel.test.ts`, `scripts/run-queue-driver.test.ts`, `scripts/run-queue-ceiling.test.ts`, `scripts/run-queue-usage.test.ts`, `scripts/run-queue.test.ts`, `scripts/lib/launch-requests.test.ts`, `scripts/lib/run-queue-reload.test.ts`, `scripts/lib/run-queue-version.test.ts`, `scripts/lib/run-queue-resume.test.ts`, and each world test whose run ended in exit 3 with nothing ready (see Facts). About 130k by `outline --cluster` on those ranges before the exit-3 rewrites; if it will not fit one phase, split it at the driver seam: C8a takes every edit of `run-queue.ts`, `run-queue-modes.ts`, `run-queue-slots.ts` and `run-queue-world.ts` (a shared wait-in-slot helper included) with the parallel, run-queue, reload and version tests; C8b takes `run-queue-phases.ts`, `run-queue-procs.ts` and `launch-requests.ts` with the driver, ceiling, usage and resume tests.
3. **C9, docs** (D22, D23): `docs/meta/procedures/queues.md` (`#starting-stopping-resuming` 30-121 with the runner UI 54-103, `#standing-keys` 139-150, `#slots` 260-278, `#the-driver-session` 345-377, `#stops` 400-461, a new `#an-ended-phase`), `docs/meta/procedures/conducting.md#resuming`, `docs/meta/procedures/cloud-runs.md#a-session-build-claim`.

## Open files

- `scripts/runner-ui.test.ts`: C2 changed the settings refusals (223-224) and the advice table at 0 (after 1197); C6 adds the card's tests here if they sit in it.
- `scripts/lib/test-doc-reads.json`: a shared record; each cluster runs `npm run test-doc-reads -- --write FILE…` for the tests it adds or edits.

## Facts

- `transport` is `session` and `phaseCap` 8 in the store's settings at preflight; `contextThreshold` unset (300k).
- C2: `PARALLEL_VALUES` is `[0, 1, 2, 3, 4, 5]` and `Parallel` takes 0; the refusal is `parallel must be 0, 1, 2, 3, 4 or 5, not <json>`, `--parallel wants 0, 1, 2, 3, 4 or 5`, and `backlog next --slots --parallel` `a whole number 0 to 5`. The UI's select offers 0. `adviceLines` (`advice-view.ts`) marks and adds no line at `parallel` 0. No code yet treats 0 apart: `fill` still starts the first story (C8), and C5 made the views say so (below).
- C1: `ParallelAdvice` gains `idleLine: string`, and its `rows` hold only 1 or more stories (the verdict and the failure count still read the 0 row). At `parallel` 0 the verdict is `hold: parallel 0 starts no story, so there is nothing to lower`. `idleLine` reads, for example, `no story under way: 1h 00m in 24h, 17% overloaded (load), 1 memory signal, available memory p10 12.0 GB`, or `no story under way: no time measured in 24h`. C6 shows it: in `runner-status.ts`, add `"idleLine"` to the `Pick<ParallelAdvice, …>` of `AdviceView` (149), take it into `advice` in `loadOf` (164-166), and print it after the parallel line in `runnerLine` (497: `\nparallel: ${status.load.advice.line}\n${status.load.advice.idleLine}`); in `runner-api.ts` add `idleLine: z.string()` beside `heavyLine` (213); in `status-panel.ts` `adviceRows` add an `idle` row after the table's; the `advice` literal of `runner-status.test.ts` (153) gains `idleLine`. At 0, `heavyLine` reads `busy … at 0 stories`, which C6 may reword.
- C3: `launch-driver.ts` exports `driverWait(dir, timeoutMs, env: WaitEnv): Promise<DriverTurn>`, `WaitEnv = { clock: LaunchClock; runner: () => RunnerView; pid?: number }`, `RunnerView = { alive: boolean; stories: readonly string[]; transport: Transport }`, `runnerView(root)`, `DriverTurn` (a `WaitEntry`, or `busy`, `idle` with `wait`, `idle-end`, `gone`, `none`), `turnText(turn, minutes)`, `idleWaits(dir)`, `IDLE_WAITS = 3`, `RUNNER_GONE_MS = 120000`, `IDLE_FILE = "driver-idle.json"` (`{"idleWaits":n}` in `launchesDir`). Its lines: `launch-driver: no request in N min; run wait again`; `…; the runner is idle (wait <n> of 3); run wait again`; `…; the runner has been idle for 3 waits; end the session once no agent you started is running`; `…; the runner is not running; end the session once no agent you started is running`; and on the early return, with no `no request` lead, `launch-driver: the runner is not running; end the session once no agent you started is running`. A runner gone for under 2 minutes at the 50-minute mark extends the wait until it is back or 2 minutes gone, so a wait runs at most about 52 minutes (C9 says so in `#the-driver-session`).
- C4: `conduct --rest --ended` sets `ended: true` on `ConductArgs` (absent without the flag) and is refused without `--rest`. `leftWorktrees(root, name, run = git)` lists the story's unit worktrees (`{ path, branch, changed }`); a git failure there exits 2 before the start line. The prompt adds, after the *User decision* sentence: `The phase ended partway, with no report: the run worktree is as it was left, its uncommitted edits included, and those edits were never checked. Its leaves left these unit worktrees: <path> on unit/<id>.C1, uncommitted changes; … Take up each as it stands, continuing or relaunching that leaf from it, and remove none; conducting.md#resuming has the rule.` (or `Its leaves left no unit worktree.`). C8 passes only `--rest --ended`. For a story under way, `planGc` plans `keep … (story <id> is running)` before it reads the worktree's status.
- `rebaseBeforePhase` already skips a phase's rest (`run-queue-phases.ts` 806-831).
- The *dirty run worktree* stop is `dirtyCheck` in `runPhases` (165-176, called again at 213).
- C7: a `spent` entry takes `interrupted: true` (`stepCostSchema` in `backlog-schemas.ts`, `StepCost.interrupted?: true` in `run-queue-state.ts`); the store is at version 15, its step from 14 (`interruptedMark`) changes nothing, and every git scene that seeds a store was recorded again. C8 writes the mark on a phase owner's or a fix's entry that ended partway. A change to a git scene in C8 is recorded with `npm run record-git -- <module>`, its output committed alone.
- C8: once the runner idles, every world test whose run ended with exit 3 because nothing was ready no longer ends by itself. `run-queue-world.ts` needs a way to end an idle run (as a test signal or `stories` 0 once the runner logs an idle reason), and those tests assert the idle reason and exit 0. `grep -cE "exit, 3|exit === 3|, 3\)|toBe\(3\)|equal\([a-z.]*, 3\)"` over `scripts/run-queue*.test.ts` and `scripts/lib/run-queue-*.test.ts` found them at preflight (`run-queue.test.ts` 16, `run-queue-park.test.ts` 9, `run-queue-cloud.test.ts` 5, `run-queue-slots.test.ts` 4, a few each elsewhere); a park under `haltOnPark`, a runner stop and the cloud mode keep their exit 3.
- The driver's side gives a launch up as `AgentRun.driver` (`run-queue-procs.ts` 62-65) and `PhaseRun.driver` (exit `DRIVER_EXIT`, 389-430); today `logged` (`run-queue.ts` 388-389) and `runPhases` (146-147) turn each into a runner stop.
- `docs/backlog/ideas/agent-created/driver-wait-live-runner.md` asks for part of C3, now built; the landing turns it down or removes it as built by this story.
- C5: `backlog-queue.ts` exports `PARALLEL_ZERO` (`parallel 0 starts no story`), `roomOf(parallel, inSlots: number, claims: readonly Story[]): number` (`parallel - inSlots - claims.length`) and `roomBlock(parallel, inSlots, claims): EmptySlot | null`: `{ kind: "none", result: null, reason }` with reason `PARALLEL_ZERO` at 0, else, once the claims with the stories in slots leave a room of 0 or less, `session builds hold parallel <n> (<ids>)` with no story in a slot or `the stories in slots and the session builds (<ids>) fill parallel <n>`; null while room is left, and with no claim at `parallel` 1 or more. A none pick with `result: null` is a no-room pick. `fillSlots(backlog, ctx, claims)` takes the claims as a required third argument and lists only the busy stories while no room is left. `whenEachEnds` reads the claims from `now.sessionBuilds`: with no story in a slot and no room, its one `now` case is the `roomBlock` pick; with stories in slots and no room, it has no `now` case and each `ends` case is the `roomBlock` pick (or `the other stories still fill every slot`). `forecast` lists no story at `parallel` 0.
- C5's views: `next` with no story in a slot prints `now: none, <reason>`; each case prints `when <id> ends: none, <reason>`; `--count` at 0 ends with `no story is listed: parallel 0 starts no story`; `--slots` prints `session build: <id> (<epic>, <p>, areas <a>), counted against parallel` for each claim and `no free slot: <reason>` when `roomBlock` gives one. `backlog-views.ts` exports `underWayAt(backlog): UnderWay & { all: Story[] }`.
- C5's claim line: `run-story-session.ts` exports `noRoomLine(backlog, id): string | null`, logged after the claim's own line: `run-story: <id>'s claim leaves no room under parallel <n>, so the runner starts no story until there is room again; the stories under way run on: <ids>` when the room is 0 or less with another story in a slot or claimed, else null.
- For C6: `nextViews` (`run-queue-status.ts`) calls `whenEachEnds`, so the runner UI's next card already gets the `roomBlock` pick at `parallel` 0 or with no room; the card must show its `reason` for a none pick whose `result` is null. For C8: the runner's `fill` gives a free slot a story only while `roomOf(parallel, busy.length, claims) > 0`, the claims being `underWayOf(…).sessionBuilds`, and keeps every slot when a claim leaves the room below 0 (D8's runner test).
- Approach check: none called for at phase 1 (no recipe repeated across cases).
- Phase 2 wrote the root-cause idea `optional-record-field-version-raise.md` (C7's no-op upgrade step is the fourth of its kind). Approach check: root-cause idea `optional-record-field-version-raise.md`: kept, no cluster left raises the store version or adds an upgrade step.

## Decisions settled

- **The ended phase's prompt** (autonomous, Code shape): a `conduct` flag, `--ended`, and conduct lists the unit worktrees itself, so the runner passes one flag and the prompt reads the worktrees as they stand at launch. A git failure while listing them exits 2 before the start line.
- **The idle and wait reasons reach `--status`** (autonomous, Code shape): through new runner lock lines written by new `HeldLock` hooks (C6 defines them, C8 calls them); no existing lock line changes.
- **The `interrupted` mark** (autonomous, following the story): an optional `interrupted: true` on the step's `spent` entry, with the store version raised as the store's rule asks.
- **The idle-wait count** (autonomous, following the story): kept in `driver-idle.json`; it goes back to 0 after the third idle wait and at any end that is not an idle wait; a wait is idle only when no poll saw a story in a slot; the transport is the last poll's that saw the runner alive.
- **The advice at `parallel` 0** (autonomous, Writing): the verdict is `hold` before any signal is read, the samples with no story under way move from the table's rows to `idleLine`, and the runner card's table marks and adds no line at 0.
