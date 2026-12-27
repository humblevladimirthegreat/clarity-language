---
{
  "epic": "plan-planner.md",
  "after": [
    "planner-search"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Builds `plan-planner.md#methods`: stored methods as ways to bring a result about, and a plan that is tied to the tools and methods it was made from.

## Definition of Done

- The planner uses the methods of `data/packs/methods/` beside the tools. It puts a method's steps in the place of the task, through methods inside methods, until every step is a call.
- A method's steps are played on the trial copy like any others. One whose need doesn't hold gets the calls that make it hold, and one that can't be made to work is left out, with the reason in `make`'s answer when no plan is found.
- The order that a method states is kept, and its backups and its steps not to take are in the plan. A test has one of each.
- `plan-planner.md#most-specific` holds between methods, and between a method and tools. A test has a method for files beside one for things, and a tool that does in one call what a method does in three.
- A method's tags and the plan's come out right when one method is used twice, or two methods share a thing. A plan that would need more than the four tags splits into sentences or describes the thing, and the planner says so when neither can be done.
- The plan that `--out` writes names each tool and method it used, with its hash. `check` and `run` refuse it when one has changed since, and name which. A plan written by hand names none, and runs as today.
- Every method of the pack that the wizard's world can do is used by at least one goal of the tests, and those it can't do are listed with the reason.
- `docs/meta/plan-planner.md` says how methods are used. `docs/meta/ageben-plan.md#methods` points to it, and `docs/meta/plan-executor.md` says when a plan is refused for a change.
- `npm test`
- `npm run verify -- --changed`
