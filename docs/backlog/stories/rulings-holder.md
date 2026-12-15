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
Settle items 6 and 7 of the knowing-frames rulings, on `holder.md`. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`holder.md#what-the-holder-covers`

6. **NOTIONAL as a holder seam host.** The scope stage makes NOTIONAL a seam host (`seamHost: true`, `scope-profiles.ts`), so ten *notional (seam) over X* pairs exist; the page never names NOTIONAL as a host, and the parser rejects one. `'zalazun theyumazozon vudurul.'` → `ERROR theyumazozon: only an evidential or MAY stance takes a holder seam` (`holderHost`). Sources: `m2.md` item 1, `kn4.md` item 1. Rule: `no-reading` (settling rule 3): the rejection stays, as a reservation row `open` with its reject witness, and the scope stage's `seamHost` on NOTIONAL goes.
7. **The ten seam pairs over NOTIONAL.** *Solver row*: none of `mirative×notional`, `notional×sake`, `contrary×notional`, `notional×say`, `intention×notional`, `ability×notional`, `notional×phase`, `notional×residue`, `notional×occasion`, `binder×notional` has one. No sentence reaches them while item 6's rejection holds. Source: `kn4.md` item 2. Settled by item 6: the pairs cannot occur, so their pair rows go. A pair row goes only because item 6 makes it unreachable; a check that fails without it would make this a weaker check, which parks the story.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- `zalazun theyumazozon vudurul.` is the reject witness of an `open` reservation row, rendered into `unassigned-reserved.md`.
- NOTIONAL is no seam host in `scope-profiles.ts`, and the ten *notional (seam) over X* pair rows are gone.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
