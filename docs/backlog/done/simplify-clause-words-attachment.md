---
{
  "epic": "simplify-clause-words.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The attachment trait and the hosting rule, `simplify-clause-words.md#attachment` (audit candidates S1, S6, S11). No reading change. `clause.md#role-letters` gains the *Attach* column (binds left / binds right / free / head) and the one-line principle that a binder with no suitable neighbour on its side has no reading, plus the hosting rule (*a word hosts `bl-` iff it is relational and not a noun*). Each near-miss keeps its example and links to the table: clause's adjectives, `#adjective-detail-w` and `#extra-nouns`; left-bound-adjectives; `predication.md#classification-property` (D-33). `label-seams.md#reach-relative` and role-parts' unstated-party note point back to the hosting rule. D-22's row in `design-decisions.md` is reworded so a `/v/` word with pair reach `the` hosts its party, as the parser already does (`zazozon venumuthel blalazun.`). Predication keeps one verbless predicate rule (the last `/ɡ/` word), and `label-reach.md#how-firmly-a-kind-holds` lets `hual` sit as freely as any `/h/` word, after a parser check of the `gul` / `hual` orders. Scope statements cite the `word-reach.md` glossary from `scope-traits.md`. Other epics put this story in their `after` lists, so keep its id.

Pages: `beginner/clause.md`, `beginner/left-bound-adjectives.md`, `beginner/predication.md`, `beginner/label-seams.md` (hosting line only), `intermediate/role-parts.md` (hosting line only), `intermediate/label-reach.md`, `docs/meta/design-decisions.md` (D-22 wording).

## Definition of Done

- `clause.md#role-letters` has the *Attach* column (binds left / binds right / free / head), the one-line principle that a binder with no suitable neighbour on its side has no reading, and the hosting rule (*a word hosts `bl-` iff it is relational and not a noun*).
- Every near-miss on these pages keeps its example and links to the attachment table: clause's adjectives, `#adjective-detail-w` and `#extra-nouns`; left-bound-adjectives; `predication.md#classification-property`.
- `label-seams.md#reach-relative` and role-parts' unstated-party note point back to the hosting rule.
- D-22 in `design-decisions.md` says a `/v/` word with pair reach `the` hosts its party (`zazozon venumuthel blalazun.`).
- Predication keeps one verbless predicate rule (the last `/ɡ/` word).
- After a parser check of the `gul` / `hual` orders, `label-reach.md#how-firmly-a-kind-holds` lets `hual` sit as freely as any `/h/` word.
- Scope statements on these pages cite the `word-reach.md` glossary.
- No example's parse changes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
