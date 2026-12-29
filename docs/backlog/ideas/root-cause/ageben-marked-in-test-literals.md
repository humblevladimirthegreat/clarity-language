# Ageben marked where a test writes it

**Status:** IDEA, 2026-12-26.

**Related:** [`src/forms/retie-source.ts`](../../../../src/forms/retie-source.ts) (`LiteralReader`, `respellLoneWords`), [`src/forms/test-spelling.ts`](../../../../src/forms/test-spelling.ts) (`written`), [closed forms](../../../meta/procedures/retie.md#closed-forms).

## Problem

A string literal in a test does not say whether it is Ageben, English or code. The closed-form retie works it out from the letters and from what stands around the literal. Each literal it got wrong let one more case in:

- `forms-trade-source-text` C4, C5 (`b85261b50`): one ending alone, by the word beside it (`endingBeside`), and an object key;
- `forms-trade-source-text` C6, C7 (`b43f11116`): a JSON form, by the sentence of its object (`usedBeside`);
- `forms-trade-source-text` C4, C11 (`8d5818d22`): the ending a gap of a truth rule's pattern gives its word;
- `forms-trade-retie-gaps-2` C3 (`7f666bb6e`): a claim's `said`, by the quote it repeats (`claimCite`);
- `forms-trade-retie-gaps-3` C1: a wrong form, by the row's witness it repeats, and a text between `« »` in an English one;
- `forms-trade-retie-gaps-4` C1: a word that is English too in a template with a payload gap, and a literal whose words all stand between `« »`;
- `forms-trade-retie-gaps-5` C1: a word that is English too, or a short one, beside a label or a sign (each stretch between two signs read by itself, and what stays beside Ageben listed);
- `forms-trade-retie-gaps-6` C2 (`cdb681e29`): a form that a test's title names in English (*clashes with hal*), and one after a rewrite's gap (`{pos}ol`), both only listed, by a list of the words English prose uses (`ENGLISH_FORMS`);
- `forms-trade-retie-gaps-7` C2: a word between quote marks or before an English *'s*, a wrong form, a comment's word and a bare list of endings, all but the first two only listed;
- `forms-trade-retie-gaps-8` C1 (`49036dbc7`): a test's array of bare endings (`["l", "m", "n"]`), only listed. Its other cases are in grammar rows, which a mark in tests does not reach: a hook compound's front before a gap, a word group's phrase, a foreign payload that repeats a word beside it.
- `forms-trade-retie-gaps-9` C2 (`097651a65`): an `on` that `/` sets beside another hook in a row line a test quotes, only listed. Its other cases in tests, a pattern (`/ln$/`) and a template (`` `${dog}l` ``) that write an ending's letter, are left to a build check since C1 (`9af637688`), not to the retie: `lint form literals` reads tests for them.
- `forms-trade-retie-gaps-10` C1 (`41eaea27a`): a bare ending in a test's title (`a join -l as no blank`), moved in a file that holds Ageben, and an ending after a payload in a literal of one word, listed. Its other case, a closed word in a pattern of `src/truth-check/`, is left to `lint form literals` since C2, not to the retie.

Each trial of a trade finds a few more. All four gaps of the sixth run (`forms-tree-trade-trial-4`, 2026-12-26) were in code written after the fifth run began that same day, three of them by stories that had nothing to do with a trade. The seventh run (`forms-tree-trade-trial-5`, 2026-12-27) had 2 more, both in literals that reached `main` after the sixth began, and it found 7 older ones that no test fails on. The eighth run (`forms-tree-trade-trial-6`, 2026-12-27) had none in tests: its one failing gap was 37 claim frames with a gap inside a word (`d…l`), in rows written on the day of the seventh run, which a mark in tests does not reach. A pass of the full check does (question 2). The ninth run (`forms-tree-trade-trial-7`, 2026-12-27) had one failing gap, in two of the retie's own tests, both written after the eighth began: the full check's pass would have named their merges too. The tenth run (`forms-tree-trade-trial-8`, 2026-12-28) had none in tests: its 22 failing claims are in grammar rows, all from two stories merged after the ninth began, which a mark in tests does not reach and the full check's pass does. The eleventh run (`forms-tree-trade-trial-9`, 2026-12-28) had 3 failing tests, all from one story merged after the tenth began: 2 on a pattern that names an ending by its letters (`/ln$/`), which a mark on a literal does not reach, and 1 on an `on` in a row line that a test quotes, which it does. The twelfth run (`forms-tree-trade-trial-10`, 2026-12-28) had 2 failing tests: one on act words spelled in a pattern of engine code (`src/truth-check/pairs.ts`), merged after the eleventh began, which a mark in tests does not reach, and one on that same `on`, which `forms-trade-retie-gaps-9` had only listed, and which a mark does. Its third gap, an oracle case, came from a row's new witness, merged after the eleventh began too: the full check's pass would have named both merges. The thirteenth run (`forms-tree-trade-trial-11`, 2026-12-29), a day after the twelfth, was the first with no failing gap: its 2 failing tests are the trade's own. It found 62 older lines that no test fails on, each with an ending that stands alone, 12 of them in tests (`ending: "l"`), which a mark on a literal reaches. So fixing the cases one trial finds doesn't keep the next trial at zero while other stories write tests. The dry run of `concrete` and `named` on 2026-12-26 still ends with 2,817 lines to review, and a word that is English too, in a place no case names, is only listed there or not at all.

## The general change

The test says it once. A literal that holds Ageben stands in a tag or a call that names it, as the tests of `src/forms/` already write theirs in `written`, and a text of two languages marks the Ageben part. The retie then respells what is marked and leaves the rest, as it does with a fragment's tag on a grammar page. A lint finds a literal in a test that reads as Ageben and has no mark. The guesses of `LiteralReader` move into the tool that adds the marks the first time, and go from the retie.

Rows, JSON and engine code need no mark: a field's name already says what it holds.

## Open questions

1. **What the mark does when the test runs.**
   - (a) Nothing: a template tag that gives its text back, which the retie respells in the file.
   - (b) It spells the text as the tree does, as `written` does, so the retie leaves tests alone.

   **Recommendation (medium):** (a). A test then shows the spelling a reader finds on the pages, and a wrong form is there to be read.

2. **What finds a new case between trials.** A mark and its lint cover literals in tests. They do not cover a hook found by its letters in engine code (`/ el /` in `src/truth-check/pairs.ts`) or a test that holds both spellings.
   - (a) A pass of `npm run full-check` that makes the trade in a scratch tree, runs the retie and the tests, and fails on any failure but the trade's own.
   - (b) Nothing: each trial stays a story, written after the last one's gaps have landed.

   **Recommendation (medium):** (a). The trial's steps need no judgment up to the list of failures, and a pass would name the merge that brought each one in.
