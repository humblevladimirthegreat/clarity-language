---
{
  "status": "running",
  "epic": "simplify-numbers.md",
  "priority": 1,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
The role × marker grid, the value-class table and the exception table, `simplify-numbers.md#grid` (audit S1; decision 1). No reading change. `intermediate/number-roles.md` opens with one grid of role frames × markers, and each role section keeps its frame sentence and examples in place of its four-row table; `advanced/special-values.md` gets one value-class table, and its per-role sub-sections under `#special-values`, `#zero-exponent` and `#hyperbole` become example blocks with their headings and anchors kept. The exception table is split by stage (intermediate cells on number-roles, advanced on special-values) so no page links forward; check each new link with `npm run -s lint:forward-links`. `hrawum` / `hruwum` felt effort is listed in the exception table as kept (decision 7). The grammar rows in `src/grammar/numbers/roles.ts` and `special-values.ts` keep their ids; only their anchors and quotes follow the prose.

Pages: `intermediate/number-roles.md`, `advanced/special-values.md`, `src/grammar/numbers/roles.ts`, `src/grammar/numbers/special-values.ts`, and `cheat-sheets/numbers.md` (its per-role rows; outside the audit's page list, no other epic owns it).

**Definition of Done:** `npm run verify -- --changed` passes; `npm run build` clean; no form, row id or reading changed.
