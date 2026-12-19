HANDOFF
- Incidents: reopened closed `scripts/lib/backlog-commands.ts` and its test to register the new command `settings-parallel` (the command union's exhaustive tables); `StopNow` and `watched` moved from C3 to C4, since the owed kind reads a set on `QueueRun` in `scripts/run-queue.ts`, C4's file (handoff decision 9); the C5 leaf edited beyond its list `scripts/lib/git-scenes/runner-status.ts` (a scene its test replays), and its recording was redone in the owner's checkout.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 202s)
- Inefficient: `record-git --all --check` ran twice, because the first run's output went through `tail` and cut off the mismatch lines; the C5 leaf reran half a scratch script after an anchor it had already changed.
- Same fix again: none
- Approach check: none
- Resized: none
