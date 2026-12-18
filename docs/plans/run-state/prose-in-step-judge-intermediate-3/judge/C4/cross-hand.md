# Edits outside C4's files

## src/grammar/predication/core.ts, row `sentence.gPackage.B`

The two cites in `cross.tsv` on `viewpoint.md#viewpoint-vs-landmark` need a teaching witness there (the row check fails otherwise). Append to its `accept` list:

```ts
{ text: "zanal gewuhol bledalol.", teach: true },
{ text: "zebezel vehohel gabuhol blodozel.", teach: true },
```

Both are that section's examples and parse as a `/ɡ/` host with its hosted `bl-` word (`z-book | [g-west | bl-tree]`, `z-bird | v-sit | [g-up | bl-dog]`). The row's block sits on `clause.md#extra-nouns`, so that stamp needs confirming (in `confirm.txt`).

## src/grammar/predication/reach.ts, row `role.scope.e`

The `cross.tsv` cite on `role-parts.md#reach` needs a teaching witness there: the section's example is `zazozon gwezeduyol blalazun.`, which the row already holds as a plain witness, and its teaching witness `gwezeduyol blalazun` is not found in that example. Mark the plain witness:

```ts
accept: [{ text: "zazozon gwezeduyol blalazun.", teach: true }, { text: "gwezeduyol blalazun", teach: true }],
```

A teaching mark changes no stamp.
