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
Settle items 26 and 27 of the knowing-frames rulings, on `already-still-yet.md`. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`already-still-yet.md#already-still-not-yet-no-longer` and `already-still-yet.md#ever-never`

26. **`havem` with `hal`.** The page says that for *has never* you use `hal` alone, with no `havem`; the parser reads the two as a plain stack. `'zazozon havem vazuvol hal.'` → `z-Azozon | h-already | v-swim | h-never`. Whether the sentence is advice or a ban is unclear. Sources: `rs3.md` item 1, `m4.md` item 1. Rule: `loosen-page` (settling rules 1, 8 and 9), *flagged*, the looser class since the class is unclear and the page words it as advice: the row is `allowed` with the form as an `accept` witness, and the page says `hal` alone is the plain way and what the stack adds. Breakage: `node scripts/find.mjs --same-clause --seq raw=havem ... raw=hal --count`: 0.

`already-still-yet.md#stage-of-change`

27. **The phase frame.** *Solver row*: the page gives each of the four words a meaning; the solver has no row for the frame. `zazozon havem vowurol.` → `left t:0.0 noRow overlay:phasal:h`; `zazozon thelor vowurol.` → `noRow overlay:phasal:th`; `zazozon dogozel wawum guzemel vayebel.` → `noRow slot:adj`. Sources: `rs3.md` item 2, `m4.md` *Solver rules*. Rule: settling rule 6.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- `zazozon havem vazuvol hal.` is an `accept` witness of an `allowed` row, and `already-still-yet.md#ever-never` words `hal` alone as the plain form, not as a ban.
- The solver has a phase-frame row: `npm run sweep -- --diff` no longer lists item 27's `noRow` lines, and the row's fixture asks a question of each of the four words.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
