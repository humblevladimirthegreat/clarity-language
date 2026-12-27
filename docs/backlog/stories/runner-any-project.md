---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-own-folder"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "reload": true,
  "cloud": true
}
---
Builds `separate-runner.md#samples`, and `init` and `doctor` of `separate-runner.md#package`: the proof that the runner needs nothing of this repo.

## Definition of Done

- The three sample projects of `separate-runner.md#samples` are among the runner's tests, and each runs its stories from start to merge with a stand-in for the agent and no paid call.
- Between them, the samples cover every case that `separate-runner.md#samples` lists.
- The Python sample and the shell sample have no `package.json` outside `.runner/`.
- `init` in an empty Git repository, its marked questions answered and one story written, gives a project whose story the runner builds. A test does this from start to end.
- `doctor` names each thing missing or wrong in a project, with the command that settles it. Tests cover no `full` check, a check whose command doesn't exist, no agents written, and a worktree setup that fails.
- The settings page has a section for someone who starts a new project, and it is what the test follows.
- `npm run verify -- --changed` passes.
