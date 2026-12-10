---
{
  "epic": "simplify-joins.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The join mechanics restated once, with no reading change: `simplify-joins.md#one-join`. One grouping rule (a join takes every item back to the last fence, a closed fence counts as one item, groups sit on the left), the two letter traits (role-filling `z d b v` against stacking `ɡ h th`, and head side), the two SHARED rules with their three named exceptions, the one `/w/`-before-a-join slot (`wubam`, `wohevem`), and join-limits' Constraints turned into a trait legend plus the list of irreducible exceptions. The joins#right-close sentence "back to the last word of another role" is brought in line with the `/h/` / `/th/` transparency join-limits states. Scope statements cite `scope-traits.md`'s glossary in the intermediate `word-reach.md`; each trait value is stated on the first page that teaches a letter with it, and new learner-facing trait names go in `docs/grammar/terminology.md`.

Pages: `beginner/joins.md`, `intermediate/list-structure.md`, `intermediate/verb-and-stance-joins.md`, `advanced/join-limits.md`, and `docs/grammar/terminology.md` (outside the cluster) for the trait names. No row in `src/grammar/joins/` changes; if one must (a summary or gloss string), note that it changes what the realizer is handed and run `npm run realizer-tables -- --write`.

Before writing SHARED rule (ii), check with one `reading.mjs` batch that a single-item `ua` + SHARED kind reads *everything but X, of kind K*; if not, it joins the exception list.

## Definition of Done

- One grouping rule is stated (a join takes every item back to the last fence, a closed fence counts as one item, groups sit on the left).
- The two letter traits (role-filling `z d b v` against stacking `ɡ h th`, and head side) are stated, each value on the first page that teaches a letter with it, and new learner-facing trait names are in `terminology.md`.
- One `reading.mjs` batch checks that a single-item `ua` + SHARED kind reads *everything but X, of kind K* before SHARED rule (ii) is written; if not, it joins the exception list.
- The two SHARED rules are stated with their three named exceptions.
- The one `/w/`-before-a-join slot (`wubam`, `wohevem`) is stated once.
- Join-limits' Constraints are a trait legend plus the list of irreducible exceptions.
- The `joins#right-close` sentence "back to the last word of another role" agrees with the `/h/` / `/th/` transparency join-limits states.
- Scope statements cite the glossary in `word-reach.md`.
- The restated sections cite one rule each, and no page restates them.
- No row in `src/grammar/joins/` changes, or `npm run realizer-tables -- --write` is run for one that must.
- `npm run -s lint:forward-links` passes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
