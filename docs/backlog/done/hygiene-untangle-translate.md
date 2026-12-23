---
{
  "epic": "hygiene.md",
  "after": [
    "solver-universal-set-step"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "untangle",
  "audit": "review"
}
---
Split five interpreter functions whose cognitive complexity is over 50 into named steps, output unchanged.

**Findings:**

- `smells: src/interpret/reply-clause.ts:303: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 121 to the 50 allowed.`
- `smells: src/interpret/translate-body.ts:79: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 53 to the 50 allowed.`
- `smells: src/interpret/translate-conditions.ts:46: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 78 to the 50 allowed.`
- `smells: src/interpret/translate-conditions.ts:194: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 107 to the 50 allowed.`
- `smells: src/interpret/translate-say.ts:125: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 74 to the 50 allowed.`

**The change.** For each function: read it whole first, name its steps by what its doc comment's rows and rules say they do, and make each step a function of its own beside it, until none is over 50. Keep each step's order and early returns: the order in which lines and facts are written is part of the output.

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. `src/interpret/reply-clause.ts:303`, `clauseFor` (121): a closure inside `replyReader` (283-489), which reads and sets state the reader keeps between sentences (`rebuilt`, `asSaid`, `isReply`). A step that touches that state stays inside `replyReader`, or takes it as a parameter; one that does not moves out beside `fill` and `replacedBy`.
3. `src/interpret/translate-conditions.ts:194`, `hinge` (107, lines 184-354).
4. `src/interpret/translate-conditions.ts:46`, `because` (78, lines 31-182). `hinge` and `because` each keep steps of their own, unless a step is the same rule in both.
5. `src/interpret/translate-say.ts:125`, `wrapOf` (74, lines 121-213).
6. `src/interpret/translate-body.ts:79`, `universalBody` (53, lines 75-140): one step out is enough. `solver-universal-set-step.md` edits this file first, so measure again before splitting; when it is at 50 or less by then, leave it.
7. A step's doc comment keeps the part of the old one that states its rows and cites, so no cite is lost.

**Files:** `src/interpret/reply-clause.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-say.ts`, `src/interpret/translate-body.ts`

## Definition of Done

- `npm run -s hygiene -- --check smells` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
