---
{
  "status": "merging",
  "epic": "scope-traits.md",
  "priority": 2,
  "after": [
    "scope-traits-glossary"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The two reading changes of `scope-traits.md#reading-changes`, each only if its decision (3, 4) accepted it: a channel commutes with a sake on the clause (the channel's member cases in the family rows, the pair rows they derive, the sake and evidentiality pages' order sentences, the word-reach row); and FORMER's second, text-order form `helam hual …` beside the fixed `hual … helam` (the parser's occasion list, the residue rows, [residue-and-former](../../grammar/intermediate/residue-and-former.md), the word-reach fixed-pair list). Each grammar change lands with its parser and row change in the same commit, with an interpreter class key for any new construction.

Pages and files: `docs/grammar/beginner/sakes.md` and the sake page that states order on the clause, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/residue-and-former.md`, `docs/grammar/intermediate/word-reach.md`, the knowing and residue family rows under `src/grammar/`, `src/parse/scope-profiles.ts`, their tests.

**Definition of Done:** `npm run engine-diff -- --diff` shows only the intended pair and parse changes, listed in the report; `npm run grammar-rows -- --check` passes; `npm run verify -- --changed` passes; `npm run build` is clean.
