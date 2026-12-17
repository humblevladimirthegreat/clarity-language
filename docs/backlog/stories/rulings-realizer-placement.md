---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-realizer-labels"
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
Makes the realizer place an extra-noun hook in each shape its row allows, and place every word where the parser attaches it to what the reading says, checking each placement by reading the line back: the third cause of `idea-rulings.md#realizer-causes`, about 67 failed variant trips on 2026-12-17.

**Why `fable`:** it takes over work of the four `rulings-realizer-variants-*` stories, which run on `fable`, and a row whose preferred place reads back otherwise is a ruling on that row.

**Design authority:** the canonical places the rows' `prefer` and `preferSlot` name, only where a preferred place reads back as another reading; each such row is ruled by `idea-rulings.md#how-a-ruling-lands`. No form is accepted or rejected.

## The work

**Today.**

- `extraNounDetail` (`src/realize/details-place.ts`) writes an extra-noun hook only after a host part. These hook shapes are `gap:noRule`, 44 variant trips:
  - a phrase that opens with a hook (`aon blabowum`): *a titled extra-noun hook with nothing before it*;
  - a hook before the first end of a range (`zazozon ael bl_9 oel bl_17 vowurol.`): *an extra-noun hook on the left*;
  - a hook between two `/ɡ/` number words (`zazozon dogozelx grazal al grawal vayebel.`): *a hook after a /g/ part the claim does not have*.
- The realizer places some words where the parser attaches them to something else, so the spelled line reads otherwise (`gap:noSpell`, *gloss does not round-trip*), about 23 variant trips:
  - an `/h/` word right after a rank-join list (`zazozon hadurom zalazun zol vowurol.` is written with `hadurom` after `zol`, where it reads as the list's shared word);
  - a `/ɡ/` adjective moved after the verb (`zalazun der godozer gubulel vayebel.`);
  - a hook after an adjective (`zazozon gadamul ar guzemel.`).

**The change.**

1. `extraNounDetail` places a hook at the positions its row allows (`prefer`, `preferSlot`, and the hosted positions of `src/realize/body-order.ts`), with no guard that assumes a host part before it.
2. The realizer already parses and re-glosses its spelled line (the `noSpell` and `noParse` checks of `realize`). When that check finds a word attached otherwise, the realizer takes the next position the order tables allow for that word, and keeps the first line that reads back as the reading. A word with no such position is a gap under its own key.
3. A row whose preferred place reads back otherwise is ruled on its row: its `prefer` names the place that reads back, or the page says why.

## Definition of Done

- `npm run realize -- view` on each reproduction above trips `ok`.
- `extraNounDetail` holds no guard on a host part before the hook, and places each hook at the positions its row allows.
- When its spelled line attaches a word otherwise, the realizer tries the next position the order tables allow, with a test on `zazozon hadurom zalazun zol vowurol.`.
- `npm run round-trip -- --variants --all-gaps` lists no `noRule` with the three hook reasons above, and no `noSpell` whose spelled line attaches a word to another part.
- Each row whose preferred place read back otherwise is ruled on its row, and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv`.
- `docs/meta/realizer.md` (*Canonical choices*) says how a placement is checked.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story names (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --lower` and `npm run round-trip -- --variants --lower` record the lower counts, and `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass, each key that moved named in the handoff.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
