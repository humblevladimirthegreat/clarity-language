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
Settle items 1 to 3 of the knowing-frames rulings, on `knowing.md`. From the idea `knowing-frames-rulings.md` (2026-12-04), whose items keep their numbers; its sources and repro tools are under `idea-rulings.md#stories`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

`knowing.md#live-vs-memory`

1. **LIVE and MEMORY on one claim.** The page says never to put both on one claim; the parser accepts them together. `'zazozon thevum thugem vowurol.'` → `z-Azozon | th-MEMORY | th-LIVE | v-walk`. A `count` row (slot `overlay.evidential` `th`, at most 1 per clause) would state the rule. Sources: `m1.md` D1, `kn1.md` D1. Rule: `page-wins` (settling rules 1 and 4). Breakage: `node scripts/find.mjs --same-clause --seq overlay=evum ... overlay=ugem --count` and the same with the two swapped: 0 each.
2. **The evidential frame key's anchor.** The frame key `overlay:evidential:th` takes its anchor from the family row's forms (`knowing.md#live-vs-memory`, as the hand entry did), while the row `overlay.evidential.th` cites `evidentiality.md#evidentiality`. No sentence shows it; seen when the scope tables were compared before and after the move. Source: `e2.md` *Differences seen* item 2. Rule: `precedent`, *load-bearing*: whether a frame key's anchor is its family row's cite or its construction row's holds for every family, so it is stated on the family rows' traits.

`knowing.md#may`

3. **`yur` as a directive act.** The page says MAY has no reading on *a command, request, or prohibition*, and D-77 lists the acts as `yol`, `yom`, `yor`, `yul`, `yum`; the parser's `parser.DIRECTIVE_ACTS` adds `yur` (*hold off*) and rejects MAY on it. `'yur thomam vowurol.'` → `ERROR thomam: a command, request or prohibition is not a claim, so MAY has no reading on it` (`directiveMay`). Source: `kn1.md` D4. Rule: `meaning` (settling rule 2), low confidence, so *flagged*: whether *hold off* is a command. If it is, D-77's reason (*an order is not a claim*) covers it, D-77's list and the page gain `yur`, and the rejection stays; adding `yur` within D-77's own reason extends the entry and goes against nothing in it. If it is not, the rejection goes and MAY on `yur` gets its reading.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- `zazozon thevum thugem vowurol.`, and the same with the two swapped, are `reject` witnesses of an evidential count row that cites `knowing.md#live-vs-memory`, and the parser rejects them.
- One rule for a frame key's anchor (its family row's cite or its construction row's) is stated on the family rows, and `overlay:evidential:th` follows it.
- `knowing.md#may`, D-77 and `parser.DIRECTIVE_ACTS` name the same directive acts, with `yur` ruled in or out.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
