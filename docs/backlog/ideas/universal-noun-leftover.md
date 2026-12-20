# A common noun left out of *everything but*

**Status:** IDEA, 2026-12-20. From a follow-up of the `agent-permissions-sets` run, written by the follow-ups refill `follow-ups-refill-2026-12-20`.  
**Related:** [every kind](../../grammar/intermediate/universals-domains.md#universals-domains-generics), the universal rows in `src/grammar/joins/clauses.ts` and `src/grammar/joins/universals.ts`.

## Problem

A closed `zual` with an item before it is *everything but X*. When X is a name or a literal, the rows add `X != x` per leftover. When X is a common noun (`zodozel zual vezuvel.`, *everything but a dog sleeps*; the page's own `zogozel zual`), the reading stays `noRow joinSeries:ua` (`node scripts/reading.mjs probe`, 2026-12-20): inside a universal the noun is written as its kind, so `X != x` would leave out no dog. The page teaches the form, and the engine cannot read it.

## Sketch

Two readings are open:

- **A first mention:** the leftover introduces one dog, and the universal leaves out that one: `X != d` with `d` a new referent of kind dog.
- **The kind left out:** every member that is not a dog, `not holds(isa(X, K))`, a negation the rows do not write yet.

Whichever the user picks becomes a clause of the universal rows' `program` (row 88 and its kin), and the reader test of `zodozel zual vezuvel.` moves from `noRow` to a reading.

## Open questions

1. Which reading does a common noun before `zual` take? Options: (a) one dog left out (a first mention); (b) every dog left out (the kind). **Recommendation (low):** (b), since *everything but a dog* in English most often means *everything that is not a dog*, but this is a grammar decision for the user.
2. If (b), does the negated kind need a guard so the solver stays stratified (a negation over `isa` in a rule whose head feeds `isa`)? No basis yet; the solver's negation rules decide it.
3. Does the same choice hold for `zul` (`zodozel zul`, *not a dog*), the near miss the page names? No basis to choose.
