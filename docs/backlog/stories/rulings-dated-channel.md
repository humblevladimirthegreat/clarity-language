---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle items 8 to 10 of the knowing-frames rulings, on `dated-channel.md`. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`dated-channel.md#counting-from-now`

8. **An offset on RESIDUE or FORMER.** The page says RESIDUE and FORMER do not locate time, so they take no offset; the parser takes one on both. `'zazozon haram blugorum grugel vowurol.'` → `z-Azozon | [h-RESIDUE | [bl-hour | g-minus-three]] | v-walk`; `'zazozon helam blugorum grugel vowurol.'` → `z-Azozon | [h-FORMER | [bl-hour | g-minus-three]] | v-walk`. Sources: `m1.md` D2, `kn1.md` D2. Rule: `page-wins` (settling rules 1 and 4). Breakage: `node scripts/find.mjs --same-clause --seq 'overlay=aram|elam' 'raw=bl.*' --count`: 0.
9. **An offset on MAY or NOTIONAL.** The page says a dated claim always says how you know (here and in `#dated-channel-sitting`), and D-10 puts every offset from now on an evidential, a forecast or a PLAN; the parser takes one on MAY and on NOTIONAL. `'zazozon thomam blugorum grugel vowurol.'` → `z-Azozon | [th-MAY | [bl-hour | g-minus-three]] | v-walk`; `'zazozon theyum blugorum grugel vowurol.'` → `z-Azozon | [th-NOTIONAL | [bl-hour | g-minus-three]] | v-walk`. Sources: `m1.md` D2, `kn1.md` D2. Rule: `page-wins` (settling rules 1 and 4). The same gap as item 4 (a forecast on MAY or NOTIONAL), which `rulings-evidentiality` settles after this story by the same rule. Breakage: `node scripts/find.mjs --same-clause --seq 'overlay=omam|eyum' 'raw=bl.*' --count`: 1 match, `holder.md:552` `zahelan thomam blalazun vezuvel.`, a holder and not an offset, so 0 broken.
10. **A zero offset on LIVE.** The page says LIVE `thugem` takes no offset of either sign; the parser takes zero, which has no sign. `'zazozon thugem blugorum gramol vowurol.'` → `z-Azozon | [th-LIVE | [bl-hour | g-zero]] | v-walk`. `#now` says that zero has no sign, so the one-way words take it, and that LIVE needs no offset; the page is silent on LIVE with zero. Sources: `m1.md` D3, `kn1.md` D3. Rule: `rule-covers` (settling rule 6): the form stays, and the page says LIVE takes zero.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- An offset on RESIDUE or FORMER (item 8's two sentences) is a `reject` witness of the row that cites `dated-channel.md#counting-from-now`, and the parser rejects it.
- An offset on MAY or NOTIONAL (item 9's two sentences) is a `reject` witness the same way, and the parser rejects it.
- `zazozon thugem blugorum gramol vowurol.` is an `accept` witness, and `dated-channel.md#counting-from-now` says LIVE takes a zero offset.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
