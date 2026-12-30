# What a graded hook claims

**Status:** IDEA, 2026-12-30. Found by `reader-reads-every-part`, phase 2 (its decision 2).

**Related:** [detail on the hook](../../../grammar/intermediate/in-clause-hooks.md#hook-w), [contrary to](../../../grammar/intermediate/contrary-to.md); code `src/interpret/read-units.ts` (`gradeLink`), `src/interpret/translate-steps.ts` (`linkGrades`).

## Problem

`in-clause-hooks.md#hook-w` lets a `/w/` word stand before any hook: "a hook takes one the same way a `/ɡ/` or `/h/` word does". It says what the word does on a hook between two phrases (`zalazun wemem al zazozon vowurol`, *even Azozon*) and on an extra-noun hook (`wal al blohahal`, *never in a house*). For three other hooks no page says what the sentence then claims:

- **A hook at the front.** `welazem al zazozon vowurol` is *Additionally, very much so, Azozon walks*, so the claim stands. With a restrictor it is open: does `zazozon vowurol. wur al zalazun vowurol.` say that Alazun walks, that she sometimes doesn't, or that the point is only sometimes one more? The same question stands after a clause join (`zazozon vowurol xal wur al zalazun vezuvel.`).
- **A hook that points back.** `zogozel vezuvel wal ar.` could say that the cat sleeps, and never there, as `wal al blohahal` does, or that it is never there that it sleeps.
- **`uom`.** `zazozon vowurol wamezem uom thagom.` could be *slightly against the plan*. `wal uom thagom`, *never against the plan*, could say that he walks as planned, or only that no plan is broken.

The reader now keeps the word on the hook. The solver has no row for it: it leaves out a sentence whose front or point-back hook is graded, and one with a restrictor on `uom`, so a learner's question about it gets *unknown*. For a degree word on `uom` it answers the rest and names the word as dropped.

## Sketch

- (a) One rule for every hook: the `/w/` word grades the relation the hook names, and what the hook joins stays claimed. So `wal ar` is *sleeps, never there*, `wur al` leaves Alazun's walk claimed, and `wal uom thagom` denies the clash with the plan. The page says it once, and the solver gets a row each for the front hook, the point-back hook and `uom`.
- (b) The parser refuses a restrictor before a front hook and before `uom`, where the sentence is hard to put in English, and keeps the degree words.
- Recommended: (a) (medium). It is what the page already does for the other two hooks, and it bans no form that comes naturally.

## Open questions

1. Does a degree word such as `wamezem` *slightly* on a front hook weaken only the link to the sentence before, as (a) has it?
2. Is `wal` on a front hook (*never additionally*) of any use, or is it a sentence nobody would say?
