---
{
  "epic": "agent-ideas.md",
  "after": [
    "forms-trade-retie-gaps-11"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Marks Ageben where a test writes it, so that the retie respells what is marked and guesses nothing, and has the full check make a trade by itself.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `ageben-marked-in-test-literals.md`, *Ageben marked where a test writes it*:

  > **Problem.**
  >
  > A string literal in a test does not say whether it is Ageben, English or code. The closed-form retie works it out from the letters and from what stands around the literal. Each literal it got wrong let one more case in:
  >
  > - `forms-trade-source-text` C4, C5 (`b85261b50`): one ending alone, by the word beside it (`endingBeside`), and an object key;
  > - `forms-trade-source-text` C6, C7 (`b43f11116`): a JSON form, by the sentence of its object (`usedBeside`);
  > - `forms-trade-source-text` C4, C11 (`8d5818d22`): the ending a gap of a truth rule's pattern gives its word;
  > - `forms-trade-retie-gaps-2` C3 (`7f666bb6e`): a claim's `said`, by the quote it repeats (`claimCite`);
  > - `forms-trade-retie-gaps-3` C1: a wrong form, by the row's witness it repeats, and a text between `« »` in an English one;
  > - `forms-trade-retie-gaps-4` C1: a word that is English too in a template with a payload gap, and a literal whose words all stand between `« »`;
  > - `forms-trade-retie-gaps-5` C1: a word that is English too, or a short one, beside a label or a sign (each stretch between two signs read by itself, and what stays beside Ageben listed);
  > - `forms-trade-retie-gaps-6` C2 (`cdb681e29`): a form that a test's title names in English (*clashes with hal*), and one after a rewrite's gap (`{pos}ol`), both only listed, by a list of the words English prose uses (`ENGLISH_FORMS`);
  > - `forms-trade-retie-gaps-7` C2: a word between quote marks or before an English *'s*, a wrong form, a comment's word and a bare list of endings, all but the first two only listed;
  > - `forms-trade-retie-gaps-8` C1 (`49036dbc7`): a test's array of bare endings (`["l", "m", "n"]`), only listed. Its other cases are in grammar rows, which a mark in tests does not reach: a hook compound's front before a gap, a word group's phrase, a foreign payload that repeats a word beside it.
  > - `forms-trade-retie-gaps-9` C2 (`097651a65`): an `on` that `/` sets beside another hook in a row line a test quotes, only listed. Its other cases in tests, a pattern (`/ln$/`) and a template (`` `${dog}l` ``) that write an ending's letter, are left to a build check since C1 (`9af637688`), not to the retie: `lint form literals` reads tests for them.
  > - `forms-trade-retie-gaps-10` C1 (`41eaea27a`): a bare ending in a test's title (`a join -l as no blank`), moved in a file that holds Ageben, and an ending after a payload in a literal of one word, listed. Its other case, a closed word in a pattern of `src/truth-check/`, is left to `lint form literals` since C2, not to the retie.
  > - `forms-trade-retie-gaps-11` C3 (`5de417a00`): a bare ending in any title or message under `src/`, moved by one rule in place of one a kind of text, and one in a tool's text, listed. Its other case, an ending alone in a test (`ending: "l"`), is named by its job since C2 (`2b9f0022f`), and the leftovers list shows one written since.
  >
  > Each trial of a trade finds a few more. All four gaps of the sixth run (`forms-tree-trade-trial-4`, 2026-12-26) were in code written after the fifth run began that same day, three of them by stories that had nothing to do with a trade. The seventh run (`forms-tree-trade-trial-5`, 2026-12-27) had 2 more, both in literals that reached `main` after the sixth began, and it found 7 older ones that no test fails on. The eighth run (`forms-tree-trade-trial-6`, 2026-12-27) had none in tests: its one failing gap was 37 claim frames with a gap inside a word (`d…l`), in rows written on the day of the seventh run, which a mark in tests does not reach. A pass of the full check does (question 2). The ninth run (`forms-tree-trade-trial-7`, 2026-12-27) had one failing gap, in two of the retie's own tests, both written after the eighth began: the full check's pass would have named their merges too. The tenth run (`forms-tree-trade-trial-8`, 2026-12-28) had none in tests: its 22 failing claims are in grammar rows, all from two stories merged after the ninth began, which a mark in tests does not reach and the full check's pass does. The eleventh run (`forms-tree-trade-trial-9`, 2026-12-28) had 3 failing tests, all from one story merged after the tenth began: 2 on a pattern that names an ending by its letters (`/ln$/`), which a mark on a literal does not reach, and 1 on an `on` in a row line that a test quotes, which it does. The twelfth run (`forms-tree-trade-trial-10`, 2026-12-28) had 2 failing tests: one on act words spelled in a pattern of engine code (`src/truth-check/pairs.ts`), merged after the eleventh began, which a mark in tests does not reach, and one on that same `on`, which `forms-trade-retie-gaps-9` had only listed, and which a mark does. Its third gap, an oracle case, came from a row's new witness, merged after the eleventh began too: the full check's pass would have named both merges. The thirteenth run (`forms-tree-trade-trial-11`, 2026-12-29), a day after the twelfth, was the first with no failing gap: its 2 failing tests are the trade's own. It found 62 older lines that no test fails on, each with an ending that stands alone, 12 of them in tests (`ending: "l"`), which a mark on a literal reaches. So fixing the cases one trial finds doesn't keep the next trial at zero while other stories write tests. The dry run of `concrete` and `named` on 2026-12-26 still ends with 2,817 lines to review, and a word that is English too, in a place no case names, is only listed there or not at all.
  >
  > **Sketch.**
  >
  > The test says it once. A literal that holds Ageben stands in a tag or a call that names it, as the tests of `src/forms/` already write theirs in `written`, and a text of two languages marks the Ageben part. The retie then respells what is marked and leaves the rest, as it does with a fragment's tag on a grammar page. A lint finds a literal in a test that reads as Ageben and has no mark. The guesses of `LiteralReader` move into the tool that adds the marks the first time, and go from the retie.
  >
  > Rows, JSON and engine code need no mark: a field's name already says what it holds.

**Cases so far:** the stories the idea lists, from `forms-trade-source-text` C4 to `forms-trade-retie-gaps-11` C3.

**Cases still open:** those the next trial finds. The fourteenth run (`forms-tree-trade-trial-12`, 2026-12-29) had no failing gap, as the thirteenth: it found 70 older lines that no test fails on, 62 of them names in the English of the helper's tests. The open stories of the series are `forms-trade-retie-gaps-12` and `forms-tree-trade-trial-13`, whose steps are the ones decision 3 makes a pass of. The pass takes the place of the trials: `forms-tree-trade-trial-13` has no priority (the user's word, 2026-12-29).

**A second trade.** All fourteen runs traded the same pair, `concrete` and `named` of the word endings. A trade of `openBack` (`ao`) and `openFront` (`ae`) of `form.vowelSeries` on 2026-12-29 changed no engine case, but failed 3 build jobs, with 13 tests, on gaps that no trade of the endings can show, one of them a wrong table on a lesson page. They are in `forms-trade-vowel-gaps`. So the pass makes both trades (the user's word, 2026-12-29). Until that story lands, its gaps are what the pass finds on the vowel pair: name them in the handoff, and mark none as the trade's own.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or one gap at a time.**
   - (a) The general change: a test says which of its text is Ageben, and a lint finds a literal with no mark. About three phases, once.
   - (b) Case by case: each trial finds a few more, and each few take a story of about one phase and another trial. Fourteen trials have run so.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). Other stories write tests between two trials, so the count does not stay at zero.
2. **What the mark does when the test runs.**
   - (a) Nothing: a template tag that gives its text back, which the retie respells in the file. A reader of the test sees the spelling the pages show.
   - (b) It spells the text as the tree does, as `written` does, so the retie leaves tests alone. A reader sees codes, not words.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a), as the idea has it. A wrong form that a test holds on purpose can still be read there. `written` stays where a test holds both spellings.
3. **What finds a new case between trials.**
   - (a) A pass of `npm run full-check` that makes a trade in a scratch tree, runs the retie and the tests, and fails on any failure but the trade's own.
   - (b) Nothing: each trial stays a story, written after the last one's gaps have landed.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a). The mark does not reach rows, patterns in engine code or a test's `/ln$/`, and the pass does. It adds a check and takes none away.

**The change.** The guesses of `LiteralReader` move into a tool that adds the marks once. Its output is one commit of its own, so that it can be made again after a rebase. The retie then respells marked text only, and a lint names each literal in a test that reads as Ageben and has no mark. The full check gets its pass, which trades the two endings and, apart from them, the two vowels, and `full-check.md` its lines.

**Files:** `src/forms/retie-source.ts`, `src/forms/test-spelling.ts`, `docs/meta/procedures/retie.md`, `docs/meta/full-check.md`, `docs/meta/testing.md`, and the tests that hold Ageben, by the tool

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- `LiteralReader` guesses nothing about a literal in a test, and the retie respells marked text alone
- A lint fails on a test literal that reads as Ageben with no mark, with a test for each case in tests the idea lists
- `npm run full-check` has a pass that makes two trades, each on a scratch tree of its own: `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS`, and `openBack` and `openFront` of `form.vowelSeries`. For each it runs the retie, the tests and the build's lints of the grammar pages, and names the failures that are not the trade's own
- A dry run of the retie on the trade of `concrete` and `named` lists fewer lines to review than the 2,817 of 2026-12-26
- `npm run engine-diff -- --diff` shows no changed parse, reading or answer
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: its `areas` name `engine` and `tooling` and leave out `language`, which owns `src/forms/` and `docs/meta/procedures/retie.md`: the story takes the guesses of `LiteralReader` out of `src/forms/retie-source.ts` and changes what the retie respells, a major change by `backlog.md#areas`. Its kind rules and its effort hold.

## Open decisions

1. **What the count of review lines measures.** The Done item asks that a dry run of the trade of `concrete` and `named` list fewer than the 2,817 lines of 2026-12-26. Tests hold 169 of today's 4,059 lines, so marks in tests leave at least 3,890. The count grew with the records under `docs/backlog/` and `docs/plans/`, which hold 3,043 lines (2,094 then).
   - (a) Count the lines in tests alone: fewer than the 104 of 2026-12-26 (169 today). The records' lines stay in the list.
   - (b) Keep the number, and have the retie leave out finished stories, ideas and run state. The list falls to about 1,130 lines, and those records keep the spelling of their day. It goes against `retie.md#skipped`, which says that proposals and plans are retied.
   - (c) Drop the item.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It measures what this story changes, and a trade's reader gets no unmarked guess from a test. (b) makes the list shorter for that reader too, but an idea or a run state read after a trade would then teach spellings that no longer exist, so it deserves a story of its own.

   **User decision (2026-12-30):** (a). It measures what this story changes, and a trade's reader gets no unmarked guess from a test. (b) makes the list shorter for that reader too, but an idea or a run state read after a trade would then teach spellings that no longer exist, so it deserves a story of its own.
