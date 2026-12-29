---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-own-folder"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "reload": true,
  "cloud": false
}
---
Builds `separate-runner.md#machine`: runners of several projects on one machine share its slots and its memory.

Its effort is `xhigh` because it changes locks that several processes wait on. It can't run in the cloud, since it is measured on this machine.

## Definition of Done

- The heavy slots, the test slots, the free-memory floor and the load samples are in one folder for the user, or in the one the settings name.
- Two clones of different projects never hold more heavy slots together than the machine's setting allows. A test starts both.
- A waiting check says which project and command holds the slot, and a holder that died frees it, in whichever project it was.
- A checkout on the version before this story and one after it, side by side, don't both take a heavy slot. If they can't be made to agree, the page says how to switch over safely.
- Two containers that mount the same folder share the slots, tried in this machine's dev container and beside it, and the page says what the mount needs.
- The status and the runner page list the other runners on the machine by project, with what each is at.
- `docs/meta/` or the runner's pages say what is shared and what isn't, the usage limit included.
- `npm run verify -- --changed` passes.

## Open decisions

1. **The trial with a second container.** The Done item asks that two containers sharing the folder be tried, in this dev container and beside it. A session in here can't start or reach a second container, so the slots across two are tested only with a faked second host.
   - (a) You run the trial, two rounds in which each side holds the slot for a minute: `.claude/worktrees/runner-machine-limits/tmp/scratch/trial/hold.sh` in a terminal of the dev container, and within a minute, in a WSL terminal in the folder that the dev container mounts, `docker run --rm --user 1000:1000 -v "$PWD":/workspaces/clarity-language node:24 sh /workspaces/clarity-language/.claude/worktrees/runner-machine-limits/tmp/scratch/trial/hold.sh`. The second must print `waiting for a heavy-build slot` and `has it` only after the first `is done`. Then once more with the other one first. Answer with what the second printed each time.
   - (b) The tests with a faked second host stand in for the trial, and the story lands without it.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). It takes a few minutes, and it is the only proof that `flock` and the mount hold between two real containers; if they don't, two projects could each start a heavy build and run the machine out of memory.

   **User decision (2026-12-28):** actually two projects will not be run on the same computer simultaneously. This is intended for a different machine
