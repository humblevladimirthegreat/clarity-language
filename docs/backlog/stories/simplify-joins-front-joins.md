---
{
  "status": "todo",
  "epic": "simplify-joins.md",
  "priority": null,
  "after": [],
  "related": [
    "simplify-joins-one-join",
    "simplify-joins-endings-arity"
  ],
  "size": 6,
  "defer_until": null
}
---
Front joins, as designed in `simplify-joins.md#front-joins`: a join with two or more items goes before them (`zal zazozon zalazun`), with nesting mirrored so groups sit on the right; a standalone join takes `-l-` after its role letter (`dlal` *nothing*); a single-item reading is no longer a join but a modifier word before its head (`/ɡ/` on a noun, `/w/` on an adjective or stance word, `/h/` pinned before a verb), which before a fence takes the whole list (`gul zal zodozel zogozel` *not both*); shared words go before the join. The right-close fence, single-item joins and standalone joins without `-l-` are rejected. Not ready until the user settles the epic's decisions 5 to 10 and the planned `/ɡ/` swap (TODO.md: plain `/ɡ/` before the noun, `gl-` after) has a story for this one to wait on in `after`; decision 10 sets its order against stories 1 and 2.

Pages: `beginner/joins.md`, `beginner/left-bound-adjectives.md`, `intermediate/list-structure.md`, `intermediate/set-joins.md`, `intermediate/rank-joins.md`, `intermediate/universals-domains.md`, `intermediate/verb-and-stance-joins.md`, `intermediate/list-verbs.md`, `intermediate/join-relations.md`, `intermediate/phonotactics.md`, `intermediate/word-reach.md` (the operator row), `advanced/join-limits.md`, the cheat sheets' generated join blocks, and every page with a list example. Code: the join rows in `src/grammar/joins/` and the parser code that finds a list's items; `npm run realizer-tables -- --write`; a `reads.classKey` for each new construction. Doc examples are rewritten with `find.mjs --from REV` and its edit flags. `docs/meta/design-decisions.md` (*Left fences* amended, one entry per settled decision) and `docs/meta/unassigned-reserved.md` (the newly rejected spellings) are batched at the story's end.

**Definition of Done:** each new form parses and reads as its page says, and each old form is rejected or re-read as decided; no grammar page teaches a right-close list or a single-item join; `npm run engine-diff -- --diff` shows only the decided changes; `npm run verify -- --changed` passes; `npm run build` clean.
