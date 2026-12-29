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

**What the move to `runner/` left to take out.** Each goes once no runner, page, session or branch from before the move is left:

- the seven forwarding files at the old paths: `scripts/run-queue.ts`, `runner-ui.ts`, `conduct.ts`, `usage-window.ts`, `run-story.ts`, `backlog.ts` and `scripts/hooks/launch.mjs`, with `FORWARDS` in `scripts/lint-runner-edge.ts`. A launcher or a page started before the move starts its next child by the old path until the user starts it again.
- `checkoutFile`'s step back to `scripts/` (`runner/src/lib/tsx-child.ts`).
- `.runner/project-added.json`: its settings move into `.runner/project.json`. The old runner refuses a setting it doesn't know, and it reads the merged file again in the next gate and at its reload.

**The rehearsal** of that move (2026-12-28) is the pattern for this one. A second clone had a scratch bare repository as its `origin`, checks that pass at once, and three small stories: the change itself with `"reload": true`, one whose first phase ends only after that merge, and one that parks. A script answered `launch-driver` in place of the driver session, and wrote each phase's report. It found the fault of the settings file, which no test had. A Claude Code session may not launch `run-queue`, so it ran `QueueRun` as `main()` wires it, and the launcher's own loop was not rehearsed. Here the user is in the session and can launch the command itself in the clone.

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
