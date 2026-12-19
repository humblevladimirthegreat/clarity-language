---
{
  "epic": "design-search.md",
  "after": [
    "forms-word-grammar",
    "forms-word-drill"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling",
    "engine"
  ]
}
---
The oracle, as designed in `design-search.md#oracle` and `design-search.md#building`: what a candidate breaks, judged on the real engines.

A candidate is an inventory (`forms-from-rows.md#inventories`), and the engines already run on one given to them once story `forms-word-grammar` has landed. So this story adds no way to build a candidate: it respells the recorded sentences with the respeller of `forms-from-rows.md#respeller`, runs the engines under the candidate's inventory in the same process, and compares. Extend `scripts/engine-diff.ts`; write no second recorder.

The check before a build needs no engine run on the candidate, so the search will call it on every candidate: keep it a function the search can call in the process, with the command as a thin wrapper. The sweep runs to a time budget and must print how much of it ran.

## Definition of Done

- A check before any build refuses a new spelling that the base parser accepts in the position it would take, that a `closed` reservation row names, or that is a root or a compound, and says which.
- `npm run engine-diff` takes `--forms FILE`: it respells each recorded sentence from the base inventory to the candidate's, runs the engines under the candidate's inventory, and compares each sentence with its own record.
- Each compared sentence gets one of the four verdicts of `design-search.md#oracle`, and a candidate passes with no *changed*, *lost* or *gained* line it did not declare.
- A candidate can declare a reading change, and a declared change is reported apart from a failure.
- A sweep puts each new or moved form into every accept witness of its family and of each partner family, checks each result, runs to a time budget, and prints the share of the sweep that ran.
- The oracle prints a count per verdict and five examples of each failure.
- A searched move is built and judged in one process, with no worktree, and a test does so for a cell swap whose result is known.
- A move on a set the drill of `forms-from-rows.md#drill` does not report as row-driven is refused as *not buildable*, with the set's name.
- `docs/meta/design-search.md` states the verdicts and the two ways a candidate is built.
- `npm run verify -- --changed` passes.
