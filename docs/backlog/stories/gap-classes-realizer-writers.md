---
{
  "epic": "engine-gap-classes.md",
  "after": [
    "gap-classes-context-variants"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Gives every realizer rule one set of writers for hosted content (a clause, a cite span, an opaque span), and places a sentence-holding verb's sentence by the order tables, as `engine-gap-classes.md#realizer-writers` designs it.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`rulings-close-tables-refactor`, phase 4): the realizer has no rule for a zone channel's hosted clause (`gap noRule hookJob:zone`; `zoneGloss`, `src/realize/details.ts`, runs at the frame stage with no `ClauseWriter`), so `contrary-to.md#channel-zone` gives `zazozon vowurol uom theyom blarl zalazun vezuvel.` inline and not as an example block; with the rule, the page can show the block.
- 2026-12-17 (`speech-act-verb-rows`, phase 3): the realizer writes the person told before a speech-act verb that holds its sentence only in statement order (`holdsSentence`, `src/realize/claim.ts`, about line 315); in a question's verb-second order the `before` position comes after the verb (`VERB_FIRST_ORDER`, `src/realize/body-order.ts`), so *does Azozon state to Alazun that …* is the gap `noRule` (*a stand-in word that does not end the body*), where the parser reads `yel zazozon balazun varn zalazun vehohel.`
- 2026-12-17 (`rulings-hooks-and-joins`, phase 5): the realizer has no rule for a cite as a `bl-` word's body (`npm run realize -- view 'zazozon vowurol hewem bl[zalazun vezuvel].'`: `gap:noRule unit:writingSpan`), though it writes an opaque span there (`hewem bl<koala>`, `gorel bl@<Sam>`); no doc example holds the form.

## Definition of Done

- The frame slots and the claim writer carry one set of writers, as `engine-gap-classes.md#realizer-writers` says, and no frame realizer takes `ClauseWriter` as an optional argument.
- `npm run realize -- view 'zazozon vowurol uom theyom blarl zalazun vezuvel.'` realizes (`gap noRule hookJob:zone` today), and `contrary-to.md#channel-zone` shows the sentence as an example block.
- `npm run realize -- view 'zazozon vowurol hewem bl[zalazun vezuvel].'` realizes (`gap:noRule unit:writingSpan` today).
- `npm run realize -- view 'yel zazozon balazun varn zalazun vehohel.'` realizes in question order (`noRule`, *a stand-in word that does not end the body*, today).
- `npm run round-trip -- --variants --all-gaps` lists no `noRule` for nested content: *a clause term with a binder, a verb, a frame or a link*, *a clause join with words of the outer claim*, *an unspecified clause of series …*, *a linker link*, *hookJob:span with no hosted phrase* or *a stand-in word that does not end the body* (27 variant trips on 2026-12-17, the nested-content cause of `idea-rulings.md#realizer-causes`).
- `npm run round-trip -- --lower` and `npm run round-trip -- --variants --lower` record the lower counts, and `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass.
- `npm run build` passes.
- `npm run verify -- --changed` passes.
