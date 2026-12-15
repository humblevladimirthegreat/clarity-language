---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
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
Split six interpreter functions whose cognitive complexity is over 50 into named steps, output unchanged.

**Findings:**

- `smells: src/interpret/read.ts:1048: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 58 to the 50 allowed.`
- `smells: src/interpret/solve.ts:306: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 52 to the 50 allowed.`
- `smells: src/interpret/translate.ts:526: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 144 to the 50 allowed.`
- `smells: src/interpret/translate.ts:728: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 199 to the 50 allowed.`
- `smells: src/interpret/translate.ts:982: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 69 to the 50 allowed.`
- `smells: src/interpret/translate.ts:1314: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 58 to the 50 allowed.`

**The change.**

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. Split `reading` at `src/interpret/translate.ts:526` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
3. Split `body` at `src/interpret/translate.ts:728` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
4. Split `ranked` at `src/interpret/translate.ts:982` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
5. Split `finish` at `src/interpret/translate.ts:1314` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
6. Split `the `sentences.forEach` callback` at `src/interpret/read.ts:1048` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
7. Split `fill` at `src/interpret/solve.ts:306` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
8. Run `npm test -- FILE` for each changed module's tests.

**Files:** `src/interpret/read.ts`, `src/interpret/solve.ts`, `src/interpret/translate.ts`

## Definition of Done

- `npm run -s hygiene -- --check smells` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
