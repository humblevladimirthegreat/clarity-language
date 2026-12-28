# Runner machine limits: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 2 parked on D5's trial (C1 and C2 built).
**Landable cut:** C2: D1, D2, D3, D4, D6, D7 and D8 hold through it.

## Work map

- D1: the heavy slots, the test slots, the free-memory floor and the load samples are in the machine's folder or the one the settings name. C1, C2. Holds.
- D2: two clones of different projects never hold more heavy slots than the machine allows. C1. Holds.
- D3: a waiting check names the project and command that hold the slot, and a dead holder's slot is free. C1. Holds.
- D4: a checkout on the older version and a newer one don't both take a heavy slot. C1. Holds.
- D5: two containers that mount the folder share the slots, tried in the dev container and beside it. The code and what the mount needs are there (C1); the trial is C3's and waits on the user. Open.
- D6: `--status` and the runner page list the machine's other runners by project, with what each is at. C2. Holds.
- D7: the pages say what is shared and what isn't, the usage limit included. C1, C2. Holds.
- D8: `npm run verify -- --changed` passes. C2. Holds, and C3 checks its own change.

Clusters:

- C1 (D1, D2, D3, D4, D5, D7): landable. Done.
- C2 (D1, D6, D7, D8): landable. Done: the load samples in the folder, a file for each runner, the status, the runner page, the other projects' stories in the advice on `parallel`.
- C3 (D5): landable. The trial with a second container, or the user's word that the tests stand in for it, then the landing.

## Done items that hold

- D1: `runner/src/lib/machine-load.test.ts`, *lives in the machine's folder* and *takes over the log an older version left in the clone*; the slots and the floor by phase 1's `heavy-lock.test.ts`.
- D2: `runner/src/lib/heavy-lock.test.ts`, *two clones of different projects share the machine's one slot*, and *takes no more slots than the machine allows*.
- D3: the same test: the waiter names `acme` and its command, and gets the slot once the holder's processes are killed.
- D4: the tests under *beside an older version*, and a trial of `main`'s `heavy-lock.mjs` beside this one in both orders.
- D6: `runner/src/lib/machine-runners.test.ts`; *lists the machine's other runners* in `runner-status.test.ts`; *shows each other runner* in `runner-ui-marks.test.ts`; and `run-queue -- --status` beside a stand-in runner of a project `acme`, which it listed with its story and stage.
- D7: `runner/docs/slots.md#one-machine`.
- D8: the scoped check before C2's commit.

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
- `runner/src/lib/machine-load.ts`
- `runner/src/lib/machine-runners.ts`
- `runner/src/lib/machine-runner-text.ts`
- `runner/src/lib/machine-load-report.ts`
- `runner/src/lib/parallel-advice.ts`
- `runner/src/lib/runner-status.ts`
- `runner/src/lib/runner-api.ts`
- `runner/src/lib/live-locks.ts`
- `runner/src/run-queue.ts`
- `runner/src/runner-ui/status-panel.ts`
- `runner/src/runner-ui/advice-view.ts`
- `runner/docs/runner-ui.md`

## Clusters left

- C3 (D5), ~5k: `runner/docs/slots.md`, only if the trial shows that the mount needs something the page doesn't say; then the landing.

## Open files

- None.

## Facts

- The trial's script is `tmp/scratch/trial/hold.sh` in the run worktree (ignored by git; it holds the slot for 60 s, or for the seconds given), beside `clone/`, a throwaway copy of the runner with no `.git/heavy-slots/`, and `machine/`, the folder both sides share. Run twice in the dev container on 2026-12-28, the second waited, named the first's project, folder and command, and got the slot when it ended.
- No second container can be started from inside this one: it has no Docker client or socket, and `unshare` is refused (seccomp).
- Approach check: none was called for.

## Decisions settled

- The default folder is `story-runner` under `$XDG_STATE_HOME`, else `~/.local/state`. `STORY_RUNNER_MACHINE` names another for one process or container, then the settings' `machine.folder`, read from the main checkout so every worktree of a clone agrees. Autonomous (following the design): the epic asks for one folder for the user and a settings key.
- The machine's counts are in `limits.json` in that folder, and `HEAVY_SLOTS` or `TEST_SLOTS` in one project's environment can only lower them. Autonomous (following the design): with a count per environment, the project with the higher one would pass the machine's limit.
- A run also takes the clone's older slot of the same number, where that folder exists, in one chain of two `flock -n`. Autonomous (code shape). A follow-up takes it out later.
- Between containers no ticket orders a waiter of another host; each container keeps its own order. Autonomous (code shape): a pid can't be looked up across them, and the slot is safe with `flock` whatever the order.
- The memory guard's readings and the heavy-run log stay each clone's own. Autonomous (following the design): the epic names the slots, the floor and the samples only.
- Each project's load samples get a file of their own in the folder, rather than one file that several processes append to and trim. Autonomous (code shape).
- The files of a clone in the machine's folder are named for its project and a hash of its path and its folder's inode (`cloneName`), not of its host. Autonomous (code shape): two containers may have two clones at one path, and a rebuilt container has a new host name but goes on with its log and its runner file.
- `parallel` is judged at this project's own number of stories, with the other projects' average named beside it, and only the check of the heavy slot counts both. Autonomous (following the design): the setting is the project's, the machine's load and slots are everyone's. A row for the sum would leave `parallel` with no measured time wherever another project always runs.

## Decisions for the user

1. **The trial with a second container.** The Done item asks that two containers sharing the folder be tried, in this dev container and beside it. A session in here can't start or reach a second container, so the slots across two are tested only with a faked second host.
   - (a) You run the trial, two rounds in which each side holds the slot for a minute: `.claude/worktrees/runner-machine-limits/tmp/scratch/trial/hold.sh` in a terminal of the dev container, and within a minute, in a WSL terminal in the folder that the dev container mounts, `docker run --rm --user 1000:1000 -v "$PWD":/workspaces/clarity-language node:24 sh /workspaces/clarity-language/.claude/worktrees/runner-machine-limits/tmp/scratch/trial/hold.sh`. The second must print `waiting for a heavy-build slot` and `has it` only after the first `is done`. Then once more with the other one first. Answer with what the second printed each time.
   - (b) The tests with a faked second host stand in for the trial, and the story lands without it.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). It takes a few minutes, and it is the only proof that `flock` and the mount hold between two real containers; if they don't, two projects could each start a heavy build and run the machine out of memory.
