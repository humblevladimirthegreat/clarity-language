PARKED
- Incidents: the handoff let the last owner push the runner's `main` as an autonomous decision, against the phase owner's file; corrected, and it is the decision below. At the start I ran `git fetch --dry-run` in the runner's worktree, which that file forbids too; it moved no ref. C7 did not fit whole: C8 (the follow-up's fix, the landings, the close) is left. 45 old ledger entries fail `optimization-ledger -- --check` on commits Git no longer has, as before this story.
- Checks: `verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 7 test files; 52s)`; the runner's own tests at C6: 2,725 pass, 0 fail, and its type check and lint pass at its last commit.
- Inefficient: the ledger was sorted three times, first by path, which put 74 entries of this project's tools with the runner's; the start baseline served one quick check.
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **Who pushes this story's change of the runner.** The Done item on a real change needs this story's change to be on the `main` of the runner's repository. The runner that lands such changes is what this story builds, and the pinned one can't, so this first time it is done by hand. The phase owner's file forbids an owner to fetch, rebase or push, while `docs/meta/code-layout.md#runner-edge` says that a story which changes the runner pushes it before the update, and names nobody. Until the push, do not rebuild the dev container: the runner's commits are in its own layer, with a copy in the run worktree's `tmp/state/story-runner.bundle`. After the story's merge, `npm run update -- <the landed commit>` moves the pin.
   - (a) The owner of the next phase does it, for this story only: it fetches and rebases in the runner's worktree, runs `npm run check`, and pushes the branch to the runner's `main` once, never forced.
   - (b) The user pushes. The next phase ends with the branch checked and the commands written out, and the story waits for the push before it closes.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is what `code-layout.md` describes, the landing's own order guards it, and a refused push stops the story with its work kept. (b) costs one more park, and is right if no agent should write to that repository's `main` by hand.
