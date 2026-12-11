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
  "areas": [
    "language"
  ],
  "kind": "grammar",
  "audit": "review"
}
---
Give the carried-frame and supposition constructions their examples and drill items, and fix three wording points the numbers simplification left.

It runs in 2 parts, in this order (1. carry-examples; 2. numbers-notation-wording). Each part keeps its items, its state at the refill and its change; the story is done when every bullet of its Definition of Done is met.

## Part 1: carry-examples

Give the carried-frame and supposition constructions an example on their home sections and a drill item each, so whole-corpus `npm run -s lint:ageben` passes again.

**Items**

- 2026-12-09 (`realizer-gaps-numbers-cites.md` P1): whole-corpus `lint ageben` fails on the branch with no change of its own: `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` and `resolve.supposition` (anchors `evidentiality.md#carry-forward`, `holder.md#naming-a-holder`, `notional.md#notional-as-if-framing`) are used on no page, taught in no home section and practiced in no drill (16 keys), likely since `reader-fixes.md` gave carried frames and suppositions their `link` rows; add an example on each anchor and a drill item, or drop the constructions. The baseline missed it because its build died at `vue-tsc` before `lint ageben` ran, so every scoped check reports the keys as new.
- 2026-12-10 (`backlog-store-switch.md` P3): `npm run -s lint:ageben` fails on `main` as rebased before the phase: the constructions `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` and `resolve.supposition` are exercised by no page (anchors `evidentiality.md#carry-forward`, `holder.md#naming-a-holder`, `notional.md#notional-as-if-framing`), with the learning-order and drill-coverage issues that follow from them (16 verify keys).

**The change.**

1. Confirm the failure: `npm run -s lint:ageben` lists `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` and `resolve.supposition` as used on no page (checked at the refill, 2026-12-10: all four still fail, with the learning-order and drill-coverage lines that follow).
2. Add examples rather than drop the constructions: the pages teach carrying (`docs/grammar/intermediate/evidentiality.md` `### Carrying a channel forward {#carry-forward}`, line 574; `docs/grammar/intermediate/notional.md` `{#notional-as-if-framing}`, line 18, with the carry prose at line 60; `docs/grammar/intermediate/holder.md` `#naming-a-holder`), so the lint only lacks a two-sentence example the detector reads. On each anchor add one multi-sentence example in which a later bare statement keeps the frame (channel, holder, NOTIONAL), and on `notional.md#notional-as-if-framing` one where a NOTIONAL question asks inside an earlier supposition. Check each with one batched `node scripts/parse.mjs --llm-prompt` call, and that the lint now names the key as used; if an example the parser reads as carried is still reported unused, the gap is in how the lint collects multi-sentence examples, and the story parks with that finding.
3. Add a drill item for each key under the `### Practice {#intermediate-practice}` section of `evidentiality.md` (line 753), `notional.md` (line 149) and `holder.md` (line 408).
4. Update each page's agent summary if its examples list changes.

**Files:** `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/notional.md`, `docs/grammar/intermediate/holder.md`.


## Part 2: numbers-notation-wording

Fix three wording points the numbers simplification left: the *ones place* sentence, one notation for a power of ten, and a wording pass on two `number-markers.md` sections.

**Items**

- 2026-12-10 (`simplify-numbers-magnitude-and-spelling.md` P3): `digitless-exponents.md#exponents` says *A number with no exponent is always the ones place*: a number is not a place (*is always read at the ones place*). The sentence is quoted in `src/grammar/numbers/exponents.ts` (about line 132) and mirrored on the cheat sheet's `#big-small`, so the row cite changes with it.
- 2026-12-10 (`simplify-numbers-magnitude-and-spelling.md` P3): the new prose on `special-values.md`, `numeric-derivation.md` and the numbers cheat sheet writes `10^K` where `digitless-exponents.md` writes `10ᴷ`; one notation across the four pages (prose, table cells, agent summaries, row notes).
- 2026-12-10 (`simplify-numbers-magnitude-and-spelling.md` P3): the style tail did not review `number-markers.md` `#writing-preferred-shorthand` and `#letter-codes`, which this story changed (the `_-` writing), since the page was not on its list; a wording pass there.

**The change.**

1. `docs/grammar/intermediate/digitless-exponents.md` line 260: *A number with no exponent is always read at the ones place: `gragel` is 3.* Change the same words in its agent summary (line 172, *No exponent = always the ones place*), in `docs/grammar/cheat-sheets/numbers.md` line 173 (`#big-small`), and the quote in `src/grammar/numbers/exponents.ts` line 132 with the sentence.
2. Write `10ᴷ` (superscript, as `digitless-exponents.md` lines 274 and 284 do) for every `10^K`: `docs/grammar/advanced/special-values.md` lines 386 (summary), 421, 432, 433; `docs/grammar/advanced/numeric-derivation.md` lines 517 (summary), 552, 569; `docs/grammar/cheat-sheets/numbers.md` lines 408, 409; and any row note under `src/grammar/numbers/` (`grep -rnF '10^K' docs/grammar src/grammar` lists them all). The superscript one is picked because the older page already uses it in prose and summaries. Change any `src/grammar/` quote of a changed sentence with it.
3. `docs/grammar/intermediate/number-markers.md` `### Writing (preferred shorthand) {#writing-preferred-shorthand}` (line 242) and `### Letter codes {#letter-codes}` (line 375): a wording pass on the `_-` writing added by `simplify-numbers-magnitude-and-spelling`, per the style procedure, changing any `src/grammar/` quote of a reworded sentence with it (`#letter-codes` has 9 row cites).

**Item** (added 2026-12-11, from the same story's notes):

- 2026-12-10 (`simplify-numbers-magnitude-and-spelling.md` P3): in `docs/meta/unassigned-reserved.md`, the *Overlay `/y/` — zero-exp* entry gives `y_0e` as an example, but that reads as the letter code `_0e` (D-61), not as zero × exponent; it needs a zero × exponent spelling.

**State (added 2026-12-11):** it holds: `docs/meta/unassigned-reserved.md` line 77 reads *Beyond the defined zero×exp table (**`y-0e-`**, **`y_0e`**, …): no cheer job.* The table it means is `special-values.md#zero-exponent` (line 383), whose `/y/` forms are `y+0e`, `y-0e` and `y+0e-` (lines 476-477).

4. `docs/meta/unassigned-reserved.md` line 77: replace `y_0e` with a zero × exponent spelling outside that table, such as `y+0e-1` (zero × an exponent with digits) or `y-0e-` if the table leaves it out; check with one `node scripts/parse.mjs` call that each example reads as zero × exponent under `/y/` and that none is one of the table's forms, and keep `y-0e-` only if it is outside the table.

**Files:** `docs/grammar/intermediate/digitless-exponents.md`, `docs/grammar/advanced/special-values.md`, `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/intermediate/number-markers.md`, `docs/grammar/cheat-sheets/numbers.md`, `src/grammar/numbers/exponents.ts` and the `src/grammar/numbers/` row files that quote a changed sentence, `docs/meta/unassigned-reserved.md`.


## Definition of Done

- Part 1: `npm run -s lint:ageben`
- Part 2: `grep -rnF '10^K' docs/grammar src/grammar` prints nothing
- Part 2: `npm test -- src/grammar/registry.test.ts`
- Part 2: `grep -c 'y_0e' docs/meta/unassigned-reserved.md` prints `0`.
- `npm run verify -- --changed` passes.
