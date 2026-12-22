# Solver gaps that wait on a reading

**Status:** IDEA, 2026-12-18. From the follow-ups refill `follow-ups-refill-2026-12-17`: five follow-up items, and a sixth from `generic-ui-gate`, each a solver gap whose fix needs a reading or an encoding no page states, so each row would be review-later or blocking ([adding a row](../../../meta/solver.md#adding-a-row)).

**Related:** [can-and-cant.md](../../../grammar/beginner/can-and-cant.md), [because-and-iff.md](../../../grammar/intermediate/because-and-iff.md), [pronouns.md](../../../grammar/beginner/pronouns.md), [`src/interpret/translate-ability.ts`](../../../../src/interpret/translate-ability.ts), [`src/interpret/translate-although.ts`](../../../../src/interpret/translate-although.ts).

## Problem

Each case probes as stated on 2026-12-18 (`node scripts/reading.mjs probe`):

1. **Soft `zayam`.** The solver writes it exactly as `zayan` (`holds(owuro(z(we(0))))`), so the hedge on the shared act (`word.softWe`, `values.hedge`) is lost.
2. **A bare forward stand-in.** In `zazozon vezuyol balazun darl. zodozel veruvol.` the translator does not read `darl`'s link to the next sentence (`left unused lexReading:standIn`), so the solver takes the next sentence as the speaker's own claim. The named stand-ins on `-rn` (`zarn.`, `varn.`) before a period raise the same question.
3. **A `-r` predicate against an `-l` one.** After `zalazun vowurol. zazozon gowuror.` (*Azozon is that walk*, `g-←walk`), `zazozon gowurol.` is *unknown*.
4. ***Even if* under a say word.** `hwovol … thezem thohem blarl …` (`src/interpret/translate.test.ts` near line 297, `src/spec/fixtures/lending.spec.ab:82`) takes the say-data path and leaves `thezem` unused, while the plain stack claims its outcome (`evenIf`, `src/interpret/translate-although.ts:25`).
5. ***Can't* over a denied verb form.** Row 61 (`abilityOf`, `src/interpret/translate-ability.ts:81`) leaves an ability claim whose verb is a `u` list, so the self-answer check's denial of every verb-form ability is `denied:left` (`zazozon vozuyexal vul.`: `left noRow xFamily:ability`); since the normal pass reads `zazozon gozuyexal.` and `zazozon gayebexul` as their verb forms, their denials miss the same way (`denied:left plain` 234 → 238 at `gap-classes-normal-readings`).
6. **A turn's speaker and the same person's name** (2026-12-22, `generic-ui-gate`). The solver writes the speaker of a turn as `sp("ahelan")` and the name as `ahela`, so `yazozon zawan d<src/a.ts> vobohal buwen hwubum.`, said by `ahelan`, does not hold on `zazozon d<src/a.ts> vobohal bahelan.` The permissions check, which gives a command's *me* a name, reports such a turn under `unread` (`missedBy`, `src/agent/permissions/check.ts`).

## Sketch

One ruling per case, then its row:

1. a hedge predicate on the shared act, `hedge(T)` beside the claim;
2. the stand-in's next sentence as its content, the same term `sentenceTerm` gives after a speech-act verb, not the speaker's claim;
3. `g-←walk` as *Azozon walks (that walk)*: `holds(owuro(z(azozo)))` beside the pointer;
4. the say word's data over the *even if* stack, with `thezem` read as its marker (or its outcome claimed inside the say wrap, open question 3);
5. `neg(able(V, T))` for a denied verb under the ability vowel;
6. a speaker whose turn is said under a name word written as that name, as the one a call names already is, and the check's report dropped.

## Open questions

1. **Which of the six does a grammar page already state?** None is quoted by a row today. Options: (a) one user ruling session over all six; (b) each when its construction comes up. **Recommendation (medium):** (a), since each is one sentence of reading.
2. **Case 3: does a predicate that points back at an event claim the event's verb of its subject?** pronouns.md#resume-r says what the pointer names, not what it claims. **Recommendation (low):** yes; no basis beyond the gloss.
3. **Case 4: is *even if*'s outcome inside the say word claimed?** The say rows keep a hinge under a say word as data, not claims. **Recommendation (low):** keep it data, and only stop leaving `thezem` unused, so the say rows stay one rule.
