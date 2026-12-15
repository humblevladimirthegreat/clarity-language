---
{
  "epic": "trait-tables.md",
  "after": [
    "trait-tables-boxes"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Carry slots from carry classes (`trait-tables.md#carry-slots`): a class per slot, one function for the end, `kept`, `quote` and `aside` cells, cited overrides for the rest, the written table kept as the test's fixture; `carries` and `inShortReply` on the family rows derived from `layer` and `carry`, with today's three short-reply exceptions as cited overrides. Keeps each derived cell's page cite in a cite map beside the overrides, per the epic's decision on cites (`trait-tables.md#decision-cites`, (a)). Edits `src/parse/discourse-slots.ts` and its test, `src/parse/scope-rows.ts`, `src/grammar/types.ts`, `src/grammar/check.ts`, the family rows under `src/grammar/` that state `carries` or `inShortReply`, `scripts/page-readers.ts` if the cell list's shape changes, and `docs/meta/interpreter.md` (*Discourse slots*).

## Definition of Done

- Each carry slot has a class, one function gives the end, `kept`, `quote` and `aside` cells, the rest are cited overrides, and the written table is the test's fixture.
- `carries` and `inShortReply` on the family rows are derived from `layer` and `carry`, with today's three short-reply exceptions as cited overrides.
- Each derived cell's page cite is kept in a cite map beside the overrides (`trait-tables.md#decision-cites`, (a)).
- `docs/meta/interpreter.md` (*Discourse slots*) describes the derivation.
- `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start.
- `npm run grammar-rows -- --check` passes.
- `npm run unassigned-rows -- --check` passes.
- The `expandRows` snapshot test passes.
- The derived-equals-written slot test passes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
