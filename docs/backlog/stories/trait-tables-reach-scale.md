---
{
  "epic": "trait-tables.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "model": "opus",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
One reach scale (`trait-tables.md#reach-scale`): the scale exists already as `TRAIT_REACHES` (type `TraitReach`) in `src/grammar/traits.ts`; this story adds total maps from `FrameReach` and from `SCOPES` onto it, beside it, and `ConstructionRow.reach` renamed `dependsOn` across its rows, `check.ts`, the registry readers and `render.ts`. Also sets up the `expandRows` snapshot test that every later story of the epic uses (`trait-tables.md` *Checks for every story*). Edits `src/grammar/traits.ts`, `src/grammar/types.ts`, `src/parse/scope.ts`, the grammar files with a row `reach`, `src/grammar/check.ts`, `src/grammar/render.ts`, `docs/meta/grammar-tables.md` (*What a row holds*, *Positions and scopes*). The renamed field makes the generated blocks of the pages these rows cite stale: the phase owner refreshes them with their `--write` before the phase's full verify, committed alone (decision 1).

**Why `xhigh`:** the total maps from `FrameReach` and `SCOPES` onto one reach scale are a reach and scope rule across families.

## Definition of Done

- Total maps from `FrameReach` and from `SCOPES` onto the reach scale (`TRAIT_REACHES`) sit beside it in `src/grammar/traits.ts`.
- `ConstructionRow.reach` is renamed `dependsOn` across its rows, `check.ts`, the registry readers and `render.ts`.
- The `expandRows` snapshot test that every later story of the epic uses is set up, and passes.
- `docs/meta/grammar-tables.md` (*What a row holds*, *Positions and scopes*) names the scale and `dependsOn`.
- `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start.
- `npm run grammar-rows -- --check` passes.
- `npm run unassigned-rows -- --check` passes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean after the generated blocks are refreshed.
- Decision 1 is built as its User decision says.

## Open decisions

1. **Who refreshes the stale blocks.** The body says *the renamed field makes the generated blocks of the pages these rows cite stale: the conductor refreshes them at the merge*. The phase-owner runner has no conductor.
   - (a) The phase owner refreshes them with their `--write` before the phase's full `verify`, committed alone.
   - (b) Leave them to the runner's merge.

   **Class:** autonomous, Pages and tools in line.
   **Recommendation (high):** (a). `conducting.md` already has the owner run a generated block's `--write` once its inputs change, and the runner does not regenerate blocks.

   **User decision (2026-12-17):** (a). `conducting.md` already has the owner run a generated block's `--write` once its inputs change, and the runner does not regenerate blocks.
