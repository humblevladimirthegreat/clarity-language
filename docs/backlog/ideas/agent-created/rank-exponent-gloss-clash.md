# Two ranks that share one gloss

**Status:** IDEA (2026-12-20). Written by the follow-ups refill `follow-ups-refill-2026-12-20` from an item of story `engine-follow-ups-2026-12-17` (phase 1, leaf C8).

**Related:** [`src/parse/morph-gloss-labels.ts`](../../../../src/parse/morph-gloss-labels.ts) (`markedBodyLabel`), [number markers](../../../grammar/intermediate/number-markers.md), [digitless exponents](../../../grammar/intermediate/digitless-exponents.md)

## Problem

Two different numbers gloss the same. A rank with the digitless exponent `e` over `2,3` (`g#2,3e`) and a rank from the end over `e-2,3` (`g#-e-2,3`) both gloss `g-#-e-2,3`, as `node scripts/parse.mjs 'zodozelx g#2,3el vehohel.' 'zodozelx g#-e-2,3l vehohel.'` shows (both `[z-dog-x | g-#-e-2,3] | v-sit`). The glosser cannot be inverted for the pair: the realizer can write only one word back for that gloss, and `npm run realize -- spell 'g-#--e-2,3'` (the gloss of the rank from the end before the rank labels changed; the pair then glossed as `g#2,3e` and `g#e-2,3`) is now `gap:noSpell`.

The cause is the fallback of `markedBodyLabel` (`src/parse/morph-gloss-labels.ts:476`): with a digitless exponent, it joins marker, exponent and body with hyphens (`[marker, exp, body].join("-")`), so the exponent goes before the body. The rank lines just above it (`#${body}` and `#-${body}`, with no hyphen after the marker, so a rank never reads as one from the end) apply only when there is no exponent.

## Sketch

Make the fallback keep the rank's marker whole, as the no-exponent lines do, so that a rank from the end and a rank with an exponent differ in the gloss. Then make the realizer's gloss reader (`spellGloss`) take the new shape back, so both glosses spell. Every doc gloss with a digitless exponent on a rank changes with it, and `npm run engine-diff -- --diff` lists them.

## Open questions

1. Which gloss shape? Options: (a) put the exponent after the body (`g-#-2,3-e` for `g#2,3e`); (b) keep the order and drop the hyphen after a rank marker (`g-#e-2,3` against `g-#--e-2,3`); (c) spell the rank-from-end marker as a word (`g-from-end-e-2,3`). **Recommendation:** (a), since it follows the written order of the word and a reader can see it at a glance, with **low** confidence: the pages have no rule for gloss shapes of digitless exponents on ranks, and the user owns the gloss shapes the pages show.
2. Does any doc example use either form? The refill did not count them; `node scripts/find.mjs` with a number-marker query would, before the epic is written.
3. Open stories it would trim: none found.
