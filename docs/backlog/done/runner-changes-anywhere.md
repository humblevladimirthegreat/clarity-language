---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-repository"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 5,
  "defer_until": null,
  "cloud": false
}
---
Builds `separate-runner.md#changes`: a story of any project can change the runner, and the change lands in the runner's repository.

Its effort is `xhigh` because it lands in two repositories, and a mistake between the two would leave one ahead of the other unseen. It can't run in the cloud, since the runner's clone is on this machine.

## Definition of Done

- A story with `"target": "runner"` gets a worktree of the runner's clone beside its own, and its phase owner is told which is which. A machine with no such clone gets a refusal that names the setting.
- The dev container has a lasting clone of the runner, named by that setting. It can still push after a rebuild of the container, and the runner's settings page says how.
- The changed runner can rehearse a story of the project before it lands, from an install of the run worktree's own and on a copy of the store. The main checkout's install and the runner under way stay on the pin. A test shows that the two worktrees run different versions.
- A hook refuses an edit of the installed runner, by a tool or a shell command, through a worktree's link too, and names the clone to edit. `update`, `setup` and `npm ci --prefix .runner` still pass.
- The landing goes in the order of `separate-runner.md#changes`. A test stops it after each step, and a second try goes on from there with nothing landed twice.
- The story's merge leaves the pin alone, and `update` to the landed commit is asked for after it. A test with a second story under way shows that the update waits for it, and that the runner then starts on the new version.
- Two projects that land runner changes at the same time go one after the other, and the second is rebased and checked again. A test does it.
- The runner's own checks run the three sample projects and every recording, and a change that breaks one of them doesn't land.
- A story that needs a push that is refused, because it has no access or the branch moved, stops with that reason and keeps its work.
- A setting added by such a story has a default, and a project on the version before it updates with no edit to its settings. A test keeps an older settings file for this.
- An optimization from a retro lands in the runner's repository when it changes the runner, with its entry in the runner's ledger, and in the project otherwise. The ledger's present entries are sorted between the two.
- A real change to the runner, one of this repo's open follow-ups, has landed this way. The follow-up of 2026-12-29 on a landing that failed after its merge fits, since this story builds on that code.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Who pushes this story's change of the runner.** The Done item on a real change needs this story's change to be on the `main` of the runner's repository. The runner that lands such changes is what this story builds, and the pinned one can't, so this first time it is done by hand. The phase owner's file forbids an owner to fetch, rebase or push, while `docs/meta/code-layout.md#runner-edge` says that a story which changes the runner pushes it before the update, and names nobody. Until the push, do not rebuild the dev container: the runner's commits are in its own layer, with a copy in the run worktree's `tmp/state/story-runner.bundle`. After the story's merge, `npm run update -- <the landed commit>` moves the pin.
   - (a) The owner of the next phase does it, for this story only: it fetches and rebases in the runner's worktree, runs `npm run check`, and pushes the branch to the runner's `main` once, never forced.
   - (b) The user pushes. The next phase ends with the branch checked and the commands written out, and the story waits for the push before it closes.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is what `code-layout.md` describes, the landing's own order guards it, and a refused push stops the story with its work kept. (b) costs one more park, and is right if no agent should write to that repository's `main` by hand.

   **User decision (2026-12-29):** (a). It is what `code-layout.md` describes, the landing's own order guards it, and a refused push stops the story with its work kept. (b) costs one more park, and is right if no agent should write to that repository's `main` by hand.

2. **How the checked change gets onto the runner's `main`.** You chose that the phase owner pushes it. Claude Code's auto mode denied the owner's push as an unwanted action, and an owner may not get round that. The change is rebased, checked and committed, and only the push is left. It would move `main` of `https://github.com/humblevladimirthegreat/story-runner` from `eeeef65` to `87a1fef`, nine commits further, not forced. Do not rebuild the dev container before the push: the commits are in its own layer, with a copy in the run worktree's `tmp/state/story-runner.bundle`.
   - (a) You push it yourself in a terminal, with `git -C /home/node/.local/state/story-runner/worktrees/ageben-runner-changes-anywhere push origin 87a1fefbc294d8aa6b3adeb6edd076770e413d5d:refs/heads/main`. The next phase sees that it is there and closes the story.
   - (b) You add a permission rule to your Claude Code settings that allows that one command, and the next phase runs it.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is one command, and no agent's permissions change for a push that this story needs only once.

   **User decision (2026-12-29):** (a). It is one command, and no agent's permissions change for a push that this story needs only once.
