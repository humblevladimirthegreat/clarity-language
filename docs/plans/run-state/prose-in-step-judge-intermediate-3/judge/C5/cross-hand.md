# Edits outside C5's files

## `src/grammar/joins/structure.ts`, row `shared.scale`

Add three plain accept witnesses at the end of its `accept` array (all checked with `parse.mjs --check-lexicon`; they parse as a shared scale after the join):

```ts
"zol gamahum.", "zuol gamahum.", "zazozon zalazun zol grol vavurol.",
```

Why: the `cross.tsv` cites on `shared.scale` back `comparative-arity.md#full-comparative-arity` *Count the names before the join: … 0 = empty superlative (`zol gamahum.` …; `zuol gamahum.` = no least)* and `comparative-arity.md#amount-scale` *Another digitless number names the scale of its own kind: `grol` …*; the row's witnesses prove neither the no-name case nor a digitless number on another marker. (`zazozon zalazun zoel grol vavurol.`, the section's example, is under `shared.equative`, since `parser.SCALE_SERIES` has no `oe`; the witness uses `zol`.)

The witnesses change the rows hash of the block that shows `shared.scale` (its first cite, `list-structure.md#a-word-for-the-whole-list`), so that section is in `confirm.txt`.
