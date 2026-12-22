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
Written on 2026-12-21 from decision 1 of `forms-fixed-codes.md#open-decisions`, answered (b): a code-table member is named by its job, never by the letters the tree spells it with. `forms-fixed-codes` builds it for the ending set, and its **Scope** paragraph names this story as the one for the closed words, overlay senses, pronoun roots and hooks. Why a trade committed to the tree breaks a letter test, and how the ending set was done, are in that story; read its code before starting, and follow its lookup and its typing.

The sets, from `CODE_TABLE` (`src/parse/code-table.ts`): the whole words `closed.turn`, `closed.stance` and `closed.polar`; the overlay sense sets and `parser.LIVE_CHANNELS` / `parser.MEMORY_CHANNELS` (which share the codes of `overlay.evidential`); `closed.pronoun` (a root and an ending, whose ending `forms-fixed-codes` already reads as a job); and the hooks `closed.discourseHook`, `closed.pointBackHook`, `parser.HOOK_EXTRA_NOUN` with the sets that share its codes, and `parser.RANGE_MEMBER_CONSTRUCTIONS`.

## Definition of Done

- No engine code, grammar row, form table reader or data file reads a member of the closed-word, overlay-sense, pronoun and hook sets by the letters the tree spells it with: each names the member's job through a lookup, the field that holds the member is typed so that a test against a bare letter does not compile, and a trade committed to a set's form table changes the spellings and leaves every reading, row key and classification key as it was. Decision 1 of `forms-fixed-codes.md#open-decisions` is built as its User decision says, for these sets.
- A test commits a trade of two members of each set to an in-memory copy of the tables, the way a tree trade does (the traded spelling as the default inventory's), and holds that the doc examples using them read as they read untraded, each with its traded spelling's job.
- Parser messages, morph glosses and the cues of `data/claritish-flows.json` that show a learner a member of these sets spell it with the tree's spelling, not the job.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
