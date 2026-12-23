---
{
  "epic": "ageben-plan.md",
  "after": [
    "plan-text"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Methods as `ageben-plan.md#methods` settles them: the `how` part of an action description, the store's check, and the first stored methods. What a stored method needs once something uses it is not here (`ageben-plan.md`, Non-goals).

Reproductions: `readActions` on an entry labelled `bring.how` (`ageben-plan.md#trial`) reports the gap *the convention has no such part (call, needs, gives, yields)*, and `isMethod` on the text of `find-out.how` is `false`.

## Definition of Done

- `readActions` reads a `how` part: the result, and the steps as the evaluator's joins group them, each step a call with its roles. It takes all four tags, on a `call` line too. The part has its row in `ACTION_PARTS` with its anchors, and `docs/meta/interpreter.md#action-descriptions` owns it.
- A result with any chain the evaluator runs as its cause is a method, and so is a single act: `find-out.how` is typed `method`, with a test for each join and for a group in braces.
- A cause that holds a statement, a question or a claim that is not an act is refused, naming the step.
- Several `how` entries for one task are kept as alternatives, in the pack's order, with none ranked.
- The pack's check refuses methods that use each other in a cycle and names the cycle, where a step uses a method when it matches that method's call, or its result where the task has no call line; a test has a cycle of one and a cycle of two.
- The methods of `ageben-plan.md#trial`, `hand-over.how` and `look-over.how` among them, are stored in a pack as its first methods, and each spells, parses and is typed `method`.
- `docs/meta/ageben-plan.md` owns what a method may hold, and the type table of `docs/meta/knowledge-store.md` agrees.
- `npm run engine-diff -- --diff` shows no reading changed.
- `npm run verify -- --changed` passes.
