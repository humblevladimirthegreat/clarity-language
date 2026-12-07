---
{
  "status": "todo",
  "epic": "simplify-reference.md",
  "priority": null,
  "after": [
    "simplify-reference-binding"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The tag, pseudonym and group changes of `simplify-reference.md#groups`, each as its open decision settles it (`simplify-reference.md#od-zwalx`, `#od-pseudonym`, `#od-drop`, `#od-apiece`): `zwalx` as a placeholder group or a rewritten rejection note; pseudonym `-n` assigned like `-l` (retiring D-70, D-74 and the pair-on-`-n` table) or labelled as an exception; the inner-subject drop after `dorl` / `durl` restated as one control rule, dropped or widened; the counted-object apiece default kept with its reason or left open. A decision settled as *keep* is a restatement only.

Pages: `docs/grammar/intermediate/{tag-pronouns,stand-in-vowels,collectives}.md`, `docs/grammar/beginner/dependents.md`; rows in `src/grammar/pronouns/tags.ts`, `src/grammar/plurality.ts` and `src/grammar/dependents/`; the parser checks behind `tagPlural`, `tagNameHeld` and `tagPairMixed`; the interpreter or solver rows for the counted-object reading if it changes. Batched at the end: `docs/meta/design-decisions.md` (D-70, D-74 retired or amended) and `docs/meta/unassigned-reserved.md` for any spelling newly accepted or rejected.

**Definition of Done:** each decision's reading is on its page, in the rows and in the parser, with examples that parse; `npm run verify -- --changed` passes; `npm run build` clean.
