# Runner machine limits: handoff

**Status:** IN PROGRESS, 2026-12-28, phase 1 (preflight done, C1 under way).
**Landable cut:** none (no cluster is committed yet).

## Work map

Forecast: 2 phases (C1 in phase 1, C2 and C3 with the landing in phase 2), as the story's `size` says.

- D1: the heavy slots, the test slots, the free-memory floor (C1) and the load samples (C2) are in one folder for the user, or in the one the settings name. Open.
- D2: two clones of different projects never hold more heavy slots than the machine's setting allows, with a test that starts both. C1. Open.
- D3: a waiting check names the project and command that hold the slot; a holder that died frees it in whichever project it was. C1. Open.
- D4: a checkout on the version before and one after don't both take a heavy slot; the page says how to switch over. C1. Open.
- D5: two containers that mount the folder share the slots, tried in the dev container and beside it; the page says what the mount needs. C1 holds the code and the page, C3 the trial. Open.
- D6: `--status` and the runner page list the machine's other runners by project, with what each is at. C2. Open.
- D7: the runner's pages say what is shared and what isn't, the usage limit included. C1 writes the section, C2 and C3 finish it. Open.
- D8: `npm run verify -- --changed` passes. Every cluster. Open.

Clusters:

- C1 (D1, D2, D3, D4, D5, D7): landable. The machine's folder and its limits, the slots in it, the settings key, their page.
- C2 (D1, D6, D7): landable. The load samples in the folder, a presence file for each runner, the status and the page.
- C3 (D5, D7, D8): landable. The other pages that call the slots the clone's, the trial with a second container, the landing.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D7), ~97k: `runner/src/lib/machine-folder.ts` (new), `runner/src/lib/heavy-lock.mjs`, `runner/src/lib/heavy-lock.d.mts`, `runner/src/lib/heavy-lock.test.ts`, `runner/src/lib/git-scenes/heavy-lock.ts`, `runner/src/lib/live-locks.ts`, `runner/src/lib/project-settings.ts`, `runner/src/test.mjs`, `scripts/test.mjs`, `runner/docs/slots.md`, `runner/docs/project-settings.md`
- C2 (D1, D6, D7), ~66k: `runner/src/lib/machine-load.ts`, `runner/src/lib/machine-load.test.ts`, `runner/src/lib/parallel-advice.ts`, `runner/src/lib/runner-status.ts`, `runner/src/lib/git-scenes/runner-status.ts`, `runner/src/run-queue.ts`, `runner/src/runner-ui/status-panel.ts`, `runner/src/machine-load.ts`, `runner/docs/slots.md`, `runner/docs/runner-ui.md`
- C3 (D5, D7, D8), ~23k: `runner/docs/planning.md`, `runner/docs/conducting.md`, `.runner/rules/conducting.md`, `.runner/rules/planning.md`, `docs/backlog/follow-ups.md`

## Open files

None.

## Facts

- This dev container has no Docker client or socket, and its capability bounding set lacks CAP_SYS_ADMIN, so no second container or namespace can be made from inside it. The half of D5 that is *beside it* needs one command from the user on the host, once C1 is built.
- The workspace is a bind mount of the host's folder (`/proc/self/mountinfo` names it), so a container beside this one can mount the same folder and share a machine folder under `tmp/scratch/` with no rebuild.
- `HEAVY_SLOTS` is set to 1 in the main checkout's `.claude/settings.local.json`.
- `.runner/project-added.json` takes a setting that a runner already up would refuse. This repo sets no `machine` key, so it needs neither.

## Decisions settled

- The default folder is `story-runner` under `$XDG_STATE_HOME`, else `~/.local/state`. `STORY_RUNNER_MACHINE` names another for one process or container, then the settings' `machine.folder`, read from the main checkout so every worktree of a clone agrees. Autonomous (following the design): the epic asks for one folder for the user and a settings key.
- The machine's counts are in `limits.json` in that folder (`heavySlots`, `testSlots`, `minFreeMb`), and `HEAVY_SLOTS` or `TEST_SLOTS` in one project's environment can only lower the count there. Autonomous (following the design): with a count per environment, the project with the higher one would pass the machine's limit.
- A run also takes the clone's old slot of the same number, in the same `flock` chain and without waiting for it while it holds the machine's, so a checkout on the older version and a newer one exclude each other. Autonomous (code shape). A follow-up removes it once no checkout is on the older version.
- Each project's load samples get a file of their own in the folder, and each sample counts the stories of the machine's other runners, rather than one file that several processes append to and trim. Autonomous (code shape).
