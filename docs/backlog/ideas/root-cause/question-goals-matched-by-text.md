# Ask a question's goal by what it says, not by its text

**Status:** IDEA, 2026-12-18. From the follow-ups refill `follow-ups-refill-2026-12-17` (the `src/interpret/solve-questions.ts` cluster).

**Related:** [`src/interpret/solve-questions.ts`](../../../../src/interpret/solve-questions.ts), [`src/interpret/translate-conditions.ts`](../../../../src/interpret/translate-conditions.ts), [solver.md](../../../meta/solver.md), [knowing.md](../../../grammar/beginner/knowing.md), [set-joins.md](../../../grammar/intermediate/set-joins.md).

## Problem

A yes/no question is answered by `hits` (`src/interpret/solve-questions.ts:194`): each atom of its goal by `atomHits` (line 211), each rule by `ruleHits` (line 373). Two of the paths compare text:

- `ruleHits` holds a rule only when a reading that is on states *the same line but for the reading's id* (line 380: `rule.replaceAll(qid, name)`), with one case added per row so far: a whole-list denial (`notAllHits`), a channel (`via`), a MAY gate (`maybe(Id)`).
- `atomHits` asks a term that stands for no claim of its own by its shape (`shapeHits`, line 310, through `sameTerm`, line 329); a term keyed by the question's own id (`ls(Qid, z)`, `grp(Qid, K)`, `iff(c(Qid), o(Qid))`) has the same shape as no held atom, since the held one carries its own reading's id.

So whenever the log says the question's content in another shape, or the term names the question's own id, the answer is *unknown*. Five follow-up items are each a case of it:

- A list question after each member's own statement: `zazozon zalazun zal vowurol.` after `zazozon vowurol.` and `zalazun vowurol.` asks `owuro(z(ls(Qid, z)))` as one claim.
- A universal hinge asked back (`zual geyel gwozeduyol thewum blarl zeyer veduyol.`): its template term `iff(c(Id), o(Id))` names the reading's id and has no `Translation.conditionals` entry.
- `hual zazozon vowurol thomam.` asked back: the statement writes `always(may(T))`; the question, run without its own MAY, asks `always(T)`.
- An *or* sentence your own speech act claims (`zuwen varn zalazun vehohel xel zahelan veruvol.`), asked as `yel zalazun vehohel xel zahelan veruvol.`: row 74 claims `grp(Id, K)`, keyed by the statement's id.
- A denial between clauses with a group as an item (`zalazun veruvol xal zahelan vezuvel xul zazozon vowurol.`) asked back: `holds(neg(grp(Id,1)))` on each side, two ids.

All five probe *unknown* on 2026-12-18 (`node scripts/reading.mjs probe`).

## Sketch

Ask an id-keyed term by what it stands for. The translator already knows each such term's parts: a list's members (`member(ls(Id, R), X, G)`), a group's clauses (`fits(i(Id,K), P)`), a template's condition and outcome. `Translation` would map each id-keyed term to those parts, and `sameTerm` would compare two such terms part by part, each part by `fitsQuestion`, ignoring the ids. Then:

- a list atom with a member rule is held when each member's claim is (`zazozon zalazun zal vowurol.` is *yes* after the two statements);
- `grp(Qid, K)` fits `grp(Id, K)` when their clauses fit, so the two group items answer;
- `iff(c(Qid), o(Qid))` fits a held template whose condition and outcome fit;
- a rule of the goal is held by a stated rule that is the same once each id-keyed term is replaced by its parts, rather than by text with one id swapped.

The MAY case (`always(may(T))` against `always(T)`) is the one that is not about ids: it needs the rule match to look through the question's own MAY, as the `maybe(Id)` gate case already does for a statement's MAY.

## Open questions

1. **A list question with an *or* or a *not both* list.** Each member's claim answers an *and* list; an *or* list is held by any one member, a *not both* by row 4 already. Options: (a) *and* lists only at first; (b) all series, each by its own rule. **Recommendation (medium):** (a), since the other series' readings each need their own check against set-joins.md.
2. **Is a part-by-part match one change or a row per term kind?** Each kind changes what the solver answers for a fixture already in the tree, which `solver.md#adding-a-row` makes blocking. Options: (a) one epic, each kind a story, each with its sweep diff; (b) one story. **Recommendation (medium):** (a).
3. **Does a MAY question hold a MAY rule (`hual … thomam`) under `follows`, or only under `couldBe`?** A statement under MAY answers its question by `couldBe` today (`ruleHits`'s doc comment). **Recommendation (low):** the same as the plain MAY case, `couldBe`, since knowing.md#may gives the question's MAY no other reading.
4. **Which open stories would it trim?** None open names these sites on 2026-12-18; `hygiene-test-cost-slowest.md` edits `src/interpret/solve.test.ts`, where the tests would go, so it orders the work.
