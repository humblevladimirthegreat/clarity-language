# What stands beside *although* from the pair table

**Status:** IDEA, 2026-12-18.

**Related:** [`src/interpret/translate-although.ts`](../../../../src/interpret/translate-although.ts), [`src/interpret/translate-steps.ts`](../../../../src/interpret/translate-steps.ts), [solver.md#translation-table](../../../meta/solver.md#translation-table).

## Problem

Translation row 59 (*although*, the hinge `thezem`) writes its rules only when `althoughAlone` in `src/interpret/translate-although.ts` lets the reading's other frames through. That guard is a hand list of every frame that may not stand beside `thezem`, and each frame that came to have a reading beside it was let through by one more exception:

- a holder whose seam word is a channel, and a holder right before `thezem` (`21de4c416`, `pilot-ruling-leftovers` S5, row B);
- the *if* hinge of *even if*, `thezem thohem` (`prose-in-step-judge-intermediate-2`, the commit *decide an even-if stack read as its outcome claimed, its condition not*);
- MAY right before `thezem`, marked `reach: "expectation"` (`prose-in-step-judge-intermediate-3`, the commit *decide MAY right before thezem hedging only the expectation*), which also needed a case in `mayOverOf` (`translate-steps.ts`).

Each of these already has a pair exception with rules (`holder` × `hinge.although` in `src/grammar/knowing/holder.ts`, `hinge.although` over `hinge.if` in `hinge.ts`, `stance.may` × `hinge.although` in `src/grammar/knowing/may.ts`), so the rule is stated twice: once on the row, once in the guard. The next frame given a reading beside `thezem` (a restrictor, *likely*, a say word) will stay `noRow` until another exception is added by hand.

## Sketch

`althoughAlone` asks the pair table, as `becauseOk` does for *because* (`pair(f, frames.because).rule === "composes"`): a frame beside `thezem` passes when its pair with `hinge.although` has rules or composes, and stays left when the pair is `noRow`. Where a pair holds only in one position (right before `thezem`), the reader's `reach: "expectation"` mark stays the test, read once for every frame family rather than per family. `engine-diff --diff` should show no change.
