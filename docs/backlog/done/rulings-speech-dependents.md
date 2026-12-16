---
{
  "epic": "grammar-rulings.md",
  "after": [],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 4,
  "defer_until": null
}
---
The speech moves, the hinges and the sentence linkers settled on their rows: items 1 to 7, 9, 17 and 18 of `grammar-rulings.md#speech-dependents` by the rule each names, worked as `grammar-rulings.md#how` says. Items 8 and 10 to 16, the stand-ins, are `rulings-stand-ins`.

**Why `xhigh`:** the hinge items change what the parser accepts and how the solver reads a dependent (items 6 and 7), and a wrong reading passes every check but `engine-diff` unseen.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 1 (rule 6): a reaction's turn word and `/ɡ/` package read as the page teaches a reaction, not `edge:vocative`.
- Item 2 (Page, rule 4): `turnWordModifier` is cited on *A call takes none*, and the cheer and span rule raises an id of its own with its witness.
- Item 3 (rule 5): `yol yel vabuvul dubogal zawan.` / `yol yel ? vabuvul dubogal zawan.` is a `same` pair that reads alike.
- Item 4 (rule 5): `?!zalazun dodozel vayebel.` / `!?zalazun dodozel vayebel.` is a `same` pair that reads alike.
- Item 5 (rule 4): `darl` on a noun is a reject witness of the joins row, and `dependents.md#dependent-clauses` a further cite.
- Item 6 (rule 6): `zazozon vowurol thezem blalazun.` is not left `noRow`.
- Item 7 (rule 4): D-64's letterless `ovam` is a reject witness of the row that raises it, and its hand entry is generated.
- Item 9 (rule 3): the firm `-l` linkers' reservation is a row with `noSpelling`, and its hand entry is generated.
- Item 17 (rule 4): the D-43, `welazem yel` and D-59 spellings are reject witnesses of the rows that raise them, D-59's with an id, and their hand entries are generated.
- Item 18 (rule 8): `xodozexohahal` at the opener's slot has one reading, and the page or comment that said otherwise is reworded.
- `npm run grammar-rows -- --check` passes for `src/grammar/speech/` and `src/grammar/dependents/`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.

## Open decisions

1. **Item 3: the `?` after two stacked act words.** No page calls `yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` the same any more (the sentence was cut on 2026-12-11 by `7c4e82a78`, before the epic was written from the older rulings idea), so rule 5 has no sentence to rest on, while the Definition of Done still asks for the `same` pair. The reader gives the second sentence a tone frame, as it gives `yel ? zazozon vowurol.`, an accept witness of `tone.mark.unsure`.
   - (a) Record item 3 as settled by the tree: no page and engine disagree, the tone frame is the raised voice the mark shows (as on `yel ? zazozon vowurol.`), and nothing is built.
   - (b) Build it as written: `more-turn-words.md#stacked-acts` gains the sentence again, the row `sentence.leftEdge.ForceStack` gets the `same` pair, and the reader drops a free-standing `?` after a stack that holds a question word; a plain `yel ? …` then still reads its tone frame, unless the questions family follows.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The frame is how every tone mark reads, and (b) makes the stack differ from the plain question it was said to follow.

   **User decision (2026-12-16):** (a). The frame is how every tone mark reads, and (b) makes the stack differ from the plain question it was said to follow.
