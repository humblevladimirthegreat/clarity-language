---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "untangle",
  "audit": "review"
}
---
Split six parser functions whose cognitive complexity is over 50 into named steps, output unchanged.

**Findings:**

- `smells: src/parse/construction-trace.ts:82: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 90 to the 50 allowed.`
- `smells: src/parse/morph-gloss-labels.ts:381: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 86 to the 50 allowed.`
- `smells: src/parse/morph-gloss-labels.ts:459: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 60 to the 50 allowed.`
- `smells: src/parse/morph-gloss.ts:468: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 63 to the 50 allowed.`
- `smells: src/parse/resolve.ts:596: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 75 to the 50 allowed.`
- `smells: src/parse/slot-match.ts:140: cognitive-complexity: Refactor this function to reduce its Cognitive Complexity from 80 to the 50 allowed.`

**The change.**

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. Split `featureConstructions` at `src/parse/construction-trace.ts:82` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
3. Split `numberLabel` at `src/parse/morph-gloss-labels.ts:381` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
4. Split `xPieces` at `src/parse/morph-gloss-labels.ts:459` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
5. Split `bindContentPointer` at `src/parse/resolve.ts:596` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
6. Split `slotMatches` at `src/parse/slot-match.ts:140` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
7. Split `sensePieces` at `src/parse/morph-gloss.ts:468` into named steps, each a function of its own beside it, until its cognitive complexity is 50 or less; read the function whole first, and keep each step's order and early returns.
8. Run `npm test -- FILE` for each changed module's tests.

**Files:** `src/parse/construction-trace.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/morph-gloss.ts`, `src/parse/resolve.ts`, `src/parse/slot-match.ts`

## Definition of Done

- `npm run -s hygiene -- --check smells` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
