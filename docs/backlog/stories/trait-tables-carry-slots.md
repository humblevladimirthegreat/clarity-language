---
{
  "status": "todo",
  "epic": "trait-tables.md",
  "priority": 3,
  "after": [
    "trait-tables-boxes"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Carry slots from carry classes (`trait-tables.md#carry-slots`): a class per slot, one function for the end, `kept`, `quote` and `aside` cells, cited overrides for the rest, the written table kept as the test's fixture; `carries` and `inShortReply` on the family rows derived from `layer` and `carry`, with today's three short-reply exceptions as cited overrides. Keeps each derived cell's page cite in a cite map beside the overrides, per the epic's decision on cites (`trait-tables.md#decision-cites`, (a)). Edits `src/parse/discourse-slots.ts` and its test, `src/parse/scope-rows.ts`, `src/grammar/types.ts`, `src/grammar/check.ts`, the family rows under `src/grammar/` that state `carries` or `inShortReply`, `scripts/page-readers.ts` if the cell list's shape changes, and `docs/meta/interpreter.md` (*Discourse slots*).

**Definition of Done:** `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start; `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass; the `expandRows` snapshot test passes; the derived-equals-written slot test passes; `npm run verify -- --changed` passes; `npm run build` clean.
