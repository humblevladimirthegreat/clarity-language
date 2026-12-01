# Grammar gaps: what is left

**Status:** IDEA 2026-12-01, cut down from the plan of the same name, whose three phases shipped on 2026-12-01: the solver answers a question over a `u` list item by item, and has rows 48–50 for the sake frame, a reported question's blank and a `xan`/`xun` clause sequence ([solver.md](../../meta/solver.md#translation-table)); a citation reply fills an `aor` range blank's role; a number blank inside `derl` stays with the inner clause ([fill-ask-roles.md § blank-in-dependent](../../grammar/intermediate/fill-ask-roles.md#blank-in-dependent)); the realizer spells a hinge whose `bl-` word stands for a clause, a `/ɡ/` feeling word whose urge has a landmark, and a role word's stem by its verb sense; `slot:newMember`'s rise (130 → 175) was accepted as coverage in [`round-trip-ratchet.json`](../../../src/round-trip/round-trip-ratchet.json).  
**Decided by agent:** 2026-12-01: a digitless number word inside `derl` under a statement is the reported question's blank, as `zar` is (D2, for G9; taught in [fill-ask-roles.md § blank-in-dependent](../../grammar/intermediate/fill-ask-roles.md#blank-in-dependent)); medium; not flagged; `fbea3f10`.  
**Earlier user decisions (2026-12-01):** ratchet rises that the map sorts as coverage are accepted with a reason, and each regression is fixed. A trailing hinge stand-in stays unread and is not rejected.  
**Related:** [clause-sequence.md](../../grammar/beginner/clause-sequence.md), [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md), [resume-sense.md](../../grammar/intermediate/resume-sense.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [`resolve.ts`](../../../src/parse/resolve.ts), [`claim.ts`](../../../src/realize/claim.ts), [`frames-stance.ts`](../../../src/realize/frames-stance.ts).

## Problem

- **G8.** A sentence-initial `xun` is read as a linker note, and its clause is asserted: after `zazozon vehohel. xun zazozor vowurol.`, the question `? zazozor vowurol.` answers `yes`. No section gives `xun` a reading at the start of a sentence (D1).
- **G10.** A `/w/` resume glosses the nearest word on its stem, whatever its role: `zazozon welazem gelazem. zalazun welazer gugowul.` glosses `w-←big`, from `gelazem`, not `welazem` (D3).
- **Realizer bracketing.** A verbless noun-plus-`/ɡ/` clause with words after it is bracketed by the parse gloss (`[z-Azozon | g-sleepy]`) but not by the realizer, so 5 texts stop at `noSpell`: nested-dependents.md:15, special-values.md:187, :193 and :406, usually-vs-must.md:73; also `zazozon guzemel hwuzel.`
- **Odd reading.** `zazozon vanam darl zar vowurol.` encodes `cl(owuro(z(ls("t:0.0",z))))`. This predates the plan.
- **Stance hinge.** A hinge inside a stance list (`frames-stance.ts`) has no clause-landmark path, as the plain hinge now has.

## Sketch

- G8 and G10 wait on D1 and D3. Once settled, G8 is a parser rule (D1 (a), with its grammar and `unassigned-reserved.md` edits) or a reading taught in clause-sequence.md (D1 (b)). G10 is a change to `bindContent` in `src/parse/resolve.ts` (~:300). `resolve.ts` is near 1500 lines, so move `bindContent` and its helpers to a new `src/parse/resolve-anaphor.ts` with `npm run move-decl` first.
- The bracketing gap is fixed in `claim.ts`'s noun-package logic, so that it brackets as the parser does. That brings the five texts back to the round trip.
- The stance hinge reuses the clause-landmark path that `frames-hinge.ts` gives the plain hinge.

## Open questions

**D1. A sentence-initial `xun` (G8).** Blocking (restricting the language: option (a) rejects a form a learner might write). `xun` is a clause join (*and then not*) between two clauses of one sentence ([clause-sequence.md](../../grammar/beginner/clause-sequence.md) :50–66). [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md) :20 names only six linker roots and `-m` as linkers. Options: (a) the parser rejects a sentence-initial clause join, with an [unassigned-reserved.md](../../meta/unassigned-reserved.md) entry; (b) give it a reading across the period (the prior sentence, and then not the next), taught in clause-sequence.md; (c) leave it. **Recommendation:** (medium) (a): the learner meets `xun` only inside one sentence, and silently asserting the clause it denies is the worst result.

**D3. A same-role antecedent against a more recent other-role one (G10).** Blocking (precedent: it sets which antecedent every whole-stem resume binds to when roles differ, and changes parser binding). [resume-sense.md](../../grammar/intermediate/resume-sense.md) :105 says plain `-r` takes the most recent word with that stem. The [resume](../../grammar/beginner/pronouns.md#resume-r) is written in the same role as the earlier word, keeping its role letter, but a cross-role resume (`dazozor` after `zazozon`) is also usual. Options: (a) a same-role word wins over a more recent other-role word; (b) the most recent wins, and the gloss shows the recast. **Recommendation:** (medium) (a): it matches what a learner expects from "same role letter, same stem"; one sentence at :105 says so.

**Question horizons.** After `zohahal guwathal.`, the question `? zohahal guwatham.` answers `unknown`: no page says whether a question's `-m` matches any horizon. **Recommendation:** (medium) leave it.

**Clause order.** The `xan`/`xun` solver row does not encode which clause comes first. **Recommendation:** (medium) fine until a question asks about order.

## Non-goals

- Solver rows for the other `/h/` time hinges (`harum`, `huvahum`, `habam`, `halam`). They have the reader's next-sentence link and stay `noRow` in the sweep.
- Rejecting a hinge stand-in with nothing after it (user decision, 2026-12-01).
- A checkpoint item for `thabem throdol`.
