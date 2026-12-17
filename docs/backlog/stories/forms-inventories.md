---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-drill"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
The inventories, as designed in `forms-from-rows.md#inventories`: an id for every closed form, and one written source for every closed spelling outside the two data files.

Three parts, in this order. First, fill the `job` column on every row of `data/closed-words.csv` and `data/lexicon-overlays.csv`; a job is an English id in camelCase, unique within its set, and never contains the spelling. Second, sort the `parser.*` sets that `scripts/grammar-sets.ts` reads (its `PARSER_INVENTORIES`): a set whose members are spellings becomes a form table under `src/grammar/forms/`, and its export in the parser reads the table; a set of construction ids or kinds is left alone. Third, have `grammar-sets` read the form tables.

Nothing is respelled. A job on an overlay row is new data the cheat sheets and flashcards may read, so check what reads the column before filling it (`npm run page-refs`, and the loaders in [flashcards](../../meta/flashcards.md)). The site bundles the parser, so a form table and whatever reads it use no Node API ([code layout](../../meta/code-layout.md)).

## Definition of Done

- Every row of `data/closed-words.csv` and `data/lexicon-overlays.csv` has a `job`, unique within its set, that does not contain the row's spelling.
- `npm run grammar-sets` fails a member of a spelling set that has no job.
- Each `parser.*` set is listed in the phase report with its verdict, an inventory of spellings or not, and the reason.
- Each set of spellings among them is a form table under `src/grammar/forms/`, holding literals only and passing the grammar files' lint, with a job on each member.
- Each such set's export in the parser reads its form table, and no second copy of its members is written in the parser.
- A set whose members share a part with another set states the part, so the spelling is written once; the drill's made-of report from story `forms-drill` decides which sets these are.
- The digit syllables of `data/sound-names.csv` are checked against the digit form table.
- `src/grammar/sets.generated.ts` is regenerated, and its members are those it held before.
- [Grammar tables](../../meta/grammar-tables.md) has a section on inventories and form tables, and `AGENTS.md` has a row for the form tables.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
