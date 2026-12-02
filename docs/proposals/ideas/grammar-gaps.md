# Grammar gaps: what is left

**Status:** IDEA 2026-12-02. Cut down from the plan of the same name, whose one phase shipped on 2026-12-02: a sentence-initial `xan` or `xun` reads as `xevewom` (… `vul`), and a sentence-initial `xen` or `xaen` is rejected (`choiceJoinOpens`, D-90), taught in [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md) and [list-verbs.md](../../grammar/intermediate/list-verbs.md); a whole-stem resume binds the most recent word of its own kind first, taught in [resume-sense.md](../../grammar/intermediate/resume-sense.md); row 50 keeps a sequence's order as `then(E1, E2)` and the solver answers a sequence question ([solver.md](../../meta/solver.md#translation-table)); list and first-mention ids are keyed by the reading that holds them; the realizer brackets a verbless noun-plus-`/ɡ/` clause with words after it.  
**Related:** [`frames-stance.ts`](../../../src/realize/frames-stance.ts), [`frames-hinge.ts`](../../../src/realize/frames-hinge.ts), [`translate-links.ts`](../../../src/interpret/translate-links.ts), [special-values.md](../../grammar/advanced/special-values.md).

## Problem

- **The stance-list hinge.** A hinge whose landmark is a clause never reaches a stance list: in `zazozon vowurol thohem blalazun thahum blarl thol zalazun vehohel.` the reader puts `thol` on the dependent clause as an adverb and forms no `stanceList`. The realizer then stops at `gap:noRule … a hinge over another with a different condition`.
- **A `-l` verb form the realizer lacks.** special-values.md:187, :193 and :406 (`zalazun degewam vrawal.`, `zegewam vrawal.`, `zalazun degewam vramowal.`) stop at `slot:newMember: no v form of vrawal on -l` (and `vramowal`). The plan had grouped them with the bracketing gap, but bracketing was not what stopped them.
- **Sequences with first mentions.** `clauseSequence` still leaves a `xan`/`xun` sequence with first mentions in two members, a guard row 50 documents. It was there because nested readings shared list and first-mention ids, which they no longer do.

## Sketch

- Stance-list hinge: once the grammar question below is settled, `stanceListGloss` in `frames-stance.ts` passes a `ClauseLandmark` to `hingeGloss`, as `placeHinges` does in `frames-hinge.ts`.
- `-l` verb form: find why the realizer has no `v` form for these roots on `-l` (`npm run realize -- view` on the three texts prints where the gap was raised), and add it.
- Sequence guard: lift the guard in `clauseSequence`, with tests on a sequence whose members each introduce a noun.

## Open questions

- **Where does the stand-in's clause begin relative to a stance-list join?** A grammar question for the user. No recommendation: the pages don't yet say whether `thol` after a `blarl` stand-in belongs to the stance list or to the dependent clause.
- **Lift the sequence guard?** Lifting it adds coverage to row 50 and is a solver change only. **Recommendation:** (medium) lift it, with the user's sign-off, since the id collision that justified it is gone.
