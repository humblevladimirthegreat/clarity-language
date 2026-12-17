---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle the six places where a grammar page and the realizer disagree on a canonical form. The first of the seven stories split from `rulings-realizer` on 2026-12-17; it goes first because it changes what the realizer writes, and so which round trips fail for the stories after it (`rulings-realizer-gaps`, `rulings-realizer-doc-residue`, and the four `rulings-realizer-variants-*` stories).

**Why `xhigh`:** each of items 1 to 6 decides which place a page teaches as canonical, a *flagged* ruling a wrong reading of the page's order rules would pass every check unseen. It runs on `fable`, as the epic's other `xhigh` stories do.

## The canonical places

Settle the six places where a grammar page and the realizer disagree on a canonical form, logged when the realizer started reading its rows' `prefer`. From the idea `realizer-reads-rows-rulings.md` (2026-12-07), written at the end of plan `realizer-reads-rows.md`.

**Design authority:** the canonical place of each form below, on its row's `prefer` or `preferSlot` and on its page; `docs/meta/realizer.md` (*Canonical choices*, *Round trip*); `grammar-tables-leftovers.md` (the choices that stay code).

#### Problem

A batch changes no output, so where a grammar page and the realizer disagreed on the canonical form, the row was written to state what the realizer does, and the disagreement was logged, not settled. Each leaves a page example the realizer writes back in another form, or a canonical choice no reading reaches. A learner who copies the page's form and a learner who copies the realizer's output see two shapes, and the page does not say which is the house form. Reproductions, as found on the tree of 2026-12-07:

1. **A locative relation's place** (`locative-relations.md#locative-relations`; rows in `src/grammar/relations/of-and-locative.ts`). The page's `/h/` examples put the relation word after the verb; the realizer writes it before the verb, with the other hosted relations. `npm run -s round-trip -- --prefer relations/of-and-locative.ts`: `zalazun vehohel hedam bledavol blezahol bal.` → `zalazun hedam bledavol blezahol bal vehohel.` (all seven witnesses alike). The page states no preference.
2. **A loan adverb's place** (`spans.md#pos`). The page writes it before the verb (`zazozon h<allegro> vowurol.`); the realizer writes it after, in `restrictors`. `npm run -s realize -- view 'zazozon h<allegro> vowurol.'` → `zazozon vowurol h<allegro>.`
3. **A one-word `/h/` aside's place** (`spans.md#asides-th`). The page writes it after the verb (`zazozon vowurol h(hugowul).`); the realizer writes it before. `npm run -s realize -- view 'zazozon vowurol h(hugowul).'` → `zazozon h(hugowul) vowurol.`
4. **A fill-ask's `/b/` blank** (`questions.md#fill-ask`). The page puts the blank first; the realizer leaves a `/b/` blank after the verb (`claim.ts`, `bodyPieces`: `blankRole` skips role `b`). `npm run -s realize -- view 'yel bar zahelan vowurol. bazozon.'` → `yel zahelan vowurol bar.`
5. **A blank joined to a noun** (`questions.md#fill-ask`). It stays in its role's place, not first: the term is a `list`, not a `blank`, so `blankRole` misses it. `npm run -s realize -- view 'yel dodozel dar zazozon vayebel.'` → `yel zazozon vayebel dodozel dar.`
6. **A topic word after a sentence linker** (`topic.md#topic`). `xavedam xodozel …` does not read: the sentence takes one `/x/` word. `npm run -s realize -- view 'zazozon vowurol. xavedam xodozel zalen vowurol.'` → `does not read: found \`xodozel\` after \`xavedam\` …` (also with `xahom`, `xevewom`). The realizer's `topic` position after `linker` (`OPENING_ORDER`) is reached by no reading.

#### Rulings

- **Items 1 to 5** follow settling rule 9: where the page teaches one place as the one to use and the row's `prefer` names another, `prefer` (or `preferSlot`) changes to the page's place and the realizer follows with no code edit; where the page states no preference, `prefer` stays and the page gains a line naming the realizer's place as the house form. Both places stay `accept` witnesses either way. The owner reads each page's teaching against the clause's order rules to tell which case it is; items 4 and 5 are ruled together. A `prefer` change changes realized text, so the round-trip ratchets move with it, each move one this story names. The idea gave no recommendation here (low), so each ruling is *flagged*.
- **Item 6** takes the idea's recommendation (b, low, so *flagged*): drop the `topic` position after `linker` from `OPENING_ORDER`, since no page teaches the form and a reading for it would be new learning. The option not taken: give the sentence a reading for a linker followed by a topic word.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- For each of items 1 to 5, either the row's `prefer` names the page's place and `npm run realize -- view` on its reproduction writes the page's form, or the page names the realizer's place as the house form beside its example; items 4 and 5 are ruled the same way.
- `OPENING_ORDER` has no `topic` position after `linker`.
- Each move of the round-trip ratchets (`npm run round-trip -- --lower`, and `--variants --lower`) is one this story's rulings name, and the handoff lists them.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
