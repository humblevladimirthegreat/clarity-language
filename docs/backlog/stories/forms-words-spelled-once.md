---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-role-letter-readers"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Written on 2026-12-19 from the root-cause idea `surface-words-spelled-once.md`, which it replaces, by the first of the open decisions of the done story `forms-role-letter-readers.md`: one place spells a word built from codes, in place of a `spellCode` / `spellFront` at each builder. It builds toward `forms-from-rows.md#goals` (a spelling move is a data edit) and `forms-from-rows.md#drill`. The design is settled: the owners choose only how to build it.

## Problem

The realizer and the glosser build each surface word they hand to the word parser from parts named by code (`${pos}${root}${ending}`), and each part a trade can move is written through the code table at the site that builds the word. The same fix has been made once per part, at every such site:

- the endings: `spellCode("parser.WORD_ENDING_CONSTRUCTIONS", …)` at each builder (`forms-code-table`, `forms-word-drill`);
- the hooks, pronouns and act words: `spellCode(codeSets("hook"), …)`, `spellCode("closed.pronoun", …)`, `spellCode(codeSets("word"), …)` (`forms-code-table`);
- the role letters: `spellFront(pos, inventory)` at about 30 builders over 17 files (`forms-role-letters`).

The letters still written as their codes inside a word are the next cases: the role-part letters of say words, pointers and role compounds, the seam `th` of sake, lateral and holder words, and the `th` overlays. Measured after `forms-role-letter-readers` C1, every drill difference left on the three role-letter sets is `realize`, nearly all `gap noSpell`: `parser.JOIN_BY_POS` 1351 of 8034 texts, `parser.STACKED_JOIN_R_POS` 876 of 7973, `parser.WORD_PLURAL_CONSTRUCTIONS` 1691 of 8144. The glosser's index (`src/parse/gloss-inverse.ts`) builds each candidate word with a part written as its code and glosses it under the traded parser, so the gloss the realizer asks for has no form. Each new builder must also remember every part.

## The change

A builder writes the whole word in codes, as the default inventory spells it, and one function writes it as the tables' inventory spells it: the respeller's word step (`respellWord` / `spellParts`, `src/forms/respell.ts`), which parses the word under the default inventory, gives each part its set and job, and spells it under the other. The glosser's index builds and glosses every candidate in codes under the default tables, and respells each form once, under the tables' inventory. The builders then call `spellCode` and `spellFront` nowhere for a part of a word they build, so a part that comes to be traded needs no edit at any builder.

The respeller's `Inventory` is today built from a corpus-measured map (`mapInventory`, `src/forms/map.ts`). The realizer and the glosser hold a `FormInventory` (`ClassifyTables.inventory`), and the site bundles them, so the respeller inventory they need is derived from the `FormInventory` by the code table's parts (`CODE_TABLE`, `src/parse/code-table.ts`), with no Node API ([browser entries](../../meta/code-layout.md#browser-entries)).

Sites known (from `forms-role-letter-readers`'s map): `src/parse/gloss-inverse.ts` (`indexSayForms`, `indexHookedJoinForms`, `indexRootForms`, the `POS` list), `src/parse/gloss-leaf-resume.ts` (`PART_BY_LABEL`), `src/parse/gloss-leaf-holder.ts` (readers by letter of spelled forms: `form.startsWith("th")`, `holder.slice(1)`), `src/parse/gloss-leaf-lateral.ts`, `src/parse/gloss-leaf-ability.ts`, `src/parse/gloss-built.ts`, `src/realize/frames-stance.ts` (`word.slice(2)`), `src/realize/words.ts`, and the builders `forms-role-letters` gave a `spellFront` (`git log -S 'spellFront(' -- src` lists them).

## Definition of Done

- A function that uses no Node API derives the respeller's inventory from a `FormInventory`, by the code table's parts, and a test respells, under a traded inventory of each code-table part, a word built in codes with it.
- The glosser's index and the realizer's word builders build each word in codes under the default inventory, and one step respells it under the tables' inventory; the handoff lists the sites.
- No builder in `src/parse/` or `src/realize/` spells a part of a word it builds with `spellCode` or `spellFront`, unless the code names why the one step cannot.
- A reader in the glossers that reads a part of a spelled form by its letters (`gloss-leaf-holder.ts`, `frames-stance.ts`) reads the coded form instead, or the code names why.
- `npm run forms -- --drill --compare` shows no set with more differing texts than `src/forms/drill-baseline.json` holds.
- `src/parse/word.test.ts` passes with no test changed.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
- `docs/meta/grammar-tables.md#forms-drill` and `docs/meta/realizer.md` say where a built word is spelled.
