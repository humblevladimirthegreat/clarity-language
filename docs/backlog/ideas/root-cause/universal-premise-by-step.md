# A closed universal's premise from its step

**Status:** IDEA, 2026-12-20.

**Related:** [`src/interpret/translate-body.ts`](../../../../src/interpret/translate-body.ts), [`src/interpret/translate-steps.ts`](../../../../src/interpret/translate-steps.ts), [`src/interpret/steps.ts`](../../../../src/interpret/steps.ts), [solver.md#translation-table](../../../meta/solver.md#translation-table).

## Problem

A closed `zual` whose set is not a plain kind writes `holds(T[X]) :- holds(P[X]), on(Id).` with a premise `P[X]` that one step finds, and each such set was added as its own branch, threaded by a flag through the same four places: a step in `steps.ts`, a branch of `universalBody`'s `ranged` and its premise in `translate-body.ts`, a field on `Every` and `HeadShape` in `translate.ts`, and a branch of `headRule` in `translate-steps.ts` naming the row:

- *everything*, *everything but X*: `universalRange`, `anyKind`, row 88 (`agent-permissions-sets`, the commit *decide what a closed zual with no kind ranges over*);
- *everyone we know*: `universalDomain`, `domain`, row 89 (`agent-permissions-sets`, the commit *decide how a set bounded by a role compound reads*);
- *everyone at the house*, *everyone there*: `universalBound`, `bound`, row 92 (`solver-taught-rows`, the commit *decide the point-back join's set*).

The next set with a premise of its own (an open hooked join, a SHARED kind after a hooked join's landmark, items before one) takes a fifth copy of each piece.

## Sketch

One step, `universalSet(list)`, returns the set's row number, its leftovers and a function that writes its premise from the translator (`isa(X, K)`, `C[X]`, `B[X]`, or `isa(X, K)` with a local `K`), and its say-word whole term where it has one. `universalBody` keeps one `ranged` path, `Every` and `HeadShape` carry the row number in place of the flags, and `headRule` reads it: `{ row: shape.row, leadFor: [premise] }`. `engine-diff --diff` should show no change.
