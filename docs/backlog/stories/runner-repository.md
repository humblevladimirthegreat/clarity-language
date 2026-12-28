---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-any-project",
    "runner-machine-limits"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": false
}
---
Builds `separate-runner.md#package` and the switch of `separate-runner.md#move`: the runner in its own private repository, and this repo running on the package.

Build it in a session with the user and with the runner stopped, not in the queue: the runner can't replace itself under a story it is running. Its effort is `xhigh` because a failed switch stops every story.

**The repository** (made by the user, 2026-12-28): `https://github.com/humblevladimirthegreat/story-runner.git`, private and empty.

**Access, checked 2026-12-28:** the dev container reads it, and a dry-run push to `main` was accepted. The user confirmed access from the host.

- **A rebuild of the dev container probably loses the login.** It is in `/home/node/.git-credentials`, and `.devcontainer/devcontainer.json` mounts no volume there. Check access again before the switch, and say on the settings page how to get it back.
- **`gh` is not installed in the container,** so use plain `git`.

## Definition of Done

- The repository holds `runner/` as it stands on `main`, in a fresh history whose first commit names this repo's commit. Its own checks pass in a new clone of it.
- Before the first push, the files are searched for secrets, personal details and this project's name, and nothing is found.
- `.runner/package.json` pins the package to a full commit of that repository. An install from it works on this machine and in the dev container, and what it needs for access is on the settings page.
- `runner/` is gone from this repo, and the short `npm run` names call the package.
- The switch was rehearsed on a second clone: a story ran from start to merge there with a stand-in for the agent, and a parked story of the real store was still parked.
- After the switch, `run-queue -- --status` and `backlog -- doctor` say the same of this repo's real store as before it, and the runner runs one real story to its merge.
- `update` moves the pin, runs `setup` and upgrades the store. A test covers an update asked for while a story is under way, one whose new version fails to start, and going back to the version before.
- A worktree made before an update and one made after it use the same version.
- `provider-agnostic.md` and `effect-v4.md` name the runner's files where they now are, and `AGENTS.md` says where the runner lives and how to change it.
- `npm run verify -- --changed` passes.
