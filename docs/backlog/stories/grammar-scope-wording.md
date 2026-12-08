---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [
    "simplify-hooks-relations-readings"
  ],
  "related": [
    "simplify-numbers-magnitude-and-spelling",
    "trait-tables-boxes"
  ],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Settle the scope wording the scope-traits plans left loose: the `blarth` hinge's place in the order, *contrary to* on the cheat sheet's text-order row, three row-quoted sentences, the more-turn-words lead and word-reach summaries, the from-the-end exponent sentence, and a style pass on the as-of sections.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`scope-traits-glossary.md` P1, R3): "[stand-in-vowels § pointing back](../../grammar/intermediate/stand-in-vowels.md#stand-in-back) now says a hinge with `blarth` "counts as first: put it at the front, and it covers the words after it". No probe tool shows scope order, so the worker could not confirm how the engine orders a `blarth` hinge written last; check it with `reading.mjs` and tighten the sentence if it orders by place."
- 2026-12-08 (`scope-traits-glossary.md` P3, CS): "the generated scope-profiles block on the word-reach cheat sheet still lists *contrary to* with its stance on the text-order row, while [word-reach](../../grammar/intermediate/word-reach.md#reach-sizes) gives it *operand* reach; fix the block's source data so the row matches."
- 2026-12-08 (`scope-traits-glossary.md` P3, S9): "three sentences a row quotes were left unstyled: `contrary-to.md` line 83 (*is a frame of its own*, with *frame* unglossed on that page), `verb-and-stance-joins.md` line 269 (*and nothing more*, denying a reading no one makes), `word-reach.md` line 179 (*A dependent only fills a role…*, clipped). Reword each together with its row's quote."
- 2026-12-08 (`scope-traits-glossary.md` P3, S9): "the lead of [more-turn-words](../../grammar/intermediate/more-turn-words.md) changed in this plan but was outside the style tail's pages; give it a style pass. Agent-summary comments on word-reach still say *the smaller reach wins*."
- 2026-12-08 (`simplify-numbers-trait-lines.md` P1): "`stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo` line 46 says a from-the-end number takes no exponent (a `pending` verdict in `roles.ts`), while line 63 says no *digitless* exponent and `generations.md` teaches `g#-1e2`; narrow line 46 to the digitless exponent and update its quote."
- 2026-12-08 (`scope-traits-reading-changes.md` P1): "`as-of.md` `#as-of` and `#stance-as-of` changed in F1 (the as-of pair before `hual` now keeps whose-now) but were not on the style tail's list; give them a style pass."

(The links in the quotes are the items' own, with their paths made relative to this file.)

**Order:** the story waits for `simplify-hooks-relations-readings`, which changes as-of's readings and its `#as-of` section; the as-of style pass (step 6) reads the page after that change, so the whole story is ordered after it.

**State at the refill (2026-12-08):** every item holds. `docs/grammar/intermediate/stand-in-vowels.md` line 368 and its agent summary (line 251) still say a `blarth` hinge "counts as first: put it at the front"; no row quotes the sentence. The cheat sheet's `scope-profiles` block (`docs/grammar/cheat-sheets/word-reach.md` line 41) lists *contrary to* with its stance on the text-order row because `profileRows` (`scripts/cheat-sheet-blocks.ts` line 258) takes every profile with `order === "text"`, and the `contrary` family row (`src/grammar/residue/contrary.ts` line 140) has `order: "text"` (its `textCites` order it against `ability`, `phase`, `residue` and `occasion`) while its `traits` say `reach: "operand", order: "none"` (line 141). The three sentences are now at `contrary-to.md` line 86, `verb-and-stance-joins.md` line 260 and `word-reach.md` line 179, quoted in `src/grammar/residue/contrary.ts` line 149 (the `operand` cite), `src/grammar/joins/verbs.ts` line 253 (a cite) and `src/grammar/word-reach.ts` line 23 (a noise entry). `word-reach.md` has one agent summary with *the smaller reach wins*. `stacked-markers.md` line 46 ends *so the number takes no exponent*, quoted by the `pending` verdict in `src/grammar/numbers/roles.ts` line 342, whose `why` already says only a digitless exponent is rejected.

**The change.**

1. `blarth` hinge (`docs/grammar/intermediate/stand-in-vowels.md` line 368 and the agent summary at line 251): probe a `blarth` hinge written first and written last against a whole-claim word in one batch (`node scripts/reading.mjs probe`, with `zalazun vezuyol. thahum blarth thagom zazozon vowurol.`, `zalazun vezuyol. thagom zazozon vowurol thahum blarth.` and their two readings, *the reason is for the plan* and *the reason is part of the plan*), or read the ordering in `src/parse/scope.ts` where a hinge takes its place from its linked sentence. If the hinge counts as first wherever it is written, reword *put it at the front* so it does not suggest the place matters; if it orders by place, say that the hinge covers what follows it. Use `node scripts/parse.mjs --llm-prompt` on the two sentences to word the readings.
2. *Contrary to* on the cheat sheet: the engine keeps text order for `contrary` against the four families its `textCites` name, so the row data stays and the block changes. In `profileRows` (`scripts/cheat-sheet-blocks.ts` line 258), leave out of the text-order row a family whose row traits say `order: "none"` (or `reach: "operand"`), and give it a row of its own that says what holds: its order against the families its `textCites` name (the earlier covers the later), and none against a stance elsewhere in the clause (the row's `operand`, which `familyRules` can read). Check `scripts/cheat-sheet-blocks.test.ts` (if present) and add a case. Whether `contrary`'s `order: "text"` and its traits' `order: "none"` should agree is for `trait-tables-boxes`, which derives `order` from traits; do not change the row's `order` here.
3. The three sentences: reword each per `docs/meta/doc-style.md`, and change the quote that cites it in the same edit: `contrary-to.md` line 86 (gloss or replace *frame*: say the other stance still applies to the claim on its own) with the `operand.cite.quote` in `src/grammar/residue/contrary.ts` line 149; `verb-and-stance-joins.md` line 260 (drop *and nothing more*; say what the join is about and that it takes no part in the order) with the cite in `src/grammar/joins/verbs.ts` line 253; `word-reach.md` line 179 (join the clipped sentence to the one that explains it) with the noise entry in `src/grammar/word-reach.ts` line 23.
4. `docs/grammar/intermediate/more-turn-words.md`: a style pass on the lead (line 22 onward) per `docs/meta/doc-style.md`. In `docs/grammar/intermediate/word-reach.md`, change *the smaller reach wins* in the agent summary to what the page teaches (the smaller reach applies to its word, as `clause.md` line 344 says).
5. `docs/grammar/advanced/stacked-markers.md` line 46: end the sentence with *so the number takes no digitless exponent* (as line 63 says, and as `generations.md` teaches `g#-1e2`), and change the `pending` quote in `src/grammar/numbers/roles.ts` line 342 to the new sentence; since the page then agrees with the engine, turn the `pending` entry into whatever the row's accepted state is (an `accept` of `zanal g#-2e3 vuzuvem.` on the row, or drop the entry), per `docs/meta/grammar-tables.md`. `simplify-numbers-magnitude-and-spelling` edits the same page (the `#_` shorthand); whichever lands second rebases.
6. `docs/grammar/advanced/as-of.md` `#as-of` (line 19) and `#stance-as-of` (line 369): a style pass per `docs/meta/doc-style.md`, on the page as `simplify-hooks-relations-readings` left it; change any row quote of a reworded sentence (`grep -rn` it under `src/grammar/`).
7. After each prose edit run `npm run -s grammar-rows -- --prose <pages>` and fix every line that does not say `0 with no verdict`.

**Files:** `docs/grammar/intermediate/stand-in-vowels.md`, `scripts/cheat-sheet-blocks.ts` (and its test), `docs/grammar/cheat-sheets/word-reach.md` (its block regenerates), `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/intermediate/verb-and-stance-joins.md`, `docs/grammar/intermediate/word-reach.md`, `docs/grammar/intermediate/more-turn-words.md`, `docs/grammar/advanced/stacked-markers.md`, `docs/grammar/advanced/as-of.md`, `src/grammar/residue/contrary.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/word-reach.ts`, `src/grammar/numbers/roles.ts`, and the row file of any as-of sentence a row quotes.

**Definition of Done:** `npm run -s grammar-rows -- --prose stand-in-vowels.md contrary-to.md verb-and-stance-joins.md word-reach.md more-turn-words.md stacked-markers.md as-of.md` says `0 with no verdict` for each; `npm run -s grammar-rows -- --check` passes; `grep -n "contrary" docs/grammar/cheat-sheets/word-reach.md` no longer shows *contrary to* on the text-order row after the block refresh; `grep -c "smaller reach wins" docs/grammar/intermediate/word-reach.md` prints 0; `npm run verify -- --changed` passes; `npm run build` clean.
