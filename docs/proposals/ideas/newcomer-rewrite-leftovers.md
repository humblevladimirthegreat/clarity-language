# Newcomer rewrite leftovers

**Status:** IDEA, 2026-12-02. The plan of the same name shipped 2026-12-02 (phases P1 to P6): the user settled its 72 write-ups in one sitting, and each settled reading is now on the grammar page its write-up named, with the parser and reader changes it needed (their rows in [interpreter.md](../../meta/interpreter.md)). NL1 of `grammar-newcomer-rewrite.md` reviews that plan's prose from `6aab6909`, the commit before its first. The question logged in P4 is settled (2026-12-02, the user took option (a)): a goodbye ends who *you* is, now on word-reach.md `#past-the-period`, speech-moves.md `#vocative` and sentence-linkers.md. What is left is the cheat-sheet row for *you*, which waits on its aside cell. Items of the same kinds that later phases of `grammar-newcomer-rewrite.md` log go here as open questions.

**Related:** [word-reach.md](../../grammar/intermediate/word-reach.md#past-the-period), [the word-reach cheat sheet](../../grammar/cheat-sheets/word-reach.md#past-the-period), [`src/parse/discourse-slots.ts`](../../../src/parse/discourse-slots.ts), [`scripts/cheat-sheet-blocks.ts`](../../../scripts/cheat-sheet-blocks.ts).

## Problem

The cheat sheet's generated table of what carries past a period has no row for *you* at all, though word-reach.md `#past-the-period` lists it (ending with the next call or a goodbye).

## Sketch

The generated table in `docs/grammar/cheat-sheets/word-reach.md` has no row for *you* past a period. The table is built from `DISCOURSE_SLOTS` in `src/parse/discourse-slots.ts`. A row needs a new `SlotId` (and its entry in `SLOT_NAMES`, `scripts/cheat-sheet-blocks.ts`), a goodbye cell (now settled: a goodbye ends it), an aside cell no page states (`AsideCell` has no `unstated` variant), and a reader link the reader does not record yet (`yalazun. zawan vowurol.` reads `z listener zawan`); tests in `discourse-slots.test.ts` assume that no cell is unstated. So it is a code unit with the reader link, after the user settles the aside cell.

## Open questions

### The aside cell of the *you* row

No page states whether *you* reaches into an aside, so the row's aside cell has no source, and `AsideCell` has no `unstated` variant. Options: (a) state a reading on word-reach.md first; (b) add an `unstated` cell. No recommendation yet.
