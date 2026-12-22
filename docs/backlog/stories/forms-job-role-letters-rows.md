---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-job-role-letters-words"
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
Split on 2026-12-21 from `forms-job-role-letters`; `forms-job-role-letters-words` says how the split falls and names the code to follow. This story flips what the grammar rows and the keys hold of `form.roleLetter` (`src/grammar/forms/role-letter.ts`), and removes the conversion `forms-job-role-letters-words` left where a word is matched to a row's slot.

A grep on 2026-12-21 found about 600 role letters in rows' slots (`letters: Letter[]` in `src/grammar/types.ts`, as `slots: [{ letters: ["th"], notEndings: ["named"] }]`, where the endings already name their jobs) across 66 files under `src/grammar/`, and 83 classification or id keys that hold one (`overlay:plan:th`, `overlay:join_relation:g`). The keys reach the classification table (`src/interpret/classes.ts`), the solver's fixtures under `src/interpret/fixtures/` (`solve-say.lp`, `solve-acts.lp`, …) and the golden `src/grammar/fixtures/expand-rows.jsonl`. The `letters` of a shape atom or a shape value (`letters: "digit"`) are not role letters, and stay as they are. `forms-fixed-codes` made the same kind of change for the endings: `npm run grammar-rows -- --confirm` for each section whose rows changed only by the flip, the golden by `UPDATE_GOLDEN=1`, and `npm run test-doc-reads -- --write` for the tests it changed.

## Definition of Done

- No grammar row, form table reader or data file reads a member of `form.roleLetter` by the letters the tree spells it with: a row's slot names its roles by job, typed so that a bare letter does not compile, and the conversion `forms-job-role-letters-words` left where a word is matched to a slot is gone.
- Every classification key and id key that held a role letter names the member's job instead, in the rows, the classification table, the solver's translation table and its fixtures, and the classification coverage test passes.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
