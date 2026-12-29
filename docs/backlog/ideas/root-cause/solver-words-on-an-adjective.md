# One place says what a word on an adjective does to the claim

**Status:** IDEA, 2026-12-29.

**Related:** [`src/interpret/translate.ts`](../../../../src/interpret/translate.ts) (`unrowed`, `detail`, `namedAdjectives`), [`src/interpret/match.ts`](../../../../src/interpret/match.ts) (`detailMatch`), [`src/interpret/translate-marks.ts`](../../../../src/interpret/translate-marks.ts), [solver](../../../meta/solver.md).

## Problem

A `/w/` word before an adjective can change what the adjective says (*can be sleepy*, *no longer sleepy*) or add to it (*pleasantly hot*). The solver refuses an adjective with such a word (`noRow slot:adj`) unless a guard names the kind, and each kind it learned took the same edits again in up to four functions:

- ability (row 61): `abilityDetail` in `unrowed`, `detailAbility` in `detail` and `namedAdjectives`, `ability` in `detailMatch`;
- a stage of change (row 72): `detailPhase` in the same three, `stage` in `detailMatch`;
- a sake word (`solver-unread-sentences-2026-12-28` C3): `detailSake` in `unrowed` and `detail`, and a mark in `marksOf`.

A place that is missed gives a wrong answer and no error. A sake word on a name's adjective was first reported as dropped, since `namedAdjectives` does not go through `detail`.

## Sketch

One table says, for each kind of word that can stand on an adjective, whether the plain adjective still holds, how the word is written (around the adjective, or as a mark beside the claim), in which sentences it may be read (a predicate, a role's noun, a denial, a condition), and how a question with it is compared. The four functions read the table. A kind with no entry stays `noRow`, as now.

## Open questions

1. **Does it take in the words on a restrictor and a hinge too?** *Sort of*, *almost* and the degree words have their own path (`hedgeOf`, `marginOf`). Options: (a) adjectives alone; (b) every word a `/w/` can grade. **Recommendation:** (a), since the others already share one reader of their own (medium).

2. **Which open stories would it trim?** On 2026-12-29 no open story or epic but `solver-unread-sentences-2026-12-28` names `noRow slot:adj` or one of the functions above, and that story has no such item left. **Recommendation:** build it apart from any story, before the next kind of word is read (medium).
