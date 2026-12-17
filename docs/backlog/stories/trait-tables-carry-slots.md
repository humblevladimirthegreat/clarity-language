---
{
  "epic": "trait-tables.md",
  "after": [
    "trait-tables-boxes",
    "gap-classes-carry-consumers"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Carry slots from carry classes (`trait-tables.md#carry-slots`): a class per slot, for all 13 slots of today's table (the four added since the design, `resume`, `rolePointer`, `tag` and `asOfResume`, are `pointer`), one function for the end, `kept`, `quote` and `aside` cells, cited overrides for the rest, the written table kept as the test's fixture, and the parser's slot-end function (built over the written table by `gap-classes-carry-consumers`) moved onto the derived table; `carries` and `inShortReply` on the family rows derived from `layer` and `carry`, with NOTIONAL's `supposition` and the short-reply exceptions (sake, contrary, hinge and bar on 2026-12-17) as cited overrides. Keeps each derived cell's page cite in a cite map beside the overrides, per the epic's decision on cites (decision 1 of `trait-tables.md#open-decisions`, (a)). Edits `src/parse/discourse-slots.ts` and its test, `src/parse/scope-rows.ts`, `src/grammar/types.ts`, `src/grammar/check.ts`, the family rows under `src/grammar/` that state `carries` or `inShortReply`, `scripts/page-readers.ts` if the cell list's shape changes, and `docs/meta/interpreter.md` (*Discourse slots*).

## Definition of Done

- Each carry slot has a class, one function gives the end, `kept`, `quote` and `aside` cells, the rest are cited overrides, and the written table is the test's fixture.
- `carries` and `inShortReply` on the family rows are derived from `layer` and `carry`, with NOTIONAL's `supposition` and each family the short-reply layer rule does not give as cited overrides.
- Decision 1 of `trait-tables.md#open-decisions` is built as its User decision says.
- `docs/meta/interpreter.md` (*Discourse slots*) describes the derivation.
- `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start.
- `npm run grammar-rows -- --check` passes.
- `npm run unassigned-rows -- --check` passes.
- The `expandRows` snapshot test passes.
- The derived-equals-written slot test passes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
- The parser's slot-end function that `gap-classes-carry-consumers` built (`engine-gap-classes.md#carry-consumers`) reads the derived table, not the written fixture, and the parser's tests pass unchanged.
