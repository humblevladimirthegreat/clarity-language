---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-fixed-codes"
  ],
  "related": [],
  "effort": "high",
  "size": 5,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-21 from decision 1 of `forms-fixed-codes.md#open-decisions`, answered (b): a code-table member is named by its job, never by the letters the tree spells it with. `forms-fixed-codes` builds it for the ending set, and its **Scope** paragraph names this story as the one for the role letters. Why a trade committed to the tree breaks a letter test, and how the ending set was done, are in that story; read its code before starting, and follow its lookup and its typing.

The set is `form.roleLetter` (`src/grammar/forms/`), read by `CODE_TABLE` (`src/parse/code-table.ts`) as the part `roleLetter`. A role letter is tested across the parser, the reader and the realizer, and morph gloss leaves name a word by it (`z`, `th`, `gl`, `bl`, through `spellFront`, [code table](../../meta/grammar-tables.md#code-table)): a gloss shown to a learner spells the role letter through the tables, and a gloss leaf the engines read names its job.

## Definition of Done

- No engine code, grammar row, form table reader or data file reads a member of `form.roleLetter` by the letters the tree spells it with: each names the member's job through a lookup, the field that holds the member is typed so that a test against a bare letter does not compile, and a trade committed to a set's form table changes the spellings and leaves every reading, row key and classification key as it was. Decision 1 of `forms-fixed-codes.md#open-decisions` is built as its User decision says, for these sets.
- A test commits a trade of two members of each set to an in-memory copy of the tables, the way a tree trade does (the traded spelling as the default inventory's), and holds that the doc examples using them read as they read untraded, each with its traded spelling's job.
- Parser messages, morph glosses and the cues of `data/claritish-flows.json` that show a learner a member of these sets spell it with the tree's spelling, not the job.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
