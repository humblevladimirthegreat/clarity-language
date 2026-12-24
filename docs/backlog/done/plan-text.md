---
{
  "epic": "ageben-plan.md",
  "after": [
    "store-slice"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The plan reader of `ageben-plan.md#plans`: a text in, its steps or its refusals out, with the rules of `ageben-plan.md#termination` that are checked when a plan is read, and the store's plan type. It waits on `store-slice` because both change the store's entry types.

## Definition of Done

- A reader in `src/plan/`, browser-safe, takes a paragraph's readings and gives its sentences in order, each with its id, its steps, the things it tags and the ones it recalls, or a list of refusals, each naming its sentence and its rule. It reads readings and never the parse tree.
- Each row of the table in `ageben-plan.md#plans` has a test.
- It refuses, with a test each: a statement, a standing order, a yes / no question, an `until` on an act that is not a wait, and a wait for an event with no deadline (`ageben-plan.md#termination`).
- A tag that is recalled and names nothing earlier in the plan is refused, and so is a step that uses the answer to a question the plan has not asked yet.
- The plans of `ageben-plan.md#trial`, `send-or-tell-one` among them, are a fixture in morph gloss; each is read with no refusal.
- A store entry with a `<name>.plan` label has the type `plan`, and a plan the reader refuses is refused by the pack's check with the same reason. A command under any other label is still refused.
- A stored plan is never an order: `inForce` over a log that holds a store with a plan lists none of its commands, with a test.
- `docs/meta/ageben-plan.md` owns what a plan may hold, the refusals and the termination rules, with the table of `ageben-plan.md#plans`; `docs/meta/knowledge-store.md` has the type; `AGENTS.md` has the page's editor-notes row, as `docs/meta/agents-md.md` allows.
- `npm run engine-diff -- --diff` shows no reading changed.
- `npm run verify -- --changed` passes.
