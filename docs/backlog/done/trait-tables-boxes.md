---
{
  "epic": "trait-tables.md",
  "after": [
    "trait-tables-reach-scale"
  ],
  "related": [],
  "effort": "xhigh",
  "model": "opus",
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
Profiles and boxes from traits (`trait-tables.md#boxes`): derive `seat`, `order`, `remark`, `escapes.holder`, `asks` and the channel's member cases from the family rows' `traits`, with cited overrides (NOTIONAL), and drop the written fields; give each nested kind a `box` trait and each traveler column its traits; derive `BOUNDARIES` with cited overrides, the written table kept as the test's fixture. Keeps each derived cell's page cite in a cite map beside the overrides, per the epic's decision on cites (decision 1 of `trait-tables.md#open-decisions`, (a)). Its derivation replaces the numbered rules of `src/grammar/traits.test.ts`, which today hold each row's `traits` to its written fields; the test then checks the overrides, and the header of `src/grammar/traits.ts` says what derives from the traits. Edits `src/grammar/traits.ts` and its test, `src/parse/scope-rows.ts`, `src/parse/scope-profiles.ts`, `src/parse/boundaries.ts` and its test, `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/render.ts`, the family rows under `src/grammar/`, `src/grammar/word-reach.ts` (its missing-field note), `scripts/page-readers.ts` if the cell list's shape changes, and `docs/meta/interpreter.md` (*Boundaries*, and *Pair table*, which describes the family profiles).

**Why `xhigh`:** deriving the scope profiles and `BOUNDARIES` from traits is a reach and scope rule across families, and a cite map with a wrong cite passes every check unseen.

## Definition of Done

- `seat`, `order`, `remark`, `escapes.holder`, `asks` and the channel's member cases are derived from the family rows' `traits`, with cited overrides (NOTIONAL), and the written fields are gone.
- Each nested kind has a `box` trait and each traveler column its traits.
- `BOUNDARIES` is derived, with cited overrides, and the written table is the test's fixture.
- Decision 1 of `trait-tables.md#open-decisions` is built as its User decision says.
- `docs/meta/interpreter.md` (*Boundaries*, *Pair table*) describes the derivation.
- `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start.
- `npm run grammar-rows -- --check` passes.
- `npm run unassigned-rows -- --check` passes.
- The `expandRows` snapshot test passes.
- The pair test passes.
- The derived-equals-written boundary test passes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
