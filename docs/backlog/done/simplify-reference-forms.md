---
{
  "epic": "simplify-reference.md",
  "after": [
    "simplify-reference-binding"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
The tag, pseudonym and group changes of `simplify-reference.md#groups`, as decided (`simplify-reference.md#od-zwalx`, `#od-pseudonym`, `#od-drop`, `#od-apiece`): decision 4 (a), `zwalx` accepted as *some new ones, call them A*; decision 5 (a), pseudonym `-n` assigned like `-l` (`zeyel zwan` introduces, bare `zwan` / `zwaon` only recall), retiring D-70, D-74 and the pair-on-`-n` table; decision 6 (b), the inner-subject drop after `dorl` / `durl` restated as one control rule (*an instruction stand-in's dropped subject is the one told*), same three conditions, no reading change; decision 7 (a), a counted object with a set subject and no verb `-x` leaves apiece or total open, verb `-x` keeps the total of one shared act, and apiece is taught as a per-member count, `hrubal` + `bl-` the member's kind (`hrubal bleyel`, *per person*), placed where the reading order allows since no stage page teaches `hrubal` yet. The solver's member rule (`Translator.members`, `src/interpret/translate.ts`) gets a guard so a counted object with a plain verb no longer yields per-member claims, and the four apiece examples (collectives.md and review-intermediate.md's Pick one) are rewritten.

Pages: `docs/grammar/intermediate/{tag-pronouns,stand-in-vowels,collectives}.md`, `docs/grammar/beginner/dependents.md`; rows in `src/grammar/pronouns/tags.ts`, `src/grammar/plurality.ts` and `src/grammar/dependents/`; the parser checks behind `tagPlural`, `tagNameHeld` and `tagPairMixed`; `src/interpret/translate.ts` (and the `src/realize/` file that renders a changed key) for the counted-object reading; `docs/grammar/intermediate/review-intermediate.md` for its Pick one. Batched at the end: `docs/meta/design-decisions.md` (D-70, D-74 retired or amended) and `docs/meta/unassigned-reserved.md` for any spelling newly accepted or rejected.

## Definition of Done

- Decision 4 (a): `zwalx` is accepted as *some new ones, call them A*.
- Decision 5 (a): pseudonym `-n` is assigned like `-l` (`zeyel zwan` introduces, bare `zwan` / `zwaon` only recall), and D-70, D-74 and the pair-on-`-n` table are retired.
- Decision 6 (b): the inner-subject drop after `dorl` / `durl` is one control rule (*an instruction stand-in's dropped subject is the one told*), same three conditions, no reading change.
- Decision 7 (a): a counted object with a set subject and no verb `-x` leaves apiece or total open, verb `-x` keeps the total of one shared act, and apiece is taught as `hrubal` + `bl-` the member's kind, where the reading order allows.
- `Translator.members` (`src/interpret/translate.ts`) no longer yields per-member claims for a counted object with a plain verb.
- The four apiece examples (collectives.md and review-intermediate.md's Pick one) are rewritten.
- Each decision's reading is on its page, in the rows and in the parser, with examples that parse.
- `design-decisions.md` (D-70, D-74) and `unassigned-reserved.md` record the changes.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
