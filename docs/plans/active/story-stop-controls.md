**Status:** IN PROGRESS, 2026-12-19, phase 1 done (C1 and C3 committed); phase 2 takes C2

**Landable cut:** C1 (no Done item holds through it yet: D5's store half is in, its runner UI half is C5's)

## Work map

- D1 (pause: record field, `backlog pause` / `unpause`, the runner's hold at a step boundary, the UI control, the stage word): C1 (field, stage word: done), C2 (commands), C4 (runner hold, slot freed), C5 (UI). Open.
- D2 (`cut --now`: end one slot, reset to the landable cluster's last commit, gate and merge with no owner, else a short owner session): C3 (stopping one slot: done), C2 (flag, warning about uncommitted work), C4 (reset, split, merge), C6 (docs). Open.
- D3 (`abort`: tag, remove worktree, branch, handoff, run state; `--requeue` / `--remove` / `--turn-down` / `--to-idea`; `after` refusal and `--force`): C3 (stopping a phase under way: done), C2 (command), C4 (the runner's side), C6 (docs). Open.
- D4 (`cut --rest idea` and `--rest drop`): C1 (`CUT_RESTS`: done), C2 (flag), C4 (prompt and runner), C6 (docs). Open.
- D5 (cut mark and pause as fields of the story's record, store version raised, upgrade step, shown by `--status` and the runner UI): C1 (store, upgrade, `--status`: done), C5 (runner UI). Open.
- D6 (runner UI: Cut, Abort, Pause per slot, each confirmed and showing the **Landable cut:** line): C5. Open.
- D7 (wording *cut by the user* in `acceptSplit`, `addSplitDependents`, `logSplitNotes`): C4. Open.
- D8 (cloud and session builds: work there, or each refusal names what to do): C2 (refusals), C6 (docs). Open.
- D9 (`abort --retro`): C2 (flag), C4 (the runner runs the retro). Open.

- C1 (D1, D4, D5): landable. Done.
- C3 (D2, D3): not landable (a way to stop one slot that nothing calls yet). Done.
- C2 (D1, D2, D3, D4, D8, D9): not landable (pause, `cut --now` and abort marks that the runner does not read yet).
- C4 (D1, D2, D3, D4, D7, D9): landable (every command works from the CLI; the UI and the docs follow).
- C5 (D1, D5, D6): landable.
- C6 (D2, D3, D4, D8): landable (docs only).

**Forecast:** C2 ~97k (phase 2), C4 ~71k and C5 ~78k (phase 3, or C5 with C6 in phase 4), C6 ~25k: three or four phases in all, under the `phaseCap` of 6.

## Done items that hold

none

## Closed files

- `scripts/lib/backlog-record.ts`
- `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-store-version.json`, `scripts/lib/backlog-store.test.ts`, `scripts/lib/backlog-store-startup.test.ts`
- `scripts/lib/backlog-files.ts`, `scripts/lib/backlog.ts`
- `scripts/lib/story-cut.ts`
- `scripts/lib/story-stage.ts`, `scripts/lib/story-stage.test.ts`
- `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`
- `scripts/lib/launch-requests.ts`, `scripts/lib/launch-requests.test.ts`
- `scripts/launch-driver.ts`, `scripts/launch-driver.test.ts`
- `scripts/lib/run-queue-procs.test.ts`

## Clusters left

In order:

1. **C2 (D1, D2, D3, D4, D8, D9): the commands.** `backlog pause <id>` / `unpause <id>`; `cut --now` (says before it acts that uncommitted work in the run worktree is thrown away) and `--rest idea|drop`; `abort <id> "<reason>"` with `--requeue` (default), `--remove`, `--turn-down`, `--to-idea`, `--force`, `--retro`: it tags the branch tip `aborted/<id>/<date>`, then removes the run worktree, the branch, the handoff and the run state; refuses a story named in another's `after` without `--force`, listing them. Refusals for the cloud and session builds name what to do. `remove` and `turn-down` take a started story only through `abort`. A new module for abort's steps (`scripts/lib/story-abort.ts`) keeps `backlog.ts` small. An abort or `cut --now` of a story a live runner holds only records its mark (the runner ends the phase, C4); one no live runner holds is done by the command itself (abort), or refused for `--now` with the reason. Files:
   - `scripts/lib/backlog-cli.ts:1-60`, `:300-340` (the `cut` command), `:640-771` (`backlogArgs`)
   - `scripts/backlog.ts:1-80` (imports), `:180-305` (`turnDown`, `removeStory`, `cutStory`), `:740-843` (`runCommand`)
   - `scripts/lib/backlog-commands.ts` (`CLOUD_OWNED`, `SESSION_OWNED`; an abort mark, if C2 records one, is a new command beside `cut-set`)
   - `scripts/backlog.test.ts` (the `cut` tests at about 1219-1253; read by grep)
   - new `scripts/lib/story-abort.ts` and its test
2. **C4 (D1, D2, D3, D4, D7, D9): the runner.** The pause holds a story at its next step boundary and frees its slot, with no stop; the loop does not take a paused story up; `cut --now` and an abort under way end the slot with `endStoryPhase` (Facts), reset the run branch to the landable cluster's last commit (commits named `<id> C<n>:` or `<id> C<m>, C<n>:`), and then by decision 2 (a) below; `--rest idea|drop` in the cut prompt and in `acceptSplit`; *cut by the user* in place of *at the phase cap* in the three functions when the split came from a user's cut; `abort --retro` has the runner run the retro before the removal. The runner's slot facts gain `paused` for the stage word (`runner-status.ts`, which builds `SlotStageFacts`). Files:
   - `scripts/lib/run-queue-phases.ts:55-125` (the cut read, the launch), `:195-215` (`clearCut` after `DONE`), `:290-310` (`cutStop`), `:385-430` (the merge steps), `:840-880` (`retro`)
   - `scripts/lib/run-queue-split.ts` (whole, 107 lines)
   - `scripts/conduct.ts:120-140` (`--cut`), `:195-225` (`conductArgs`, `parseArgs`), `:243-260` (`buildPrompt`); `scripts/conduct.test.ts`
   - `scripts/run-queue.ts` (the pick, by grep for `rankedNext` and `slotBlock`; where a slot runs `runPhases`, about 1100-1120)
   - `scripts/lib/run-queue-procs.ts` (open: see Open files)
   - `scripts/lib/runner-status.ts` (slot facts: `paused`)
   - `scripts/run-queue-cut.test.ts` (whole, 50 lines; still passes as it stands), or new `scripts/run-queue-stop-now.test.ts` for the new runner tests
3. **C5 (D1, D5, D6): the runner UI.** **Cut**, **Abort** and **Pause** / **Resume** per slot, each with a confirmation that shows the handoff's **Landable cut:** line; the status body carries the cut, the pause and that line (`backlogStorySchema` gains `cut` and `paused`, as `run-queue-status.ts`'s `BacklogStoryView` already has). The server runs the `backlog` commands as it does for `resume-story`. Files:
   - `scripts/lib/runner-api.ts:95-210` (`statusSlotSchema`, `statusBodySchema`), `:225-246` (`backlogStorySchema`), `:405-532` (`ACTIONS`, `ACTION_SCHEMAS`)
   - `scripts/runner-ui.ts:220-260` (the action switch)
   - `scripts/runner-ui/cards.ts:220-360` (slot cards and their buttons), `scripts/runner-ui/story-marks.ts`, `scripts/runner-ui/stage-view.ts`
   - `scripts/runner-ui.test.ts`, `scripts/runner-ui-live.test.ts` (by grep)
4. **C6 (D2, D3, D4, D8): the docs.** Files:
   - `docs/meta/procedures/queues.md` (`#cutting-a-story`: the mark is now in the store, `--now`, `--rest idea|drop`; `#stops`; `#the-driver-session`: a loop step for the cancel entry, as in Facts)
   - `docs/meta/procedures/conducting.md` (`#cap-cut`: `--rest idea|drop`, the short split session)
   - `docs/meta/procedures/backlog.md` (`#commands-and-checks`, `#turning-down`: `pause`, `abort`; `#story-state-files`: the record holds `cut` and `paused`)

## Open files

- `scripts/backlog.ts`: C1 changed only `cutStory` (lines about 276-301) to write the mark through `writeCut(root, id, mark, by)` / `clearCut(root, id, by)` with no file path in its lines; C2 adds `--now`, `--rest idea|drop`, `pause`, `unpause`, `abort`, and the `remove` / `turn-down` route through `abort`.
- `scripts/backlog.test.ts`: C1 moved the two `backlog: cut` tests (about 1219-1253) onto the store (`storeFor(root).story(storyId("r"))?.cut`); C2 adds its own tests there.
- `scripts/lib/backlog-commands.ts` (and its test): C1 added `cut-set`, `cut-cleared`, `pause-set`; C2 may add an abort command beside them.
- `scripts/lib/run-queue-procs.ts`: C3 tracks only `runAgent` and the `conduct` spawn by story; `runLogged`, `capture` and `npmRun` (npm ci, the gate's npm scripts, optimize, retro-pack) are not tracked by story, so `killStory` leaves them. C4 decides whether a `cut --now` during the gate must end those too (that needs a story id through `Deps` and the runner's phase loop, `scripts/lib/run-queue-phases.ts`).

## Facts

- **Record fields** (`scripts/lib/backlog-record.ts`): `CUT_RESTS = ["story", "idea", "drop"]`, `CutRest`; `cutMarkSchema` / `CutMark` = `{ reason, rest, by: Who, at: ISO, now?: true, phase?: string }`; `pauseSchema` / `Pause` = `{ by: Who, at: string }`; `StoryRecord` gains `cut?: CutMark` and `paused?: Pause`, outside `life`.
- **Commands** (`scripts/lib/backlog-commands.ts`): `{ kind: "cut-set", id, mark }`, `{ kind: "cut-cleared", id }`, `{ kind: "pause-set", id, on }` (on sets `paused: { by, at }` from the command's writer and time; off removes the key). None is `OWNED_BY_SESSION`. The runner's life commands leave both fields alone.
- **`scripts/lib/story-cut.ts`** exports `CUT_RESTS`, `CutMark`, `CutRest`, `readCut(root: Checkout, id): CutMark | null`, `writeCut(root, id, mark, by: Who = "runner")`, `clearCut(root, id, by: Who = "runner"): boolean`, `readPause(root, id): Pause | null`, `setPause(root, id, on, by: Who)`, all through `storeFor(root)` and `sendCommand` (a refusal throws a `RunError`). The old file `tmp/state/queues/cut/<id>.json` and `cutFile` are gone.
- **Store** at version 14; step 13 (`cutMarksInRecords`) reads each `<cutFolder>/<id>.json` (default `oldCutFolder(file)`, `tmp/state/queues/cut/` of the main checkout) into its record and removes the folder after commit; `UpgradeOptions` and `StoreUpgrade` gain `cutFolder`. Every git scene whose snapshot holds the version was recorded again.
- **`Story`** (`scripts/lib/backlog.ts`) gains `cut?: CutMark` and `paused?: Pause` from the record (`joinBacklog`). `run-queue-status.ts`'s `BacklogStoryView` gains `cut: CutMark | null` and `paused: boolean`; a story line under way ends its park with `, cut (<reason>; rest <rest>[, now][, at phase <p>])`.
- **Stage** (`storyStage`): `StageInput.paused?: boolean`; a paused idle story is `paused at <step or phase>`, a paused one its slot still runs `<status word>, pausing` (both `warn`); park and stop come first. `SlotStageFacts` carries `paused` through `slotStage`.
- **Ending one slot** (`scripts/lib/run-queue-procs.ts`): `endStoryPhase(root: string, id: string, opts: { transport: Transport; clock?: LaunchClock; waitMs?: number; pollMs?: number; launches?: string }): Promise<{ ended: boolean; line: string }>`. Under `session` it cancels the story's open launch requests and waits for each to end (its `conduct` reads the answer and exits on its own); under `-p` it sends SIGTERM to the story's process groups and waits; either way it gives up after `END_WAIT_MS` (10 minutes) with `ended: false`. Also `killStory(id, signal = "SIGTERM"): number` and `track(child, story: string | null = null)`; `active` is keyed by story; `killActive` is as before.
- **Launch cancels** (`scripts/lib/launch-requests.ts`): `cancelStoryLaunches(dir, story, o?): Promise<CancelOutcome>` with `CancelOutcome = { ended, answered: StoredRequest[], line }`; `pendingCancels(dir)`, `takeCancel(dir, id, now, pid?)`, `cancelText(request)`, `CANCEL_ERROR = "cancelled"`, `CANCEL_WAIT_MS`, `realClock`. No request field was added: the runner writes `<id>.cancel.json` (`{pid, at}`) for a claimed request, and the `wait` that prints it writes `<id>.cancel-told.json`, so it prints once. A request no driver has claimed yet is answered by the runner itself (`error: "cancelled"`, `driverSession: null`). A request already answered is left alone.
- **What `launch-driver wait` prints for a cancel**, before any new request, and what the driver does (C6 writes it into `queues.md#the-driver-session`):
  ```
  launch-driver: cancel <request>
    description: <description>
    stop: the agent this session started for <request>, with TaskStop
    then: npm run -s launch-driver -- done <request> --agent <its agent id> --error cancelled
  ```
  The driver stops that agent with TaskStop, then runs the `done` line; an agent that had already finished gets one `done` only. `waitForRequest` returns `WaitEntry | null`, `{ kind: "launch" | "cancel"; request }`.
- `conduct --final --cut "<reason>"` makes a cut's final phase; `PhaseLaunch.cut` carries the reason.
- The runner UI posts `POST /api/control/<action>`; `ACTIONS` and `ACTION_SCHEMAS` are in `scripts/lib/runner-api.ts`, handled in `scripts/runner-ui.ts`.
- The default `phaseCap` is 6 and the default `contextThreshold` is 300 (thousands of tokens), `scripts/lib/run-queue-settings.ts`.

## Decisions settled

- **How `cut --now` and an abort end a phase under the driver session** (blocking, Process; the user, 2026-12-19): (a), a cancel on the launch request, built in C3 as in Facts; under `-p` the story's process groups are killed.
- **What lands on `cut --now`, and who writes the rest** (blocking, Process; the user, 2026-12-19): (a). The runner writes the rest itself: after the reset, a new story (or an idea, or nothing, by `--rest`) whose Definition of Done is the story's bullets that the handoff's **Done items that hold** does not list, with the handoff's **Clusters left** and **Facts** copied in as its design text; this story's Definition of Done is trimmed to the items that hold, the handoff goes, then the gate and the merge. The short owner session runs only when the **Landable cut:** line names a cluster no commit is named for; with `Landable cut: none`, `--now` is refused, naming plain `cut` and `abort`.
- **The marks are record fields outside `life`** (autonomous, code shape): the store's life commands replace only `life`, so a `cut` or `pause` a command writes beside it is never overwritten by the runner's saves (checked in C1's command test).
- **The pause's step boundary** (autonomous, following the story): a pause takes effect before the story's next phase, fresh or a rest (before its rebase), and before its end steps; the gate and the fix after an owner returns run on, and so does a merge once begun. `pause` is refused for a story not started (it is not under way; `priority` or `last` holds it), one merging, and one done.
- **An abort under way stops the phase first** (autonomous, following the story): an abort lands nothing, so a phase under way is ended at once as `cut --now` ends one (`endStoryPhase`), and the command says the work under way is thrown away before it acts.
- **`abort --retro` runs through the runner** (autonomous, code shape): the retro needs the run worktree and, under `transport` `session`, the driver; so `--retro` records the abort for the runner, which runs the retro in the run worktree, commits its tips file to `main` alone, then removes the run. With no runner live, the command says the abort waits for the runner's next start. An abort without `--retro` of a story no live runner holds is done by the command itself.
- **The split wording comes from the claim** (autonomous, code shape): `SplitClaim` gains whether the final phase was a user's cut, and the three functions say *cut by the user* for it; a split's record keeps the cause, so `addSplitDependents` and `logSplitNotes`, which run later, read it there.
- **Cancels are side files, not request fields** (autonomous, code shape; C3): a driver on older code passes `<id>.cancel.json` over unread instead of refusing a request it cannot parse.
