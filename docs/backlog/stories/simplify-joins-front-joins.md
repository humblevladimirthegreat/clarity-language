---
{
  "epic": "simplify-joins.md",
  "after": [
    "simplify-joins-adjective-swap"
  ],
  "related": [
    "simplify-joins-one-join",
    "simplify-joins-endings-arity"
  ],
  "effort": "xhigh",
  "size": 6,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Front joins, as designed in `simplify-joins.md#front-joins`: a join with two or more items goes before them (`zal zazozon zalazun`), with nesting mirrored so groups sit on the right; a standalone join takes `-l-` after its role letter (`dlal` *nothing*); a single-item reading is no longer a join but a modifier word before its head (`/ɡ/` on a noun, `/w/` on an adjective or stance word, `/h/` pinned before a verb), which before a fence takes the whole list (`gul zal zodozel zogozel` *not both*); shared words go before the join as plain `/ɡ/` words, replacing the swap's temporary `gl-` spelling after the join. Per the epic's decisions 5 to 10: a word that attaches leftward after the last item belongs to that item; clause joins stay between their clauses, and their standalone forms take `-l-` too (`xlal.`); a `/ɡ/` join word before another `/ɡ/` word opens a list, otherwise it is the operator; `ua`, `ar`, `er`, `ur` as operators read *every*, *some*, *any*, *another* (`gual zodozel` = every dog). The right-close fence, single-item joins and standalone joins without `-l-` are rejected. Runs right after `simplify-joins-adjective-swap`, with no release between them. Not ready until the user settles the epic's decisions 11 to 20 (restrictors, superlatives, stacked operators, a standalone join with a kind, *everything but X*, `bl-` partner lists, fill-ask blanks, stance joins, shared words that are not `/ɡ/`, the gloss of `-l-`).

**Why `xhigh`:** front joins are a grammar row change with its parser, pages, `unassigned-reserved.md` and `design-decisions.md` edits.

First units, before any grammar edit: the hook audit of decision 5 (a hook with no left-side form goes to the user) and the `find.mjs` count of decision 8 (an `/h/`, `/th/` or `/w/` standalone join with no doc example is dropped).

Pages: `beginner/joins.md`, `beginner/left-bound-adjectives.md`, `intermediate/list-structure.md`, `intermediate/set-joins.md`, `intermediate/rank-joins.md`, `intermediate/universals-domains.md`, `intermediate/verb-and-stance-joins.md`, `intermediate/list-verbs.md`, `intermediate/join-relations.md`, `intermediate/phonotactics.md`, `intermediate/word-reach.md` (the operator row), `advanced/join-limits.md`, `beginner/restrictors.md`, `intermediate/more-occasions.md`, `beginner/comparatives.md`, `intermediate/fill-ask-roles.md`, `intermediate/scope-islands.md`, the level reviews and recipe pages that show a list, the `*.spec.ab` fixtures and the wizard game's content, the cheat sheets' generated join blocks, and every page with a list example. Code: the join rows in `src/grammar/joins/` and the parser code that finds a list's items; `npm run realizer-tables -- --write`; a `reads.classKey` for each new construction. Doc examples are rewritten with `find.mjs --from REV` and its edit flags. `docs/meta/design-decisions.md` (*Left fences* amended, one entry per settled decision) and `docs/meta/unassigned-reserved.md` (the newly rejected spellings) are batched at the story's end.

## Definition of Done

- The hook audit of decision 5 runs before any grammar edit, and a hook with no left-side form goes to the user.
- The `find.mjs` count of decision 8 runs before any grammar edit, and an `/h/`, `/th/` or `/w/` standalone join with no doc example is dropped.
- A join with two or more items goes before them, with nesting mirrored so groups sit on the right.
- A standalone join takes `-l-` after its role letter, clause joins' standalone forms included.
- A single-item reading is a modifier word before its head (`/ɡ/` on a noun, `/w/` on an adjective or stance word, `/h/` pinned before a verb), which before a fence takes the whole list.
- Shared words go before the join as plain `/ɡ/` words, replacing the swap's temporary `gl-` spelling.
- Decisions 5 to 10 hold: a leftward word after the last item belongs to it, clause joins stay between their clauses, a `/ɡ/` join word before another `/ɡ/` word opens a list, and `ua`, `ar`, `er`, `ur` as operators read *every*, *some*, *any*, *another*.
- Each new form parses and reads as its page says, with a `reads.classKey` for each new construction.
- The right-close fence, single-item joins and standalone joins without `-l-` are rejected, and no grammar page teaches a right-close list or a single-item join.
- Doc examples are rewritten with `find.mjs --from REV`.
- `design-decisions.md` (*Left fences* amended, one entry per settled decision) and `unassigned-reserved.md` (the newly rejected spellings) record the changes.
- `npm run engine-diff -- --diff` shows only the decided changes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.

## Open decisions

1. **Units name the first steps.** The body says *First units, before any grammar edit: the hook audit of decision 5 … and the `find.mjs` count of decision 8*, and `simplify-joins.md` decision 5 says *The hook audit is the story's first unit*; the phase-owner runner has no units.
   - (a) *First, before any grammar edit: the hook audit of decision 5 … and the `find.mjs` count of decision 8*.
   - (b) Leave the wording; a phase owner reads *unit* as *step*.

   **Recommendation:** (a) (high). It keeps the order the story asks for without a term the runner no longer has.
