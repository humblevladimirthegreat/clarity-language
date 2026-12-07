---
{
  "status": "todo",
  "epic": "simplify-numbers.md",
  "priority": null,
  "after": [
    "simplify-numbers-prefix-rule"
  ],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
The grammar changes, `simplify-numbers.md#magnitude-and-spelling` (audit S2, S4, S8, S11, S5 option A; decisions 4 to 8). Each item lands only as its decision says, with a parser change landing beside the grammar-doc edit that teaches it. The negative-label shorthand `#_` becomes `-_` (spoken `rue` unchanged): the shorthand tables in `src/parse/` (`types.ts`, `number-body.ts`, `gloss-leaf-number-label.ts`, `morph-gloss-labels.ts`, `hook-jobs.ts`), `src/interpret/value.ts` and its test, `advanced/stacked-markers.md#stacked-markers` (rule *a stack writes its two vowels' symbols, `u` first*; memory aid dropped) and every `#_` in the docs; no Ageben word changes, so `retie-docs` does not apply. The conversation-set exponent leaves `intermediate/digitless-exponents.md#exponent-the-conversation-sets` and `src/grammar/numbers/exponents.ts`, `Ne0` reading as the ones place written out. `±0eK` reads literally on `advanced/special-values.md#zero-exponent` and `advanced/numeric-derivation.md#zero-exp-prefix-by-pos`, with `numeric.reserved.wipeAtScale` becoming a reading. `hrawum` and the `g-N` host change only if decisions 7 and 8 choose it. The `docs/meta/unassigned-reserved.md` and `docs/meta/design-decisions.md` edits are batched at the story's end.

Pages: `advanced/stacked-markers.md`, `intermediate/digitless-exponents.md`, `advanced/special-values.md`, `advanced/numeric-derivation.md`, `cheat-sheets/numbers.md`, `src/grammar/numbers/exponents.ts`, `src/grammar/numbers/special-values.ts`, `src/grammar/numeric-prefixes.ts`; outside the cluster: the `src/parse/` and `src/interpret/` files named above, `docs/grammar/terminology.md` (ambient entry), `docs/grammar/.vitepress/lib/hash-redirect.ts` (`ambient-magnitude`), `docs/meta/grammar-tables.md` and `docs/meta/procedures/drill-generation.md` (`#_` mentions), `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`.

**Definition of Done:** `npm run verify -- --changed` passes; `npm test -- src/interpret/numeric-kind.test.ts` passes; `npm run build` clean; `node scripts/parse.mjs --check-lexicon` accepts `g-_1` shorthand and the new `0eK` readings as the decisions set.
