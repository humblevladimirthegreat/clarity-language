---
{
  "epic": "forms-from-rows.md",
  "after": [],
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
Written on 2026-12-26 by the trial of `forms-tree-trade-trial-3`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS`: the oracle fails the trade again, now at the dictionary compounds. The design is `forms-from-rows.md#what-this-gives-the-design-search`.

`npm run engine-diff -- --forms FILE` on the untraded tree changed 82 cases (78 recorded, 4 of the sweep), lost none and gained none: *zuwen danal om blawan vanalayebel hwevar blawan. → zuwel danan om blawal vananayeben hwevar blawal. … got accept gloss error UnknownWordError*. The candidate file is `{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`.

- **The cause.** `buildCandidate` (`scripts/lib/design-search/build.ts`, line 119) spells the sentences with `mapInventory`, which since `forms-trade-compound-joins` (d223b27eb) moves each dictionary compound's stem with its join (`stemMoves`, `src/forms/map.ts`): `analayebe` becomes `ananayebe`. The tables it judges them under come from `movedTables` (`src/forms/drill.ts`, line 231), which takes the compound rows as the tree spells them, so the moved stem is an unknown word.
- **What the trial tried.** In a scratch tree it gave `movedTables` the context with each compound row's stem moved: `const compounds = ctx.compounds.map((row) => ({ ...row, stem: to.stems?.get(row.stem) ?? row.stem }));`. The candidate then passed: 208,322 recorded cases and 19,770 of the sweep the same, none changed, lost or gained. No other check was run on that patch, the type check included.
- **The second time.** The oracle passed when `forms-trade-oracle` landed and a change to the respeller broke it (b43f11116), and it passed when `forms-trade-inner-endings` landed and the next change to the respeller broke it. No check saw either.
- **The forms drill** does not fail: its inventories move no stem, on either side. The item of 2026-12-26 on `forms-trade-compound-joins` in `docs/backlog/follow-ups.md` says what it therefore never shows, a stem that splits two ways after the trade. This story takes that item over.

## Definition of Done

- The oracle passes the candidate above with no undeclared change, on an unpatched tree.
- A test in `npm test` judges the same trade on at least one sentence with a word of each kind the respeller moves by a rule of its own (a dictionary compound, a hook compound, a holder, a hooked join, a name), so that a new move in the respeller which the candidate's tables lack fails there.
- The forms drill, or its output, names the stems that a trade makes split two ways (`ahuloraho` and `urolonona` for this one), and the follow-up item is deleted.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree, and `npm run forms -- --drill --compare` passes.
