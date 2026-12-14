# One A rule for every word between two phrases, and one point-back carry

**Status:** IDEA, 2026-12-11. Found by the probes of story `simplify-hooks-relations-restate`. Decided 2026-12-11 (user): that story states both A rules as they are, and hooked-joins states that a hooked join's point-back carries past a goodbye; unifying either is left to this idea.

**Related:** [hooks](../../../grammar/beginner/hooks.md#closed-open) (the between-pair box), [parallel chains](../../../grammar/intermediate/in-clause-hooks.md#parallel-chains), [same-role words](../../../grammar/intermediate/same-role-words.md#same-role-words), [point back](../../../grammar/intermediate/in-clause-hooks.md#hook-resume), [hooked-join point back](../../../grammar/advanced/hooked-joins.md#hooked-joins-point-back); code: `src/parse/resolve.ts` (`noteLandmark`, `bindLandmark`, `enterMove`), `src/parse/discourse-slots.ts` (the `hookResume` slot).

## Problem

Two word kinds stand between two phrases of one role, A WORD B, and they find A by different rules:

- A **hook** takes A from the phrase right before it, and the parser rejects a phrase of another role in between (`zazozon dodozel al zalazun vayebel.` is an error). In a chain each later hook pairs with the chain's first phrase: `zuvayal am zazozon ul zalazun` is the family, including Azozon, except Alazun.
- A **same-role word** takes the nearest phrase before it with B's role letter, even past another phrase (`zazozon dodozel abam zahelan vayebel.` parses). In a chain each word pairs with the nearest such phrase: in `zazozon abam zahelan abam zalazun vowurol.`, Ahelan is the A of the second `abam`.

The learner meets two rules for one shape, and the box on hooks can't be the whole story for same-role words.

Point-back carry splits too. A free point-back hook (`er`, `ar`) sees only a landmark named on an extra-noun hook, and a goodbye ends it. A hooked join's point-back (`zerxual`, on `/h/` `hurxal`) sees any landmark of its kind (a hook's `/b/`, a hosted `bl-` word, a hooked join's landmark) and carries past a goodbye. So after `zexual blohahal vezuvel.`, a following `er` finds nothing, while `zerxual` would find the house.

## Sketch

- **A rule.** Pick one rule for both kinds, in chains and across a phrase of another role, and state it once in the box on hooks.
- **Carry.** One carry rule for every point-back: what counts as a landmark of each kind, and one set of end events (a new landmark, a goodbye).

## Open questions

1. **Which A rule?** (a) Both follow the hook rule: A is the phrase right before the word, and a chain's later words pair with its first phrase; a same-role chain then reads *Azozon walks ahead of both*, and `zazozon dodozel abam zahelan` is rejected. (b) Both follow the same-role rule: A is the nearest phrase of B's letter; hook chains then pair each hook with the B before it, so `zuvayal am zazozon ul zalazun` takes Alazun out of Azozon, not out of the family. (c) Keep both, as today. **Recommendation:** (a), medium confidence: hook chains already teach "every later member relates to the first", and a line of people (*A ahead of B ahead of C*) is still sayable as two sentences or a route join (`zaol`).
2. **Does a goodbye end a hooked join's point-back?** (a) Yes, as for free point-back hooks: a hooked join with `r` after a goodbye then needs a new landmark, and the parser rejects it with none. (b) No, as today. **Recommendation:** (a), high confidence: a goodbye ends every other value that carries past a period.
3. **Does a free point-back hook see a hooked join's or a hosted `bl-` landmark?** (a) Yes: one store of landmarks for both. (b) No, as today. **Recommendation:** (a), medium confidence.
