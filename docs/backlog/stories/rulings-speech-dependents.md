---
{
  "epic": "grammar-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null
}
---
The speech moves and the dependents settled on their rows: each item of `grammar-rulings.md#speech-dependents` by the rule it names, worked as `grammar-rulings.md#how` says.

**Why `xhigh`:** the stand-in and hinge items change what the parser accepts and how the solver reads a dependent, and a wrong reading passes every check but `engine-diff` unseen.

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
- Item 8 (rules 1 and 4): Fix it 1 of `dependents.md#beginner-practice` fails with `standInHost`, and Fix it 2's rejection is witnessed on the row that raises it.
- Item 9 (rule 3): the firm `-l` linkers' reservation is a row with `noSpelling`, and its hand entry is generated.
- Item 10 (rule 1): a dropped inner `/z/` outside `dorl` / `durl` with one plain `/b/` is rejected, with reject witnesses.
- Item 11 (rule 6): `… thohem blurl …` gives a program with the condition negated, unlike `… thohem blarl …`.
- Item 12 (rule 3): each of `yarl yarth yarn xarth xarn xurth` is `allowed` with its reading or `closed` and rejected.
- Item 13 (rule 4): `darlx` is a reject witness of `joinPlural`, and the stand-in section a further cite.
- Item 14 (rule 4): `gohevem` after `-rl` is a reject witness of `unpickedEnding`, and the stand-in section a further cite.
- Item 15 (Text, Page): `standInRole` anchors `stand-in-vowels.md#stand-in-back`, and the section accounts for `varl`, `varm` and `varth`.
- Item 16 (rule 6): `zazozon varn zalazun vehohel.` is not left `noRow`.
- Item 17 (rule 4): the D-43, `welazem yel` and D-59 spellings are reject witnesses of the rows that raise them, D-59's with an id, and their hand entries are generated.
- Item 18 (rule 8): `xodozexohahal` at the opener's slot has one reading, and the page or comment that said otherwise is reworded.
- `npm run grammar-rows -- --check` passes for `src/grammar/speech/` and `src/grammar/dependents/`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
