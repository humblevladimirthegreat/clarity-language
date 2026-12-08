---
{
  "status": "todo",
  "epic": "trait-tables.md",
  "priority": 2,
  "after": [
    "trait-tables-reach-scale"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
Profiles and boxes from traits (`trait-tables.md#boxes`): derive `seat`, `order`, `remark`, `escapes.holder`, `asks` and the channel's member cases from the family rows' `traits`, with cited overrides (NOTIONAL), and drop the written fields; give each nested kind a `box` trait and each traveler column its traits; derive `BOUNDARIES` with cited overrides, the written table kept as the test's fixture. Keeps each derived cell's page cite in a cite map beside the overrides, per the epic's decision on cites (`trait-tables.md#decision-cites`, (a)). Edits `src/parse/scope-rows.ts`, `src/parse/scope-profiles.ts`, `src/parse/boundaries.ts` and its test, `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/render.ts`, the family rows under `src/grammar/`, `src/grammar/word-reach.ts` (its missing-field note), `scripts/page-readers.ts` if the cell list's shape changes, and `docs/meta/interpreter.md` (*Boundaries*, *Family profiles*).

**Definition of Done:** `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start; `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass; the `expandRows` snapshot test passes; the pair test and the derived-equals-written boundary test pass; `npm run verify -- --changed` passes; `npm run build` clean.
