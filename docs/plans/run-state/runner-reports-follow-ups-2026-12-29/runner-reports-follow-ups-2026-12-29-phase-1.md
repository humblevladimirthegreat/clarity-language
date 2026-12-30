PARKED

- Incidents: the story was taken up before its own condition held. It asks for `npm run update` and `"target": "runner"` before a priority, and has neither. `runner-machinery-follow-ups-2026-12-29` parked on the same condition minutes earlier. I read the runner at `87a1fef` in its clone and changed nothing in it.
- Checks: verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 4 test files; 98s)
- Inefficient: a whole phase start for a story that could not be built yet, the second in a row for the same cause. A few batched reads printed long procedure sections I did not need.
- Same fix again: none
- Approach check: none
- Resized: none. The work left is about 175k by its clusters, one working phase, the story's size. `runner-machinery-follow-ups-2026-12-29` is like this one.

## Open decisions

1. **How this story gets a runner that can build it.** Eleven of its twelve items are open, and ten of those change the runner's own repository. The twelfth is already fixed and is dropped. The version installed here (`eeeef65`) gives a story no worktree of that repository and can't land a change there, and a phase owner may not push. The runner's `main` (`87a1fef`) does both. `runner-machinery-follow-ups-2026-12-29` is parked on the same question, and one update serves both stories. No code is changed yet, and the work map is on the run branch.
   - (a) Update first, then go on with this story in place. You do three things, in this order. First, `npm run update`: the runner starts no new story, and updates once the stories under way have merged; a parked one does not hold it back. Second, once the update is in, add `"target": "runner"` to the frontmatter of both stories on `main` and commit. Third, answer this decision and the other story's. The next owner then makes the runner's worktree by hand, at the place and on the branch the handoff names, since the updated runner makes it only for a story it takes up anew. The runner lands both parts. This story is parked now, so its priority can stay, whatever the first step of the other story's option (a) says.
   - (b) Update first, then start this story over. The first two steps are those of (a). Then, in place of an answer here, `npm run backlog -- abort runner-reports-follow-ups-2026-12-29 "waits for the updated runner"`, which keeps its priority. The updated runner takes it up anew and makes the worktree itself. The work map stays only under the tag that the abort sets, so phase 1 maps again.
   - (c) Build it with the version installed now, in a worktree of the clone made by hand. You push the runner's part yourself at the end, as for `runner-changes-anywhere`, which costs one more park, and nothing rehearses the changed runner.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is the order the story asks for, it keeps the map, and the runner checks and lands its own change with no push by hand. (b) is right if you would rather have no worktree made by hand. For (a) and (b), check first that the runner can push to its repository: I did not test the login. `git -C ~/.local/state/story-runner/clone push --dry-run origin origin/main:main` in a terminal shows it, where *Everything up-to-date* means that it may.
