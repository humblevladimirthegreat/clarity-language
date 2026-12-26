---
{
  "epic": "agent-ideas.md",
  "after": [
    "solver-reading-rulings"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Builds the rule `solver-reading-rulings` stated on `predication.md#in-progress`: *is walking* gives *walks* and clashes with *doesn't walk*, and *walks* doesn't give *is walking* (the user's decision 3 there, 2026-12-23, option (a)).

Today the solver writes `zazozon gowurol.` as `isa(azozo,owuro)` and `zazozon vowurol.` as `owuro(z(azozo))`, and nothing ties the two:

| Said | Asked | Answer today | Should be |
|------|-------|--------------|-----------|
| `zazozon gowurol.` *Azozon is walking.* | `zazozon vowurol.` *Azozon walks* | *unknown* | *yes* |
| `zazozon gowurol. zazozon vowurol vul.` | what clashes | nothing | the two |
| `zazozon vowurol.` | `zazozon gowurol.` | *unknown* | *unknown* |
| `zazozon godozel.` *Azozon is a dog.* | the verb on the same root | *unknown* | *unknown* |

## The change

1. **Which roots name an event.** The page's rule holds for "a sense that is an event" (*walk*, not *dog*), and no column of `data/lexicon-published.csv` says which senses those are. Add one, for the everyday sense (`-l`) and the abstract one (`-m`) apart, since `predication.md#in-progress` picks the sense by the ending. Fill it for every root, and state it under `docs/meta/procedures/lexicon.md`, so a new root is asked for it.
2. **The solver row.** For a stated verbless claim whose one predicate is an event sense, with no detail that the verb form can't carry, the act of the same root with the same doer holds: `holds(A) :- holds(Q), asact(Q, A)`. Row 61 already pairs a quality with its act by `asact(Q, A)` (`qualityForm`, `src/interpret/translate-ability.ts`), but only when an ability term names the act. The clash with a denied act then follows from row 3, and no rule runs from the act to the quality.
3. **Not from** a claim under a denial, a holder, a say word, MAY or an ability: each says something else of the walking. A stage word (`havem`, *already*) stays as it is.

## Definition of Done

- Each row of the table above is a test with the answer in its last column
- The column is filled for every published root, and a test fails on a root without it
- The row is in `src/grammar/predication/`, and the page's section stamp is confirmed
- `npm run engine-diff -- --diff` changes only sentences with an event root on `/ɡ/`
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`
