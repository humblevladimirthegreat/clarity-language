# A degree word before any frame word is that frame's degree

**Status:** IDEA, 2026-12-26.

**Related:** [clause.md#adjective-detail-w](../../../grammar/beginner/clause.md#adjective-detail-w), [longer-chains.md#complex-chaining](../../../grammar/intermediate/longer-chains.md#complex-chaining), [interpreter.md#every-word](../../../meta/interpreter.md#every-word), [`src/interpret/read.ts`](../../../../src/interpret/read.ts), [`src/realize/frames-hinge.ts`](../../../../src/realize/frames-hinge.ts), [`src/realize/frames-sake.ts`](../../../../src/realize/frames-sake.ts).

## Problem

A `/w/` word describes the word right after it. When that word is a frame (a stance word, a hinge, a restrictor), `frameDetails` in `src/interpret/read.ts` keeps the `/w/` word only for the frames it lists, and leaves it `unplaced` before any other. An `unplaced` word takes the whole sentence out of the solver. The list has grown one frame at a time:

- a sake word (`reader-fixes` A1, 7bca79a56);
- a `w(…)` aside before any frame word (`realizer-follow-ups-2026-12-17` C2, 96027e1cc);
- a restrictor (`rulings-replies-ability-restrictors` C4, c4fa560a9);
- a hinge, `wuhuram thahum blerulal` (`parser-gloss-follow-ups-2026-12-24` C2, 82474c50a).

Each fix also taught the realizer to write the word back for that frame alone (`sakeWordGloss`, `hingeWord`).

Still open, each `unplaced slot:nextDescriber` today:

- an evidence channel: `zazozon vowurol wuhuram thebam.`
- MAY: `zazozon vowurol welazem thebum.`
- a word that hedges a hinge: `zahelan vudurul waburom thahum blerulal.` (*sort of because of rain*)

## The general change

- **The reader keeps a plain degree word on whatever frame it stands before,** with one rule in place of the list. The solver already reports a degree it does not write as `dropped` and keeps the rest of the sentence (`src/interpret/translate-dropped.ts`).
- **A word that takes something back stays apart.** `hedgeOf` (`src/interpret/value.ts`) names those: *almost*, `waburom`, an error bound. On a frame, the solver may not claim the frame as if the word were not there, so it needs a row or a refusal of its own.
- **The realizer writes a frame's degree words in one place,** right before the frame's word, whichever file writes that word.

Not known yet: whether a page gives a graded channel or a graded MAY a reading of its own (`very-and-slightly.md`, `evidentiality.md`), which would make it a row and not a dropped detail.
