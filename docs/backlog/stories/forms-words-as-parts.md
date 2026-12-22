---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-spelling-code-types"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-22, split from `forms-opaque-codes`, which builds on it. It builds toward `forms-from-rows.md#drill`.

## Problem

**A built word is a string of codes, parsed again to be spelled.** The realizer and the glosser build each word in codes, as the default inventory spells it, and one step writes it as the tables' inventory spells it: `spellBuilt`, through the respeller's word step (`respellWordAlone`, `src/forms/respell.ts`), which parses the string under the default inventory to find its parts (`grammar-tables.md#forms-drill`, *Where a built word is spelled*). A value made of codes is joined the same way, as text: `joinCodes`, or a series code with an ending code.

**That works only while a code is a spelling.** The string parses back into its parts because each code is its job's default spelling. `forms-opaque-codes` makes codes opaque, and a joined string of opaque codes is no word a parser reads. Under the default inventory this change gives the same text, so it lands first, alone.

## The change

A word the realizer or the glosser builds is a sequence of codes, each with its part, and one step spells the sequence under the tables' inventory. A value made of codes is a tuple of codes, not a joined string. The respeller's word step spells the parts it is given and no longer parses a string of codes to find them. The respeller's reading of a doc example's word, which is written text, stays a parse.

**Design authority:** none. No spelling, reading, rejection or message changes.

**Why size 2:** the realizer's word builders and the glosser's leaf builders (`src/parse/gloss-*.ts`) in one phase; the respeller's word step, the joined values, the docs and the checks in the other.

## Definition of Done

- The realizer's word builders build a word as a sequence of codes with their parts, and spell it once, in one step, under the tables' inventory.
- The glosser's leaf builders (`src/parse/gloss-*.ts`) build their words the same way, through the same step.
- `spellBuilt` and the respeller's word step no longer parse a string of codes under the default inventory to find its parts, and a test spells a built word from its sequence under an inventory that trades a series, an ending and a role letter.
- Every value made of codes (a code from `joinCodes`, a series code joined with an ending code) is a tuple of codes, joined into text only by the spelling step.
- `grammar-tables.md#forms-drill` (*Where a built word is spelled*) and `grammar-tables.md#code-table` state the sequence of codes and its one spelling step.
- `npm run forms -- --drill --compare` passes, with `src/forms/drill-baseline.json` unchanged.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
