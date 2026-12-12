---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-budgets"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
Measure each shard's load and keep the parser out of shards that do not need it: `lean-tests.md#shard-load`.

## Definition of Done

- `npm test` records each shard's load seconds, and `npm run test-times` prints them (`lean-tests.md#shard-load`).
- The packer keeps parser-building test files apart, so a shard with none never builds the parser; a test that checks the packing.
- No test file under the tooling or workflow areas imports the sentence parser where the function it tests does not need it.
- A full run's slowest shard spends under 15 s loading; the handoff gives each shard's load and wall seconds before and after.
- `docs/meta/code-layout.md#test-hooks` describes the packing as built.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.
