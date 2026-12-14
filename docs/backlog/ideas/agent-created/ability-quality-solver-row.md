# The `/ɡ/` ability quality in the solver (row 61)

**Status:** IDEA, 2026-12-14. From a follow-up of story `ability-solver-row`, moved here by the follow-ups refill of 2026-12-14 because the row's encoding of it needs a choice first.

**Related:** [ability](../../../grammar/beginner/can-and-cant.md#ability) (*As a quality, the same word goes on `/ɡ/`*), [when there is no single verb](../../../grammar/beginner/can-and-cant.md#ability-fallback); code: `src/interpret/translate-ability.ts` (row 61: `verbAbility`, `detailAbility`, `abilityOf`), `src/interpret/standing.ts` (`ability.verb`).

## Problem

Row 61 reads three ability forms: the vowel in the verb (`zazozon vozuyexal.`), `oda` on `/h/` (`zazozon hodaxol.`), and `oda` on `/w/` before an adjective (`zazozon dogozel wodaxam guzemel vayebel.`). The fourth form the page teaches, the ability vowel on a `/ɡ/` quality (`zazozon gozuyexal.` *Azozon is able to sing*, `zazozon gayebexul.`), has no row: the reader puts the vowel as an `xFamily:ability` detail on the predicate (`pred gozuyexal {adjective xFamily:ability gozuyexal …}`), and `verbAbility` looks only at the claim's verb, so the solver cannot answer *can Azozon sing?* from it.

## Sketch

Teach row 61 the predicate's ability vowel in one of two ways, then add the two sentences above to its fixture with a question each (`npm run reading -- solve`).

## Open questions

1. How does the row encode a `/ɡ/` ability? Options: (a) as the verb form does, wrapping the claim: `able(V, isa(Z, K))`, with `K` the quality without its vowel, so *Azozon is able to sing* and *Azozon can sing* (`zazozon vozuyexal.`) answer each other; (b) as the `/w/` form does, on the predicate's detail: `able(V, Adj)` inside the claim, so the claim stays *Azozon is sing-able* and only a question about the quality matches it. **Recommendation:** (a), medium: the page calls it the same word as a quality, and a learner who says either would expect the same answers.
