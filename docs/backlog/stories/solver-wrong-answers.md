---
{
  "epic": "solver-testing.md",
  "after": [
    "solver-word-test",
    "solver-truth-check"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ]
}
---
Fixes `solver-testing.md#known`: each line the two checks still mark as known, those the checks added included.

Effort is `xhigh` because a new solver rule can take away right answers elsewhere.

Read the cited section first. A line whose page allows the solver's answer comes off the list with that sentence quoted. A line no page settles goes to the user, as the three *not just* lines may.

The audit of unassigned forms met more, most not run again: the **Solver** lines of `docs/backlog/ideas/unassigned-audit/bugs-met.md`. Run each once. One that still gives a wrong answer with no part reported joins the list.

## Definition of Done

- Every line of `solver-testing.md#known` gives the answer in its *Should be* column, is off the list with the page sentence that allows the solver's answer, or is with the user as a question.
- Neither check marks a line as known, apart from those with the user.
- Where the solver still cannot use a word, the translation reports it left out, so the answer is an honest *unknown*.
- Each fix has a solver test, and `npm run sweep -- --diff` shows no right answer lost.
- The full run of the truth check prints no difference that is not with the user.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
