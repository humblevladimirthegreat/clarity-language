---
{
  "epic": "trait-tables.md",
  "after": [
    "grammar-rows-impact",
    "trait-tables-boxes",
    "trait-tables-carry-slots",
    "trait-tables-word-kinds",
    "trait-tables-shared-rows"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Change impact on derived tables (`trait-tables.md#impact`). Once the epic's other stories derive the engine tables from traits, the *engine tables* section of `npm run grammar-rows -- --impact` names the exact cells a change reaches, not just the files. A new flag, `--trait`, tries a trait change and prints what it would move, without writing anything. Runs after story `grammar-rows-impact`, which adds `--impact`, and after the four stories that derive the tables.

## Definition of Done

- For each family in view, `--impact` lists each derived cell whose value comes from a trait of a row in view: profile fields, the box table, the carry table, the word-kind traits and the shared tables. Each cell shows its cite from the cite map, and each override is marked as one, with its cite.
- `--impact NAME… --trait KEY=VALUE` derives the tables again with that trait set on the named rows. It prints each cell whose verdict or value moves, each override that would then disagree with the derivation, and each pair row that changes, with the page sentence each moved cell's cite quotes. It writes nothing.
- `--trait` with a value the trait does not take, or with no row in view that states traits, is an error.
- The report still marks *hand-written* each table or field the epic leaves hand-written (`wrap`, `composesWith`).
- A test holds the `--trait` report for one trait change on one family to the cells the derivation moves.
- The `--impact` bullet in `grammar-tables.md` *Tools* says what the engine-tables section reports and what `--trait` does.
- `npm run verify -- --changed` passes.
