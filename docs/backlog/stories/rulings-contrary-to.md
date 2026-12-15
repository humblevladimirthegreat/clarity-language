---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-mirative"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle items 14 to 19 of the knowing-frames rulings, on `contrary-to.md`: the solver rows for `uom` and its stance beside each other frame. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`. Runs after `rulings-mirative`, whose MIRATIVE row item 19 pairs with.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`contrary-to.md#contrary-to-stance`. The scope stage orders each pair below; the solver has none of them. Only MAY composes (`zazozon vowurol uom thagom thomam.` → `note t:0.0 overlay:may:th`). Each item is a *solver row*.

14. **`uom` on a command or in a question.** The page says `uom` and its stance make a reluctant or defiant order on a command, and stay yours, outside what is asked, in a question. `yol vowurol uom thagom.` and `yel zazozon vowurol uom thagom.` → `left t:0.0 noRow edge:force`. Sources: `rs2.md` (contrary-command, contrary-question), `m3.md` item 2. Rule: settling rule 6.
15. **`uom` beside a channel.** The page says a stance anywhere else in the clause still applies to the claim. `zazozon vowurol uom thagom thebam.` → `left t:0.0 noRow overlay:evidential:th`. Source: `rs2.md` (contrary-channel). Rule: settling rule 6.
16. **`uom` beside an intention word.** `zazozon vowurol uom thebam thagom.` → `left t:0.0 noRow overlay:plan:th`. Source: `rs2.md` (contrary-intention). Rule: `rule-covers` (settling rules 6 and 7), the stance-anywhere-else sentence read as covering intention.
17. **`uom` beside a speaker attitude.** `zazozon theguyom vowurol uom thagom.` → `left t:0.0 noRow slot:th`. Source: `rs2.md` (attitude-contrary). Rule: `rule-covers` (settling rules 6 and 7).
18. **`uom` beside a sake word.** `zazozon vowurol uom thagom thudathum blalazun.` → `left t:0.0 noRow lexReading:sake`. Source: `rs2.md` (contrary-sake). Rule: `rule-covers` (settling rules 6 and 7).
19. **`uom` beside MIRATIVE.** `zazozon vowurol uom thagom themem.` → `left t:0.0 noRow overlay:mirative:th`. Source: `rs2.md` (contrary-mirative). Rule: `rule-covers` (settling rules 6 and 7).

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- `uom` on a command and in a question (item 14) is read: `npm run sweep -- --diff` no longer lists its `noRow` lines.
- `uom` beside a channel, an intention word, a speaker attitude, a sake word and MIRATIVE (items 15 to 19) is read: `npm run sweep -- --diff` no longer lists their `noRow` lines.
- The rows' fixtures ask a question of each sentence of items 14 to 19.
- `contrary-to.md#contrary-to-stance` says the stance applies beside an intention word, a speaker attitude, a sake word and MIRATIVE, where it does not say so yet.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
