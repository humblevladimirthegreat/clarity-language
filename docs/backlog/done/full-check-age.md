---
{
  "epic": "full-check.md",
  "after": [
    "full-check-command"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "reload": true,
  "cloud": true,
  "areas": [
    "workflow",
    "tooling"
  ],
  "kind": "check",
  "audit": "review"
}
---
Shows how old the last full pass is wherever a refill can be started, and warns at a release, so that a check moved out of the build is not forgotten. The design is `full-check.md#moves`.

Effort is `xhigh` because it edits the runner's status and page, which are on the always-review list.

A refill is written only when someone asks for it. Once a check has left the build, the age of its last pass is the one sign that a fault may be sitting on `main`.

**The change.**

1. An epic's header may carry a **Passes:** line naming the file of its checks' passes, as **Source:** names a file of items (`epicStanding`, `scripts/lib/backlog-standing.ts`). `full-check.md` gets the line, with `scripts/lib/full-check-passes.json`. `standing-epics.md#the-epic-file` describes it.
2. The age is that of the oldest pass among the command's checks, in whole days: `last full pass 9 days ago`. While a check has no pass, it says which: `never passed: truth-check`.
3. It shows where the urgent count of a **Source:** file shows: the epic's line in `npm run run-queue -- --status`, its head in the runner UI beside **New refill**, and its line in `npm run backlog -- refine`.
4. `npm run release` prints the same words for the commit it is about to tag, and prints them as a warning when the oldest pass is more than 14 days old or a check has none. It never refuses for this: only the user releases, and a fault that is live already may be the reason for the release. `releases.md` says so.

It stops no run and fails no check.

## Definition of Done

- The status, the runner UI's head and the refinement report show the age for an epic with a **Passes:** line, and nothing new for any other epic.
- A test covers an old pass, a check with none, and a passes file that is missing or does not parse, which is an error that names the file.
- `npm run release -- --dry-run` prints the age, and a test shows the warning past the limit and that a release goes on after it.
- `standing-epics.md` and `releases.md` describe what they each own of this.
- `npm test` passes.
- `npm run verify -- --since origin/main` passes.
