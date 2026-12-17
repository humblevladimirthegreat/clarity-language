# The usual place of a hosted `/h/` relation

**Status:** IDEA (2026-12-17). Left over from story `rulings-realizer-places.md`, which named a usual place only for the locative relations.

**Related:** `clause.md#extra-nouns`, `of-relations.md`, `locative-relations.md#locative-relations`, `spans.md#asides-th`; rows `overlay.ewem.h`, `overlay.obom.h`, `overlay.locative.h` and `spanSlot.aside` (`src/grammar/`); [canonical choices](../../../meta/realizer.md#canonical-choices).

## Problem

A hosted `/h/` relation and its landmark may go anywhere in the sentence, as any adverb may. The realizer writes every one right before the verb (`preferSlot: "detailsBefore"`), and the pages show them after it:

- `clause.md#extra-nouns` shows `zodozel vezuvel hewem blazozon.`, which the realizer writes back as `zodozel hewem blazozon vezuvel.`
- `of-relations.md` shows `zazozon vudurol hobom bleguval.`, which the realizer writes back with `hobom bleguval` before the verb.

Neither page names a usual place, so a learner who copies the page and one who copies the realizer's output see two shapes. For the locatives the story settled this: `locative-relations.md#locative-relations` now names right before the verb as the usual place and shows `zalazun hedam bledavol blezahol bal vehohel.` The likeness and of-relation pages were outside the story.

The story also left one place that differs: an aside on `/h/` is written after the verb, where its row and every example of `spans.md#asides-th` put it, while a native adverb, a loan adverb and a hosted relation are written before the verb.

## Sketch

Apply the locatives' ruling to the other hosted `/h/` relations: each page gains one clause naming right before the verb as the usual place, with one example in that place, and each row gains that example as a teaching witness. No engine changes.

## Open questions

1. **Which place is usual for the likeness and of-relations?**
   - (a) Right before the verb, as the locatives now say and as the realizer writes. Each page gains a line.
   - (b) After the verb, as the pages' examples show. The rows' `preferSlot` changes to `detailsAfter`, and the locatives' line changes with them, so the hosted relations keep one place.

   **Recommendation:** (a), medium. It keeps one place for every `/h/` word that describes the action, and it changes no realized text.

2. **Should an `/h/` aside's usual place follow the adverbs?**
   - (a) Leave it after the verb, as the page shows every aside.
   - (b) Move it before the verb, and name that place on `spans.md#asides-th`.

   **Recommendation:** (a), low. An aside is a side comment, and the page shows every aside trailing the clause. The ruling's ledger line (`spanSlot.aside`) is flagged for the user's audit, which may settle this first.
