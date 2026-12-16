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
The comparatives and relations settled on their rows: each item of `grammar-rulings.md#comparatives-relations` by the rule it names, worked as `grammar-rulings.md#how` says.

**Why `xhigh`:** item 8 adds a cross-sentence check and items 3 and 4 change readings, which pass every check but `engine-diff` unseen.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 1 (rule 2): `zazozon om balazun vowurol.` is an accept witness, and `social-ties.md#genitive` says what a person before `om` means or why it is odd.
- Item 2 (rule 2): `zazozon gegunum blalazun vowurol.` is an accept witness, and the page says the same of `gegunum`.
- Item 3 (rule 6): a likeness on `/h/` after a joined subject distributes, as on `/ɡ/`.
- Item 4 (rule 6): a same-role word's B is a member of A's role in the reading.
- Item 5 (rule 1): an offset as a `/ɡ/` as-of snapshot is rejected, with the two repro sentences as reject witnesses.
- Item 6 (rule 1): two as-of pairs on one noun are rejected.
- Item 7 (rule 2): a bare person as the snapshot is an accept witness, and `as-of.md#as-of` says why it is odd.
- Item 8 (rule 1): an as-of resume with nothing to resume, or of the other word, is rejected.
- Item 9 (rule 2): a separate `h_#22,7` beside the pair is an accept witness, and the page says it repeats the date.
- Item 11 (rule 3): § *Closed-root endings* of `unassigned-reserved.md` no longer names the as-of hinges.
- `npm run grammar-rows -- --check` passes for `src/grammar/comparatives/` and `src/grammar/relations/`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled; item 10 is confirmed unchanged.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
