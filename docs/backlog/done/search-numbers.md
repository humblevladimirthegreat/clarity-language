---
{
  "epic": "structural-search.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
The one matcher rule the search adds: a compared value fits a stated one under `infer`.

## Definition of Done

- `structural-search.md#numbers` is built in `src/interpret/match.ts` under `infer`, and each match it finds names `infer` in `Match.switches`.
- Tests, each query and target in Ageben checked in one `parse.mjs` call: *more than*, *at most* and a range each fit a stated value that meets them and not one that fails them; a value in another unit or of another number kind fits nothing; a vague amount fits nothing; with `infer` off, none of them fit.
- The comparison follows the sections of [comparatives](/comparatives) and [vague amounts](/vague-amounts) that teach each form used in the tests, cited in the code's comment by anchor.
- [matching](../../meta/interpreter.md#matching) states the rule under its `infer` bullet.
- `npm run verify -- --changed` passes.
