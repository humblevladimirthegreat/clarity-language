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
Settle items 11 to 13 of the knowing-frames rulings, on `residue-and-former.md`. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`residue-and-former.md#residue`

11. **RESIDUE alone or with a channel.** *Solver row*: the page teaches both sentences; the solver has no row for RESIDUE. `zalazun haram vudurul.` → `left t:0.0 noRow overlay:residue:h`; `zalazun thevum haram vudurul.` → `left noRow overlay:evidential:th`. Sources: `rs1.md` item 1, `m3.md` item 4. Rule: settling rule 6 (a reading the page teaches and the engine leaves out).

`residue-and-former.md#former-climate`

12. **`helam` right before `hual`.** The page says not to write it, since that spot holds the restrictor's list of occasions, and its Fix-it item 1 is marked as an error; the parser accepts it and reads it as that list. `'zazozon helam hual vozuyel.'` → `z-Azozon | h-FORMER | h-always-except | v-sing`. Sources: `rs1.md` item 2, `m3.md` item 1. Rule: `page-wins` (settling rules 1 and 4). Breakage: `node scripts/find.mjs --seq raw=helam raw=hual --count`: 2, both `residue-and-former.md` (lines 153 and 172), the page's own Fix-it error and its fix's setup; each is marked as the error the page calls it, not rewritten.
13. **FORMER, and FORMER on a bar.** *Solver row*: the page teaches both; the solver has no row for FORMER. `zazozon hual vozuyel helam.` and `zazozon vozuyel helam.` → `left t:0.0 noRow overlay:former_climate:h`; `zazozon helam zol guzemel.` → `left t:0.0 noRow slot:bar`. Sources: `rs1.md` item 3, `m3.md` item 4. Rule: settling rule 6.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- The solver reads RESIDUE: `npm run sweep -- --diff` no longer lists item 11's two `noRow` lines, and the row's fixture asks a question of each sentence.
- `zazozon helam hual vozuyel.` is a `reject` witness of the row that cites `residue-and-former.md#former-climate`, and the parser rejects it.
- The solver reads FORMER, on the clause and on a bar: `npm run sweep -- --diff` no longer lists item 13's `noRow` lines, and the fixture asks a question of each sentence.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
