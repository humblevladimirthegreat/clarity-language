---
{
  "epic": "trait-tables.md",
  "after": [
    "trait-tables-word-kinds"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Shared tables (`trait-tables.md#shared-rows`): one anaphor table keyed by kind (expanding into each family's own file), one offset-sign trait, one shared-item-after-a-list-join rule keyed by series, and the hand-written `overlay.<sense>.<letter>` rows folded into set rows where every member's summary, reader, cite and witnesses move without loss. Edits `src/grammar/types.ts`, `src/grammar/expand.ts`, `src/grammar/check.ts`, the grammar files whose rows fold (hooks, pronouns, numbers, topic, dependents, knowing, relations, intention, plurality, comparatives, joins, residue, sakes and the other overlay families), and `docs/meta/grammar-tables.md` (*What a row holds*).

## Definition of Done

- One anaphor table keyed by kind, expanding into each family's own file.
- One offset-sign trait.
- One shared-item-after-a-list-join rule keyed by series.
- The hand-written `overlay.<sense>.<letter>` rows are folded into set rows where every member's summary, reader, cite and witnesses move without loss.
- `docs/meta/grammar-tables.md` (*What a row holds*) describes the shared tables.
- `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start.
- `npm run grammar-rows -- --check` passes.
- `npm run unassigned-rows -- --check` passes.
- The `expandRows` snapshot test passes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
