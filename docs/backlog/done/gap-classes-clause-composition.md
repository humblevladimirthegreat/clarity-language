---
{
  "epic": "engine-gap-classes.md",
  "after": [
    "gap-classes-question-goals"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Writes a clause's term recursively, so denials and joins between clauses nest whatever their members are, as `engine-gap-classes.md#clause-composition` designs it.

**Why `fable`:** it is a solver encoding over every clause join, denial and sequence, and a wrong nesting gives wrong answers that no check reads.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`speech-act-verb-rows`, phase 2): a speech-act verb whose sentence is denied (`zuwen varn zalazun thul vehohel.`) is left whole, `unused joinSeries:u:standalone`: row 64 (`Translator.claim`, `src/interpret/translate.ts`) writes the sentence as `cl(T)` from its claim alone and nothing uses the sentence's own polarity frame, so the verb's term is lost with it, and row 74 (`ownActOf`, `src/interpret/translate-speech-acts.ts`) claims nothing of such a sentence either.
- 2026-12-17 (`rulings-hooks-and-joins`, phase 6): solver row 62 still leaves, as `noRow clauseJoin`, an *or* group, a denial or a `xun` list as an item of an *or* list or a denial between clauses (`zazozon vowurol xel { zalazun veruvol xael zahelan vezuvel }.`, `zazozon vehohel xun zalazun vowurol xel zahelan veruvol.`), and a `then` step to or from an *or* list with a group as an item (`zazozon vehohel xan { zalazun veruvol xal zahelan vezuvel xel zazozon vowurol }.`); no doc example holds one.

## Definition of Done

- The translator writes a join, a denial or a sequence of clauses as a term over its members' terms, whatever they are, as `engine-gap-classes.md#clause-composition` says, and row 64's `cl(T)` holds the sentence's own term, polarity included.
- `zuwen varn zalazun thul vehohel.` keeps the verb's term and the denied sentence, with no `unused joinSeries:u:standalone` (`npm run sweep -- --texts joinSeries`).
- `zazozon vowurol xel { zalazun veruvol xael zahelan vezuvel }.`, `zazozon vehohel xun zalazun vowurol xel zahelan veruvol.` and `zazozon vehohel xan { zalazun veruvol xal zahelan vezuvel xel zazozon vowurol }.` are no longer `noRow clauseJoin`, and each answers its own question.
- Rows 4, 50, 62 and 64 of the translation table in `docs/meta/solver.md` describe the recursive term. A predicate the nesting needs, if any, is a review-later row by `solver.md#adding-a-row`.
- `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising.
- `npm run engine-diff -- --diff` shows only the solver changes these items name.
- `npm run verify -- --changed` passes.
