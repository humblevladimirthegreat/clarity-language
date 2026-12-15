---
{
  "epic": "trait-tables.md",
  "after": [
    "trait-tables-reach-scale"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
Word-kind traits (`trait-tables.md#word-kind-traits`): `seats` with the reserved complement implied, the remaining allowed / `reserved.X` twins written once, `plural`, allowed endings and `hosts` / `hostedBy` on the word kinds, and one retired-roots list keeping each root's rejection id and message; `expandRows` writes each back into today's rows. Recount the shapes first (metrics §3). Edits `src/grammar/types.ts`, `src/grammar/expand.ts`, `src/grammar/check.ts`, the grammar files whose rows fold (pronouns, sakes, predication, roles, intention, spans, hooks, plurality, knowing, joins, residue, relations, dependents, clause, feelings and others the recount names), and `docs/meta/grammar-tables.md` (*What a row holds*). A row that does not fold stays as written and is listed there.

## Definition of Done

- The shapes are recounted first (metrics §3), and the recount names the files whose rows fold.
- The word kinds carry `seats` (with the reserved complement implied), the remaining allowed / `reserved.X` twins written once, `plural`, allowed endings and `hosts` / `hostedBy`, and `expandRows` writes each back into today's rows.
- One retired-roots list keeps each root's rejection id and message.
- `docs/meta/grammar-tables.md` (*What a row holds*) describes the traits and lists each row that does not fold, which stays as written.
- `npm run engine-diff -- --diff` shows no difference against the record saved at the story's start.
- `npm run grammar-rows -- --check` passes.
- `npm run unassigned-rows -- --check` passes.
- The `expandRows` snapshot test passes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
