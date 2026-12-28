---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-state-table"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null,
  "reload": true,
  "cloud": true
}
---
Builds `separate-runner.md#settings` and `separate-runner.md#checks`: what the runner takes for granted about this repo becomes this repo's settings file.

Its effort is `xhigh` because the gate and the merge decide what reaches `main`, and one that passes too easily would show no error.

## Definition of Done

- `.runner/project.json` holds this repo's settings under one schema, and the runner refuses to start on a missing required setting, naming it.
- The areas, the merge-safe paths, the main branch, the folders, what a worktree links, the package step and the attribution line are read from it. None is left as a constant in the runner's code.
- The gate, the merge, the phase owner's cluster checks and `land` run the checks that the settings name, as the table in `separate-runner.md#checks` says for a check that is there and for one that is missing. The runner's code names no `npm` script of this repo.
- This repo's `verify` writes the result file, and the gate decides as it did before on each of these: a new error in a closed file, an error in a file that a later cluster owns, a reused full run, a test that fails on `main` too, and a changed test with no doc-reads record.
- The forms drill at the merge is an `extra` check with its paths in the settings. (Settled 2026-12-28, agent, high: the merge has run no drill since `full-check-drill` of 2026-12-26, so this repo's settings name no `extra` check, and a test runs one with the drill's command.)
- A test runs the gate and the merge with settings that name only `full`, a command that is no Node program.
- A path with spaces, quotes or a `$` in `{files}` reaches the command as one argument, and a test shows it.
- Every recording replays with the same acts, its settings filled in.
- A page under `docs/meta/` describes each setting, its default, and how a later version may add, rename or drop one.
- `npm run verify -- --changed` passes.
