---
{
  "epic": "simplify-joins.md",
  "after": [
    "simplify-joins-endings-arity",
    "simplify-clause-words-attachment"
  ],
  "related": [
    "simplify-joins-front-joins"
  ],
  "effort": "xhigh",
  "model": "opus",
  "size": 4,
  "defer_until": null,
  "cloud": true
}
---
The `/ɡ/` swap, as designed in `simplify-joins.md#adjective-swap`: a plain `/ɡ/` word describes the noun after it (`gonumul zodozel` = an angry dog) and a `gl-` word the noun before it (`zodozel glonumul`), so `l` after a role letter always binds left, as in `bl-`. Word order changes; no reading does. The verbless predicate stays the last plain `/ɡ/` word (`zazozon gamahum.`); a word that describes a list after its join is spelled `gl-` (`zodozel zogozel zal glamahum`) until `simplify-joins-front-joins` moves it before the join. The attachment table from `simplify-clause-words-attachment` and story 1's head-side trait are updated to the new sides. The front-joins story runs right after this one; no release between them.

**Why `xhigh`:** the `/ɡ/` swap is a grammar row change with its parser, pages and `design-decisions.md` edits.

First unit: the `find.mjs` survey the epic names, before any grammar edit; a construction whose new form the epic's rules don't predict goes to the user.

Pages: `beginner/clause.md`, `beginner/left-bound-adjectives.md` (retitled for `gl-` after the noun; check `npm run page-refs` before changing its heading id), `beginner/predication.md`, `beginner/comparatives.md`, `intermediate/list-structure.md`, `intermediate/rank-joins.md`, `intermediate/universals-domains.md`, `intermediate/phonotactics.md`, the cheat sheets, and every page with a `/ɡ/` example. Code: the rows in `src/grammar/clause/core.ts`, `src/grammar/predication/core.ts` and the SHARED rows in `src/grammar/joins/`, with the parser code that attaches a `/ɡ/` word; `npm run realizer-tables -- --write`. Doc examples, Claritish, the wizard game's content and `*.spec.ab` files are rewritten with `find.mjs --from REV` and its edit flags. `docs/meta/design-decisions.md` gets one new entry and D-33 restated, at the story's end.

## Definition of Done

- The `find.mjs` survey the epic names runs before any grammar edit, and a construction whose new form the epic's rules don't predict goes to the user.
- A plain `/ɡ/` word describes the noun after it and a `gl-` word the noun before it, as the epic says, and the old orders are rejected or re-read as it says.
- The verbless predicate stays the last plain `/ɡ/` word, and a word that describes a list after its join is spelled `gl-`.
- The attachment table and story 1's head-side trait show the new sides.
- `left-bound-adjectives.md` is retitled for `gl-` after the noun.
- Doc examples, Claritish, the wizard game's content and `*.spec.ab` files are rewritten with `find.mjs --from REV`, and every rewritten example parses with the reading it had before.
- `design-decisions.md` has one new entry and D-33 restated.
- `npm run engine-diff -- --diff` shows no reading change.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.

## Open decisions

1. **A unit names the survey.** The body says *First unit: the `find.mjs` survey the epic names, before any grammar edit*, and `simplify-joins.md#adjective-swap` says *First unit: a survey*; the phase-owner runner has no units.
   - (a) *First, before any grammar edit: the `find.mjs` survey the epic names*, in the story; the epic's heading read the same way.
   - (b) Leave the wording; a phase owner reads *unit* as *step*.

   **Class:** autonomous, Writing.
   **Recommendation (high):** (a). It keeps the order the story asks for without a term the runner no longer has.
