**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight, parked on two decisions for the user)

**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

- D1 (pause: record field, `backlog pause` / `unpause`, the runner's hold at a step boundary, the UI control, the stage word): C1 (field, stage word), C2 (commands), C4 (runner hold, slot freed), C5 (UI). Open.
- D2 (`cut --now`: kill one slot, reset to the landable cluster's last commit, gate and merge with no owner, else a short owner session): C2 (flag, warning about uncommitted work), C3 (stopping one slot), C4 (reset, split, merge), C6 (docs). Open; waits on decisions 1 and 2.
- D3 (`abort`: tag, remove worktree, branch, handoff, run state; `--requeue` / `--remove` / `--turn-down` / `--to-idea`; `after` refusal and `--force`): C2 (command), C3 (stopping a phase under way), C4 (the runner's side), C6 (docs). Open.
- D4 (`cut --rest idea` and `--rest drop`): C1 (`CUT_RESTS`), C2 (flag), C4 (prompt and runner), C6 (docs). Open.
- D5 (cut mark and pause as fields of the story's record, store version raised, upgrade step): C1 (store, `--status`), C5 (runner UI). Open.
- D6 (runner UI: Cut, Abort, Pause per slot, each confirmed and showing the **Landable cut:** line): C5. Open.
- D7 (wording *cut by the user* in `acceptSplit`, `addSplitDependents`, `logSplitNotes`): C4. Open.
- D8 (cloud and session builds: work there, or each refusal names what to do): C2 (refusals), C6 (docs). Open.
- D9 (`abort --retro`): C2 (flag), C4 (the runner runs the retro). Open.

- C1 (D1, D4, D5): landable (the record fields and the store upgrade, with `story-cut.ts`'s callers unchanged).
- C3 (D2, D3): not landable (a way to stop one slot that nothing calls yet).
- C2 (D1, D2, D3, D4, D8, D9): not landable (pause and `cut --now` marks that the runner does not read yet).
- C4 (D1, D2, D3, D4, D7, D9): landable (every command works from the CLI; the UI and the docs follow).
- C5 (D1, D5, D6): landable.
- C6 (D2, D3, D4, D8): landable (docs only).

**Forecast:** C1 ~40k, C3 ~50k, C2 ~97k (one context, ~190k with C1 and C3), C4 ~71k, C5 ~78k, C6 ~25k (one context, ~175k): two working phases after this one at the 300k threshold, three in all, under the `phaseCap` of 6.

## Done items that hold

none

## Closed files

none

## Clusters left

In order:

1. **C1 (D1, D4, D5): the marks in the store.** `cut` and `pause` become fields of the story's record (`storyRecordSchema`), outside `life`; the store version goes from 13 to 14 with an upgrade step that reads each `tmp/state/queues/cut/<id>.json` into its record and removes the file after commit (as the version-7 step removes the old settings file with `afterCommit`); `story-cut.ts` reads and writes the record through the store; `CUT_RESTS` gains `idea` and `drop`, and the mark gains `now`; `story-stage.ts` gains the pause stage word; `--status` shows the cut and the pause. Files:
   - `scripts/lib/backlog-record.ts:85-158`
   - `scripts/lib/backlog-store.ts:73-240` (the upgrade steps; `afterCommit` at 88, the settings-file removal at 229)
   - `scripts/lib/backlog-store-version.json`
   - `scripts/lib/story-cut.ts` (whole, 57 lines)
   - `scripts/lib/story-stage.ts` (whole, 210 lines) and `scripts/lib/story-stage.test.ts`
   - `scripts/lib/run-queue-status.ts:336-427` (`underWay`, `storyLine`, `statusLines`)
   - `scripts/run-queue-cut.test.ts` (whole, 50 lines), the store upgrade tests (`scripts/lib/backlog-store.test.ts`, `scripts/lib/backlog-store-upgrade-dry-run.test.ts`)
2. **C3 (D2, D3): stopping one slot at once.** A way for the runner to end one story's phase under way while the other slots run on. Under the `-p` transport, `run-queue-procs.ts`'s `active` set is one set for every slot: key it by story so that one story's process groups can be ended. Under the `session` transport, the default, there is no process group to end (the phase owner is a subagent of the driver session, and ending `conduct` ends only its wait): this is decision 1. Files:
   - `scripts/lib/run-queue-procs.ts:70-200` (`active`, `track`, `killActive`, `runAgent`), `:340-370` (the `conduct` spawn)
   - `scripts/run-queue.ts:780-800` (slot blocks), `:1100-1120` (where a slot runs `runPhases`)
   - with decision 1 (a): `scripts/lib/launch-requests.ts` (350 lines), `scripts/launch-driver.ts` (164 lines), `scripts/launch-driver.test.ts`
3. **C2 (D1, D2, D3, D4, D8, D9): the commands.** `backlog pause <id>` / `unpause <id>`; `cut --now` (says before it acts that uncommitted work in the run worktree is thrown away) and `--rest idea|drop`; `abort <id> "<reason>"` with `--requeue` (default), `--remove`, `--turn-down`, `--to-idea`, `--force`, `--retro`: it tags the branch tip `aborted/<id>/<date>`, then removes the run worktree, the branch, the handoff and the run state; refuses a story named in another's `after` without `--force`, listing them. Refusals for the cloud and session builds name what to do. `remove` and `turn-down` take a started story only through `abort`. A new module for abort's steps (`scripts/lib/story-abort.ts`) keeps `backlog.ts` small. Files:
   - `scripts/lib/backlog-cli.ts:1-60`, `:300-340` (the `cut` command), `:640-771` (`backlogArgs`)
   - `scripts/backlog.ts:1-80` (imports), `:180-305` (`turnDown`, `removeStory`, `cutStory`), `:740-843` (`runCommand`)
   - `scripts/lib/backlog-commands.ts` (`CLOUD_OWNED`, `SESSION_OWNED`)
   - `scripts/backlog.test.ts` (the `cut` tests; 1298 lines, read by grep)
   - new `scripts/lib/story-abort.ts` and its test
4. **C4 (D1, D2, D3, D4, D7, D9): the runner.** The pause holds a story at its next step boundary and frees its slot, with no stop; the loop does not take a paused story up; `cut --now` and an abort under way end the slot (C3), reset the run branch to the landable cluster's last commit (commits named `<id> C<n>:` or `<id> C<m>, C<n>:`), run the handoff check and the gate and merge, or launch the short owner session (decision 2); `--rest idea|drop` in the cut prompt and in `acceptSplit`; *cut by the user* in place of *at the phase cap* in the three functions when the split came from a user's cut; `abort --retro` has the runner run the retro before the removal. Files:
   - `scripts/lib/run-queue-phases.ts:55-125` (the cut read, the launch), `:195-215` (`clearCut` after `DONE`), `:290-310` (`cutStop`), `:385-430` (the merge steps), `:840-880` (`retro`)
   - `scripts/lib/run-queue-split.ts` (whole, 107 lines)
   - `scripts/conduct.ts:120-140` (`--cut`), `:195-225` (`conductArgs`, `parseArgs`), `:243-260` (`buildPrompt`); `scripts/conduct.test.ts`
   - `scripts/run-queue.ts` (the pick, by grep for `rankedNext` and `slotBlock`)
   - `scripts/run-queue-cut.test.ts` (after C1's edit: C1 closes it only if C4's tests go to a new file, `scripts/run-queue-stop-now.test.ts`)
5. **C5 (D1, D5, D6): the runner UI.** **Cut**, **Abort** and **Pause** / **Resume** per slot, each with a confirmation that shows the handoff's **Landable cut:** line; the status body carries the cut, the pause and that line. The server runs the `backlog` commands as it does for `resume-story`. Files:
   - `scripts/lib/runner-api.ts:95-210` (`statusSlotSchema`, `statusBodySchema`), `:405-532` (`ACTIONS`, `ACTION_SCHEMAS`)
   - `scripts/runner-ui.ts:220-260` (the action switch)
   - `scripts/runner-ui/cards.ts:220-360` (slot cards and their buttons), `scripts/runner-ui/story-marks.ts`, `scripts/runner-ui/stage-view.ts`
   - `scripts/runner-ui.test.ts`, `scripts/runner-ui-live.test.ts` (by grep)
6. **C6 (D2, D3, D4, D8): the docs.** Files:
   - `docs/meta/procedures/queues.md` (`#cutting-a-story`; `#stops`; `#the-driver-session` with decision 1 (a))
   - `docs/meta/procedures/conducting.md` (`#cap-cut`: `--rest idea|drop`, the short split session)
   - `docs/meta/procedures/backlog.md` (`#commands-and-checks`, `#turning-down`: `pause`, `abort`)

## Open files

none

## Facts

- The cut today: `scripts/lib/story-cut.ts` exports `CUT_RESTS = ["story"]`, `CutRest`, `CutMark` (`reason`, `rest`, `by`, `at`, `phase?`), `cutFile(root, id)`, `readCut(root, id)`, `writeCut(root, id, mark)`, `clearCut(root, id)`; its callers are `scripts/backlog.ts` (`cutStory`), `scripts/lib/backlog-cli.ts` (`CUT_RESTS`) and `scripts/lib/run-queue-phases.ts` (`runPhases`, `cutStop`). C1 keeps these names so that the callers stay as they are until C2 and C4.
- The store version is 13 (`scripts/lib/backlog-store-version.json`); `UPGRADE_STEPS` in `scripts/lib/backlog-store.ts` (from line 117) holds one step per version, and a step that only allows new record fields changes nothing and says so (the steps from versions 10, 11 and 12).
- `conduct --final --cut "<reason>"` makes a cut's final phase; `PhaseLaunch.cut` carries the reason.
- The runner's children are tracked in one module-level set, `active`, in `scripts/lib/run-queue-procs.ts`, each spawned `detached`; `killActive` ends them all (the hard stop).
- Under `transport` `session`, a phase's `conduct` writes a launch request and waits; the driver session starts the subagent, and nothing the runner does ends it (`queues.md#the-driver-session`: *A hard stop ends the runner but not a subagent under way*).
- The runner UI posts `POST /api/control/<action>`; `ACTIONS` and `ACTION_SCHEMAS` are in `scripts/lib/runner-api.ts`, handled in `scripts/runner-ui.ts`.
- The default `phaseCap` is 6 and the default `contextThreshold` is 300 (thousands of tokens), `scripts/lib/run-queue-settings.ts`.

## Decisions settled

- **The marks are record fields outside `life`** (autonomous, code shape): the runner writes a story's `life` as it runs, so a `cut` or `pause` a command writes beside it is not overwritten by the runner's next save. C1 checks how the runner saves a record and keeps the fields where its saves do not reach.
- **The pause's step boundary** (autonomous, following the story): a pause takes effect before the story's next phase, fresh or a rest (before its rebase), and before its end steps; the gate and the fix after an owner returns run on, and so does a merge once begun. `pause` is refused for a story not started (it is not under way; `priority` or `last` holds it), one merging, and one done.
- **An abort under way stops the phase first** (autonomous, following the story): an abort lands nothing, so a phase under way is ended at once as `cut --now` ends one (by the same mechanism, decision 1), and the command says the work under way is thrown away before it acts.
- **`abort --retro` runs through the runner** (autonomous, code shape): the retro needs the run worktree and, under `transport` `session`, the driver; so `--retro` records the abort for the runner, which runs the retro in the run worktree, commits its tips file to `main` alone, then removes the run. With no runner live, the command says the abort waits for the runner's next start. An abort without `--retro` of a story no live runner holds is done by the command itself.
- **The split wording comes from the claim** (autonomous, code shape): `SplitClaim` gains whether the final phase was a user's cut, and the three functions say *cut by the user* for it; a split's record keeps the cause, so `addSplitDependents` and `logSplitNotes`, which run later, read it there.

## Decisions for the user

1. **How `cut --now` and an abort end a phase under the driver session.** The story ends the phase by killing the slot's process group, which exists only under the `-p` transport. Under `transport` `session`, the default, the phase owner is a subagent of the driver session, and the runner has no way to end it.
   - (a) A cancel on the launch request: the runner marks the phase's request cancelled, `launch-driver wait` returns it, and the driver stops that agent (the TaskStop tool) and runs `launch-driver done <request> --error cancelled`; the runner waits for that `done` (stopping itself after 10 minutes without one), then cuts. Under `-p`, the slot's process groups are killed. The driver's loop in `queues.md#the-driver-session` gains this step.
   - (b) A hook stop: a PreToolUse hook denies every tool call of the story's agents (owner and leaves, found by their launch request) once the story is cut now, telling them to end their turn; the runner waits for the phase to end, then cuts. No change to the driver; under `-p` the process groups are killed as well.
   - (c) `--now` and an abort under way work only under `-p`; under the session transport they are refused, naming plain `cut` (at the phase's end) or stopping the agent in the driver session by hand.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It ends the phase at once under both transports with one owner of every agent, the driver; (b) leans on agents giving up under denials, and (c) leaves the default transport without the control the story asks for.
2. **What lands on `cut --now`, and who writes the rest.** The story says the runner resets the branch to the landable cluster's last commit and merges *with no owner session*, and *otherwise one short owner session writes the split story*. Read literally, the runner then writes the new story itself; but a split story is written by an owner (`conducting.md#cap-cut`, step 1), and *otherwise* names no case.
   - (a) The runner writes the rest itself: after the reset, a new story (or an idea, or nothing, by `--rest`) whose Definition of Done is the story's bullets that the handoff's **Done items that hold** does not list, with the handoff's **Clusters left** and **Facts** copied in as its design text; this story's Definition of Done is trimmed to the items that hold, the handoff goes, then the gate and the merge. The short owner session runs only when the **Landable cut:** line names a cluster no commit is named for; with `Landable cut: none`, `--now` is refused, naming plain `cut` and `abort`.
   - (b) After the reset, one short owner session always writes the rest (steps 1 and 2 of the cap cut, no new cluster), and the runner then gates and merges; the runner writes no story text.
   - (c) As (a), but with `Landable cut: none` the cut now stops the phase and runs the short owner session from the branch as it is, which lands nothing and writes the whole rest as a new story.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It matches the story's *with no owner session* and keeps the cut immediate; the new story keeps the handoff's map, so the next owner loses nothing, and the owner session stays for the case the runner cannot settle.
