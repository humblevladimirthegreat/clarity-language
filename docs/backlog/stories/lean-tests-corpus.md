---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-budgets"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
One parse of the corpus a shard, the Vite build at release, cheaper Chevrotain comparisons: `lean-tests.md#corpus`.

## Definition of Done

- The tests that walk every doc example read one cached parse of the corpus, in one `test-shard-group`, and none parses the corpus itself (`lean-tests.md#corpus`).
- A check over the corpus is one test, not one test an example.
- `src/interpret/solve-browser.test.ts`'s Vite build runs in `npm run release`'s checks, not in `npm test`; `docs/meta/releases.md` says so.
- `src/parse/allstar/fast-first.test.ts` computes each lookahead once for both comparisons, and takes under 6 s in a full run.
- The corpus tests named in `lean-tests.md#problem` take at most half their seconds at the epic's measure; the handoff gives the before and after `npm run test-times -- --areas` lines.
- `npm run verify -- --since main` passes.
