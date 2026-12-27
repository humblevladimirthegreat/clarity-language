---
{
  "epic": "plan-planner.md",
  "after": [
    "planner-look-ahead"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Builds `plan-planner.md#search`, `plan-planner.md#most-specific` for tools, and `plan-planner.md#command`: from a goal, the tools that together bring it about.

Its effort is `xhigh` because a search that leaves out a tool it needed says *no plan* where there is one, and only a check made for it would show that.

Methods are the next story's. A goal with a need that can't be told gets no plan here, and the answer names the need: `planner-unknowns` builds on that.

## Definition of Done

- `npm run plan -- make "GOAL" --app wizard` takes a goal as one plain statement in Ageben. It prints the plan in Ageben with its English, why each step is there, and the most calls. `--out FILE` writes it, and `check` and `run` take the file as it is. A goal that already holds gives no steps and says so.
- The search works back from the goal. It takes in a tool only when one of its results says the goal, or a need still missing, and its kinds fit, directly or through a rule of the store. `make --why` names the tools it looked at, and what each was for.
- A need that doesn't hold, and that no tool brings about, ends that way before anything else about it is asked.
- For every kind of result that the wizard's tools state, a test holds the number of tools looked at to a limit, near the 4 of 23 that the epic measured. A second test adds 200 tools that have nothing to do with the goal: the plan is the same, and no more tools are looked at.
- The shortest plans come first, up to N calls, with a default from the measurements of `planner-look-ahead` and a flag. *No plan of any length* and *no plan of N calls or fewer* are told apart, and each names the needs that stayed unmet.
- Over at least 30 goals in small wizard worlds, a plain walk over all sequences of calls, which only the test makes, agrees: it finds a plan exactly where the planner does, and no shorter one, except where the planner took a more specific tool. The goals include ones with no plan, one that needs four or more calls, and one where a step would undo what a later step needs.
- Each plan found runs in a new world through the executor, and the goal then holds by the application's own answer, or is named as one that no query can check.
- A banned step is in no plan. A test has a ban with a way round it, and one with none, whose answer names the ban.
- Between tools that do the same job, the most specific wins, then the fewest calls that act. Ways that are still level are all given. A test shows each of the three, and one where the most specific tool can't be used and the next one is.
- Steps that don't depend on each other are joined in either order, and the plan works in both.
- The plan is read back and rehearsed before it is shown, and each step names the things the planner meant. A world with two bells gets a plan that says which, or the answer that nothing tells them apart.
- No tool that acts is called while planning, and only queries that the gate allows. `src/` code of the planner names no application.
- `docs/meta/plan-planner.md` says how the search works, how it chooses, and what *no plan* means. `docs/meta/plan-executor.md#command` points to it.
- `npm test`
- `npm run verify -- --changed`
