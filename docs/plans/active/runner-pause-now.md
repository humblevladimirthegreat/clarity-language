# Handoff: runner-pause-now

**Status:** IN PROGRESS (2026-12-19), phase 2 done (C2, C3, C5).
**Landable cut:** none (C1's `pause --now` and C2's `--parallel N --now` set marks the runner acts on only once C4 is in; C4 is the first landable end).

## Work map

- D1 (`backlog pause <id> --now`, its refusals, the UI's **Pause now**): D1a the mark and the command, C1, done; D1b the button, C5, done.
- D2 (`run-queue --parallel N --now`, **Pause all now**, the stories owed ended at once): D2a the run key and its setter, C2, done; D2b the runner's ending and the CLI wiring, C4, open; D2c the button, C5, done.
- D3 (a pause now ends the owner, fix, gate, retro, applier and auditor within 15 s under both transports, and lets the take-up, rebase, run merger and merge run on): the end primitive under both transports, C3, done; each step's watch and hold, C4, open.
- D4 (no leaf runs on after a pause now): the process sweep and its faked test, C3, done; the by-hand check under `session`, C7, open.
- D5 (an ended phase keeps its work and goes on as `queues.md#an-ended-phase` on an unpause or a raise): C4. Open.
- D6 (a gate, retro, applier or auditor ended runs again from the start): the owed-gate field, C1, done; the reruns, C4, open.
- D7 (`paused in P2 (now)`, `idle in P2 (now)` in `--status` and the UI): C5, done.
- D8 (`queues.md` teaches it): C6. Open.

- C1 (D1a, D6's field): not landable (`pause --now` sets a mark the runner does not act on yet).
- C2 (D2a): not landable (`parallelNow` is set but the runner ends nothing yet, and `run-queue.ts` main has no branch for the `parallel` mode yet).
- C3 (D3's end primitive, D4's sweep): not landable (nothing ends a step for a pause now yet).
- C5 (D1b, D2c, D7): not landable (it runs before C4, so the UI posts marks the runner does not act on yet).
- C4 (D2b, D3, D5, D6): landable.
- C6 (D8): landable.
- C7 (D4's by-hand check): landable.

**Forecast:** 3 phases, possibly 4. Phase 3: C4 (~80k: the earlier ~67k plus `run-queue-stop-now.ts` and the world fakes, moved here from C3), then C6 (~25k), C7 and the landing if they fit; else phase 4 takes C6, C7 and the landing.

## Done items that hold

- D1a: phase 1, `scripts/backlog.test.ts` ("pauses now a story a live runner holds…") and `scripts/lib/backlog-commands.test.ts`.
- D1b: phase 2, `scripts/runner-ui.test.ts` (the pause action's body carries `now`; `pauseNowControl`).
- D2a: phase 2, `scripts/lib/runner-settings-commands.test.ts` ("settings-parallel sets parallel…", "askParallel sets parallel…"), `scripts/lib/run-queue-settings.test.ts` ("reads parallelNow as a flag…"), `scripts/lib/run-queue-args.test.ts` ("--now with --parallel N…").
- D2c: phase 2, `scripts/runner-ui.test.ts` (the `pause-all-now` action calls `askParallel` with `now` as the runner runs or not).
- D7: phase 2, `scripts/lib/story-stage.test.ts`, `scripts/lib/runner-status.test.ts` (the `endedNow` scene) and `scripts/runner-ui.test.ts`.

## Closed files

- `scripts/lib/backlog-record.ts`
- `scripts/lib/backlog-store.ts`
- `scripts/lib/backlog-store-version.json`
- `scripts/lib/run-queue-life.ts`
- `scripts/lib/backlog-commands.ts`
- `scripts/lib/backlog-cli.ts`
- `scripts/backlog.ts`
- `scripts/lib/story-cut.ts`
- `scripts/backlog.test.ts`
- `scripts/lib/backlog-commands.test.ts`
- `scripts/lib/backlog-store-startup.test.ts`
- `scripts/lib/run-queue-settings.ts`
- `scripts/lib/run-queue-settings.test.ts`
- `scripts/lib/runner-settings-commands.ts`
- `scripts/lib/runner-settings-commands.test.ts`
- `scripts/lib/runner-settings-store.ts`
- `scripts/lib/run-queue-args.ts`
- `scripts/lib/run-queue-args.test.ts`
- `scripts/run-queue.test.ts`
- `scripts/lib/run-queue-procs.ts`
- `scripts/lib/run-queue-procs.test.ts`
- `scripts/lib/run-queue-deps.ts`
- `scripts/lib/story-stage.ts`
- `scripts/lib/story-stage.test.ts`
- `scripts/lib/runner-status.ts`
- `scripts/lib/runner-status.test.ts`
- `scripts/lib/git-scenes/runner-status.ts`
- `scripts/lib/runner-api.ts`
- `scripts/lib/runner-ui-stops.ts`
- `scripts/runner-ui.ts`
- `scripts/runner-ui.test.ts`
- `scripts/runner-ui/stage-view.ts`
- `scripts/runner-ui/stop-controls.ts`
- `scripts/runner-ui/cards.ts`
- `scripts/runner-ui/controls.ts`
- `scripts/runner-ui/index.html`

## Clusters left

1. **C4, the runner's steps** (D2b, D3, D5, D6): `scripts/lib/run-queue-stop-now.ts:27-97` (`StopNow` gains `{ kind: "pause"; mark }` for a pause whose mark has `now` and `{ kind: "owed" }` for a slot a lowering with `now` owes; `stopNowOf` reads abort, cut now, pause now, then owed; `watched` ends the step for each, logging which; `pauseHold` and `finishMarks` hold a pause with `now` as a plain one), `scripts/lib/run-queue-world.ts:150-350, 520-620` (fakes: a gate, retro, applier or auditor the runner ends through `deps.endPhase`, and the owed set), `scripts/lib/run-queue-phases.ts:54-350` (a pause now or an owed slot that ends the owner or the fix records its spend `interrupted`, then the top of the loop holds it: `pauseHold`, or the slot given up with no mark; the rest goes out under `--ended`), `:380-420` (`phaseGate` watched; an ended gate records `phase-ended` with `gateOwed: true` and `next: null`; a pass that finds `gateOwed` runs the handoff check and the gate with no owner, and on a pass records `phase-skipped` with the next phase, which takes the mark off), `:540-560, 900-1089` (the rebase and the merge run on, a hold after the rebase; the auditor, retro and optimize watched and ended, their journal entry left so the step runs again), `scripts/run-queue.ts:140-300, 340-380, 600-680, 780-820, 1050-1075, 1280-1300, 1363-1400` (a `readonly owedNow = new Set<string>()` on `QueueRun` beside `parkedNow`, filled at the poll under `parallelNow` with the owed stories chosen by the latest step start, then the key cleared as `runner`; the CLI's `parallel` mode), `scripts/lib/run-queue-modes.ts:80-140`, `scripts/lib/run-queue-planning.ts:140-170` (`yieldOverParallel`); tests `scripts/run-queue-stop-now.test.ts`, `scripts/run-queue-parallel.test.ts:256-290, 639-722`; `npm run record-git` for the scenes the change moves.
2. **C6, the docs** (D8): `docs/meta/procedures/queues.md:41-64` (idling), `:76-132` (the runner UI and its card buttons, `:82`; the stage), `:163-196` (standing and run keys: `parallelNow`, `--parallel N --now`), `:419-451` (an ended phase, cutting a story: `pause --now`; the card buttons again at `:435`).
3. **C7, the by-hand check under `session`** (D4): a `researcher` looks for a past cancel under the session transport (`done --error cancelled` in the launch log) whose agent had a leaf running, and reads from the driver's subagent transcripts whether the leaf wrote anything after the cancel; the result goes under **Facts**. When no such record exists, the phase parks with the decision whether the user runs the check by hand in a driver session.

## Open files

None.

## Facts

- **The pause mark.** `pauseSchema` (`scripts/lib/backlog-record.ts`) is `{ by, at, now?: true }`; `readPause(root, id)` gives it, and `setPause(root, id, on, by, now = false)` (`scripts/lib/story-cut.ts`) sends `{ kind: "pause-set", id, on, now?: true }`. `backlog pause <id> --now` raises a plain pause to one with `now`, refuses one with `now` already (`story \`r\` is paused already now, by …`), and takes a `finishing` story while its journal (`life.end?.step`) names no step or `audit`, `retro` or `optimize`.
- **The owed gate.** A running life may hold `gateOwed: true` (`scripts/lib/run-queue-life.ts`, `withGateOwed(run, on)`). `phase-ended` takes `gateOwed: true` to set it; any other `phase-ended`, and every `phase-skipped`, take it off. The gate runs only after a `HANDOFF` (`handsOff`), so the owed pass's next phase is always the one after.
- **The store** is at version 17 (`pauseNowAndGateOwed`, an empty step); the settings row `parallelNow` rides the same unlanded raise (a missing row reads as false). Phase 1 re-recorded the git scenes whose store is at version 17; phase 2 re-recorded `backlog-store-backup` (the new settings row) and `runner-status`. Before landing, run `npm run backlog -- migrate` (the dry run a version raise needs, `backlog.md#story-state-files`).
- **The run key `parallelNow`** (`RunLimits` in `scripts/lib/run-queue-settings.ts`, the last run key, after `transport`): a boolean, `false` by default; every launch clears it, a reload's included; `limitsLine` ends with `, parallel now asked` while it is on.
- **The command `settings-parallel`** (`scripts/lib/runner-settings-commands.ts`): `{ kind: "settings-parallel", parallel?: number, now: boolean }`, writers `user`, `ui` and `runner`. A person's sets `parallel` and, with `now`, `parallelNow` on (a `now` false leaves a pending `parallelNow` as it is); the runner sends `{ kind: "settings-parallel", now: false }`, no `parallel`, to clear `parallelNow` (`deps.setSettings` sends as `runner`); any other runner form is refused (`the runner only clears parallelNow`).
- **`askParallel(root, parallel, now, by)`** (`scripts/lib/runner-settings-store.ts`) returns `{ ok, message }`: `run-queue: parallel 0; the runner ends at once the steps of the stories it owes: <standingLine>` with `now`, `…; no runner runs, so no step was under way to end: …` without, and `run-queue: <refusal>` on a refusal (a bad value, a Claude Code session's).
- **The `parallel` mode.** `QueueArgs.mode` is `"parallel"` when `--now` is the last mode flag; `--now` without `--parallel N` is refused (`--now goes with --parallel N…`), and `args.parallel` holds N. `QUEUE_SPEC` already documents the flag and its exits (0 when set, 2 when the store refuses). `scripts/run-queue.ts` main has no branch for it yet, so on this branch `--parallel N --now` falls through to the launch path: C4 adds, beside the `focus` branch (`:1389`), `askParallel(REPO_ROOT, args.parallel!, <runner running>, settingsWriter())`, printing the message and exiting 0 or 2.
- **Ending a step.** `endStoryPhase(root, id, { transport, clock?, waitMs?, pollMs?, launches?, checkouts?, procs? })` (`scripts/lib/run-queue-procs.ts`) is what `deps.endPhase(id, transport)` calls, now with `checkouts` the story's run worktree and each unit worktree whose `unit-owner.json` names it (`storyCheckouts` of `scripts/lib/live-locks.ts`, wired in `scripts/lib/run-queue-deps.ts`). Under `session` it cancels the story's launch requests (the owner, the fix, the retro, the auditor, and the applier, whose request `npm run optimize` writes under the story's id), under `process` it ends the groups `track(child, id)` names (conduct, the retro's and auditor's `claude -p`) and waits for them; under both it then sends SIGTERM to each other process whose cwd lies in a checkout (`sweepProcs`, sparing this process and the story's tracked children, so a conduct under `session` reads its answer and exits by itself). The gate's `npm` (`deps.npm`, tracked with no story) and the optimize's `runLogged` both run in the run worktree, so the sweep ends them: C4 needs no new process tracking, only to call `deps.endPhase` for the step. The line gains `; N other process(es) in its checkouts sent SIGTERM`; a step with no group running reads `no process group of story <id> was running`.
- **The stage's marks** (C5): a slot's `pauseNow` is `paused?.now === true`, and its `endedNow` is true when the story's last `spent` entry is `interrupted` or its life holds `gateOwed`; so C4 must record the owner's or fix's spend `interrupted` when a pause now or an owed slot ends it, and `gateOwed` for an ended gate, for the stage to read `paused in P2 (now)` and `idle in P2 (now)`. A `finishing` story keeps its old idle stage.
- **For C6, the stage words and the UI** (C5): `paused in P2 (now)` (idle, pause with `now`; the plain `paused at P2` stays), `P2, pausing now` (still in its slot), `idle in P2 (now)` (idle with no pause, its phase ended partway; it shows whether or not a runner runs), each the tone of the stage it replaces. The UI's **Pause now** (`pauseNowControl`, second in `stopControls`) shows on `running` story cards whose pause has no `now`, idle cards included, and posts the `pause` action with `now: true`; **Pause all now** (`#pause-all-now`, beside **Stop after story** on the runner card) confirms, then posts the action `pause-all-now`, which answers `askParallel(root, 0, <runner running>, "ui")`.
- `STOP_POLL_MS` (15 s, `scripts/lib/run-queue-stop-now.ts`) is the watch's poll; the runner's step start is the lock's `stepAt[id]`, else `phaseAt[id]` (`scripts/lib/runner-lock.ts`).
- The ended-phase path exists: a spend entry marked `interrupted` makes the next pass's rest go out under `--ended` (`endedPartway` in `scripts/lib/run-queue-phases.ts`), with no rebase. Today only `run.driver` marks it; C4 marks it too for a step a pause now or an owed slot ended.
- `npm run -s typecheck` does not type the test files; the full `verify`'s `tsc` job does.
- Approach check: preflight: kept, the map builds one end and one watch that every step uses, not a case per step.
- Approach check: root-cause idea `optional-record-field-version-raise.md` (phase 1 added C1's version 17 to its cases): kept, no cluster left raises the store version again.

## Decisions settled

1. **How `--now` reaches the runner for a lowered `parallel`** (Autonomous, the story leaves it to the owner): a run key `parallelNow` (a flag, `false` by default), set with `parallel` in one settings command by `--parallel N --now` (`user`) and **Pause all now** (`ui`), and cleared by the runner (`runner`) once it has ended the owed steps. A run key keeps the one store path every other setting takes.
2. **A pause now of a story already paused** (Autonomous, following the design): a plain pause is raised to one with `now`; a pause with `now` already there is refused as paused already. A user who paused and then sees a long phase wants it to end now.
3. **`--parallel N --now` with no live runner** (Autonomous, code shape): it is a settings command, never a launch; with no live runner it sets `parallel` alone and says that no step was under way to end.
4. **Which stories a lowering with `now` ends** (Autonomous, following the design): as many as the lowering owes, those whose current step began latest (`stepAt`, else `phaseAt`). A story in a step that runs on (the take-up, a rebase, the run merger, the merge) counts among them and gives up its slot once that step ends.
5. **How an ended gate runs again** (Autonomous, code shape): the running life gains `gateOwed`, set by `phase-ended` when a pause now ends the gate, so the next pass runs the handoff check and the gate again with no owner session. It went into store version 17 with the pause's `now`, one raise for both.
6. **No leaf runs on** (Autonomous, following the design): after ending a step the runner also ends each process whose cwd lies in the story's run worktree or its unit worktrees, under both transports, so a leaf's command that left the owner's process group ends too; this part is tested with a faked process table, and only the agent loop under `session` is left to C7's check.
7. **A pause now at the end steps** (Autonomous, following the design): `backlog pause --now` takes a `finishing` story until its journal reaches the rebase or the merge, since the design ends the retro, the applier and the auditor, which run while the story is `finishing`; a plain pause still refuses a `finishing` story, as before.
8. **One settings command for the lowering** (Autonomous, code shape): `settings-parallel` carries `parallel` and `now` from a person and only the clear from the runner, as `settings-mark` lets the runner only clear; a plain set leaves a pending `parallelNow`, so a second lowering before the runner acts loses no end, and every launch clears it, since no step of a new launch is under way.
9. **`StopNow` and `watched` move from C3 to C4** (Autonomous, code shape): the owed kind reads the set C4 keeps on `QueueRun` in `scripts/run-queue.ts`, so the stop-now module goes with the cluster that opens that file, and C3 kept to the end primitive.
10. **`idle in P2 (now)` after a lost driver too** (Autonomous, following the design): the stage reads an `interrupted` spend, which a lost driver also writes; the word says the phase ended partway and goes on as its rest, which holds for both, and C6 teaches it so.
