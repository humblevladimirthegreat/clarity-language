---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-word-grammar",
    "forms-word-drill",
    "forms-shape-terms"
  ],
  "related": [],
  "effort": "xhigh",
  "size": null,
  "defer_until": null
}
---
The second stage of the word grammar, as designed in `forms-from-rows.md#word-shapes` (decision 1 of `forms-from-rows.md#open-decisions`): the rules that combine parts are generated from shape rows, so a new shape of word is a row change.

Split on 2026-12-19 at the user's word, after phase 1: the shape terms and the `wordShape` templates moved to story `forms-shape-terms`, which this story now waits on, and the number body to story `forms-number-shapes`, which waits on this one (decision 5 of `forms-from-rows.md#open-decisions`). Here the number body stays hand-written in the template, as the rules the word-shape rows name.

Effort is `xhigh` because of the classification and the generator: a generated word grammar that differs from the hand-written one on a string no example holds would pass `engine-diff` unseen, and only the differential test stands against it.

Phase 1 writes no generator. It sorts each structural rule of `src/parse/word.peggy` into shape row, priority, or named function, and its phase report gives the count in each class and the rules in the third. The size of the rest came from that report. If most rules fall to named functions, say so plainly in the report: the story may then land with those rules hand-written in the template, as its design allows.

Keep the hand-written grammar in the tree, under another name, until the last commit: the differential test runs the two parsers side by side. Set the test's exhaustive length from its measured run time, and draw the longer strings from the shape rows themselves so that each shape is reached.

## Definition of Done

- The phase 1 report classifies every structural rule of `word.peggy` as a shape row, a shape row with a priority, or a named function, with the reason for each named function.
- A shape row is a literal in a grammar file, in the shape terms of story `forms-shape-terms`: its parts in order, what each part gives the word's analysis, and its priority where it has one.
- The matcher of the shape terms (`src/parse/word-shape.ts`) reads the shape rows as it reads the reservation rows' `wordShape` templates.
- The rows check fails two shape rows that can match one string when neither states a priority.
- Each rule that stays code is a named function held with its reason, and a row names it.
- The word grammar's word-shape rules are generated from the shape rows and the form tables, and the build fails when it is stale; the number body (`WritingNumberStem`, `SpeechNumberStem`, `PoslessNumberStem` and the rules under them) stays hand-written in the template, named by the rows, for story `forms-number-shapes`.
- A differential test runs the hand-written and the generated parser over every string of the word alphabet up to the length the story sets, and over a sample of longer strings drawn from the shapes, for the start rule and every probe rule, and each string gets the same analysis or the same rejection with the same message.
- The hand-written grammar is deleted in the story's last commit, after the differential test has passed on the final generator.
- `src/parse/word.test.ts` passes with no test changed.
- [Grammar tables](../../meta/grammar-tables.md) states the shape rows, their priorities and the functions that stay.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
