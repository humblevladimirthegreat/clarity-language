PARKED
- Incidents: the user's answer (a) let me push the runner's part, but Claude Code's auto mode denied the `git push` as an unwanted action, so nothing was pushed and I tried no other way. All before the push is done: fetch (nothing new on the runner's `main`), `npm ci`, `npm run check`. Closed files changed in the runner's worktree: `backlog-schemas.ts` and `backlog-doctor.ts` (one constant moved so that the landing shares it), `git-scenes/run-queue-merge.ts` (exports for the new scene). The follow-up had a second cause: the fold failed in a worktree with no `tmp/state`, so a second landing would have stopped there again; both are fixed.
- Checks: `verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 7 test files; 89s)`; the runner's `npm run check` at `87a1fef`: exit 0, 2,728 tests pass.
- Inefficient: about 60k tokens of procedures, tests and scenes read whole for one small fix.
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **How the checked change gets onto the runner's `main`.** You chose that the phase owner pushes it. Claude Code's auto mode denied the owner's push as an unwanted action, and an owner may not get round that. The change is rebased, checked and committed, and only the push is left. It would move `main` of `https://github.com/humblevladimirthegreat/story-runner` from `eeeef65` to `87a1fef`, nine commits further, not forced. Do not rebuild the dev container before the push: the commits are in its own layer, with a copy in the run worktree's `tmp/state/story-runner.bundle`.
   - (a) You push it yourself in a terminal, with `git -C /home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere push origin 87a1fefbc294d8aa6b3adeb6edd076770e413d5d:refs/heads/main`. The next phase sees that it is there and closes the story.
   - (b) You add a permission rule to your Claude Code settings that allows that one command, and the next phase runs it.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is one command, and no agent's permissions change for a push that this story needs only once.
