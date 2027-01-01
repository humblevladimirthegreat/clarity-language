PARKED

- Incidents: the user's answer, (a), was to update the runner first. The update was asked for, and it failed on 2026-12-30 at 00:44, so this phase started on the old version (`eeeef65`) with no target in the story and no worktree of the runner. Nothing of the story is built. I logged one follow-up, on why the update fails. `runner-reports-follow-ups-2026-12-29` waits on the same update.
- Checks: verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 4 test files; 80s)
- Inefficient: the runner took this story up again although the update it waits for had failed. The failure shows only in `--status` and the log, not beside the decision.
- Same fix again: none
- Approach check: none
- Resized: none. The forecast is still 2 phases, the story's size.

## Open decisions

1. **How the failed update of the runner gets made.** You chose to update the runner first and then go on with this story. The runner tried that update on 2026-12-30 at 00:44. It failed, and the old version was put back. The new version upgrades the backlog's store (18 to 19), and that upgrade refuses while a runner is alive. The process that makes a waiting update is the runner itself, so each further try at a reload fails the same way. With the runner stopped and no story under way, `npm run update` makes the update at once. I read that in the code and did not try it, since it changes the main checkout and the store.
   - (a) Update by hand with the runner stopped, then go on with this story in place. You do four things, in this order. First, `npm run run-queue -- --stop after-story ageben-marked-in-tests`: that story is under way and would hold the update back, and the runner ends once it has merged or parked. Second, `npm run update` in a terminal. It should end with *the runner went from eeeef652d1 to …*. If it says that the update waits, something is still under way: take it back with `npm run update -- --cancel`, and run it again once that has ended. Third, add `"target": "runner"` to the frontmatter of this story and of `runner-reports-follow-ups-2026-12-29` on `main`, and commit. Fourth, answer this decision and launch the runner. The next owner then makes the runner's worktree by hand, at the place and on the branch the handoff names, and the runner lands both parts.
   - (b) Build first, update before the landing. Your answer is enough to start. The next owner makes the same worktree by hand from `87a1fef`, builds the runner's part there and checks it with that repository's `npm run check`. Then it parks once more, until you have done the first three steps of (a). You push nothing by hand. Nothing rehearses the changed runner while it is built.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It keeps the order you chose, and the steps are the same in both, so (b) only adds a park. Accept it only after the third step: an answer given sooner starts the next owner on the old version, and it parks again. (b) is right if you want the work to go on before you can stop the runner.
