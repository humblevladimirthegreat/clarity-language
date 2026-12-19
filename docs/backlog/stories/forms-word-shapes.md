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
  "size": 5,
  "defer_until": null
}
---
The second stage of the word grammar, as designed in `forms-from-rows.md#word-shapes` (decision 1 of `forms-from-rows.md#open-decisions`): the rules that combine parts are stated as shape rows, so a new shape of word is a row change.

Split on 2026-12-19 at the user's word, after phase 1: the shape terms and the `wordShape` templates moved to story `forms-shape-terms`, which this story waits on; the differential harness to story `forms-word-diff`; the generator to stories `forms-word-gen-compounds` and `forms-word-gen-words`; and the number body to story `forms-number-shapes` (decision 5 of `forms-from-rows.md#open-decisions`). This story writes the rows of the 35 word-shape rules and their functions, and checks them against the hand-written grammar, which nothing generates from them yet.

Effort is `xhigh` because a wrong row passes every check until a generator reads it, so the rows check against today's grammar is the only early defence.

Phase 1 wrote no generator. It sorted each structural rule of `src/parse/word.peggy` into shape row, priority, or named function, and its report gave the count in each class and the rules in the third.

## Definition of Done

- The phase 1 report classifies every structural rule of `word.peggy` as a shape row, a shape row with a priority, or a named function, with the reason for each named function.
- A shape row is a literal in a grammar file, in the shape terms of story `forms-shape-terms`: its parts in order, what each part gives the word's analysis, and its priority where it has one; the 35 word-shape rules each have their rows, and the number body is named by them as the three parts `WritingNumberStem`, `SpeechNumberStem` and `PoslessNumberStem`.
- The matcher of the shape terms (`src/parse/word-shape.ts`) reads the shape rows as it reads the reservation rows' `wordShape` templates.
- The rows check fails two shape rows that can match one string when neither states a priority.
- Each rule that stays code is a named function held with its reason, and a row names it.
- A check lays the rows over the hand-written grammar: each string drawn from a row parses with that row's family, and each string of the differential corpus the grammar accepts as a word shape is matched by a row of its family.
- [Grammar tables](../../meta/grammar-tables.md) states the shape rows, their priorities and the functions that stay.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
