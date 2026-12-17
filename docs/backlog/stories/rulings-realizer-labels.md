---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-realizer-doc-residue",
    "forms-by-id"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Makes the realizer take each number leaf and each titled phrase's labels from the glosser's label functions, so it writes every shape the glosser labels and only glosses `spell` inverts: the first cause of `idea-rulings.md#realizer-causes`, about 119 failed variant trips on 2026-12-17.

**Why `fable`:** it takes over work of the four `rulings-realizer-variants-*` stories, which run on `fable`, and a label that reads back as another value passes the gloss checks unseen.

**Design authority:** *none*. No form or reading changes: the realizer writes the labels the glosser already writes, and the round trip checks each.

## The work

**Today.** The realizer writes number leaves from tables of its own (`leafOf`, `onR`, `numOfBody` and `numberDetailLeaf` in `src/realize/numbers.ts`; `stanceLabel` and `numberStanceGloss` in `src/realize/frames-number.ts`). It writes the extra-noun hooks of a titled phrase from its own `EXTRA_NOUN` labels (`src/realize/details.ts`: `through.named`, `taking-turns.named`, …). The glosser has its own labels for both (`src/parse/morph-gloss-labels.ts`, `src/parse/gloss-leaf-number-label.ts`). A shape the glosser labels and the realizer's table lacks is `gap:noRule`. A titled phrase the two write differently does not spell. Reproductions (`npm run realize -- view '<text>'`):

- `zalazun thruedol vudurul.` gives `gap:noRule` (*a stance number _-2*); the glosser writes `th-negative-label-2`.
- `zalazun dobewom grubal varuyol.` gives `gap:noRule` (*a negative number on a noun*), though the realizer's own comment calls it a fraction (`measures-and-percent.md#fractions`); the glosser writes `g-minus-one`.
- `zuvayal aon zazozon vowurol.` gives `gap:noSpell` on `z-family | taking-turns.named | z-Azozon`; the glosser writes `NAME[z-family | taking-turns | z-Azozon]`.
- `zan gedozel gedozem.` gives `gap:noSpell` on `NAME[z-and | g-dodo] | g-obsolescence`.

**The change.** The realizer builds the leaf for a number word, and the labels of a titled phrase, by calling the glosser's label functions with the fields the meaning view holds: the number's marker, digit groups, exponent and ending; the hook's series and ending; whether the phrase is titled. Its own tables for these go. A field the view lacks is a `missingValue` gap, fixed in the reader with its `interpreter.md` sentence. `spell` inverts every titled phrase the glosser writes, a titled join name included.

## Definition of Done

- The realizer writes each number leaf and each titled phrase's labels through the glosser's label functions, and `src/realize/` holds no table of its own from a number's fields or a hook's series to an English label.
- A test over the number words and titled phrases of the doc corpus checks that the realizer's gloss for each equals the glosser's.
- `npm run realize -- view` on each reproduction above trips `ok`.
- `npm run round-trip -- --variants --all-gaps` lists no `noRule` whose reason names a number shape (*a negative number*, *a stance number*, *a number on -r*, *a digitless number*, *a number with a hosted word*), and no `noSpell` on a `.named` label or a titled join name.
- `docs/meta/realizer.md` says where a leaf's label comes from.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story names (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --lower` and `npm run round-trip -- --variants --lower` record the lower counts, and `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass, each key that moved named in the handoff.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
