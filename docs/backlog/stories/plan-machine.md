---
{
  "epic": "ageben-plan.md",
  "after": [
    "plan-then-stops",
    "plan-text"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The state machine of `ageben-plan.md#machine`, read off a plan that the reader of story `plan-text` accepts, with its bound. `plan-executor.md` is built on it next.

## Definition of Done

- Each row of the table in `ageben-plan.md#machine` is built and has a test, and the output is plain data that survives `JSON.parse(JSON.stringify(…))` unchanged. No library is added.
- Each state's id is its sentence's with the evaluator's path to the step, and the machine of a text is the same each time it is made.
- What `xan`, `xam`, `xun`, `xen`, `xel`, *if* and *every* do comes from the evaluator's own tree (`src/interpret/evaluate.ts`), not from a second table.
- For each plan of the fixture that the evaluator can run, and each way its steps can succeed or be refused and its conditions be told, a walk of the machine with stub tools makes the same calls in the same order as `run` does. Steps left in either order are compared as a set.
- Decision 1 of `ageben-plan.md#open-decisions` holds in the machine: a refused step with no backup moves to the next sentence that does not start with `xan` or `xun`.
- Every path of every fixture plan's machine reaches an end state, and one that is not *done* names the sentences not done and why.
- The most calls a machine can make is given with it: a number, or a number and a count for each member of a set the text does not list. No walk of the test above goes past it.
- `docs/meta/ageben-plan.md` owns the machine and the bound.
- `npm run verify -- --changed` passes.
