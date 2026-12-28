# Runner machine limits: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 1 done (C1 built, the full check passes).
**Landable cut:** C1: D2, D3 and D4 hold through it.

## Work map

Forecast: 2 phases, as the story's `size` says: C1 in phase 1, C2 and C3 with the landing in phase 2.

- D1: the heavy slots, the test slots and the free-memory floor are in the machine's folder or the one the settings name (C1, done); the load samples are still in the main checkout's `tmp/state/` (C2). Open.
- D2: two clones of different projects never hold more heavy slots than the machine allows. C1. Holds.
- D3: a waiting check names the project and command that hold the slot, and a dead holder's slot is free. C1. Holds.
- D4: a checkout on the older version and a newer one don't both take a heavy slot. C1. Holds.
- D5: two containers that mount the folder share the slots, tried in the dev container and beside it. The code and what the mount needs are there (C1); the trial is C3's. Open.
- D6: `--status` and the runner page list the machine's other runners by project, with what each is at. C2. Open.
- D7: the pages say what is shared and what isn't, the usage limit included. C1 wrote `slots.md#one-machine`; C2 adds the load samples and the list of runners to it. Open.
- D8: `npm run verify -- --changed` passes. C2 and C3, each for its own change. Open.

Clusters:

- C1 (D1, D2, D3, D4, D5, D7): landable. Done: the machine's folder and its limits, the slots in it, the settings key, the page.
- C2 (D1, D6, D7, D8): landable. The load samples in the folder, a presence file for each runner, the status, the runner page.
- C3 (D5, D8): landable. The trial with a second container, the landing.

## Done items that hold

- D2: `runner/src/lib/heavy-lock.test.ts`, *two clones of different projects share the machine's one slot* (two processes on real `flock`, each asking for two slots), and *takes no more slots than the machine allows*.
- D3: the same test: the waiter names `acme` and its command, and gets the slot once the holder's processes are killed.
- D4: the tests under *beside an older version*, and a trial on 2026-12-28 of `main`'s `heavy-lock.mjs` beside this one in a throwaway clone, in both orders: the second waited for the first each time.

## Closed files

- `runner/src/lib/machine-folder.ts`
- `runner/src/lib/machine-folder.test.ts`
- `runner/src/lib/heavy-lock.mjs`
- `runner/src/lib/heavy-lock.d.mts`
- `runner/src/lib/heavy-lock.test.ts`
- `runner/src/lib/git-scenes/heavy-lock.ts`
- `runner/src/lib/project-settings.ts`
- `runner/src/runner-ui/live-stats-view.ts`
- `runner/src/test.mjs`
- `scripts/test.mjs`
- `runner/docs/project-settings.md`
- `runner/docs/conducting.md`
- `runner/docs/planning.md`
- `.runner/rules/conducting.md`
- `.runner/rules/planning.md`

## Clusters left

- C2 (D1, D6, D7, D8), ~66k: `runner/src/lib/machine-load.ts`, `runner/src/lib/machine-load.test.ts`, `runner/src/lib/machine-runners.ts` (new), `runner/src/lib/parallel-advice.ts`, `runner/src/lib/runner-status.ts`, `runner/src/lib/runner-api.ts`, `runner/src/lib/git-scenes/runner-status.ts`, `runner/src/lib/live-locks.ts`, `runner/src/lib/live-stats.test.ts`, `runner/src/lib/token-report-around.ts`, `runner/src/token-report.mjs`, `runner/src/machine-load.ts`, `runner/src/run-queue.ts`, `runner/src/runner-ui/status-panel.ts`, `runner/docs/slots.md`, `.runner/rules/slots.md`, `runner/docs/runner-ui.md`
- C3 (D5, D8), ~10k: `runner/docs/slots.md`

## Open files

- `runner/src/lib/live-locks.ts`: `checkoutsMemory` (line 59) reads `machineLoadLog(mainRoot)`; the rest is done.
- `runner/src/lib/runner-api.ts`: the status's schema gains the other runners; `holderSchema` (line 158) is done.
- `runner/src/lib/live-stats.test.ts`: line 165 writes the old path `tmp/state/machine-load.jsonl`.
- `runner/docs/slots.md`: *One machine, several projects* gains the load samples, the runners' files and where they are listed, and *Overload* says where the samples are now.

## Facts

- From `runner/src/lib/machine-folder.ts`: `machineFolder(mainRoot: string, env: NodeJS.ProcessEnv = process.env): string`; `projectName(root: string): string | undefined`; `machineLimits(folder: string): MachineLimits`; `MACHINE_ENV` is `STORY_RUNNER_MACHINE`. `machineFolder` makes nothing: a writer makes its own folder. `npm test` points the variable at a temporary folder for every test.
- From `runner/src/lib/live-process.mjs`: `holderOf(pid, machine)`, `holderState(holder, machine): "alive" | "dead" | "elsewhere"`, `steadyStamp(machine): { at: number; boot?: string }`, `sinceStamp(stamp, machine): number | null` (null once the machine has restarted). Containers of one machine share its boot and its steady clock, and not its pids.
- C2's design. Samples: `machineLoadLog(mainRoot)` in `runner/src/lib/machine-load.ts` becomes `<machine folder>/machine-load/<project>-<short hash of the main root>.jsonl`, so its readers keep their call; the sampler's start copies an older `tmp/state/machine-load.jsonl` there once and removes it, since the verdict reads a day of it. Each sample gains the number of stories the machine's other runners have under way, and `parallel-advice.ts` counts them where it asks how loaded the machine is.
- C2's design. Runners: each runner writes `<machine folder>/runners/<project>-<hash of host and main root>.json` at its start and at each sample (every 30 s), and removes it at its end: `holderOf()`, `project`, `root`, `started`, `steadyStamp()`, and each story under way with its stage word (`slotStage` in `runner/src/lib/story-stage.ts`), or why it idles. A reader leaves out its own, one whose holder is `dead`, and one `elsewhere` whose stamp is older than two minutes or of another boot. `startSampler` is called in `runner/src/run-queue.ts` (about line 1439); `runnerStatus` and `runnerLine` in `runner/src/lib/runner-status.ts` gain the list, and `renderStatus` in `status-panel.ts` a row.
- `npm --prefix runner run record-git -- --all --check` holds every recorded scene to changed git calls; all matched after C1.
- D5's trial. This dev container has no Docker client or socket, and no CAP_SYS_ADMIN, so no second container can be started from inside it: the user has to start the one beside it. The workspace is a bind mount of the host's folder, which `/proc/self/mountinfo` names, so a container that mounts that folder at `/workspaces/clarity-language` sees the same files with no rebuild. Make a throwaway clone under `tmp/scratch/` with no `.git/heavy-slots/`, so that only the machine's folder is tried; set `STORY_RUNNER_MACHINE` to a folder beside it, `HEAVY_CHECKOUT_HELD=1` (skips the checkout lock) and `HEAVY_MIN_FREE_MB=0`; and run `node runner/src/run-heavy.mjs sleep 60` in both. The image needs Node 24, git and flock, as `node:24` should have; that is not checked here.
- The user's answer is needed for that trial only. Raise it as a decision once C2 is committed: run it beside the container, or accept the tests with a faked second host in its place.
- Approach check: none was called for.

## Decisions settled

- The default folder is `story-runner` under `$XDG_STATE_HOME`, else `~/.local/state`. `STORY_RUNNER_MACHINE` names another for one process or container, then the settings' `machine.folder`, read from the main checkout so every worktree of a clone agrees. Autonomous (following the design): the epic asks for one folder for the user and a settings key.
- The machine's counts are in `limits.json` in that folder, and `HEAVY_SLOTS` or `TEST_SLOTS` in one project's environment can only lower them. Autonomous (following the design): with a count per environment, the project with the higher one would pass the machine's limit.
- A run also takes the clone's older slot of the same number, where that folder exists, in one chain of two `flock -n`. Autonomous (code shape). A follow-up takes it out later.
- Between containers no ticket orders a waiter of another host; each container keeps its own order. Autonomous (code shape): a pid can't be looked up across them, and the slot is safe with `flock` whatever the order.
- The memory guard's readings and the heavy-run log stay each clone's own. Autonomous (following the design): the epic names the slots, the floor and the samples only.
- Each project's load samples get a file of their own in the folder, rather than one file that several processes append to and trim. Autonomous (code shape).
