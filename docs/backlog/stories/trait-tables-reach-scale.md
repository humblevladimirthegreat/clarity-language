---
{
  "status": "todo",
  "epic": "trait-tables.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
One reach scale (`trait-tables.md#reach-scale`): the scale's const and type beside the trait types `scope-traits-row-fields` added, total maps from `FrameReach` and from `SCOPES` onto it, and `ConstructionRow.reach` renamed `dependsOn` across its rows, `check.ts`, the registry readers and `render.ts`. Also sets up the `expandRows` snapshot test that every later story of the epic uses (`trait-tables.md` *Checks for every story*). Edits `src/grammar/types.ts`, `src/parse/scope.ts`, the grammar files with a row `reach`, `src/grammar/check.ts`, `src/grammar/render.ts`, `docs/meta/grammar-tables.md` (*What a row holds*, *Positions and scopes*). The renamed field makes the generated blocks of the pages these rows cite stale: the conductor refreshes them at the merge.

**Definition of Done:** `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start; `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass; the `expandRows` snapshot test passes; `npm run verify -- --changed` passes; `npm run build` clean after the block refresh.
