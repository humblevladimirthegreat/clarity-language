---
{
  "epic": "solver-testing.md",
  "after": [
    "solver-wrong-answers"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ]
}
---
Builds `solver-testing.md#pairs`: every pair of rules the parser accepts together, one inside or after the other.

A difference here is a wrong answer about a combination no page may show. Its story is to find and sort them; a cause that a small change to one rule fixes is fixed here.

## Definition of Done

- The full run builds every pair of truth rules, one inside the other or one sentence after the other, and leaves out a pair the parser refuses, with a count of those by rejection.
- Pairs that give the same sentence run once, and the run prints how many pairs it tried, how many differ, and how many are gaps.
- The differences are grouped by cause. Each cause is fixed with a solver test, or is a story in this epic with one reproduction line and no priority.
- A pair whose right answer depends on a reach rule the pages do not settle is a question for the user, not a difference.
- A result is kept for each pair, and a test shows that a changed rule runs only the pairs it is in.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
