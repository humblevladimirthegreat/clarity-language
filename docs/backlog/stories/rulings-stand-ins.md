---
{
  "epic": "grammar-rulings.md",
  "after": [
    "rulings-speech-dependents"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 3,
  "defer_until": null
}
---
The stand-ins settled on their rows: items 8 and 10 to 16 of `grammar-rulings.md#speech-dependents` by the rule each names, worked as `grammar-rulings.md#how` says. After `rulings-speech-dependents`, which changes the same `src/grammar/dependents/` rows and the hand entries of `unassigned-reserved.md`.

**Why `xhigh`:** items 8 and 10 change what the parser accepts after a hinge and in the outer `/d/`, items 11 and 16 change how the solver reads a dependent, and a wrong reading passes every check but `engine-diff` unseen.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 8 (rules 1 and 4): Fix it 1 of `dependents.md#beginner-practice` fails with `standInHost`, and Fix it 2's rejection is witnessed on the row that raises it.
- Item 10 (rule 1): a dropped inner `/z/` outside `dorl` / `durl` with one plain `/b/` is rejected, with reject witnesses.
- Item 11 (rule 6): `… thohem blurl …` gives a program with the condition negated, unlike `… thohem blarl …`.
- Item 12 (rule 3): each of `yarl yarth yarn xarth xarn xurth` is `allowed` with its reading or `closed` and rejected.
- Item 13 (rule 4): `darlx` is a reject witness of `joinPlural`, and the stand-in section a further cite.
- Item 14 (rule 4): `gohevem` after `-rl` is a reject witness of `unpickedEnding`, and the stand-in section a further cite.
- Item 15 (Text, Page): `standInRole` anchors `stand-in-vowels.md#stand-in-back`, and the section accounts for `varl`, `varm` and `varth`.
- Item 16 (rule 6): `zazozon varn zalazun vehohel.` is not left `noRow`.
- `npm run grammar-rows -- --check` passes for `src/grammar/dependents/`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
