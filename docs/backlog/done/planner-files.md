---
{
  "epic": "plan-planner.md",
  "after": [
    "planner-unknowns"
  ],
  "related": [],
  "effort": "high",
  "size": 4,
  "defer_until": null,
  "cloud": true
}
---
Plans for a second application, the reference file server held to its reading tools ([the filesystem server](../../meta/generic-ui-adapters.md#filesystem)), and for goals about every one of a set, as `plan-planner.md#stories` says.

## Definition of Done

- `npm run plan -- make "GOAL" --app files --folder DIR` makes plans for a folder of files, with writes off.
- A goal about every one of a set, such as every file of a folder, gives a plan with one step for the set and not one for each member. It works for a set whose size isn't known until it runs, and for an empty one it says what the plan does.
- At least four goals over a small folder of fixture files are planned and run from start to end in a test: a file whose place is given, a file that has to be looked up, every file of a folder, and one with no plan, such as changing a file.
- A ban on a file or its folder keeps it out of every plan, in each spelling of the path that the generic UI knows.
- The file tools' descriptions say what each act ends, where it ends anything.
- What the planner had to learn about this application is in its manifest or its binding, and the planner's code names no application.
- `docs/meta/plan-planner.md` shows one of the plans.
- `npm test`
- `npm run verify -- --changed`
