# Handoff: runner-pause-now

**Status:** IN PROGRESS (2026-12-19), phase 1 preflight.
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (`backlog pause <id> --now`, its refusals, the UI's **Pause now**): D1a the mark and the command, C1; D1b the button, C5. Open.
- D2 (`run-queue --parallel N --now`, **Pause all now**, the stories owed ended at once): D2a the run key and its setter, C2; D2b the runner's ending and the CLI wiring, C4; D2c the button, C5. Open.
- D3 (a pause now ends the owner, fix, gate, retro, applier and auditor within 15 s under both transports, and lets the take-up, rebase, run merger and merge run on): the end primitive under both transports, C3; each step's watch and hold, C4. Open.
- D4 (no leaf runs on after a pause now): the process sweep and its faked test, C3; the by-hand check under `session`, C7. Open.
- D5 (an ended phase keeps its work and goes on as `queues.md#an-ended-phase` on an unpause or a raise): C4. Open.
- D6 (a gate, retro, applier or auditor ended runs again from the start): the owed-gate field, C1; the reruns, C4. Open.
- D7 (`paused in P2 (now)`, `idle in P2 (now)` in `--status` and the UI): C5. Open.
- D8 (`queues.md` teaches it): C6. Open.

- C1 (D1a, D6's field): not landable (`pause --now` sets a mark the runner does not act on yet).
- C2 (D2a): not landable (`parallelNow` is set but the runner ends nothing yet).
- C3 (D3's end primitive, D4's sweep): not landable (nothing calls the new end yet).
- C4 (D2b, D3, D5, D6): landable.
- C5 (D1b, D2c, D7): landable.
- C6 (D8): landable.
- C7 (D4's by-hand check): landable.

The approach check at preflight: the steps a pause now ends (owner, fix, gate, retro, applier, auditor) are six cases of one job, so the map builds the general change once, in C3 (one end of a story's step under both transports, with the sweep) and C4 (one watch that every step's launch goes through), and no case is built on its own.

**Forecast:** 3 phases. Phase 1: preflight, C1, C2 and C3 if the context allows (C1 ~30k, C2 ~40k, C3 ~30k by `outline --cluster`). Phase 2: C4 (~110k), with C5 (~80k) as a leaf beside it. Phase 3: C6 (~25k), C7, the full verify and the landing. No fixed phase applies (no engine, no grammar row).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the pause `now` and the owed gate in the store** (D1a, D6's field): `scripts/lib/backlog-record.ts:95-165` (`pauseSchema` gains `now: z.literal(true).optional()`), `scripts/lib/run-queue-life.ts:76-91` (`runningSchema` gains `gateOwed`), `scripts/lib/backlog-commands.ts:95-130, 160-180, 340-350, 550-570` (`pause-set` takes `now`; `phase-ended` takes `gateOwed`), `scripts/lib/backlog-store.ts:90-200` and `scripts/lib/backlog-store-version.json` (version 17, an empty step), `scripts/lib/backlog-cli.ts:45-60, 345-370, 750-762` (`pause --now`), `scripts/backlog.ts:365-395, 800-830, 980-990` (`pauseStory`), `scripts/lib/story-cut.ts` (`setPause` takes `now`); tests `scripts/backlog.test.ts:1295-1340`, `scripts/lib/backlog-commands.test.ts:165-195, 475-490`; then `npm run record-git` for the scenes at store version 16, its output committed alone.
2. **C2, the run key `parallelNow`** (D2a): `scripts/lib/run-queue-settings.ts` (the key, a `flag`, its doc and `runKeys`), `scripts/lib/runner-settings-commands.ts` (the settings command takes it), `scripts/lib/runner-settings-store.ts` (`askParallel(root, n, now, by)`, beside `askFocus`), `scripts/lib/run-queue-args.ts` (`--now` with `--parallel`, mode `parallel`); tests `scripts/lib/run-queue-args.test.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/runner-settings-commands.test.ts`. The `args.mode === "parallel"` branch in `scripts/run-queue.ts` main is C4's, since C4 opens that file.
3. **C3, ending a story's step under both transports** (D3's primitive, D4's sweep): `scripts/lib/run-queue-procs.ts:60-150` (`endStoryPhase` becomes the end of any step: under `session` it cancels the story's launches and then ends the story's own processes, such as a gate's; under `process` the process groups; then under both it sends SIGTERM to each process whose cwd lies in the story's run worktree or in a unit worktree whose `unit-owner.json` names it), `scripts/lib/run-queue-stop-now.ts:1-100` (`StopNow` gains `{ kind: "pause" }` for a pause with `now`, and a kind for a slot a lowering with `now` owes; `watched` reads both), `scripts/lib/run-queue-world.ts:150-350, 520-620` (fakes: a step the runner ends, a faked process table); tests `scripts/lib/run-queue-procs.test.ts`.
4. **C4, the runner's steps** (D2b, D3, D5, D6): `scripts/lib/run-queue-phases.ts:54-350` (a pause now or an owed slot that ends the owner or the fix records its spend `interrupted`, then the top of the loop holds it: `pauseHold`, or the slot given up with no mark; the rest goes out under `--ended`), `:380-420` (`phaseGate` watched; an ended gate records `phase-ended` with `gateOwed`, and the next pass runs the handoff check and the gate again from the report file, with no owner), `:540-560, 900-1089` (the rebase and the merge run on, a hold after the rebase; the auditor, retro and optimize watched and ended, their journal entry left so the step runs again), `scripts/run-queue.ts:140-300, 340-380, 600-680, 780-820, 1050-1075, 1280-1300, 1376-1400` (the owed slots under `parallelNow` chosen by the latest step start and ended at the poll, the key cleared as `runner`; the CLI's `parallel` mode), `scripts/lib/run-queue-modes.ts:80-140`, `scripts/lib/run-queue-planning.ts:140-170` (`yieldOverParallel`); tests `scripts/run-queue-stop-now.test.ts`, `scripts/run-queue-parallel.test.ts:256-290, 639-722`; `npm run record-git` for the scenes the change moves.
5. **C5, the stage and the UI** (D1b, D2c, D7), a leaf: `scripts/lib/story-stage.ts`, `scripts/lib/story-stage.test.ts`, `scripts/lib/runner-status.ts:40-140, 330-470`, `scripts/lib/runner-status.test.ts`, `scripts/lib/runner-api.ts:110-145, 265-280, 440-540`, `scripts/runner-ui/stage-view.ts`, `scripts/runner-ui/stop-controls.ts`, `scripts/lib/runner-ui-stops.ts`, `scripts/runner-ui.ts:1-40, 250-290`, `scripts/runner-ui/cards.ts:230-300`, `scripts/runner-ui/controls.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui.test.ts`.
6. **C6, the docs** (D8): `docs/meta/procedures/queues.md:41-64` (idling), `:76-132` (the runner UI, the stage), `:163-196` (standing and run keys), `:419-451` (an ended phase, cutting a story).
7. **C7, the by-hand check under `session`** (D4): a `researcher` looks for a past cancel under the session transport (`done --error cancelled` in the launch log) whose agent had a leaf running, and reads from the driver's subagent transcripts whether the leaf wrote anything after the cancel; the result goes under **Facts**. When no such record exists, the phase parks with the decision whether the user runs the check by hand in a driver session.

## Open files

None yet.

## Facts

- `STOP_POLL_MS` (15 s, `scripts/lib/run-queue-stop-now.ts`) is the watch's poll; the runner's step start is the lock's `stepAt[id]`, else `phaseAt[id]` (`scripts/lib/runner-lock.ts`).
- The ended-phase path exists: a spend entry marked `interrupted` (store version 16) makes the next pass's rest go out under `--ended` (`endedPartway` in `scripts/lib/run-queue-phases.ts`), with no rebase.
- `endStoryPhase(root, id, { transport, … })` in `scripts/lib/run-queue-procs.ts` is what `deps.endPhase` calls; `killStory(id)` ends the process groups `track(child, id)` names.
- Approach check: preflight: kept, the map builds one end and one watch that every step uses, not a case per step.

## Decisions settled

1. **How `--now` reaches the runner for a lowered `parallel`** (Autonomous, the story leaves it to the owner): a run key `parallelNow` (a flag, `false` by default), set with `parallel` in one settings command by `--parallel N --now` (`user`) and **Pause all now** (`ui`), and cleared by the runner (`runner`) once it has ended the owed steps. A run key keeps the one store path every other setting takes.
2. **A pause now of a story already paused** (Autonomous, following the design): a plain pause is raised to one with `now`; a pause with `now` already there is refused as paused already. A user who paused and then sees a long phase wants it to end now.
3. **`--parallel N --now` with no live runner** (Autonomous, code shape): it is a settings command, never a launch; with no live runner it sets `parallel` alone and says that no step was under way to end.
4. **Which stories a lowering with `now` ends** (Autonomous, following the design): as many as the lowering owes, those whose current step began latest (`stepAt`, else `phaseAt`). A story in a step that runs on (the take-up, a rebase, the run merger, the merge) counts among them and gives up its slot once that step ends.
5. **How an ended gate runs again** (Autonomous, code shape): the running life gains `gateOwed` (the report's outcome), set by `phase-ended` when a pause now ends the gate, so the next pass runs the handoff check and the gate again from the phase's report file with no owner session. It goes into store version 17 with the pause's `now`, one raise for both.
6. **No leaf runs on** (Autonomous, following the design): after ending a step the runner also ends each process whose cwd lies in the story's run worktree or its unit worktrees, under both transports, so a leaf's command that left the owner's process group ends too; this part is tested with a faked process table, and only the agent loop under `session` is left to C7's check.

## Decisions for the user

None.
