---
{
  "status": "planned",
  "epic": "scope-traits.md",
  "priority": 2,
  "after": [
    "scope-traits-glossary"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Add `traits` to `FamilyRow` and `MemberRow` (`scope-traits.md#row-fields`), fill them on every family and member row, and add the test that each agrees with today's `seat`, `order`, `remark`, `asks`, `escapes.holder` and `carries`, plus a row check that refuses a family row with no traits. Then the badge renderer: a plain-words rendering of a row's traits beside the machine badge in `src/grammar/render.ts`, with stage-checked links to the glossary values, trialed under two or three headings (for example contrary-to's *Contrary to a stance*, an evidentiality heading, a joins heading). Document the field in `docs/meta/grammar-tables.md` and `docs/meta/interpreter.md`.

Files: `src/grammar/types.ts`, the family rows under `src/grammar/`, `src/grammar/render.ts`, the row checks and their tests, `scripts/lint-forward-links*` if the badge links need a rule, the two or three trial pages, `docs/meta/grammar-tables.md`, `docs/meta/interpreter.md`.

**Definition of Done:** every family row states its traits and the agreement test passes; `npm run grammar-rows -- --check` passes; `npm run engine-diff -- --diff` shows no difference; the trial badges render in `npm run build`; `npm run verify -- --changed` passes.
