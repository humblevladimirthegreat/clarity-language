# What a truth rule denies, read from its parse

**Status:** IDEA, 2027-01-02.

**Related:** [`src/truth-check/reach.ts`](../../../../src/truth-check/reach.ts), [`src/truth-check/pairs.ts`](../../../../src/truth-check/pairs.ts), [truth-check.md#truth-pairs](../../../meta/truth-check.md#truth-pairs).

## Problem

The truth check puts one rule's phrase in a gap of another, and the truth of the pair turns on what the outer rule's sentence denies: a whole clause, its act, or one item. It finds that by matching the rule's pattern with a regular expression, and each new kind of rule with a denial in it has needed one more:

- `WHOLE_DENIALS`, the words that deny a clause as a whole (`xul`, `vuorn`), by `pair-truth-by-reach`;
- `DENIED_WITH`, a denied act with a word after the join (`vul hual`), by `solver-follow-ups-2027-01-01`;
- `DENIED_ACT`, a denied act at the end of a clause after a hinge or after *always*, by the same story;
- `ACT_DENIAL`, a word before a clause that denies its act (`xun`), by the same story.

Until its case was written, each gave wrong right answers: more than a third of the 106 differences that story settled were a denial the count had not seen.

## Sketch

`truthRules` already has each pattern filled and can parse it. Read from that parse, once per rule, which join denies what: the act, one role, or the clause, and where the clause ends. Then `wordOf`, `inside` and `refusedBy` ask that record, and the four patterns go. A rule with a denial in a new place then needs no line of its own, and `DENIED_WITH` no longer depends on where in the phrase the join stands.

The list of every pair with its truth (`pairsOf`) before and after shows what the change moved: it should move nothing that a page does not explain.

## Open questions

- Which pieces of a parse the record needs. `phraseOf` and `itemPlace` in `pairs.ts` read a pattern's words too, so they may move with it.
- Which open stories it would trim. None names these patterns today.
