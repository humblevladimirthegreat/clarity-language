---
{
  "status": "running",
  "epic": "scope-traits.md",
  "priority": 1,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
Restructure [word-reach](../../grammar/intermediate/word-reach.md) into one short section per trait (`scope-traits.md#the-traits`), each value with its rule, keeping the page's practice; define each value at its earliest stage (beginner `clause.md#which-covers-which` already defines reach `clause`, order `text` and `none`), so later badges never link forward. Apply the four restatements (`scope-traits.md#restatements`): the page rows, the owning pages' sentences (contrary-to for `uom`, verb-and-stance-joins for the `/th/` join, the hinge pages for content-place order), and the matching data (`EXCEPTIONS` in `src/parse/scope-profiles.ts`, member cases and anchors in the family rows) with the derived-equals-written pair test passing. Make the word-reach fixes and the D-44 wording (`scope-traits.md#word-reach-fixes`). Update the word-reach cheat sheet.

Pages and files: `docs/grammar/intermediate/word-reach.md`, `docs/grammar/cheat-sheets/word-reach.md`, `docs/grammar/beginner/clause.md` (its which-covers-which section only), `docs/grammar/intermediate/contrary-to.md`, the verb-and-stance-joins and hinge sections the restatements name, `docs/meta/design-decisions.md` (D-44), `docs/meta/interpreter.md` (family profiles), `src/parse/scope-profiles.ts`, the family rows under `src/grammar/` that hold the touched exceptions, and their tests. The read-by block of word-reach must be read before its headings change.

**Definition of Done:** the three exceptions (`contrary-stance`, `contrary-intention`, `stacked-acts`) are gone and the pair test passes; `npm run engine-diff -- --diff` shows no difference; `npm run verify -- --changed` passes; `npm run build` is clean.
