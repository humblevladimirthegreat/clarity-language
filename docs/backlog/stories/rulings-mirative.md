---
{
  "epic": "idea-rulings.md",
  "after": [],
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
Settle items 20 to 24 of the knowing-frames rulings, on `mirative.md`: the solver rows for MIRATIVE and the pairs it forms. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`mirative.md#mirative`. Each item is a *solver row* for a sentence the page teaches.

20. **MIRATIVE on the clause, alone or beside a channel.** The solver has no row for MIRATIVE, so every taught MIRATIVE sentence is left. `zalazun themem vudurul.` → `left t:0.0 noRow overlay:mirative:th`; `zalazun thugem themel vowurol.` → `left t:0.0 noRow overlay:evidential:th`. Sources: `rs2.md` (mirative), `m3.md` item 3. Rule: settling rule 6.
21. **MIRATIVE beside a speaker attitude.** `zazozon theguyom themem vowurol.` → `left t:0.0 noRow slot:th`. Source: `rs2.md` (attitude-mirative). Rule: settling rule 6.
22. **MIRATIVE beside a sake word.** `zazozon themem vowurol thudathum blalazun.` → `left t:0.0 noRow overlay:mirative:th`. Source: `rs2.md` (mirative-sake). Rule: settling rule 6.
23. **MIRATIVE in a question.** The page says that in a question the surprise is still yours. `yel themem vowurol zazozon.` → `left t:0.0 noRow edge:force`. Source: `rs2.md` (force-mirative). Rule: settling rule 6.
24. **A speaker attitude beside a sake word.** Both this page and `contrary-to.md` give the pair as a `remark` escape; neither family is the knowing batch's, so it is a pair row here. `zazozon theguyom vowurol thudathum blalazun.` → `left t:0.0 noRow slot:th`; each alone is read. Source: `rs2.md` (attitude-sake). Rule: `rule-covers` (settling rules 6 and 7).

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- The solver has a MIRATIVE row: `npm run sweep -- --diff` no longer lists the `noRow` lines of items 20 to 23, and the row's fixture asks a question of each of their sentences.
- The attitude and sake pair of item 24 is read: `npm run sweep -- --diff` no longer lists its `noRow` line, and the fixture asks a question of it.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
