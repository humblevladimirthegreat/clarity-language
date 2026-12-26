---
{
  "epic": "full-check.md",
  "after": [
    "full-check-age"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "reload": true,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "check",
  "audit": "review"
}
---
Moves the full forms drill out of the merge gate and into `npm run full-check`, as `full-check.md#moves` says.

Effort is `xhigh` because it changes what the runner does at a merge, which is on the always-review list.

After a rebase the runner runs `npm run forms -- --drill --compare` when the branch changes a file of the spelling boundary (`drillCompare`, `scripts/lib/run-queue-phases.ts`), and starts a fix session when a set's result moved. The drill asks whether spellings come from the rows alone. No learner sees a fault it finds, so it can wait for the full check. `src/forms/drill.test.ts` keeps drilling a sample of the sets in `npm test`, and `src/forms/boundary.test.ts` trades every set through the word grammar there.

**The change.**

1. `drillCompare` and `drillFixPrompt` (`scripts/lib/run-queue-prompts.ts`) go, with their tests and what only they used. `isBoundaryPath` stays: the build's lint reads it. The merge's other checks, and the order they run in, do not change.
2. `forms-drill` becomes an entry of `scripts/full-check.ts`. Its failures are the sets whose result moved, and it runs named sets alone with `npm run forms -- --drill SET… --compare`.
3. **A story that means to move a set's result still saves the baseline.** The gate used to catch a story that forgot. `docs/meta/forms-drill.md` says that such a story drills the sets it changes, by name, and saves the baseline; a result that moved with no story behind it is the full check's to find.
4. `queues.md`, on the merge, and any page that repeats the runner's steps (`runs.md`, `session-builds.md`) stop naming the drill.

## Definition of Done

- A merge that changes a file of the spelling boundary runs no drill, and a test of the merge shows that its other checks run as before, in the same order.
- `npm run full-check -- --check forms-drill` runs the full drill against the baseline, and a test shows that a moved set is a failure that names the set.
- `npm run -s deps -- --uses` finds no declaration left that only the gate used.
- `docs/meta/forms-drill.md` holds the rule of item 3, and no page under `docs/meta/` and no agent definition says that a merge runs the drill.
- `scripts/lib/full-check-passes.json` holds a pass for `forms-drill`.
- `npm test` passes.
- `npm run verify -- --since origin/main` passes.
