---
{
  "status": "todo",
  "epic": "simplify-reference.md",
  "priority": null,
  "after": [
    "simplify-reference-restate"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The binding model of `simplify-reference.md#binding`, with the cells that open decisions 1 to 3 settle (`simplify-reference.md#od-reset`, `#od-fallback`, `#od-windows`): the key / selector / window / fallback table of every pointing word, each reference page's own row stated in one sentence, the one fallback rule, the windows for resume and role pointers at a goodbye and in a quote, and the role-pointer reset retired or given its reason.

Pages: `docs/grammar/beginner/pronouns.md`, `docs/grammar/intermediate/{topic,tag-pronouns,stand-in-vowels,sentence-linkers,resume-sense}.md`. Outside the cluster: `docs/grammar/intermediate/word-reach.md` (its carry section, which `scope-traits.md` restructures: the table and the carry-list additions go there), `docs/grammar/cheat-sheets/word-reach.md` if its carry rows list the slots, `src/parse/discourse-slots.ts` (the new carry rows), the parser and `src/grammar/pronouns/pointers.ts` and `src/grammar/topic.ts` rows for a reset or fallback change, and, batched at the end, `docs/meta/design-decisions.md` (a reset kept with its reason, or a rejection added) and `docs/meta/unassigned-reserved.md` if a use becomes rejected.

**Definition of Done:** the table is on word-reach with a row per mechanism and no row linking forward; each settled decision is on its owning page and in the parser; `npm run -s lint:forward-links` clean; `npm run verify -- --changed` passes; `npm run build` clean.
