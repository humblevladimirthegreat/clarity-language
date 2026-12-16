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
The compounds, pronouns and plurality settled on their rows: each item of `grammar-rulings.md#compounds-pronouns` by the rule it names, worked as `grammar-rulings.md#how` says, with decision 10 of `grammar-rulings.md#open-decisions` built as its User decision says.

**Why `xhigh`:** items 9, 10 and 12 give the reader readings it lacks, and a wrong binding passes every check but `engine-diff` unseen.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 1 (Text): `word.family.x` is homed on `compounds.md#two-roots-one-word`.
- Item 2 (rule 4): `conversation-length.md#conversation-length` is a further cite of the row that raises `abilitySlot` for a bid in a clause body.
- Item 3 (Page): `compounds.bidInClause` is cited on the page's sentences and no longer `open`.
- Item 4 (Text): the row's reject witness is `zalazun dazozoxon vayebel.`, with no second error in it.
- Item 7 (rule 1): `zazozorl` and `zazozorm` are reject witnesses of the row citing `resume-sense.md#resume-sense`.
- Item 8 (rule 2): `zodozel zwan vowurol.` is an accept witness, and `tag-pronouns.md#naming-with-a-tag` says what a pseudonym on a thing means or why it is odd.
- Item 9 (rule 6): `word.plural.x` and `word.plural.th` are rows with their keys, and `constructionKey` reads them.
- Item 10 (rule 6): `zogozelx` reads as the indefinite group the page teaches.
- Item 11 (Text): `shared:collective` is anchored on `collectives.md#adjectives-g` first.
- Item 12 (rule 6): a collective act's unnamed co-agents are in its reading, and the row states it.
- Item 13 (rule 6): `yawanx. zawanx vehohel.` reads as `collectives.md` teaches, and `interpreter.md` agrees.
- Item 14 (Page): the table of `plurality.md#where-x-sits` lists the holder and the topic word.
- Decision 10 of `grammar-rulings.md#open-decisions` is built as its User decision says.
- `npm run grammar-rows -- --check` passes for `src/grammar/compounds.ts`, `src/grammar/pronouns/` and `src/grammar/plurality.ts`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled; item 5 is confirmed unchanged.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
