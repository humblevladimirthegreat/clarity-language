# A cite whose wording holds a `>`: how it is written, and a narrower exemption

**Status:** IDEA (2026-12-21). From a follow-up of `rulings-placement-and-cites` (phase 1), taken up by the refill `follow-ups-refill-2026-12-22` (area 1).

**Related:** [literal content](../../../grammar/say-people-places.md#literal-content), [spans](../../../grammar/beginner/spans.md); code `src/parse/enforce.ts` (the span check that throws `citeNotAgeben`, about line 151).

## Problem

An unmarked cite `d[…]` must hold Ageben wording, or the parser refuses it as `citeNotAgeben`. The check exempts any cite in which a refused segment holds a `>`, so that the recipe's `zahelan d[code > 1] vezuyol.` (*Ahelan said "code > 1."*) stays good: an opaque `<…>` payload cannot hold a `>`, so the cite quotes that wording as written.

The exemption is wider than its reason: once one segment is a `>`, every other non-Ageben word in the cite passes unmarked too (`d[hello > there]`, `d[see the docs > 1]`). A learner who writes a foreign word beside a `>` gets no error, while the same word without the `>` is refused.

## Sketch

Rule how wording that holds a `>` goes into a cite, then narrow the check to that way alone. Two shapes come to mind:

- **(a) An escape inside `<…>`**: a spelling for a literal `>` inside an opaque payload (for example a doubled `>>`), so `d[<code >> 1>]` holds the wording and the plain cite keeps its rule with no exemption.
- **(b) Keep the cite, narrow the exemption**: only the `>` segment itself and the segments an opaque marker would have held pass; every other refused word is still `citeNotAgeben`.

Either way the recipe at `say-people-places.md#literal-content` (the *code > 1* example) and the check change together, with an `unassigned-reserved.md` entry for any spelling newly refused.

## Open questions

1. Which shape? (a) an escape in `<…>`, (b) a narrower exemption, or (c) leave it as is. **Recommendation:** (a), low: it gives the learner one rule (foreign wording goes in `<…>`) with no special case, but it adds a spelling; the user owns that choice.
2. Does any other page or row rely on the exemption? A `node scripts/find.mjs` count of cites holding `>` answers it before the design.
</content>
</invoke>
