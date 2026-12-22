---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-job-role-letters-structure",
    "forms-job-role-letters-rows"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Split on 2026-12-21 from `forms-job-role-letters`; `forms-job-role-letters-words` says how the split falls and names the code to follow. Once that story, `forms-job-role-letters-structure` and `forms-job-role-letters-rows` have flipped every field that holds a member of `form.roleLetter` (`src/grammar/forms/role-letter.ts`), this story flips the gloss leaves, settles what a learner is shown, and proves the trade.

Morph gloss leaves name a word by its role letter (`z`, `th`, `gl`, `bl`, through `spellFront`, [code table](../../meta/grammar-tables.md#code-table)). A gloss shown to a learner spells the role letter through the tables, and a gloss leaf the engines read names its job. The engines that read a gloss include `src/parse/gloss-inverse.ts`, `src/parse/gloss-structure.ts`, the morph gloss files of `src/parse/` (`morph-gloss.ts`, `morph-gloss-labels.ts`, `morph-gloss-tables.ts`, `morph-gloss-blocks.ts`) and the wizard game (`src/game/`, [wizard game](../../meta/wizard-game.md)). The trade test of the endings is `src/forms/ending-trade.test.ts`.

## Definition of Done

- A gloss leaf the engines read names its role by the member's job, and a morph gloss shown to a learner spells the role letter through the tables.
- Parser messages, morph glosses and the cues of `data/claritish-flows.json` that show a learner a member of `form.roleLetter` spell it with the tree's spelling, not the job.
- A test commits the trade of `subject` and `object` of `form.roleLetter` to an in-memory copy of the tables, the way a tree trade does (the traded spelling as the default inventory's), and holds that the doc examples using them read as they read untraded, each with its traded spelling's job, and that every row key and classification key is as it was.
- Decision 1 of `forms-fixed-codes.md#open-decisions` is built as its User decision says, for `form.roleLetter`, and the code table section of `grammar-tables.md` says that the set is read by job, with its lookups and the trade test.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
