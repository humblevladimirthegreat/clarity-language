---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-holder"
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
Settle item 25 of the knowing-frames rulings, on `notional.md`. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`. Runs after `rulings-holder`, which settles NOTIONAL as a seam host.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`notional.md#follow-up-endings-notional`

25. **A holder beside NOTIONAL.** *Solver row*: with a holder elsewhere in the clause the parser accepts NOTIONAL, and the solver leaves it (`translate.ts`, `frameCombination`). `zalazun theyomazozon theyum vudurul.` → `z-Alazun | th-CLUES-Azozon | th-NOTIONAL | v-departure`, then `noRow`. The pair `holder×notional` is a `noRow` pair row. Sources: `rs1.md` item 4, `kn4.md` item 2. Rule: `meaning` (settling rule 2): whether the holder's view covers the imagined scene; then the solver row encodes that reading (settling rules 6 and 7). The idea gives no recommendation, so the owner follows the audited-runs rules for low confidence and marks the ruling *flagged*.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- `notional.md#follow-up-endings-notional` says whether a holder's view covers the imagined scene, and the `holder×notional` row states it.
- The solver reads `zalazun theyomazozon theyum vudurul.`: `npm run sweep -- --diff` no longer lists its `noRow`, and its fixture asks one question about it.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
