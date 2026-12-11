---
{
  "epic": "follow-ups.md",
  "after": [
    "grammar-wording"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "grammar",
  "audit": "review"
}
---
Fix three wording points the numbers simplification left: the *ones place* sentence, one notation for a power of ten, and a wording pass on two `number-markers.md` sections.

**Items**

- 2026-12-10 (`simplify-numbers-magnitude-and-spelling.md` P3): `digitless-exponents.md#exponents` says *A number with no exponent is always the ones place*: a number is not a place (*is always read at the ones place*). The sentence is quoted in `src/grammar/numbers/exponents.ts` (about line 132) and mirrored on the cheat sheet's `#big-small`, so the row cite changes with it.
- 2026-12-10 (`simplify-numbers-magnitude-and-spelling.md` P3): the new prose on `special-values.md`, `numeric-derivation.md` and the numbers cheat sheet writes `10^K` where `digitless-exponents.md` writes `10ᴷ`; one notation across the four pages (prose, table cells, agent summaries, row notes).
- 2026-12-10 (`simplify-numbers-magnitude-and-spelling.md` P3): the style tail did not review `number-markers.md` `#writing-preferred-shorthand` and `#letter-codes`, which this story changed (the `_-` writing), since the page was not on its list; a wording pass there.

**The change.**

1. `docs/grammar/intermediate/digitless-exponents.md` line 260: *A number with no exponent is always read at the ones place: `gragel` is 3.* Change the same words in its agent summary (line 172, *No exponent = always the ones place*), in `docs/grammar/cheat-sheets/numbers.md` line 173 (`#big-small`), and the quote in `src/grammar/numbers/exponents.ts` line 132 with the sentence.
2. Write `10ᴷ` (superscript, as `digitless-exponents.md` lines 274 and 284 do) for every `10^K`: `docs/grammar/advanced/special-values.md` lines 386 (summary), 421, 432, 433; `docs/grammar/advanced/numeric-derivation.md` lines 517 (summary), 552, 569; `docs/grammar/cheat-sheets/numbers.md` lines 408, 409; and any row note under `src/grammar/numbers/` (`grep -rnF '10^K' docs/grammar src/grammar` lists them all). The superscript one is picked because the older page already uses it in prose and summaries. Change any `src/grammar/` quote of a changed sentence with it.
3. `docs/grammar/intermediate/number-markers.md` `### Writing (preferred shorthand) {#writing-preferred-shorthand}` (line 242) and `### Letter codes {#letter-codes}` (line 375): a wording pass on the `_-` writing added by `simplify-numbers-magnitude-and-spelling`, per the style procedure, changing any `src/grammar/` quote of a reworded sentence with it (`#letter-codes` has 9 row cites).

**Files:** `docs/grammar/intermediate/digitless-exponents.md`, `docs/grammar/advanced/special-values.md`, `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/intermediate/number-markers.md`, `docs/grammar/cheat-sheets/numbers.md`, `src/grammar/numbers/exponents.ts` and the `src/grammar/numbers/` row files that quote a changed sentence.

## Definition of Done

- `grep -rnF '10^K' docs/grammar src/grammar` prints nothing
- `npm test -- src/grammar/registry.test.ts`
- `npm run verify -- --changed`
