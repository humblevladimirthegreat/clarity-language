---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "meta-doc",
  "audit": "auto"
}
---
Reword the six sentences the `meta-content` rules flag on two tool pages under `docs/meta/`: measurements and a cache's length stated in prose, and two runs of words another page keeps.

**Findings:**

- `meta-content: docs/meta/design-search.md:75: restated: as uses per 1 000 sentences of everyday talk and journal writing (12 words, also at docs/meta/procedures/design-search.md:91)`
- `meta-content: docs/meta/design-search.md:179: history: 200 s (duration)`
- `meta-content: docs/meta/design-search.md:179: history: 3 s (duration)`
- `meta-content: docs/meta/design-search.md:333: history: 1 h (duration)`
- `meta-content: docs/meta/model-providers.md:36: restated: in the main checkout's `.env` which a run or unit worktree reads too (13 words, also at docs/meta/procedures/planning.md:129)`
- `meta-content: docs/meta/model-providers.md:55: history: 1 h (duration)`

**The change.** Edit only these two pages; a `restated` finding clears on the other page once one side changes.

1. `docs/meta/design-search.md:75`, the `rate` row, shares *as uses per 1,000 sentences of everyday talk and journal writing* with `docs/meta/procedures/design-search.md:91`, which says how the rate is estimated and keeps the words. Say *the median estimate, in uses per 1,000 sentences*, with a link to that section (`procedures/design-search.md#frequency-run`) for what the sentences are.
2. `docs/meta/design-search.md:179`: cut the two measured times (*take 10 to 200 s where the split takes 3 s*) and keep the reason: one choice over whole moves made a hooks solve many times slower than the split does.
3. `docs/meta/design-search.md:333`: name the cache a cold `claude -p` call writes to without its length as a number (*the hour-long cache*), keeping that the input is priced as that write, at twice the input rate.
4. `docs/meta/model-providers.md:36` shares *in the main checkout's `.env`, which a run or unit worktree reads too* with `docs/meta/procedures/planning.md:129`. Reword it here (*or in the `.env` of the main checkout, which every worktree of the clone reads*), keeping that the environment wins.
5. `docs/meta/model-providers.md:55`: the same cache as step 3, in the same words.

**Files:** `docs/meta/design-search.md`, `docs/meta/model-providers.md`

## Definition of Done

- `npm run -s hygiene -- --check meta-content` lists none of the story's files.
- `npm run lint:meta-docs` passes.
- `npm run verify -- --changed` passes, run once, last.
