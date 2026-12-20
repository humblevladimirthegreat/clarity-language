# What a set named by a role compound reaches

**Status:** IDEA, 2026-12-20. From the follow-ups refill `follow-ups-refill-2026-12-20`, one item of `agent-permissions-sets`, phase 1.

**Related:** [`src/grammar/joins/universals.ts`](../../../src/grammar/joins/universals.ts), [universals-domains.md#kind-domains](../../grammar/intermediate/universals-domains.md#kind-domains), [universals-domains.md#not-every](../../grammar/intermediate/universals-domains.md#not-every), [solver.md#adding-a-row](../../meta/solver.md#adding-a-row).

## Problem

Solver row 89 (`shared.kind` in `src/grammar/joins/universals.ts`, about line 21) reads a closed `zual` bounded by a role compound as `holds(T[X]) :- holds(C[X]), on(Id).`, where `C[X]` is the compound's claim written exactly as a plain claim writes it. Two things fall outside it (probed 2026-12-20 with `node scripts/reading.mjs probe`):

1. **A fact with more in it.** After `zazozon dalazun vayebel.` (*Azozon sees Alazun*) and `zual gwudayebel vowurol.` (*whoever is seen walks*), `zalazun vowurol.` is *unknown*. The fact names a seer, and the compound's claim names none, so `C[X]` does not match it. The same fact with a detail (`… vayebel hwuval.`) misses the same way.
2. **The *we* of another turn.** `zayan` is a new `we(N)` in each turn, so *everyone we know* (`zual gwedanam blayan`) reaches only facts from its own turn.

The page says the compound names "the set a claim covers". It does not say whether a fact that says more than the compound (a seer, a detail), or a *we* from an earlier turn, counts as being in that set.

## Sketch

Add a `fits`-style premise in place of the exact claim: `holds(T[X]) :- fits(C[X], F), holds(F), on(Id).`, where a fact `F` fits when it holds the compound's verb with `X` on the compound's part, whatever else it holds. For *we*, either one `we` term across a conversation's turns of the same parties, or a premise that matches a `we(N)` of any turn with the same speaker and listener.

## Open questions

1. **Does a fact that says more count as in the set?** (a) yes, any fact with the verb and the part (*whoever is seen* takes every seen thing); (b) only a fact with no other role filled. **Recommendation (medium):** (a), since English *whoever is seen* and the page's *the set a claim covers* both count every seeing. This needs a user ruling.
2. **Is *we* one party across turns?** (a) one `we` while the same two people talk; (b) a new one each turn, as now. **Recommendation (low):** (a), but this touches every row that writes `we(N)`, so it needs its own design.
3. **Which open stories would this trim?** None edits row 89; `solver-taught-rows` adds other rows to the same translator.
