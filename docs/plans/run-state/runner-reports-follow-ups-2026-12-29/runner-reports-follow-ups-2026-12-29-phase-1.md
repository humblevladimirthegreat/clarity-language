PARKED

The update of the runner that the user asked for failed on 2026-12-30, so the installed version still can't build the runner's part. C3, this repo's half of the sizes and the backlog's tools, is built and committed: D3 and D7 hold. Nothing is uncommitted.

- Incidents: the premise of the settled decision did not hold: the pin is still `eeeef65`, and neither story has its `target`. The urgent follow-up on the failed update is in `docs/backlog/follow-ups.md` of the run branch.
- Checks: verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (the check at a park; no full verify ran)
- Inefficient: the story was launched again although the update its decision waits on had failed. Only `--status` and `tmp/state/queues/update-failed.json` say so.
- Same fix again: none
- Approach check: none
- Resized: none; the forecast stays at 1 working phase. `runner-machinery-follow-ups-2026-12-29` waits on the same update.

## Open decisions

1. **How the runner gets updated, now that its update failed.** You chose to update first and then go on in place. The runner tried the update on 2026-12-30 and put the old version back. It made the update while it was itself running, and the upgrade of the backlog's store refuses while a runner is alive. The newest version has the same fault, so asking again while the runner runs fails again. With the runner stopped, `npm run update` makes the update at once and does not meet that refusal. I read this in the code and did not try the update. What is left of this story changes the runner's own repository, so it waits on the update. `runner-machinery-follow-ups-2026-12-29` waits on it too.
   - (a) Update by hand with the runner stopped, then go on in place. You do five things, in this order. First, `npm run run-queue -- --stop after-story`, and wait until the runner has exited. Second, `npm run update` in a terminal. It should say that the runner went from `eeeef652d1` to a newer version. If it says instead that the update waits, a story that was never parked is still under way: run `npm run update -- --cancel`, let that story merge, and try again. Third, add `"target": "runner"` to the frontmatter of this story and of `runner-machinery-follow-ups-2026-12-29` on `main`, and commit. Fourth, answer this decision, and the other story's if it has one open. Fifth, `npm run run-queue -- --stop clear`, and start the runner again. An answer before the update only launches the story again with nothing it can build.
   - (b) Build it with the version installed now, in a worktree of the runner's clone made by hand. No update is needed first. You push the runner's part yourself at the end, which costs one more park, and nothing rehearses the changed runner.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is what you chose before, with a way round the fault that stopped it, and the runner then checks and lands its own change. The same update lets the other story go on. (b) is right if you need the runner to keep running without a stop.
