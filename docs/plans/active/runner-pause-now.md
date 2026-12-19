# Handoff: runner-pause-now

**Status:** IN PROGRESS (2026-12-19), phase 1 done (C1).
**Landable cut:** none (C1's `pause --now` sets a mark the runner does not act on yet; C4 is the first landable end).

## Work map

- D1 (`backlog pause <id> --now`, its refusals, the UI's **Pause now**): D1a the mark and the command, C1, done; D1b the button, C5, open.
- D2 (`run-queue --parallel N --now`, **Pause all now**, the stories owed ended at once): D2a the run key and its setter, C2; D2b the runner's ending and the CLI wiring, C4; D2c the button, C5. Open.
- D3 (a pause now ends the owner, fix, gate, retro, applier and auditor within 15 s under both transports, and lets the take-up, rebase, run merger and merge run on): the end primitive under both transports, C3; each step's watch and hold, C4. Open.
- D4 (no leaf runs on after a pause now): the process sweep and its faked test, C3; the by-hand check under `session`, C7. Open.
- D5 (an ended phase keeps its work and goes on as `queues.md#an-ended-phase` on an unpause or a raise): C4. Open.
- D6 (a gate, retro, applier or auditor ended runs again from the start): the owed-gate field, C1, done; the reruns, C4, open.
- D7 (`paused in P2 (now)`, `idle in P2 (now)` in `--status` and the UI): C5. Open.
- D8 (`queues.md` teaches it): C6. Open.

- C1 (D1a, D6's field): not landable (`pause --now` sets a mark the runner does not act on yet).
- C2 (D2a): not landable (`parallelNow` is set but the runner ends nothing yet).
- C3 (D3's end primitive, D4's sweep): not landable (nothing calls the new end yet).
- C4 (D2b, D3, D5, D6): landable.
- C5 (D1b, D2c, D7): landable.
- C6 (D8): landable.
- C7 (D4's by-hand check): landable.

**Forecast:** 3 phases (resized from 1 at phase 1). Phase 2: C2 (~40k), C3 (~30k) and C4 (~110k), with C5 (~80k) as a leaf once C2 is committed. Phase 3: C6 (~25k), C7, the full verify and the landing. Phase 2 is the heavy one; when C4 would not fit after C2 and C3, it hands off before C4.

## Done items that hold

- D1a: phase 1, `scripts/backlog.test.ts` ("pauses now a story a live runner holds…") and `scripts/lib/backlog-commands.test.ts`.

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

## Clusters left

1. **C2, the run key `parallelNow`** (D2a): `scripts/lib/run-queue-settings.ts:215-245` and its key docs (the key, a `flag`, `false` by default; `runKeys`), `scripts/lib/runner-settings-commands.ts:40-60` (the settings command takes it), `scripts/lib/runner-settings-store.ts:40-60` (`askParallel(root, n, now, by)`, beside `askFocus`), `scripts/lib/run-queue-args.ts:14-25, 95-110, 180-205` (`--now` with `--parallel`, mode `parallel`); tests `scripts/lib/run-queue-args.test.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/runner-settings-commands.test.ts`. The `args.mode === "parallel"` branch in `scripts/run-queue.ts` main (`:1376-1400`, beside the `focus` mode) is C4's, since C4 opens that file.
2. **C3, ending a story's step under both transports** (D3's primitive, D4's sweep): `scripts/lib/run-queue-procs.ts:60-150` (`endStoryPhase` becomes the end of any step: under `session` it cancels the story's launches and then ends the story's own processes, such as a gate's; under `process` the process groups; then under both it sends SIGTERM to each process whose cwd lies in the story's run worktree or in a unit worktree whose `unit-owner.json` names it), `scripts/lib/run-queue-stop-now.ts:27-100` (`StopNow` gains a kind for a pause with `now` and one for a slot a lowering with `now` owes; `watched` reads both), `scripts/lib/run-queue-world.ts:150-350, 520-620` (fakes: a step the runner ends, a faked process table); tests `scripts/lib/run-queue-procs.test.ts`.
3. **C4, the runner's steps** (D2b, D3, D5, D6): `scripts/lib/run-queue-phases.ts:54-350` (a pause now or an owed slot that ends the owner or the fix records its spend `interrupted`, then the top of the loop holds it: `pauseHold`, or the slot given up with no mark; the rest goes out under `--ended`), `:380-420` (`phaseGate` watched; an ended gate records `phase-ended` with `gateOwed: true` and `next: null`; a pass that finds `gateOwed` runs the handoff check and the gate with no owner, and on a pass records `phase-skipped` with the next phase, which takes the mark off), `:540-560, 900-1089` (the rebase and the merge run on, a hold after the rebase; the auditor, retro and optimize watched and ended, their journal entry left so the step runs again), `scripts/run-queue.ts:140-300, 340-380, 600-680, 780-820, 1050-1075, 1280-1300, 1376-1400` (the owed slots under `parallelNow` chosen by the latest step start and ended at the poll, the key cleared as `runner`; the CLI's `parallel` mode), `scripts/lib/run-queue-modes.ts:80-140`, `scripts/lib/run-queue-planning.ts:140-170` (`yieldOverParallel`); tests `scripts/run-queue-stop-now.test.ts`, `scripts/run-queue-parallel.test.ts:256-290, 639-722`; `npm run record-git` for the scenes the change moves.
4. **C5, the stage and the UI** (D1b, D2c, D7), a leaf: `scripts/lib/story-stage.ts`, `scripts/lib/story-stage.test.ts`, `scripts/lib/runner-status.ts:40-140, 330-470`, `scripts/lib/runner-status.test.ts`, `scripts/lib/runner-api.ts:110-145, 265-280, 440-540`, `scripts/runner-ui/stage-view.ts`, `scripts/runner-ui/stop-controls.ts`, `scripts/lib/runner-ui-stops.ts`, `scripts/runner-ui.ts:1-40, 250-290`, `scripts/runner-ui/cards.ts:230-300`, `scripts/runner-ui/controls.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui.test.ts`.
5. **C6, the docs** (D8): `docs/meta/procedures/queues.md:41-64` (idling), `:76-132` (the runner UI, the stage), `:163-196` (standing and run keys), `:419-451` (an ended phase, cutting a story).
6. **C7, the by-hand check under `session`** (D4): a `researcher` looks for a past cancel under the session transport (`done --error cancelled` in the launch log) whose agent had a leaf running, and reads from the driver's subagent transcripts whether the leaf wrote anything after the cancel; the result goes under **Facts**. When no such record exists, the phase parks with the decision whether the user runs the check by hand in a driver session.

## Open files

None.

## Facts

- **The pause mark.** `pauseSchema` (`scripts/lib/backlog-record.ts`) is `{ by, at, now?: true }`; `readPause(root, id)` gives it, and `setPause(root, id, on, by, now = false)` (`scripts/lib/story-cut.ts`) sends `{ kind: "pause-set", id, on, now?: true }`. `backlog pause <id> --now` raises a plain pause to one with `now`, refuses one with `now` already (`story \`r\` is paused already now, by …`), and takes a `finishing` story while its journal (`life.end?.step`) names no step or `audit`, `retro` or `optimize`.
- **The UI's pause command.** `BacklogArgs`'s pause is `{ command: "pause"; id; on; now?: boolean }`, and `stopControl(root, args, by)` in `scripts/backlog.ts` passes `now` on; `scripts/lib/runner-ui-stops.ts:26` builds it from the UI body and is C5's to give `now`.
- **The owed gate.** A running life may hold `gateOwed: true` (`scripts/lib/run-queue-life.ts`, `withGateOwed(run, on)`). `phase-ended` takes `gateOwed: true` to set it; any other `phase-ended`, and every `phase-skipped`, take it off. The gate runs only after a `HANDOFF` (`handsOff`), so the owed pass's next phase is always the one after.
- **The store** is at version 17 (`pauseNowAndGateOwed`, an empty step). Phase 1 re-recorded the git scenes of `backlog-store-backup`, `backlog-store-cli`, `backlog-store-startup`, `cli-backlog`, `cli-run-queue`, `cli-run-story`, `push-main`, `run-queue-cloud`, `run-queue-fable`, `run-queue-leftover`, `run-queue-merge`, `run-queue-npm-ci`, `run-queue-parallel`, `run-queue-park`, `run-queue-rebase`, `run-queue-resume`, `run-queue-standing`, `run-queue-state`, `run-queue-stop-slots`, `run-queue-stops`, `run-queue-version`, `run-story-deps`, `run-story-land`, `run-story-launch-flow`, `run-story-launch` and `run-story-watch`. Before landing, run `npm run backlog -- migrate` (the dry run a version raise needs, `backlog.md#story-state-files`).
- `STOP_POLL_MS` (15 s, `scripts/lib/run-queue-stop-now.ts`) is the watch's poll; the runner's step start is the lock's `stepAt[id]`, else `phaseAt[id]` (`scripts/lib/runner-lock.ts`).
- The ended-phase path exists: a spend entry marked `interrupted` makes the next pass's rest go out under `--ended` (`endedPartway` in `scripts/lib/run-queue-phases.ts`), with no rebase. Today only `run.driver` marks it; C4 marks it too for a step a pause now or an owed slot ended.
- `endStoryPhase(root, id, { transport, … })` in `scripts/lib/run-queue-procs.ts` is what `deps.endPhase` calls; `killStory(id)` ends the process groups `track(child, id)` names. Today under `session` it only cancels the launches, so a gate's processes would run on: C3 fixes that.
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
