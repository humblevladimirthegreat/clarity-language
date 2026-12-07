---
{
  "status": "todo",
  "epic": "trait-tables.md",
  "priority": null,
  "after": [
    "trait-tables-reach-scale"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
Word-kind traits (`trait-tables.md#word-kind-traits`): `seats` with the reserved complement implied, the remaining allowed / `reserved.X` twins written once, `plural`, allowed endings and `hosts` / `hostedBy` on the word kinds, and one retired-roots list keeping each root's rejection id and message; `expandRows` writes each back into today's rows. Recount the shapes first (metrics §3). Edits `src/grammar/types.ts`, `src/grammar/expand.ts`, `src/grammar/check.ts`, the grammar files whose rows fold (pronouns, sakes, predication, roles, intention, spans, hooks, plurality, knowing, joins, residue, relations, dependents, clause, feelings and others the recount names), and `docs/meta/grammar-tables.md` (*What a row holds*). A row that does not fold stays as written and is listed there.

**Definition of Done:** `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start; `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass; the `expandRows` snapshot test passes; `npm run verify -- --changed` passes; `npm run build` clean.
