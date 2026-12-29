# A pair's truth from what each word reaches

**Status:** IDEA, 2026-12-28.

**Related:** [`src/truth-check/pairs.ts`](../../../../src/truth-check/pairs.ts) (`inside`), [pairs of rules](../../../meta/truth-check.md#truth-pairs), [the order of words](../../../grammar/intermediate/word-reach.md#earlier-covers-later)

## Problem

The truth check counts what a sentence built from two rules should answer. `inside` works the truth out from the shapes of the two patterns, one branch for each kind of pair, and a pair no branch was written for falls to a default that is often too weak. Each story that settled a reading added branches, and the shapes beside them came out wrong later:

- `solver-truth-rest` C16 (`2475d7a37`, `1dacd0d0e`, `d99b64f76`): a stance over the list it stands in, before a *because*, and after a denied list of people;
- `rulings-lists-before-instead` (`192acbdad`, `74b8b4f09`, `51689b693`, `be473c347`): a list, a denial and *not yet* beside *instead* or a same-role word, for a plain pair only;
- `rulings-claims-hope-should` C1 (`8e745fcd3`): a hope over a denied list;
- `truth-check-count-lists-and-same-role` C1 (`96ff01b2f`): the 40 sentences the ruling's branches had left out (a second word, a third person, a later sentence).

A wrong count costs a full run to find, and a story to tell apart from a fault of the solver.

## Sketch

State once what each rule's word is about, and work out the truth of every pair from that:

- the whole claim (a stance, a remark);
- the clause, in text order (*never*, *everyone*);
- the part it stands on (a denial or a closed list of one role, *almost*);
- the first phrase of its chain (*instead*, *before*).

A word with the wider reach covers one with the narrower. What a chain or a list then says of its members is the same for any number of them. The rows hold part of this already (`traits.order`, `reads.reach`), and the page of each word states the rest. The count must stay apart from the solver, so it may read the rows but no code of the parser or the solver.

The branches go once the new count gives the same answers. `npm run full-check -- --check truth-check` compares all of them in about a minute while the solver's answers are kept.

## Open questions

1. **Where a word's reach is stated for the count.**
   - (a) In the grammar rows, beside the `truth`.
   - (b) In a table of `src/truth-check/`, each line with its page sentence.

   **Recommendation (medium):** (b) first. The rows also feed the solver, so a wrong reach there would make both sides agree on a wrong answer.
2. **Open stories it would trim:** none on 2026-12-28.
