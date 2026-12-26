---
{
  "epic": "plan-executor.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Builds `plan-executor.md#rehearsal`: what a plan would do, before anything runs, as a library function and as the command `npm run plan -- check`.

The generic UI does this for one act of a conversation, as its answer to a scenario (`RehearsedStep` in `src/generic-ui/host.ts`). The rehearsal goes over the states of `planMachine` in place of a turn, so it also covers waits, questions, and sets that reach a later step.

## Definition of Done

- `npm run plan -- check FILE --app wizard` reads a plan in Ageben or morph gloss. It prints the steps in order with their calls, verdicts and whether each result can be checked, then the waits, the questions and the most calls. A text that is no plan prints every refusal of the plan reader and exits with an error.
- Nothing that acts is called: a test over every fixture plan that the wizard world can take shows the world unchanged, and only queries that the gate allows were called.
- A step whose thing isn't known until an earlier step has run says so, and names that step. It is never shown as allowed or banned.
- A ban names its rule. A result that could be checked but for a missing permission names the query, and one that no query can check says so.
- A step that several applications could take, or whose tool can't take the value, is named with the reason that the generic UI gives today.
- The approval code is made from the plan's text alone. The same sentences give the same code in Ageben and in morph gloss, and a changed word gives another.
- `docs/meta/plan-executor.md` says what the rehearsal shows and what it can't know, and has its row in `AGENTS.md`. `docs/meta/ageben-plan.md` points to it.
- `npm test`
- `npm run verify -- --changed`
