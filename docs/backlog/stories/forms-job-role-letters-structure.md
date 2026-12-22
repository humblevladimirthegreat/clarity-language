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
Split on 2026-12-21 from `forms-job-role-letters`; `forms-job-role-letters-words` says how the split falls and names the code to follow. This story flips the fields of the parse tree, other than a word's role, that hold a member of `form.roleLetter` (`src/grammar/forms/role-letter.ts`).

A grep on 2026-12-21, tests left out, found: the unit kinds of `src/parse/types.ts` (`{ kind: "h"; unit: HUnit }`), tested about 70 times as `unit.kind === "h"` in `src/parse/` (`resolve-pointers.ts`, `verbless.ts`, …); a join's fence level (`level: "z" | "d" | "b"` of its `coord`), tested about 20 times (`src/lint/word-order.ts`, …); and about 20 tests of smaller fields (`seam`, `at`, `slot`, `prevPos`, `prefix`). A unit kind that is not a role letter (`np`) stays as it is.

## Definition of Done

- No engine code reads a parse-tree unit's kind, a join's fence level, or any other field of the parse tree that holds a member of `form.roleLetter` by the letters the tree spells it with: each such field is typed as the member's job, through the lookup `forms-job-role-letters-words` built, so that a test against a bare letter does not compile.
- A parser message, morph gloss, inspect card or structure highlight that showed such a field's letter before the change shows the same spelling after it, spelled through the lookup.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
