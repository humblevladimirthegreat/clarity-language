# Handoff: runner-pause-now

**Status:** IN PROGRESS (2026-12-19), phase 4 parked (C7: no record of a cancel under `session` with a leaf running).
**Landable cut:** C4: D1, D2, D3, D5, D6 and D7 hold through it.

## Work map

- D1 (`backlog pause <id> --now`, its refusals, the UI's **Pause now**): D1a the mark and the command, C1, done; D1b the button, C5, done.
- D2 (`run-queue --parallel N --now`, **Pause all now**, the stories owed ended at once): D2a the run key and its setter, C2, done; D2b the runner's ending and the CLI wiring, C4, done; D2c the button, C5, done.
- D3 (a pause now ends the owner, fix, gate, retro, applier and auditor within 15 s under both transports, and lets the take-up, rebase, run merger and merge run on): the end primitive, C3, done; each step's watch and hold, C4, done.
- D4 (no leaf runs on after a pause now): the process sweep and its faked test, C3, done; the by-hand check under `session`, C7, open (phase 4 found no record to read it from; **Decisions for the user** 1).
- D5 (an ended phase keeps its work and goes on as `queues.md#an-ended-phase` on an unpause or a raise): C4, done.
- D6 (a gate, retro, applier or auditor ended runs again from the start): the owed-gate field, C1, done; the reruns, C4, done.
- D7 (`paused in P2 (now)`, `idle in P2 (now)` in `--status` and the UI): C5, done.
- D8 (`queues.md` teaches it): C6. Open.

- C1 (D1a, D6's field): not landable (`pause --now` sets a mark the runner acts on only with C4).
- C2 (D2a): not landable (`parallelNow` is set, and the runner acts on it only with C4).
- C3 (D3's end primitive, D4's sweep): not landable (nothing ends a step for a pause now without C4).
- C5 (D1b, D2c, D7): not landable (it runs before C4, so the UI posts marks the runner acts on only with C4).
- C4 (D2b, D3, D5, D6): landable.
- C6 (D8): landable.
- C7 (D4's by-hand check): landable.

**Forecast:** 4 phases. Phase 4: C7's search, then parked on its finding before C6; its rest: C6 (~25k), C7's record and the landing.

## Done items that hold

- D1: phase 1, `scripts/backlog.test.ts` ("pauses now a story a live runner holds…") and `scripts/lib/backlog-commands.test.ts`; phase 2, `scripts/runner-ui.test.ts` (the pause action's body carries `now`; `pauseNowControl`).
- D2: phase 2, `scripts/lib/runner-settings-commands.test.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-args.test.ts`, `scripts/runner-ui.test.ts` (`pause-all-now`); phase 3, `scripts/run-queue-parallel.test.ts` ("lowered with now, ends at once the step of the story it owes whose step began latest…").
- D3: phase 3, `scripts/run-queue-stop-now.test.ts` ("ends the <step> at once under <transport>…", one test per step and transport; "lets the take-up run on…", "lets a rebase and its run merger run on…", "lets the merge run on…").
- D5: phase 3, `scripts/run-queue-stop-now.test.ts` (the owner and fix rows: the rest goes out with `ended`) and `scripts/run-queue-parallel.test.ts` (the raise carries the owed story on as its rest under `--ended`).
- D6: phase 3, `scripts/run-queue-stop-now.test.ts` (the gate, auditor, retro and optimize rows: each runs again).
- D7: phase 2, `scripts/lib/story-stage.test.ts`, `scripts/lib/runner-status.test.ts` (the `endedNow` scene) and `scripts/runner-ui.test.ts`.

## Closed files

- `scripts/lib/backlog-record.ts`
- `scripts/lib/backlog-store.ts`
- `scripts/lib/backlog-store-version.json`
- `scripts/lib/backlog-schemas.ts`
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
- `scripts/run-queue.ts`
- `scripts/run-queue.test.ts`
- `scripts/run-queue-stop-now.test.ts`
- `scripts/run-queue-parallel.test.ts`
- `scripts/lib/run-queue-stop-now.ts`
- `scripts/lib/run-queue-phases.ts`
- `scripts/lib/run-queue-world.ts`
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

1. **C6, the docs** (D8): `docs/meta/procedures/queues.md:41-64` (idling: the wait in a slot before an end step's agent still reads no mark), `:76-132` (the runner UI and its card buttons, `:82`; the stage), `:163-196` (standing and run keys: `parallelNow`, `--parallel N --now`), `:419-451` (an ended phase, cutting a story: `pause --now`; the card buttons again at `:435`; the sentence "A cut now that comes during the gate, a rebase or an end step acts at the next boundary" changes, since a cut now and an abort now end the gate too). Run `npm run -s outline -- docs/meta/procedures/queues.md` first; the line ranges are from phase 1's map.
2. **C7, the by-hand check under `session`** (D4): phase 4's search found no record (**Facts**, *C7's search*), so it waits on **Decisions for the user** 1. On (a), write the user's result under **Facts** as D4's by-hand check; when the leaf ran on, first raise how to stop it as a decision of its own, before C6 teaches anything. On (b), append D4's session check to `docs/backlog/follow-ups.md` with the finding, and D4 holds on the faked sweep test.
3. **The landing**: `npm run backlog -- migrate` (the dry run the store's version 17 needs, `backlog.md#story-state-files`), then `land-story`.

## Open files

None.

## Facts

- **The pause mark.** `pauseSchema` (`scripts/lib/backlog-record.ts`) is `{ by, at, now?: true }`; `readPause(root, id)` gives it, and `setPause(root, id, on, by, now = false)` (`scripts/lib/story-cut.ts`) sends `{ kind: "pause-set", id, on, now?: true }`. `backlog pause <id> --now` raises a plain pause to one with `now`, refuses one with `now` already (`story \`r\` is paused already now, by …`), and takes a `finishing` story while its journal (`life.end?.step`) names no step or `audit`, `retro` or `optimize`.
- **The store** is at version 17 (`pauseNowAndGateOwed`, an empty step); the settings row `parallelNow` rides the same raise (a missing row reads as false). Before landing, run `npm run backlog -- migrate`. Phase 3 changed only a comment in `scripts/lib/backlog-schemas.ts` (the `interrupted` field's), which needs no raise.
- **The run key `parallelNow`**: a boolean, `false` by default, cleared by every launch; `limitsLine` ends with `, parallel now asked` while it is on. `run-queue --parallel N --now` (`scripts/run-queue.ts` main, the `parallel` mode) calls `askParallel(REPO_ROOT, N, isRunning(REPO_ROOT).running, settingsWriter())` and exits 0, or 2 on a refusal; its message with a live runner is `run-queue: parallel N; the runner ends at once the steps of the stories it owes: <standingLine>`, with none `…; no runner runs, so no step was under way to end: …`. **Pause all now** posts `pause-all-now`, which is `askParallel(root, 0, <runner running>, "ui")`.
- **What ends at once** (C4, `scripts/lib/run-queue-stop-now.ts`): `StopNow` is an abort, a cut with `now`, a pause with `now`, or an owed slot (`QueueRun.owedNow`), read in that order by `stopNowOf`, which reads the settings first. `watched(tr, id, { transport, what, ends? }, (ended) => …)` polls every `STOP_POLL_MS` (15 s) and ends the step with `deps.endPhase` (`endStoryPhase`: under `session` the launch requests cancelled, under `process` the tracked groups ended, then under both the sweep of every process whose cwd lies in the run or unit worktrees). The owner, its fix and the gate end on any mark, so an abort and a cut now now end the gate too; the audit, the retro and the optimize end only on a pause now or an owed slot (`holdsWork`), so an abort or a cut now still waits for the next boundary there. The take-up, a rebase between phases, its run merger, the merge's rebase, verify and merge are not watched: they run on.
- **The holds.** At the top of each phase pass and again after the rebase between phases (`phaseHolds`: any pause, then an owed slot); before each of the audit, the retro and the optimize, and after the end steps before the merge's rebase (`endStepHold`: a pause with `now`, or an owed slot); at `finishing` before any end step, a plain pause as before (`finishMarks`). Each gives up the slot with no stop (`giveUpSlot`, `SlotEnd("yielded")`).
- **Going on.** An ended owner or fix has its spend marked `interrupted`, so the next pass's rest goes out under `--ended`, with no rebase. A gate that a mark ended before it passed records `phase-ended` with `gateOwed: true`, `next: null`; the next pass logs `<id> phase P's gate ended partway: the handoff check and the gate run again, with no owner session`, waits for no reading, ceiling or driver, gives a failure one fix as after any handoff, and on a pass records `phase-skipped` with the next phase. An ended audit, retro or optimize records its spend and gives up its slot (`<id> gives up its slot with its retro ended partway: it is paused now; its retro runs again from its start when it goes on, with no stop recorded`); its journal still names the step, so the step runs from its start. A step that finished despite the mark (a passed gate, an end step that exited 0) keeps its result.
- **The owed stories.** When a read of the settings finds `parallelNow` (`QueueRun.readLimits` → `endOwedNow`), `takeOwedNow` takes as many stories as the lowering still owes, those staying in slots whose current step began latest in this process's order (its step, else its phase, else its take-up; a reloaded runner knows only its own), adds them to `owedNow` and `leaving`, logs `run-queue: parallel N, lowered with now: <ids> ends its step at once and gives up its slot, a phase going on as its rest`, and clears the key with `{ kind: "settings-parallel", now: false }` as `runner`. Each owed story's watch logs `<id> gives up its slot now, for parallel lowered with now: <what> ends at once`, and the hold `<id> gives up its slot at phase P (rest): parallel N was lowered with now; it goes on before any new story once a slot frees`. A raise or a freed slot carries it on first.
- **The log for a pause now:** `run-queue: <id> is paused now, by <by> at <at>: its phase under way ends at once` (`its handoff fix`, `its gate`, `its audit`, `its retro`, `its optimize`), then the hold `<id> is paused now, by <by> at <at>: it holds at phase P (rest), its slot freed, with no stop recorded; \`npm run backlog -- unpause <id>\` takes it up again`.
- **A wait in a slot for the driver** before an end step's agent still reads no mark (`queues.md#idling`): a pause now that comes during it ends nothing until the agent runs, which a finished run keeps; the optimize starts no applier once ended.
- **For C6, the stage words and the UI** (C5): `paused in P2 (now)` (idle, pause with `now`; the plain `paused at P2` stays), `P2, pausing now` (still in its slot), `idle in P2 (now)` (idle with no pause, its last spend `interrupted` or its gate owed; a lost driver's ended phase reads so too), each the tone of the stage it replaces; a `finishing` story keeps its old idle stage. The UI's **Pause now** (`pauseNowControl`, second in `stopControls`) shows on `running` story cards whose pause has no `now`, idle cards included, and posts the `pause` action with `now: true`; **Pause all now** (`#pause-all-now`, beside **Stop after story** on the runner card) confirms, then posts `pause-all-now`.
- `npm run -s typecheck` does not type the test files; the full `verify`'s `tsc` job does.
- Approach check: preflight: kept, the map builds one end and one watch that every step uses, not a case per step.
- Approach check: root-cause idea `optional-record-field-version-raise.md` (phase 1 added C1's version 17 to its cases): kept, no cluster left raises the store version again.
- **C7's search** (phase 4, a `researcher` over `tmp/logs/queue/*.log` and the transcripts under `~/.claude/projects/-workspaces-clarity-language/`): no record. The one cancel under `session` on record, `forms-role-letters-phase-owner-p1-3c9ce684` (an abort from the UI, 2026-12-19 13:02 UTC; driver session `40d66c9f-604e-4d85-9e1a-06b77feab839`, owner agent `a980f9028c2ebf3e2`), stopped an owner that had made no Agent call: the driver's TaskStop at 13:02:08.550Z, the owner's last entry `[Request interrupted by user]` at 13:02:08.555Z, then `done --error cancelled` at 13:02:10.400Z. The eleven `proposal-worker` agents stopped on 2026-12-03 had no leaf either, each transcript ending within 13 ms of its stop; every other TaskStop stopped a background shell. So TaskStop ends the agent it names at once, and no record shows whether it ends a foreground leaf that agent waits on. A leaf's transcript sits in the driver session's `subagents/` folder, its `meta.json` naming its owner as `parentAgentId`. No agent in a run can stage the check: an owner under `session` has no TaskStop, and its Agent calls block until the leaf ends.

## Decisions settled

1. **How `--now` reaches the runner for a lowered `parallel`** (Autonomous, the story leaves it to the owner): a run key `parallelNow` (a flag, `false` by default), set with `parallel` in one settings command by `--parallel N --now` (`user`) and **Pause all now** (`ui`), and cleared by the runner (`runner`) once it has ended the owed steps. A run key keeps the one store path every other setting takes.
2. **A pause now of a story already paused** (Autonomous, following the design): a plain pause is raised to one with `now`; a pause with `now` already there is refused as paused already.
3. **`--parallel N --now` with no live runner** (Autonomous, code shape): it is a settings command, never a launch; with no live runner it sets `parallel` alone and says that no step was under way to end.
4. **Which stories a lowering with `now` ends** (Autonomous, following the design): as many as the lowering owes, those whose current step began latest. A story in a step that runs on counts among them and gives up its slot once that step ends.
5. **How an ended gate runs again** (Autonomous, code shape): the running life gains `gateOwed`, set by `phase-ended` when a mark ends the gate, so the next pass runs the handoff check and the gate again with no owner session; it went into store version 17 with the pause's `now`.
6. **No leaf runs on** (Autonomous, following the design): after ending a step the runner also ends each process whose cwd lies in the story's run worktree or its unit worktrees, under both transports; only the agent loop under `session` is left to C7's check.
7. **A pause now at the end steps** (Autonomous, following the design): `backlog pause --now` takes a `finishing` story until its journal reaches the rebase or the merge; a plain pause still refuses a `finishing` story.
8. **One settings command for the lowering** (Autonomous, code shape): `settings-parallel` carries `parallel` and `now` from a person and only the clear from the runner; a plain set leaves a pending `parallelNow`, and every launch clears it.
9. **`StopNow` and `watched` move from C3 to C4** (Autonomous, code shape): the owed kind reads the set C4 keeps on `QueueRun`, so the stop-now module went with the cluster that opened that file.
10. **`idle in P2 (now)` after a lost driver too** (Autonomous, following the design): the stage reads an `interrupted` spend, which a lost driver also writes; C6 teaches it so.
11. **Which marks end which steps** (Autonomous, code shape): one watch for every step; the owner, the fix and the gate end on any mark, so a cut now or an abort no longer waits for a gate to finish; the end steps end only on a pause now or an owed slot, so an abort keeps its present timing at `finishing`, where a story's end once begun runs on.
12. **A step that finished despite the mark keeps its result** (Autonomous, code shape): a gate that passed, or an audit, retro or optimize that exited 0, before the end landed is not run again; the hold comes at the next boundary.
13. **Where the holds sit** (Autonomous, following the design, "gives up its slot there"): after the rebase between phases, and after the end steps before the merge's rebase, besides the top of each pass and each end step, so a pause now during a step that runs on holds at that step's end.
14. **Which step began latest** (Autonomous, code shape): the runner counts the starts it tells the lock (`deps.step`, `deps.phaseStart`, a take-up) in its own process, rather than reading the lock file back; a reloaded runner orders only the starts it has seen, and a story with none goes last.

## Decisions for the user

1. **How D4's check under `session` is made.** D4 asks for a by-hand check that no leaf of an ended phase runs on under `session`, where the transport cannot be faked. No past cancel under `session` had a leaf running (**Facts**, *C7's search*), so no record can show whether the driver's TaskStop on a phase owner also stops a leaf the owner is waiting on, and no agent in a run can stage the test. The sweep (C3) already ends every process whose cwd lies in the run or unit worktrees under both transports; what stays unchecked is a leaf's own agent loop, whose Read, Edit and Write calls run inside the driver's process.
   - (a) The user stages the check in a Claude Code session of their own: start a background agent told to start one foreground leaf that, in a new Bash call every 5 seconds for 3 minutes, appends the time to a scratch file; once the file has a few lines, stop the outer agent with TaskStop, note the time, and look at the file a minute later. A line stamped more than 10 seconds after the stop means the leaf ran on. Answer with the result; the next phase records it as D4's check, and when the leaf ran on raises how to stop it before C6.
   - (b) Land without the check: the next phase moves D4's session check to a follow-up with this finding, and D4 holds on the sweep and its faked test alone.

   **Class:** blocking, Scope.
   It is blocking on scope: (b) drops the check D4 names, and (a) needs the user's hands.
   **Check run (2026-12-19):** (a)'s check was staged in the user's own session. A fork, the outer background agent, started one foreground `worker` leaf that appended the time to a scratch file every 5 s, each tick a new Bash call. Ticks came at 21:28:29, :39, :46 and :53 UTC; TaskStop on the outer agent came at about 21:28:56; no tick came after it, checked at 21:30:18, where the next was due at about 21:29:01. So the driver's TaskStop on an agent also stops the foreground leaf it waits on: the leaf did not run on.
   **Recommendation (medium):** (a). The story runs at `xhigh` because a kill that leaves a leaf running would pass every check unseen, and this check is the one place that would show it; it costs a few minutes, while (b) leaves that risk unmeasured on runner machinery on the always-review list.
   **User decision (2026-12-19):** (a). The user formally accepts (a), with the check as run above: the leaf did not run on, so it is D4's check, and no way to stop a leaf is needed before C6.
