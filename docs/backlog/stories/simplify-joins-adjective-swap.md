---
{
  "status": "todo",
  "epic": "simplify-joins.md",
  "priority": null,
  "after": [
    "simplify-joins-endings-arity",
    "simplify-clause-words-attachment"
  ],
  "related": [
    "simplify-joins-front-joins"
  ],
  "size": 4,
  "defer_until": null
}
---
The `/ɡ/` swap, as designed in `simplify-joins.md#adjective-swap`: a plain `/ɡ/` word describes the noun after it (`gonumul zodozel` = an angry dog) and a `gl-` word the noun before it (`zodozel glonumul`), so `l` after a role letter always binds left, as in `bl-`. Word order changes; no reading does. The verbless predicate stays the last plain `/ɡ/` word (`zazozon gamahum.`); a word that describes a list after its join is spelled `gl-` (`zodozel zogozel zal glamahum`) until `simplify-joins-front-joins` moves it before the join. The attachment table from `simplify-clause-words-attachment` and story 1's head-side trait are updated to the new sides. The front-joins story runs right after this one; no release between them.

First unit: the `find.mjs` survey the epic names, before any grammar edit; a construction whose new form the epic's rules don't predict goes to the user.

Pages: `beginner/clause.md`, `beginner/left-bound-adjectives.md` (retitled for `gl-` after the noun; check `npm run page-refs` before changing its heading id), `beginner/predication.md`, `beginner/comparatives.md`, `intermediate/list-structure.md`, `intermediate/rank-joins.md`, `intermediate/universals-domains.md`, `intermediate/phonotactics.md`, the cheat sheets, and every page with a `/ɡ/` example. Code: the rows in `src/grammar/clause/core.ts`, `src/grammar/predication/core.ts` and the SHARED rows in `src/grammar/joins/`, with the parser code that attaches a `/ɡ/` word; `npm run realizer-tables -- --write`. Doc examples, Claritish, the wizard game's content and `*.spec.ab` files are rewritten with `find.mjs --from REV` and its edit flags. `docs/meta/design-decisions.md` gets one new entry and D-33 restated, at the story's end.

**Definition of Done:** every rewritten example parses with the reading it had before; a plain `/ɡ/` word before its noun and a `gl-` word after it read as the epic says, and the old orders are rejected or re-read as it says; `npm run engine-diff -- --diff` shows no reading change; `npm run verify -- --changed` passes; `npm run build` clean.
