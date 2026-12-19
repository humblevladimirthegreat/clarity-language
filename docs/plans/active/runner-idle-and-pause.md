# runner-idle-and-pause: handoff

**Status:** IN PROGRESS (2026-12-19, phase 1 preflight)
**Landable cut:** none (no cluster committed yet)

Story: `runner-idle-and-pause.md`. Design authority: the story's `## The design`; decision 1 is the user's (a): the ceiling check and a failed usage reading idle the story in its slot.

Forecast: 4 phases (size 3, not past the trigger). P1: the map, C1, C2, C3, C4, C5. P2: C6, C7. P3: C8, the core, alone (about 200k by `outline --cluster`). P4: C9 and the landing. No fixed phase applies (one engine-free workflow story, no grammar rows). phaseCap is 8.

## Work map

- D1 (`parallel` takes 0: schema, `--parallel`, `backlog next`, runner UI control, refusal message; settings test): C2, open.
- D2 (at `parallel 0` no story starts and the runner stays alive; parallel test): C8, open.
- D3 (lowering to 0: slots given up before the next fresh phase; a story past its phases keeps its slot through its merge): C8, open.
- D4 (raising from 0 carries the idle stories on first, within `PARALLEL_POLL_MS`): C8, open.
- D5 (`next`, `next --count`, `next --slots`, `next --explain`, the runner UI's next card say nothing starts at `parallel 0`): C5 (the CLI views), C6 (the UI card), open.
- D6 (the `parallel` verdict: no lowering advice at 0, the samples with no story under way as their own line): C1, open.
- D7 (room = `parallel` minus slots minus claims, in the runner and every view; tests in `backlog-queue.test.ts` and `run-queue-parallel.test.ts`): C5 (views), C8 (the runner's `fill`), open.
- D8 (a claim leaving no room ends nothing; `run-story --session` prints the one line): C5 (the line), C8 (the runner), open.
- D9 (a lowered `parallel` owes slots; a claim released lowers it; a later claim adds nothing): C8, open.
- D10 (each *exits* row of the idle table exits, at once when the slots are empty): C8, open.
- D11 (each *idles* row idles; a story ready while idle starts within a poll): C8, open.
- D12 (a pending reload and a raised store version acted on at once while idle): C8, open.
- D13 (`--status` and the runner card name the idle reason; the log says it once per change): C6 (status, card), C8 (the log, writing the reason), open.
- D14 (a start, a resume and a reload under `session` neither wait for nor need a heartbeat): C8, open.
- D15 (the driver check before each agent launch, not before a phase's rebase): C8, open.
- D16 (no driver at a launch: the story waits in its slot, nothing recorded, `--status` shows `waiting for the driver session`, the launch goes out once a heartbeat appears): C6 (status), C8 (the wait), open.
- D17 (a launch given up on the driver's side: no runner stop, wait for a driver, rerun a phase owner or fix as a rest with its worktree kept, any other agent from its start, the breaker does not count it): C8, open.
- D18 (`launch-driver wait` prints each line of the driver's table, keeps and resets the idle-wait count, returns early 2 minutes after a seen runner is gone but not during a reload's restart): C3, open.
- D19 (after a phase ends partway: worktrees keep their edits, `unit-worktree gc` keeps them, the spend is written marked `interrupted`, no *dirty run worktree* stop): C4 (gc test), C7 (the mark's schema), C8 (the rest), open.
- D20 (the ended phase goes on as a `--rest` with no rebase, its prompt naming the ended phase and each unit worktree with branch and state; a test of the prompt): C4 (the prompt), C8 (the launch), open.
- D21 (decision 1 built, a test of each case): C8, open.
- D22 (`conducting.md#resuming` says how an owner takes up an ended phase's unit worktrees): C9, open.
- D23 (`queues.md` sections and `cloud-runs.md#a-session-build-claim` teach the changes): C9, open.

- C1 (D6): landable.
- C2 (D1): not landable (the loop still starts the first story at `parallel 0` until C8).
- C3 (D18): not landable (`queues.md#the-driver-session` still teaches one wait until C9).
- C4 (D19, D20): not landable (`--ended` has no launcher until C8).
- C5 (D5, D7, D8): not landable (the runner's own `fill` counts no claims until C8).
- C6 (D5, D13, D16): not landable (lock lines no runner writes until C8).
- C7 (D19): not landable (a store version raised for a mark no runner writes until C8).
- C8 (D2, D3, D4, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D19, D20, D21): not landable (`queues.md` and `conducting.md` teach the old runner until C9).
- C9 (D22, D23): landable.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, leaf** (D6): `scripts/lib/parallel-advice.ts` (`verdictOf` 152-183, `storiesRows` 212-253, `heavyText` 299-319), `scripts/lib/parallel-advice.test.ts`.
2. **C2** (D1): `scripts/lib/run-queue-settings.ts` (`PARALLEL_VALUES`, `isParallel`, `parallelWord`, the refusal message), `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-args.ts` (`--parallel` 101-105, help 42), `scripts/lib/backlog-cli.ts` (`next --parallel` 126-131), `scripts/runner-ui/index.html` (the `parallel` select, line 21).
3. **C3, leaf** (D18): `scripts/launch-driver.ts` (`WAIT_MINUTES` 28, `waitForRequest` 75-90, `main` 145-170), `scripts/launch-driver.test.ts`. Reads `scripts/lib/launch-requests.ts` (`launchesDir`, `beat`, `heartbeatAge`, `driverQuiet`), `scripts/lib/runner-lock.ts` (`isRunning`, `readLockChecked`) and `storedSettings` (`scripts/lib/runner-settings-store.ts`) without editing them.
4. **C4, leaf** (D19 gc, D20 prompt): `scripts/conduct.ts` (the flags 120-160, the rest prompt near 290), `scripts/conduct.test.ts`, `scripts/lib/worktree-gc.test.ts`; `scripts/lib/worktree-gc.ts` (`planGc` 178-213) only if the test shows gc removing a changed unit worktree.
5. **C5** (D5 CLI views, D7 views, D8 line): `scripts/lib/backlog-queue.ts` (`UnderWay` 124-146, `pickStory` 253-311, `fillSlots` 450-464, `whenEachEnds` 521-554, `forecast` 579-596), `scripts/lib/backlog-queue.test.ts`, `scripts/lib/backlog-views.ts` (`nextLines` 31-46, `bareLines` 80-99, `queueLines` 163-208), its test, `scripts/lib/run-story-session.ts` (the claim), `scripts/lib/run-story-session.test.ts`.
6. **C6** (D5 UI card, D13 display, D16 display): `scripts/lib/runner-lock.ts` (`RunnerLock` 14-30, schema 39-53, `lockText` 341-355, `HeldLock` 383-407, `takeLock` 409-474) and its test, `scripts/lib/run-queue-status.ts` (`nextViews` 321-340, `statusLines` 407-448) and its test, `scripts/lib/runner-status.ts` (`RunnerStatus` 83-132, `runnerStatus` 304-406, `runnerLine` 474-502) and its test, `scripts/runner-ui/cards.ts` (`slotCards` 157-200, `nextCard` 214-236).
7. **C7** (D19 mark): `scripts/lib/backlog-schemas.ts` (`stepCostSchema` 78-99), `scripts/lib/backlog-store-version.json`, the store's upgrade steps and their test (`backlog.md#backup-restore-and-versions`).
8. **C8, the core** (D2, D3, D4, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D19, D20, D21): `scripts/run-queue.ts` (`Deps` 132-201, `logged` 366-409, `run`/`loop`/`raised`/`fill`/`start`/`pickNext`/`mayStart`/`noneReady` 489-845, `spend` 912-943, `stop` 983-1029, `main` 1260-1404 with `awaitDriver` at 1358-1361), `scripts/lib/run-queue-modes.ts`, `scripts/lib/run-queue-phases.ts` (`runPhases` 53-231: the driver check 95-102, the reading and ceiling 106-113, a given-up launch 146-147, the dirty check 165-176 and 213; `PhaseLaunch` 241-262; `rebaseBeforePhase` 806-831), `scripts/lib/run-queue-slots.ts` (`heldReason` 323-333, `carried` 354-373), `scripts/lib/run-queue-procs.ts` (`AgentRun` 62-65, the session launch 300-332, `PhaseRun` 389-430), `scripts/lib/run-queue-world.ts` (the driver fakes 189-195, 337-338, 511-518, 598), `scripts/lib/launch-requests.ts` (runner's side: delete `awaitDriver` 379-399, `DRIVER_WAIT_MS`, and `DRIVER_FIX` once unused), and the tests: `scripts/run-queue-parallel.test.ts`, `scripts/run-queue-driver.test.ts`, `scripts/run-queue-ceiling.test.ts`, `scripts/run-queue-usage.test.ts`, `scripts/run-queue.test.ts`, `scripts/lib/launch-requests.test.ts`, `scripts/lib/run-queue-reload.test.ts`, `scripts/lib/run-queue-version.test.ts`, `scripts/lib/run-queue-resume.test.ts`, and each world test whose run ended in exit 3 with nothing ready (see Facts).
9. **C9, docs** (D22, D23): `docs/meta/procedures/queues.md` (`#starting-stopping-resuming` 30-121 with the runner UI 54-103, `#standing-keys` 139-150, `#slots` 260-278, `#the-driver-session` 345-377, `#stops` 400-461, a new `#an-ended-phase`), `docs/meta/procedures/conducting.md#resuming`, `docs/meta/procedures/cloud-runs.md#a-session-build-claim`.

## Open files

none.

## Facts

- `transport` is `session` and `phaseCap` 8 in the store's settings at preflight; `contextThreshold` unset (300k).
- C4's flag: `conduct --rest --ended` launches the rest of a phase that ended partway. With it, conduct's prompt says the phase ended partway with no report and lists the story's unit worktrees, which conduct finds itself (`git worktree list --porcelain` read by `parseWorktrees` of `scripts/lib/worktree-gc.ts`, branches `unit/<id>.<unit>`), each with its path, branch and `uncommitted changes` or `clean`. C8 passes `--ended` through `PhaseLaunch` and `run-queue-procs.ts`.
- `rebaseBeforePhase` already skips a phase's rest (`run-queue-phases.ts` 806-831), and `unit-worktree gc` already reports, never removes, a worktree with uncommitted changes (`planGc`, line 203); C4's gc test pins that for an ended phase's unit worktree.
- The *dirty run worktree* stop is `dirtyCheck` in `runPhases` (165-176, called again at 213).
- C7: an `interrupted: true` optional field on a `spent` entry (`stepCostSchema`) is a record schema change, so it raises `scripts/lib/backlog-store-version.json` (14 at preflight) and adds an upgrade step, by `backlog.md#backup-restore-and-versions`.
- C8: once the runner idles, every world test whose run ended with exit 3 because nothing was ready no longer ends by itself. `run-queue-world.ts` needs a way to end an idle run (as a test signal or `stories` 0 once the runner logs an idle reason), and those tests assert the idle reason and exit 0. `grep -cE "exit, 3|exit === 3|, 3\)|toBe\(3\)|equal\([a-z.]*, 3\)"` over `scripts/run-queue*.test.ts` and `scripts/lib/run-queue-*.test.ts` found them at preflight (`run-queue.test.ts` 16, `run-queue-park.test.ts` 9, `run-queue-cloud.test.ts` 5, `run-queue-slots.test.ts` 4, a few each elsewhere); a park under `haltOnPark`, a runner stop and the cloud mode keep their exit 3.
- The driver's side gives a launch up as `AgentRun.driver` (`run-queue-procs.ts` 62-65) and `PhaseRun.driver` (exit `DRIVER_EXIT`, 389-430); today `logged` (`run-queue.ts` 388-389) and `runPhases` (146-147) turn each into a runner stop.
- `docs/backlog/ideas/agent-created/driver-wait-live-runner.md` asks for part of C3; the landing turns it down or removes it as built by this story.
- Approach check: none called for (no recipe repeated across cases).

## Decisions settled

- **The ended phase's prompt** (autonomous, Code shape): a `conduct` flag, `--ended`, and conduct lists the unit worktrees itself, so the runner passes one flag and the prompt reads the worktrees as they stand at launch.
- **The idle and wait reasons reach `--status`** (autonomous, Code shape): through new runner lock lines written by new `HeldLock` hooks (C6 defines them, C8 calls them); no existing lock line changes.
- **The `interrupted` mark** (autonomous, following the story): an optional `interrupted: true` on the step's `spent` entry, with the store version raised as the store's rule asks.
