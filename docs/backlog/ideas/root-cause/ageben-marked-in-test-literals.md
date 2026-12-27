# Ageben marked where a test writes it

**Status:** IDEA, 2026-12-26.

**Related:** [`src/forms/retie-source.ts`](../../../../src/forms/retie-source.ts) (`LiteralReader`, `respellLoneWords`), [`src/forms/test-spelling.ts`](../../../../src/forms/test-spelling.ts) (`written`), [closed forms](../../../meta/procedures/retie.md#closed-forms).

## Problem

A string literal in a test does not say whether it is Ageben, English or code. The closed-form retie works it out from the letters and from what stands around the literal. Each literal it got wrong let one more case in:

- `forms-trade-source-text` C4, C5 (`b85261b50`): one ending alone, by the word beside it (`endingBeside`), and an object key;
- `forms-trade-source-text` C6, C7 (`b43f11116`): a JSON form, by the sentence of its object (`usedBeside`);
- `forms-trade-source-text` C4, C11 (`8d5818d22`): the ending a gap of a truth rule's pattern gives its word;
- `forms-trade-retie-gaps-2` C3 (`7f666bb6e`): a claim's `said`, by the quote it repeats (`claimCite`);
- `forms-trade-retie-gaps-3` C1: a wrong form, by the row's witness it repeats, and a text between `« »` in an English one.

Each trial of a trade finds a few more. The dry run of `concrete` and `named` on 2026-12-26 still ends with 2,817 lines to review, and a word that is English too, in a place no case names, is only listed there or not at all.

## The general change

The test says it once. A literal that holds Ageben stands in a tag or a call that names it, as the tests of `src/forms/` already write theirs in `written`, and a text of two languages marks the Ageben part. The retie then respells what is marked and leaves the rest, as it does with a fragment's tag on a grammar page. A lint finds a literal in a test that reads as Ageben and has no mark. The guesses of `LiteralReader` move into the tool that adds the marks the first time, and go from the retie.

Rows, JSON and engine code need no mark: a field's name already says what it holds.

## Open questions

1. **What the mark does when the test runs.**
   - (a) Nothing: a template tag that gives its text back, which the retie respells in the file.
   - (b) It spells the text as the tree does, as `written` does, so the retie leaves tests alone.

   **Recommendation (medium):** (a). A test then shows the spelling a reader finds on the pages, and a wrong form is there to be read.
