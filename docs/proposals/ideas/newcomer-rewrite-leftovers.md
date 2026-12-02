# Newcomer rewrite leftovers

**Status:** IDEA, 2026-12-02. The plan of the same name shipped 2026-12-02 (phases P1 to P6): the user settled its 72 write-ups in one sitting, and each settled reading is now on the grammar page its write-up named, with the parser and reader changes it needed (their rows in [interpreter.md](../../meta/interpreter.md)). NL1 of `grammar-newcomer-rewrite.md` reviews that plan's prose from `6aab6909`, the commit before its first. What is left is one question logged in P4 and the cheat-sheet row that waits on it. Items of the same kinds that later phases of `grammar-newcomer-rewrite.md` log go here as open questions.

**Related:** [word-reach.md](../../grammar/intermediate/word-reach.md#past-the-period), [the word-reach cheat sheet](../../grammar/cheat-sheets/word-reach.md#past-the-period), [`src/parse/discourse-slots.ts`](../../../src/parse/discourse-slots.ts), [`scripts/cheat-sheet-blocks.ts`](../../../scripts/cheat-sheet-blocks.ts).

## Problem

word-reach.md `#past-the-period` says *you* carries past a period until the next call, but no page says whether a goodbye also ends it, and a learner may read the silence as *it survives a goodbye*. The cheat sheet's generated table of what carries past a period has no row for *you* at all.

## Sketch

P4, waiting on the open decision on word-reach.md `#past-the-period` (D1 stopped on it in P5; no unit holds it): the generated table in `docs/grammar/cheat-sheets/word-reach.md` has no row for *you* past a period. The table is built from `DISCOURSE_SLOTS` in `src/parse/discourse-slots.ts`. A row needs a new `SlotId` (and its entry in `SLOT_NAMES`, `scripts/cheat-sheet-blocks.ts`), a goodbye cell the open decision settles, an aside cell no page states (`AsideCell` has no `unstated` variant), and a reader link the reader does not record yet (`yalazun. zawan vowurol.` reads `z listener zawan`); three tests in `discourse-slots.test.ts` assume every row ends at a goodbye and that no cell is unstated. So it is a code unit with the reader link, after the user settles the goodbye and aside cells.

## Open questions

### word-reach.md `#past-the-period`: does a goodbye end who *you* is? (logged in P4)

**Found:** G3 write-up 1's row for *you* past a period ends with *The next call* only, as decided. Three sentences said a goodbye ends every row; AP3 scoped them to the first six rows, so the page now says nothing on whether a goodbye also ends who *you* is, and a learner may read the silence as *it survives a goodbye*. No page states either reading.

**Options:** (a) the *you* row's *Ends with* cell becomes *The next call, or a goodbye*; (b) state that *you* carries past a goodbye until the next call; (c) leave the page silent.

**Recommendation:** (a) (low). Every other row ends at a goodbye, and a goodbye closes the talk the call opened; what would settle it is whether a call can reach across a goodbye in any example. Class: meanings (review later), left for the user under this proposal's rule that only the two autonomous kinds are settled by the orchestrator.


### The aside cell of the *you* row

No page states whether *you* reaches into an aside, so the row's aside cell has no source, and `AsideCell` has no `unstated` variant. Options: (a) state a reading on word-reach.md first; (b) add an `unstated` cell. No recommendation yet: it depends on what the question above settles.
