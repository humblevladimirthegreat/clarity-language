---
{
  "epic": "design-search.md",
  "after": [
    "forms-inventories"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
The cost report, as designed in `design-search.md#cost`: the terms, their fixed order, and `npm run design-search -- --cost` for the whole language, a family, and a candidate against its base.

Start from the counter in the idea folder `grammar-simplification/` (`count-rows.ts`, and the audit `metrics.md` for what each count means): move it with `git mv` into the new script's library and extend it, never write a second counter. The exceptions term reads what `npm run grammar-exceptions` already lists, so the two cannot disagree. A candidate here is an inventory (`forms-from-rows.md#inventories`) and, where it has one, a row change; score both the same way.

Frequency lands in story `design-search-frequency`. Until then speaker cost counts each construction once, and the report says so in its first line. The terms are compared in order and never summed: write no weight, and no single score.

## Definition of Done

- `npm run design-search -- --cost` prints each term of `design-search.md#cost` for the whole language and per family, the four ranked terms in their order and the two reported terms apart.
- Given a candidate, it prints each term before and after, and says whether the candidate is an improvement or a trade by the rule of `design-search.md#cost`.
- The exceptions term equals what `npm run grammar-exceptions` lists, plus the trait differences and unpredicted cells the design names, and a test holds the first part to that list.
- A set row that writes out a paradigm counts once under rules.
- A family whose dimensions no row or inventory states is listed as *not searchable*, with its cells counted under rules and inventory only.
- The counter is moved out of the idea folder with `git mv`, and the audit `metrics.md` names its new path.
- No weight and no summed score appears in the code or the output.
- A new engine page, `docs/meta/design-search.md`, states the terms, their order, and what an improvement and a trade are, and `AGENTS.md` has its row and the command's.
- `npm run verify -- --changed` passes.
