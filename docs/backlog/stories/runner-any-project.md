---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-own-folder"
  ],
  "related": [],
  "effort": "high",
  "size": 5,
  "defer_until": null,
  "reload": true,
  "cloud": true
}
---
Builds `separate-runner.md#samples`, and `init` and `doctor` of `separate-runner.md#package`: the proof that the runner needs nothing of this repo.

## Where the code still names this repo's checks

The general pages say what the settings decide, and at these sites the code has this repo's answer written in (found by `runner-own-rules`):

- `runner/src/lib/live-activity.ts` knows a check by `npm run verify`, `npm test` and `npm run build`, and by their pass and fail lines, for the runner page's *now* and *last check* rows.
- `reportFields` in `runner/src/conduct.ts` takes only `verify: PASS` or `verify: FAIL` from a phase report's `- Checks:` line.
- `blockingDirtyPaths` in `runner/src/lib/run-queue-state.ts` has its own list of Markdown folders and does not read `checks.full.ignores`.
- `follow-ups-prune --clusters` (`runner/src/lib/backlog-standing.ts`) looks for sites under `src` and `scripts` only.
- `runner/src/hooks/fail-closed.mjs` and `runner/src/hooks/shell-read.mjs` let `npm ci` through when a package is missing, not the project's `checks.setup`.
- `REPO_DRIVERS` in `scripts/merge-drivers/` lists this repo's merge drivers.
- `runner/src/lib/run-story-fire.ts` reads `AGEBEN_ROUTINE_ID` and `AGEBEN_ROUTINE_TOKEN`.
- The runner pushes `main` after every merge, which deploys in a project whose pushes do.

## Definition of Done

- The three sample projects of `separate-runner.md#samples` are among the runner's tests, and each runs its stories from start to merge with a stand-in for the agent and no paid call.
- Between them, the samples cover every case that `separate-runner.md#samples` lists.
- The Python sample and the shell sample have no `package.json` outside `.runner/`.
- `init` in an empty Git repository, its marked questions answered and one story written, gives a project whose story the runner builds. A test does this from start to end.
- `doctor` names each thing missing or wrong in a project, with the command that settles it. Tests cover no `full` check, a check whose command doesn't exist, no agents written, and a worktree setup that fails.
- The settings page has a section for someone who starts a new project, and it is what the test follows.
- `npm run verify -- --changed` passes.
