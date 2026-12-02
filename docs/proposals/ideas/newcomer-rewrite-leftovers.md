# Newcomer rewrite leftovers

**Status:** IDEA, 2026-12-02. The plan of the same name shipped 2026-12-02 (phases P1 to P6): the user settled its 72 write-ups in one sitting, and each settled reading is now on the grammar page its write-up named, with the parser and reader changes it needed (their rows in [interpreter.md](../../meta/interpreter.md)). NL1 of `grammar-newcomer-rewrite.md` reviews that plan's prose from `6aab6909`, the commit before its first. Both questions logged since are settled (2026-12-02): a goodbye ends who *you* is (word-reach.md `#past-the-period`, speech-moves.md `#vocative`, sentence-linkers.md), and *you* passes into an aside but not into a quote (spans.md `#asides-th`, `#exact-approximate-proper`). The `listener` row of `DISCOURSE_SLOTS` and its cheat-sheet row now carry those cells. What is left is the reader link. Items of the same kinds that later phases of `grammar-newcomer-rewrite.md` log go here as open questions.

**Related:** [`src/parse/discourse-slots.ts`](../../../src/parse/discourse-slots.ts), [`src/interpret/read.ts`](../../../src/interpret/read.ts), [discourse slots](../../meta/interpreter.md#discourse-slots).

## Problem

The `listener` slot row has no reader link: `yalazun. zawan vowurol.` reads `z listener zawan`, with nothing tying `zawan` to the call that settles it (not even within one turn, `yalazun zawan vowurol.`). So the row's `readBy.links` is empty, the scope report counts no reads of it, and the solver cannot tell that *you* is Alazun.

## Sketch

A new link kind on each `zawan` (and the other listener forms), `to` the reading whose call settles it: the same turn's call, or else the speaker's latest call since the last goodbye (the row's per-speaker and goodbye cells, read in `pointBackLinks` like the point-backs). Inside a quote it resolves within the quote; inside an aside it reads the turn around the aside. A new `LinkKind` reaches the realizer's link entries, `read-context.ts` and the solver's translation, and needs its row in the [classification table](../../meta/interpreter.md#classification-table).

## Open questions

None yet.
