# A drill trade that leaves no text out

**Status:** IDEA, 2026-12-23.

**Related:** [`src/forms/drill.ts`](../../../../src/forms/drill.ts), [grammar-tables.md#forms-drill](../../../meta/grammar-tables.md#forms-drill), `drill-trade-moves-one-word.md`, `forms-composed-members.md`.

## Problem

`drillSet` in `src/forms/drill.ts` skips a corpus text when a trade makes a word of it that no engine could read as before. Each trade that showed such a word got one more test in the same guard, one function each:

- a word the respeller cannot read, so no trade says how it is spelled (`hasUnreadWord`, `forms-word-grammar`);
- a word the trade respells onto an act, stance or polar word, which those sets spell whole (`madeActHomograph`, `forms-word-grammar` C7);
- a hook prefix on a hook compound whose hook the trade gives two vowels, since the stem reads as one long root that only a hook of one vowel closes (`brokenPrefixStem`, `forms-composed-members` C7).

A text left out is a text the drill no longer checks, so each test can hide a reader that is wrong.

## The general change

The last two come from the trade, not from the text, and a better trade makes neither:

- **A trade that keeps a word's shape.** The cycle of the vowel series sends one vowel to two (`a` to `ae`). Cycle the four single vowels among themselves and the six pairs among themselves, and no word changes its count of vowels, so `brokenPrefixStem` goes.
- **Closed words that follow their parts.** An act, stance or polar word is a series and an ending. Once the drill respells it with them, as it now does the closed hooks (`closedHookMoves`), no other word is respelled onto it, so `madeActHomograph` goes.

`hasUnreadWord` stays, since its words are fragments. `npm run forms -- --drill --compare` should then show more texts and no other change.
