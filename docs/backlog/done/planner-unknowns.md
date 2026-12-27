---
{
  "epic": "plan-planner.md",
  "after": [
    "planner-methods"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
Builds `plan-planner.md#unknown`: plans that find out what they need to know, or ask, and never take what isn't known for a fact.

Its effort is `xhigh` because a plan that quietly rests on something unknown looks like any other plan and passes every other check.

## Definition of Done

- A need that can't be told gets a step that finds out, when a query or an act of the application can, and the step after it stands under that condition. When only the person can say, the plan asks, and later steps use the answer.
- A step that may be refused is taken without knowing only when its refusal does no harm and the plan has another way as its backup. Whether a refusal does harm is stated by the tool's binding, and a tool that doesn't say counts as one where it does.
- Where none of these works there is no plan, and the answer names what isn't known. It is told apart from *no plan of N calls or fewer*.
- A fact that only may be so is used only when the plan works in every world the facts leave open. A test has a plan that works either way, and one that doesn't and so looks first.
- What was only heard is looked at before an act rests on it, when a query can.
- Every plan of the tests is run in a world where the unknown thing is so and in one where it isn't. In both, the goal is reached or the run ends *not done* and says why, and no step runs whose need is known not to hold.
- A test asks for the solver's `refused` and `beyond` on a need, and neither passes for a yes or a no.
- `docs/meta/plan-planner.md` says what each kind of unknown does to a plan.
- `npm test`
- `npm run verify -- --changed`
