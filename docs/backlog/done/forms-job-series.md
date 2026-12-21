---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-fixed-codes"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-21 from decision 1 of `forms-fixed-codes.md#open-decisions`, answered (b): a code-table member is named by its job, never by the letters the tree spells it with. `forms-fixed-codes` builds it for the ending set, and its **Scope** paragraph names this story as the one for the series and series-ending sets. Why a trade committed to the tree breaks a letter test, and how the ending set was done, are in that story; read its code before starting, and follow its lookup and its typing.

The sets, from `CODE_TABLE` (`src/parse/code-table.ts`): `parser.JOIN_SERIES` and the sets that share its codes (`parser.KIND_SERIES`, `parser.RANK_SERIES`, `parser.STAND_IN_CONSTRUCTIONS`), and `parser.TIME_JOINS` (a series and an ending, whose ending `forms-fixed-codes` already reads as a job). A vowel of a series is also a letter of other sets (answer vowels, tag vowels, stance vowels), so each test of a vowel is read first for which set it tests: that choice is the hardest of the story, and `engine-diff` is its check.

## Definition of Done

- No engine code, grammar row, form table reader or data file reads a member of the series and series-ending sets by the letters the tree spells it with: each names the member's job through a lookup, the field that holds the member is typed so that a test against a bare letter does not compile, and a trade committed to a set's form table changes the spellings and leaves every reading, row key and classification key as it was. Decision 1 of `forms-fixed-codes.md#open-decisions` is built as its User decision says, for these sets.
- A test commits a trade of two members of each set to an in-memory copy of the tables, the way a tree trade does (the traded spelling as the default inventory's), and holds that the doc examples using them read as they read untraded, each with its traded spelling's job.
- Parser messages, morph glosses and the cues of `data/claritish-flows.json` that show a learner a member of these sets spell it with the tree's spelling, not the job.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
