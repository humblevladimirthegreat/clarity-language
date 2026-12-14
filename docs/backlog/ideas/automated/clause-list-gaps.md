# Clause lists the solver still leaves: a group as an option, and `xual` / `xuel` / `-r` with clause items

**Status:** IDEA, 2026-12-14. Split from `clause-set-join-rows.md` (its decisions 1 and 2, the user's of 2026-12-14), which gave the solver row 62 for set joins between clauses and left these.  
**Related:** [joins.md#clause-joins](../../../grammar/beginner/joins.md#clause-joins), [scope-islands.md#clause-groups](../../../grammar/intermediate/scope-islands.md#clause-groups), [set-joins.md](../../../grammar/intermediate/set-joins.md), [solver.md](../../../meta/solver.md#adding-a-row), `clauseList` in `src/interpret/translate-links.ts`, [unassigned-reserved.md](../../../meta/unassigned-reserved.md).

## Problem

Two kinds of clause list still reach the solver with no row (`noRow clauseJoin` in `npm run sweep`):

1. **A group as one option of an *or* list, or as one item of a denial.** The grammar teaches it: `zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.` (*Either Azozon walks, or Alazun runs and Ahelan sleeps*), `zalazun veruvol xal zahelan vezuvel xel zazozon vowurol.`, and `zazozon vehohel xan zalazun vowurol xel zahelan veruvol.` (*(A and then B) or C*). Row 8's *or* list joins each item on one term (`fits(i(Id, K), P)`), and a group has none.
2. **`xual`, `xuel` and `-r` with clause items** (`zazozon vowurol xual zalazun veruvol.`, `… xuel …`, `… xar …`). The parser accepts them, the gloss reads *everything but* / *anything but* / *something*, and no page states what they claim between clauses. `sequenceSeries` already says *everything but* and *anything but* "have no clause job".

## Sketch

1. Give a group item a term the *or* bounds can join on: a new predicate, such as `grp(Id, K)`, held when every member of the group holds (and, for a sequence, its `then` steps). It adds to `RESERVED` and changes the encoding, so it is a blocking row under *Adding a row*.
2. Either state a reading for each (*everything happened but these*, *something happened, one of these*), or reserve the forms: a parser rejection, an `unassigned-reserved.md` entry, and a grammar sentence, as the sequence `-n` forms are.

## Open questions

1. **A group's term.** (a) `grp(Id, K)` as sketched; (b) expand the *or* list into one choice per group, with the group's members tied to it. **Recommendation:** (a) (low): it keeps row 8's join unchanged. Worth doing only if the gap shows up in use; the sweep had three such texts on 2026-12-14.
2. **`xual` / `xuel` / `-r` with clause items.** (a) Reserve them (open: no natural reading yet); (b) give `xar` *one of these happened, unnamed* and reserve the `ua` / `ue` forms; (c) give each a reading. **Recommendation:** (a) (medium): no doc example uses them, and a learner has `xel` and `xael` for the clause choices that come up.
