---
{
  "epic": "solver-testing.md",
  "after": [
    "solver-truth-check"
  ],
  "related": [],
  "effort": "high",
  "size": 4,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ]
}
---
Builds `solver-testing.md#laws`: what holds of any answer, whatever the words mean. The laws reach the rows with no `truth`, such as feelings, promises and sakes.

## Definition of Done

- Each law of `solver-testing.md#laws` runs over every example the translator takes whole, or over the pairs of examples it speaks of, with a rule that says which pairs those are.
- A law that a rule of the grammar breaks names that rule with a quote of its page, as typed data, and an exception that covers nothing fails.
- Each break is fixed with a solver test, or is a story in this epic with one reproduction line and no priority.
- A test for each law gives it a wrong answer on purpose and shows that it fails.
- `npm test` runs a short part of each law, and the full run keeps its results as the truth check does.
- `docs/meta/solver.md` lists the laws and their exceptions.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
