---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-dated-channel"
  ],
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
Settle items 4 and 5 of the knowing-frames rulings, on `evidentiality.md`. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`. Runs after `rulings-dated-channel`, whose offset rule item 4 follows.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`evidentiality.md#evidentiality` and `evidentiality.md#forecast`

4. **A forecast on MAY or NOTIONAL.** The page says a forecast is a channel plus a later offset, so it always says how you know; the parser takes `blral` on MAY and NOTIONAL, neither a channel. `'verulal thomam blral.'` → `v-rain | [th-MAY | bl-later]`; `'verulal theyum blral.'` → `v-rain | [th-NOTIONAL | bl-later]`. The same gap as item 9. Source: `kn2.md` D1. Rule: `page-wins` (settling rules 1 and 4). Breakage: `node scripts/find.mjs --same-clause --seq 'overlay=omam|eyum' ... raw=blral --count`: 4 matches, all in `say-reasons.md` (lines 1213, 1219, 1278, 1704), each with its `blral` on a channel (`thebal`, `thaber`) after MAY, so none should break; the owner confirms each still parses.

`evidentiality.md#evidence-clause`

5. **The `blarl` error names two channels.** The page says the three reasoned channels (CLUES, PATTERN, DEDUCED) take `blarl`, and the parser accepts all three, but its error for any other channel names only two and cites another page. `'zalazun vabuvul thebam blarl zazozon vozumul.'` → ``ERROR thebam blarl: a hosted stand-in is `blarl` after a listed hinge, a clues / pattern channel, like (`hewem`), or an /h/ hooked join``, citing `dependents.md#dependent-clauses`. Source: `kn2.md` D2. Rule: `page-wins` (settling rule 4: the message misleads, so it changes; no form does).

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- A forecast on MAY or NOTIONAL (item 4's two sentences) is a `reject` witness of the row that cites `evidentiality.md#forecast`, and the parser rejects it.
- The `blarl` error names all three reasoned channels and cites `evidentiality.md#evidence-clause` for a channel.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
