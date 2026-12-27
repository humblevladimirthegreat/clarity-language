---
{
  "epic": "plan-executor.md",
  "after": [
    "plan-resume"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Runs plans on the first real application: the reference file server, held to its reading tools ([the filesystem server](../../meta/generic-ui-adapters.md#filesystem)), as `plan-executor.md#stories` says.

## Definition of Done

- `npm run plan -- check`, `run` and `resume` take `--app files --folder DIR` and connect the server with writes off.
- At least three plans over a small folder of fixture files run from start to end in a test: one that reads a file it had to look up, one with a backup for a file that isn't there, and one over every file of a folder.
- A ban on a file or its folder stops the read, for an approved plan too, in each spelling of the path that the generic UI knows.
- The reading tools may be repeated after a timeout, by their binding.
- What the server can't confirm is recorded as *not confirmed*, and nothing it returns is taken for a result that it doesn't state.
- Anything the executor had to learn about this application is in its manifest or its binding, and `src/plan/` names no application.
- `docs/meta/plan-executor.md` shows one of the plans with its rehearsal and its record.
- `npm test`
- `npm run verify -- --changed`
