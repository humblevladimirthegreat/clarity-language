---
{
  "epic": "grammar-rulings.md",
  "after": [
    "rulings-speech-dependents"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 6,
  "defer_until": null
}
---
The spans and causation settled on their rows: each item of `grammar-rulings.md#spans-causation` by the rule it names, worked as `grammar-rulings.md#how` says, with decision 4 of `grammar-rulings.md#open-decisions` built as its User decision says. After `rulings-speech-dependents`, which splits `turnWordModifier`, the id item 1 moves away from.

**Why `xhigh`:** item 3 gives the solver a reading for every turn with a span, and items 6 to 8 add rules no engine runs yet; a wrong reading passes every check but `engine-diff` unseen.

Save an `engine-diff` record before the first change. Measure each rejection's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- Item 1 (rule 4): `glegol y[odoze].` fails with `ySpanType`.
- Item 2 (rule 1): `zazozon D<kimchi> vayebel.` is rejected, a reject witness of the row citing `spans.md#loans`.
- Item 3 (rule 6): a turn with an aside is not left `noRow unit:writingSpan`, and `? zazozon vezuvel.` after `zazozon vezuvel th(zalazun vezuvel).` is answered.
- Item 4 (rule 1): a topic word inside an aside is rejected.
- Item 5 (rule 1): a `-r` inside a cite does not bind a word outside it, with a witness.
- Item 6 (rule 1): a clause with two islands is rejected.
- Item 7 (rule 4): a nested island is a reject witness of `islandSlotRole`, and the section a further cite.
- Item 8 (rule 4): a role letter on an island's edge fails with a rejection id.
- Item 9 (rule 1 or 2): Fix it 1 of `causation.md` is rejected, or teaches its meaning error with a marker that matches the parser.
- Item 10 (rule 2): Fix it 1 of `cause.md` teaches its meaning error, and its marker matches the parser.
- Item 12 (rule 2): `zazozon vudurul thahum blalazun.` is an accept witness, and the page says what it means.
- Item 13 (rule 5): the `same` pairs on `overlay.ohel.th` and `overlay.ebel.th` against `thewum` read alike.
- Item 14 (rule 2): `zazozon vudurul thahul blalazun.` is an accept witness, and `fault.md#fault` says what it means.
- Item 15 (rule 2): `zazozon vudurul thahul blerulal.` is an accept witness, and the page says why it contradicts itself.
- Decision 4 of `grammar-rulings.md#open-decisions` is built as its User decision says.
- `npm run grammar-rows -- --check` passes for `src/grammar/spans/` and `src/grammar/causation/`, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the first parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.

## Open decisions

1. **Capitals outside a span's brackets.** Item 2's Done line has `zazozon D<kimchi> vayebel.` rejected under rule 1, from the sentence of `spans.md#loans` *Ageben letters outside the brackets are always lowercase*. But `phonology.md`, which owns the orthography, teaches: *Write native Ageben in lowercase. A capital means nothing extra, so read it as the same letter in lowercase.* The parser does that on purpose (`lowerNative`, `src/parse/span-scan.ts`, which cites the page): `Zazozon vayebel.`, `zazozon dodozeL vayebel.` and `zazozon D[azozon] vezuyol.` parse as their lowercase spellings do. So the two pages agree on how to write, and rejecting the capital would change what `phonology.md` teaches about reading one.
   - (a) Keep the capital read as lowercase, rule 1's intuitive branch: `spans.md#loans` says to write the letters outside the brackets in lowercase and that a capital there reads as its lowercase letter, as everywhere; the row that cites the sentence is `allowed`, with `zazozon D<kimchi> vayebel.` an accept witness and a `same` pair with the lowercase spelling. No parser change; the Done line for item 2 holds by the accept witness, not a reject witness.
   - (b) Reject every capital outside `<…>`: `phonology.md` changes to say a capital is no Ageben letter, the tokenizer rejects it under a new id, and text whose first letter a phone capitalised fails in every tool that parses typed Ageben.
   - (c) Reject a capital only on a span's own letter and marks, and keep reading every other capital as lowercase.

   **Class:** blocking, Language goals.
   **Recommendation (high):** (a). The owning page already teaches the reading and the parser follows it, so the learner loses nothing; (b) turns a harmless habit of English typing into an error, and (c) adds an exception with no gain.

   **User decision (2026-12-16):** (a). The owning page already teaches the reading and the parser follows it, so the learner loses nothing; (b) turns a harmless habit of English typing into an error, and (c) adds an exception with no gain.
