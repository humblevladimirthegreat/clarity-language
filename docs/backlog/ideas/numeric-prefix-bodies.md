# Numeric prefix bodies: what is left

**Status:** IDEA, 2026-12-04. What shipped: the plan `numeric-prefix-bodies.md` (phases 1 and 2, 2026-12-04) carried out the user's rulings of 2026-12-04 on a numeric prefix's body. The bodies and their teaching are owned by [numeric-derivation.md](../../grammar/advanced/numeric-derivation.md), [more-numeric-prefixes.md](../../grammar/advanced/more-numeric-prefixes.md), [digitless-exponents.md](../../grammar/intermediate/digitless-exponents.md#exponents) (a code with a decimal point, `g_101.9vm`) and the rows of `src/grammar/numeric-prefixes.ts`; the rejected bodies by [unassigned-reserved.md](../../meta/unassigned-reserved.md). Decided by agent in the first plan, 2026-12-04, to be looked over: the bare magnitude bodies `+e-N` and `-eN` do not keep the kind (no `head` fact) (medium, not flagged; fd21ec78); phase 1 rejects both, so the decision no longer reaches a word.
**Related:** `src/parse/morph-gloss-labels.ts`, `src/parse/gloss-leaf-number-label.ts`, `src/parse/enforce-word.ts`, `src/parse/word.peggy`, `src/grammar/types.ts`, [special-values.md](../../grammar/advanced/special-values.md#hyperbole).

## Problem

Phase 2 gave a digit before a digitless exponent a label of its own (`g+3e` → `g-three-gazillion`, `g#3e-` → `g-three-umpteenth-first`, `g+1.1e` → `g-1.1-gazillion`). While doing it, the worker logged three places where a number's gloss or acceptance still looks wrong, and one engine gap was left out of the plan:

1. **`+-` drops the exponent.** `g+-1e` / `gruabawal` glosses `g-plus-minus-bound`, and `g+-3e` glosses `g-plus-minus-3`: the label loses the hyperbole, so the gloss does not say what the word says.
2. **`#_` drops it too.** `g#_1e` glosses `g-negative-label`.
3. **`#-` with a mantissa.** `gruogewal` (`#-3e`) is accepted, while `gruobawal` (`#-1e`) is rejected as a special value on `#-` (`specialValueMarker`). The fold of a mantissa into the digitless exponent leaves `#-`, `+-` and `#_` out, so the check sees only `1e`.
4. **`NumberBody` is description only** (`src/grammar/types.ts`, engine gap 5 of the plan): the rows describe a body, but nothing checks the parser against that description.

## Sketch

- 1 and 2: give `+-` and `#_` the hyperbole label the other markers now have (`plus-minus-…-gazillion`?), with its inverse, and check the round trip.
- 3: decide whether a counted hyperbole on `#-` is a special value like `#-1e`; then either fold it on `#-` and let the check reject it, or allow both and teach it.
- 4: see `after-the-tables.md#words` (the rows gain `NumberBody.digit` and an exponent part for the word shapes).

## Open questions

- **Is `#-3e` a special value?** Options: reject it with `#-1e`, as the same comic place from the end; or allow both. **Recommendation:** (low) reject it with `#-1e`, since the mantissa only counts the gazillions; what would settle it is the special-values page's reason for rejecting `#-1e`.
