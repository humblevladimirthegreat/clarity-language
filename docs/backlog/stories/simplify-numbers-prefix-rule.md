---
{
  "status": "todo",
  "epic": "simplify-numbers.md",
  "priority": null,
  "after": [
    "simplify-numbers-trait-lines"
  ],
  "related": [],
  "size": 3,
  "defer_until": null
}
---
One numeric-prefix rule on one page, `simplify-numbers.md#prefix-rule` (audit S10, S9; decisions 2 and 3). `advanced/numeric-derivation.md#numeric-derivation` states *any free number body may precede `x`; the word is the kind the root names at that value; `-` is privative*, and keeps tables only for the limit bodies, the privative `-N` and `#0e`. As decision 2 settles: `advanced/more-numeric-prefixes.md` folds in as examples of the rule (its sections and anchors move onto numeric-derivation, the page is removed, every link to it retargets, and `scripts/site-redirects.json` gains a `pageMoves` row per `docs/meta/site-redirects.md`), or it is recast as the rule's examples in place. The *kind twin of free X* reservations in `src/grammar/numeric-prefixes.ts` and `docs/meta/unassigned-reserved.md` are reworded as the rule's named gaps. As decision 3 settles: `#scalar-digit-morphs-n-n` reads `+N` as *N parts*, and the per-digit senses move to the coined words' lexicon entries (`data/` lexicon, through the lexicon tools). The `unassigned-reserved.md` and any `design-decisions.md` edits are batched at the story's end.

Pages: `advanced/numeric-derivation.md`, `advanced/more-numeric-prefixes.md`, `src/grammar/numeric-prefixes.ts`, `cheat-sheets/numbers.md` (prefix rows), and, outside the cluster, every file naming `more-numeric-prefixes` (`docs/grammar/.vitepress/lib/reading-order.ts`, `advanced/review-advanced.md`, `docs/meta/grammar-tables.md`, `docs/meta/procedures/drill-generation.md`, `scripts/lib/test-doc-reads.json`, `src/round-trip/round-trip-ratchet-ok.txt`), `scripts/site-redirects.json`, `docs/meta/unassigned-reserved.md`, and the lexicon data if decision 3 is accepted.

**Definition of Done:** `npm run verify -- --changed` passes; `npm run build` clean and lists the redirect stub when the pages merge; the parser accepts and rejects the same prefix words as before.
