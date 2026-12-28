PARKED

C2 is built and committed: the load samples are in the machine's folder, each runner keeps a file there, `--status` and the runner page list the other runners, and the advice on `parallel` names the other projects' stories. Only D5's trial with a second container is left, and it needs the user.

- Incidents: `machine-folder.ts`, closed in phase 1, gained `cloneName`, which names a clone's files in the folder; the advice's words "raise HEAVY_SLOTS", wrong since C1, now name the machine's `heavySlots`. No leaf was started.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 197s)
- Inefficient: C2's files were read nearly whole in a few calls, so the phase ended at the context threshold; the hooks print long procedure sections at each edit.
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **The trial with a second container.** The Done item asks that two containers sharing the folder be tried, in this dev container and beside it. A session in here can't start or reach a second container, so the slots across two are tested only with a faked second host.
   - (a) You run the trial, two rounds in which each side holds the slot for a minute: `.claude/worktrees/runner-machine-limits/tmp/scratch/trial/hold.sh` in a terminal of the dev container, and within a minute, in a WSL terminal in the folder that the dev container mounts, `docker run --rm --user 1000:1000 -v "$PWD":/workspaces/clarity-language node:24 sh /workspaces/clarity-language/.claude/worktrees/runner-machine-limits/tmp/scratch/trial/hold.sh`. The second must print `waiting for a heavy-build slot` and `has it` only after the first `is done`. Then once more with the other one first. Answer with what the second printed each time.
   - (b) The tests with a faked second host stand in for the trial, and the story lands without it.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). It takes a few minutes, and it is the only proof that `flock` and the mount hold between two real containers; if they don't, two projects could each start a heavy build and run the machine out of memory.
