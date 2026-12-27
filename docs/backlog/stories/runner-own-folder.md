---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-own-rules"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "reload": true,
  "cloud": true
}
---
Builds the second step of `separate-runner.md#move`: the runner in `runner/`, with its own helpers, so that the later move to a repository of its own is a copy.

## Definition of Done

- Everything in the left column of `separate-runner.md#what-moves` is under `runner/`, with its tests, its pages and a `package.json` that names what it depends on.
- A check in the build fails when a file of `runner/` imports, reads or names a path outside it, and when a file outside imports past what `runner/` exports.
- The runner has its own copies of the small helpers it needs. No script of this repo that has nothing to do with the runner imports from `runner/`.
- This repo's scripts that read the backlog, a run record or the token report use an exported function or a command, and each export has a sentence on what it promises.
- `runner/` passes its type check, its lint and its tests when copied to an empty folder outside this repo and installed there.
- No file of `runner/` names Ageben, its grammar or its engines, and a check keeps it so. A recording's story names are the one exception, and the check says so.
- The short names `npm run run-queue`, `backlog`, `conduct`, `land` and the rest work as before.
- A reload takes the runner from the old place to the new with no story lost, shown by a rehearsal on a second clone.
- `npm run verify -- --changed` passes.
