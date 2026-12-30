# *Respectively* on a list in `bl-` words

**Status:** IDEA, 2026-12-29. Written by `follow-ups-refill-2026-12-29` from a follow-up of `parser-follow-ups-2026-12-28`, phase 2.

**Related:** [respectively](../../grammar/intermediate/list-structure.md#respectively), [settling a difference](../../meta/grammar-tables.md#settling); the row that refuses it in `src/grammar/joins/structure.ts` (`joinDetail`).

## Problem

The page says that `wubam` pairs two *and*-lists of one clause by position, whatever their roles, and names `bal` among the join words it goes before. A learner who pairs people with places or likenesses does as the page says and gets an error. The parser takes no `wubam` on a list that a relation word or a hook hosts:

- `zazozon zalazun zal vowurol hehugom blahelan blogozel wubam bal.` (refused, `joinDetail`)

The message says that the list may not be hosted (*never `hewem blogozel blodozel wubam bal`*). The page doesn't say so. The item, as it was found:

- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 2): the parser takes *respectively* on no list in `bl-` words (`zazozon zalazun zal vowurol hehugom blahelan blogozel wubam bal.`, `joinDetail`), while `list-structure.md#respectively` lets `wubam` stand before the *and*-join of any list in the clause, `bal` among them. Either the parser takes it, pairing the subjects with the landmarks, or the page says that a hosted list takes none.

## Sketch

Take it. The two lists pair by position, as a list of adjectives or verbs does with the subjects: in the sentence above, the relation holds between Azozon and Ahelan, and between Alazun and the cat. The rule on the partner stays: another *and*-list in the same clause with the same number of items.

## Open questions

1. **Does a hosted list take `wubam`?**
   - (a) Yes, on a relation word's list and on a hook's. *Azozon and Alazun live near the lake and the house, respectively* is then one sentence, and the learner has one rule for every list.
   - (b) No. The page says that a hosted list takes none, and the learner says it in two clauses.

   **Recommendation (medium):** (a). It is what the page says today, English says it often, and no cost of it is written down.
2. **When a sentence has other lists of the same length, which one is the partner?** With a list of subjects, one of objects and a hosted one, `wubam bal` could pair with either. **Recommendation (low):** the subjects, as for a list of adjectives or verbs. No page has such a sentence.
