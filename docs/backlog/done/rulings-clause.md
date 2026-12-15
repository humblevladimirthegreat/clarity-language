---
{
  "epic": "grammar-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null
}
---
The word endings and the clause settled on their rows: each item of `grammar-rulings.md#clause` by the rule it names, worked as `grammar-rulings.md#how` says, with decisions 1 and 13 of `grammar-rulings.md#open-decisions` built as settled.

**Why `xhigh`:** each item changes a row with its parser, page and `unassigned-reserved.md` edits, and a reading change in item 6 or 8 passes every check but `engine-diff` unseen.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 2 (rule 1): `ovemem` is a reject witness of the row citing `word-endings.md#abstract-m`, rejected under the lexicon check.
- Item 3 (Page): `proper-names.md#name-instance--ln` states that `-ln` takes no role-pronoun root and no `gl-` word, and `nameInstanceSlot` cites it.
- Item 4 (rule 5): a `same` pair with two new members on the direct-object row reads alike under `grammar-rows --check`.
- Item 5 (rule 4): `zazozon vezuyol balazun bahelan.` is a reject witness of the joins row that raises it, and `clause.md#extra-nouns` is a further cite of that row.
- Item 6 (rule 6): `sentence.gPackage.G` reads `slot:adj`, and it no longer fires on a `gl-` word.
- Item 7 (rule 4): `welazem zodozel vowurol.` fails with `wNoHost` and is its reject witness.
- Item 8 (rule 5): `word.gl` has a `same` pair `glonumul zodozel vowurol.` / `zodozel gonumul vowurol.` that reads alike.
- Item 9 (rule 4): `glonumul welazem zodozel` fails with `wNoHost`, or with the id of the row whose rejection the handoff shows is true.
- Item 11 (Page): each of the seven open reservations is cited by a sentence of its page that states its rejection, or stays `open` with a note saying why no sentence can.
- Decision 1 (`grammar-rulings.md#open-decisions`) is built: a period-less citation at the end of the text gets no greeting frame.
- Decision 13 (`grammar-rulings.md#open-decisions`) is built: `glonumul glelazem zodozel vowurol.` parses, each `gl-` word read as its adjective.
- `npm run grammar-rows -- --check` passes for `src/grammar/endings.ts` and `src/grammar/clause/`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled, or the decision that settled it.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
