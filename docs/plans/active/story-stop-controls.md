**Status:** IN PROGRESS, 2026-12-19, phase 3 done (C1, C3, C2 and C4 committed); phase 4 takes C5 and C6

**Landable cut:** C4: D7 and D9 hold through it

## Work map

- D1 (pause: record field, `backlog pause` / `unpause`, the runner's hold at a step boundary, the UI control, the stage word): C1 (field, stage word: done), C2 (commands: done), C4 (runner hold, slot freed: done), C5 (UI). Open.
- D2 (`cut --now`: end one slot, reset to the landable cluster's last commit, gate and merge with no owner, else a short owner session): C3 (stopping one slot: done), C2 (flag, warning about uncommitted work: done), C4 (reset, split, merge: done), C6 (docs). Open.
- D3 (`abort`: tag, remove worktree, branch, handoff, run state; `--requeue` / `--remove` / `--turn-down` / `--to-idea`; `after` refusal and `--force`): C3 (stopping a phase under way: done), C2 (command: done), C4 (the runner's side: done), C6 (docs). Open.
- D4 (`cut --rest idea` and `--rest drop`): C1 (`CUT_RESTS`, the flag: done), C2 (its words in `cut`: done), C4 (prompt and runner: done), C6 (docs). Open.
- D5 (cut mark and pause as fields of the story's record, store version raised, upgrade step, shown by `--status` and the runner UI): C1 (store, upgrade, `--status`: done), C5 (runner UI). Open.
- D6 (runner UI: Cut, Abort, Pause per slot, each confirmed and showing the **Landable cut:** line): C5. Open.
- D7 (wording *cut by the user* in `acceptSplit`, `addSplitDependents`, `logSplitNotes`): C4. Holds.
- D8 (cloud and session builds: work there, or each refusal names what to do): C2 (refusals: done), C6 (docs). Open.
- D9 (`abort --retro`): C2 (flag, mark: done), C4 (the runner runs the retro: done). Holds.

- C1 (D1, D4, D5): landable. Done.
- C3 (D2, D3): not landable (a way to stop one slot that nothing calls yet). Done.
- C2 (D1, D2, D3, D4, D8, D9): not landable (pause, `cut --now` and abort marks that the runner does not read yet). Done.
- C4 (D1, D2, D3, D4, D7, D9): landable (every command works from the CLI; the UI and the docs follow). Done.
- C5 (D1, D5, D6): landable.
- C6 (D2, D3, D4, D8): landable (docs only).

**Forecast:** C5 ~78k and C6 ~25k (phase 4): four phases in all, under the `phaseCap` of 6.

## Done items that hold

- D7: phase 3, `scripts/run-queue-stop-now.test.ts` (*cut by the user* in the split's commit and the merge's note) and `scripts/run-queue.test.ts` (the phase cap's wording as before).
- D9: phase 3, `scripts/run-queue-stop-now.test.ts` (an abort with `--retro` runs the retro, commits its tips file on main, then aborts).

D2, D3 and D4 work from the CLI and the runner since phase 3 (the same test file); each holds once C6 writes its docs.

## Closed files

- `scripts/lib/backlog-record.ts`
- `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-store-version.json`, `scripts/lib/backlog-store.test.ts`, `scripts/lib/backlog-store-startup.test.ts`
- `scripts/lib/backlog-files.ts`, `scripts/lib/backlog.ts`
- `scripts/lib/story-cut.ts`
- `scripts/lib/story-stage.ts`, `scripts/lib/story-stage.test.ts`
- `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`
- `scripts/lib/launch-requests.ts`, `scripts/lib/launch-requests.test.ts`
- `scripts/launch-driver.ts`, `scripts/launch-driver.test.ts`
- `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-procs.test.ts`
- `scripts/backlog.ts`, `scripts/backlog.test.ts`, `scripts/lib/backlog-cli.ts`
- `scripts/lib/backlog-commands.ts`, `scripts/lib/backlog-commands.test.ts`
- `scripts/lib/story-abort.ts`
- `scripts/lib/git-scenes/cli-backlog.ts`, `scripts/lib/git-answers/cli-backlog.json`, `scripts/lib/git-answers/run-queue-stops.json`
- `scripts/lib/run-queue-stop-now.ts`, `scripts/run-queue-stop-now.test.ts`
- `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-split.ts`, `scripts/lib/run-queue-deps.ts`, `scripts/lib/run-queue-world.ts`
- `scripts/run-queue.ts`, `scripts/run-queue-cut.test.ts`, `scripts/lib/backlog-queue.ts`
- `scripts/conduct.ts`, `scripts/conduct.test.ts`
- `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`

## Clusters left

In order:

1. **C5 (D1, D5, D6): the runner UI.** **Cut**, **Abort** and **Pause** / **Resume** per slot, each with a confirmation that shows the handoff's **Landable cut:** line; the status body carries the cut, the pause and that line (`backlogStorySchema` gains `cut` and `paused`, as `run-queue-status.ts`'s `BacklogStoryView` already has; `statusSlotSchema` gains `paused: z.boolean()`, which `RunnerSlot` now carries). The server runs the `backlog` commands as it does for `resume-story`. Files:
   - `scripts/lib/runner-api.ts:95-210` (`statusSlotSchema`, `statusBodySchema`), `:225-246` (`backlogStorySchema`), `:405-532` (`ACTIONS`, `ACTION_SCHEMAS`)
   - `scripts/runner-ui.ts:220-260` (the action switch)
   - `scripts/runner-ui/cards.ts:220-360` (slot cards and their buttons), `scripts/runner-ui/story-marks.ts`, `scripts/runner-ui/stage-view.ts`
   - `scripts/runner-ui.test.ts`, `scripts/runner-ui-live.test.ts` (by grep)
2. **C6 (D2, D3, D4, D8): the docs.** Files:
   - `docs/meta/procedures/queues.md` (`#cutting-a-story`: the mark is now in the store, `--now`, `--rest idea|drop`, pause and abort as Facts say the runner does them; `#stops`; `#the-driver-session`: a loop step for the cancel entry, as in Facts)
   - `docs/meta/procedures/conducting.md` (`#cap-cut`: `--rest idea|drop`, the short split session)
   - `docs/meta/procedures/backlog.md` (`#commands-and-checks`, `#turning-down`: `pause`, `unpause`, `abort`, and `remove` / `turn-down` of a started story only through `abort`; `#story-state-files`: the record holds `cut`, `paused` and `abort`; `#who-sets-a-priority`: the runner also stages the priority of the rest story a cut now writes)
   - `docs/meta/procedures/session-builds.md` (`#keeping-in-step`: one line that a session build's story takes no pause, cut or abort mark, the commands refusing it)

## Open files

none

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
- **Abort mark** (`scripts/lib/backlog-record.ts`): `ABORT_THENS = ["requeue", "remove", "turn-down", "to-idea"]`, `AbortThen`; `abortMarkSchema` / `AbortMark` = `{ reason, then: AbortThen, force?: true, retro?: true, by: Who, at: ISO }`; `StoryRecord` gains `abort?: AbortMark`, outside `life`, under store version 14 (no upgrade step: version 14 is not on `main` yet). Commands: `{ kind: "abort-set", id, mark }` (not `OWNED_BY_SESSION`) and `{ kind: "aborted", id }` (`OWNED_BY_SESSION`): the life goes back to `todo` (`toTodo`, so `takenUp`, phases and journal go) with its stop lifted, and `cut`, `paused` and `abort` go; priority, `spent` and sessions stay.
- **`scripts/lib/story-abort.ts`** exports `ABORT_THENS`, `AbortMark`, `AbortThen`, `readAbort(root, id, git?): AbortMark | null`, `writeAbort(root, id, mark, by, git?)`, `abortRun(root, id, mark, git, now): string[]` (tags `run/<id>`'s tip `aborted/<id>/<YYYY-MM-DD>`, then `-2`, `-3` the same day; folds the worktree's run state; `git worktree remove --force`; `git branch -D`; one commit on `main` deleting the handoff and run state where `main` has them, `<id>: aborted (<reason>), its handoff and its run state deleted`; then sends `aborted`; each git refusal throws naming what is done), `ideaPath(id)` = `docs/backlog/ideas/<id>.md`, `ideaText(storyText, id, reason, day)` and `storyToIdea(root, id, reason, by, git, now)` (one commit writing the idea and deleting the story file, then `removed`).
- **`finishAbort(root, id, git = realGit, now = () => new Date(), given: AbortMark | null = null): string[]`**, exported from `scripts/backlog.ts`, is what the runner calls to carry out an abort mark (C4): it reads the mark when `given` is null (throws when there is none), runs `abortRun`, then requeues, or runs `removeStory` (with `{ force }`, which skips the live runner's check, so the runner may call it for a story its lock holds), `turnDown` (with `force`) or `storyToIdea`, each as `mark.by`. An outcome that fails after the run is gone throws, naming the command that finishes it.
- **The commands** (`scripts/backlog.ts`; `BacklogArgs` in `scripts/lib/backlog-cli.ts`): `{ command: "pause"; id; on }` for `pause` / `unpause`; `cut` gains `now: boolean`; `{ command: "abort"; id; reason; then: AbortThen; force; retro }`. `cut --now` is refused unless a live runner's lock holds the story and the handoff on `refs/heads/run/<id>` (`git show`) has a **Landable cut:** value starting `C<n>` (`landableCut` of `scripts/lib/handoff-check.ts`, matched with `/^(C\d+)\b/`); it writes the mark with `now: true`. `abort` of a story the live runner holds, or with `--retro`, writes the abort mark only; any other is carried out at once by `finishAbort`. Pause and abort are refused for a story not started or done; pause also for one merging, abort for one merging in the live runner or whose branch `main` holds. Cloud and session refusals name what to do (`ownedRefusal` in `scripts/backlog.ts`).
- `conduct --final --cut "<reason>"` makes a cut's final phase; `PhaseLaunch.cut` carries the reason.
- The runner UI posts `POST /api/control/<action>`; `ACTIONS` and `ACTION_SCHEMAS` are in `scripts/lib/runner-api.ts`, handled in `scripts/runner-ui.ts`.
- The default `phaseCap` is 6 and the default `contextThreshold` is 300 (thousands of tokens), `scripts/lib/run-queue-settings.ts`.

- **The runner's pause** (`scripts/lib/run-queue-stop-now.ts`, `pauseHold`): at the top of each pass of `runPhases`, before the cut and cap checks, the graceful stop and the rebase, for a fresh phase and a rest alike; and at `finishing` before the end steps while the journal has no step begun (`finishMarks`). The slot is given up with no stop (`giveUpSlot`, `SlotEnd` `yielded`); `pickStory` never carries on, takes back or starts a paused story; with nothing else to run, the runner exits 3 naming it (`noneReady`), so after `unpause` it is launched again, as after a park.
- **The runner's abort** (`carryOutAbort`): an abort mark is carried out at the top of each pass of `runPhases`, and at `finishing` (`finishMarks`); `pickStory` carries a story with an abort mark first, stopped, parked or paused (`PickContext.aborted`), and `fill` clears no stop or park for it. With `retro`, `runRetro` (exported from `run-queue-phases.ts`, the retro after its gate) runs first, and the files it committed under `docs/backlog/ideas/` go to `main` in one commit, `<id>: the retro of its aborted run`; then `finishAbort` in the main checkout's lock; a failure stops the story.
- **Ending a phase at once** (`watched`): while an owner session or its fix runs, the runner reads the story's marks every `STOP_POLL_MS` (15 s, `deps.stopPoll`) and, on an abort or a cut with `now`, calls `deps.endPhase(id, transport)` (`endStoryPhase`). A mark that comes during the gate, a rebase or an end step acts at the next boundary.
- **The cut now** (`cutNow`): throws away uncommitted work (`reset --hard`, `clean -fd`), reads the handoff's **Landable cut:** cluster and the branch's newest commit whose subject names it (`git log --format=%H%x09%s main..HEAD`, `<id> C3:` or `<id> C2, C3:`). None: the mark loses `now` and the phase runs again as the cut's final phase, the short owner session. Found: the branch is reset to it and one commit (`<id>: cut now by the user at C<n> (<reason>): …, its handoff deleted`) writes the rest by `rest`: a story `<id>-rest` (then `-rest-2`) with `from`, the parent's epic, effort and areas, its Definition of Done the bullets **Done items that hold** does not name whole, and the handoff's **Clusters left** and **Facts** as `##` sections, taken as a split (`acceptSplit`: `capSplit`, the staged priority); an idea `docs/backlog/ideas/agent-created/<id>-rest.md`; or nothing. The parent's Definition of Done keeps the items that hold, with a line after its opening naming where the rest went. Then the gate (`phaseGate`, now exported); a failure stops the story with the mark plain at that phase, so a resume runs the cut's owner session to fix it; a pass records the phase finished (`phase-skipped`), and the story merges.
- **The cut mark** stays on the record until the merge's `done` and is cleared after it (`merge`), so the split's steps say *cut by the user*: `SplitClaim` gains `cut: CutMark | null`; `acceptSplit` refuses a split from a cut whose rest is `idea` or `drop`.
- **conduct** `--cut-rest idea|drop`, only with `--cut` (`CUT_BACK_RESTS`, `CutBackRest`): the cut's prompt sends the rest to an idea or drops it, with no `- Split:`. `PhaseLaunch.cutRest`; `phaseArgs` passes it.
- **`RunnerSlot.paused: boolean`** (`scripts/lib/runner-status.ts`), from the story's record; `slotStage` reads it.
- **The test world** (`scripts/lib/run-queue-world.ts`): `w.pollNow()` ends the mark reads' waits, `w.ended` lists each `deps.endPhase` (`<id> <transport>`), and an ended gated phase fails as an ended `conduct` does.

## Decisions settled

- **How `cut --now` and an abort end a phase under the driver session** (blocking, Process; the user, 2026-12-19): (a), a cancel on the launch request, built in C3 as in Facts; under `-p` the story's process groups are killed.
- **What lands on `cut --now`, and who writes the rest** (blocking, Process; the user, 2026-12-19): (a). The runner writes the rest itself: after the reset, a new story (or an idea, or nothing, by `--rest`) whose Definition of Done is the story's bullets that the handoff's **Done items that hold** does not list, with the handoff's **Clusters left** and **Facts** copied in as its design text; this story's Definition of Done is trimmed to the items that hold, the handoff goes, then the gate and the merge. The short owner session runs only when the **Landable cut:** line names a cluster no commit is named for; with `Landable cut: none`, `--now` is refused, naming plain `cut` and `abort`.
- **The marks are record fields outside `life`** (autonomous, code shape): the store's life commands replace only `life`, so a `cut` or `pause` a command writes beside it is never overwritten by the runner's saves (checked in C1's command test).
- **The pause's step boundary** (autonomous, following the story): a pause takes effect before the story's next phase, fresh or a rest (before its rebase), and before its end steps; the gate and the fix after an owner returns run on, and so does a merge once begun. `pause` is refused for a story not started (it is not under way; `priority` or `last` holds it), one merging, and one done.
- **An abort under way stops the phase first** (autonomous, following the story): an abort lands nothing, so a phase under way is ended at once as `cut --now` ends one (`endStoryPhase`), and the command says the work under way is thrown away before it acts.
- **`abort --retro` runs through the runner** (autonomous, code shape): the retro needs the run worktree and, under `transport` `session`, the driver; so `--retro` records the abort for the runner, which runs the retro in the run worktree, commits its tips file to `main` alone, then removes the run. With no runner live, the command says the abort waits for the runner's next start. An abort without `--retro` of a story no live runner holds is done by the command itself.
- **The split wording comes from the claim** (autonomous, code shape): `SplitClaim` gains whether the final phase was a user's cut, and the three functions say *cut by the user* for it; a split's record keeps the cause, so `addSplitDependents` and `logSplitNotes`, which run later, read it there.
- **The abort mark joins version 14** (autonomous, code shape; C2): store version 14 is this story's and not on `main` yet, so the `abort` field needs no version of its own nor an upgrade step.
- **Where an aborted story's idea goes** (autonomous, following `ideas.md#folder-and-links`; C2): `docs/backlog/ideas/<id>.md`, the root, since the user chose the abort and the idea may be a new feature; its text is the story's opening as **Problem**, its other sections as **Sketch** and its **Open decisions** as **Open questions**.
- **Which stories abort and pause refuse** (autonomous, following the story; C2): abort refuses a story not started (`remove` or `turn-down` drops it), one done, one merging in the live runner, and one merging whose branch `main` holds already; pause refuses one paused already. `after` blocks an abort of any outcome without `--force`.
- **Cancels are side files, not request fields** (autonomous, code shape; C3): a driver on older code passes `<id>.cancel.json` over unread instead of refusing a request it cannot parse.
- **Which steps a cut now or an abort ends at once** (autonomous, code shape; C4): only an owner session (a phase or its fix); the gate, a rebase and the end steps run on, and the mark acts at the next boundary, so `runLogged`, `capture` and `npmRun` stay untracked by story.
- **Where the split's cause is read** (autonomous, code shape; C4, in place of the claim alone): `acceptSplit` reads it from its claim, and `addSplitDependents` and `logSplitNotes` from the parent's cut mark, which stays until the merge's `done`, since a story file's `capSplit` has no room for a cause.
- **Which items a cut now's rest takes** (autonomous, following decision 2; C4): each Definition of Done bullet that **Done items that hold** does not name whole; a part (`D3a`) holds no item.
- **A cut now whose branch fails the gate** (autonomous, following the story; C4): the story stops, and its mark becomes a plain cut at that phase, so a resume's owner session fixes the branch and lands it.
