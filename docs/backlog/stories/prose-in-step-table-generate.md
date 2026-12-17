---
{
  "epic": "prose-in-step.md",
  "after": [
    "prose-in-step-table-checks",
    "rulings-pages-and-data"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Tables, second half, as designed in `prose-in-step.md#tables`: the generated tier and mixed tables. Start from the list of tables fit to generate that `prose-in-step-table-checks` left in its phase report and the markers it wrote.

The writer is an existing script, extended: `scripts/cheat-sheet-blocks.ts` or the block writer of `scripts/grammar-rows.ts`, whichever already reads the table's source. Print `npm run -s procedure -- cheat-sheets` before changing how generated tables are written. A generated table's columns and row order are the learner's, so compare each rewritten table with the one it replaces and keep the page's teaching order where the source has an order of its own to give.

## Definition of Done

- A generated table sits between markers that name its source, and one `--write` command writes every generated table; its first commit holds nothing else.
- The build fails a generated table that is stale.
- In a mixed table the generator writes the form, name and link columns and keeps each hand-written cell keyed by its form, and a test shows a form that left the source failing as an orphan cell.
- Every table the survey listed as fit to generate is generated, or stays checked with its reason in the phase report.
- No generated table changes what its section teaches: each one's forms and English names are those the table held before, or the difference is a finding fixed on the page and named in the phase report.
- A Beginner table is generated only when it lists an inventory and nothing else.
- Each rewritten page passes `npm run -s lint:ageben -- <pages>`, and its read-by block is current.
- The rebase rule for generated blocks in `docs/meta/procedures/conducting.md` names the new `--write`, and [what the build checks](../../meta/doc-style.md#what-the-build-checks) and the cheat-sheets procedure state the generated tables.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
