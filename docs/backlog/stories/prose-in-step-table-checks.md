---
{
  "epic": "prose-in-step.md",
  "after": [],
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
Tables, first half, as designed in `prose-in-step.md#tables`: the survey that classifies every table on a stage page (568 on 2026-12-12: 178 Beginner, 304 Intermediate, 86 Advanced) as generated, checked or teaching, the marker, and the check of the checked tier. Tables the survey finds fit to generate get a checked marker here and move to the generated tier in `prose-in-step-table-generate`.

Give the survey to a `researcher` subagent per band, with the three tiers and the sources (`data/closed-words.csv`, `data/lexicon-overlays.csv`, the sets `npm run grammar-sets` names); its report lists each table by page, section and tier, with its source. A table it cannot place is teaching. Read each page's read-by block before reshaping anything; this story adds markers and changes no table's cells except to fix a finding.

## Definition of Done

- The survey's report classifies every table on a stage page, and the phase report gives the count per tier and band, with the tables fit to generate listed for the next story.
- A marker on the line before a table names the table's source and whether the table is complete, in the cheat-sheet marker's style, and a test covers its parsing.
- The check fails a marked table that holds a form its source lacks, and a complete one that lacks a member of its source.
- Every table the survey placed in the checked or generated tier carries its marker.
- Each finding the check raises on the stage pages is fixed on the page when the data is right, and reported for the user when the page looks right and the data wrong; none is fixed by editing data.
- Each page's count of unmarked tables is in a record that may shrink but not grow without the record command, and a test shows a new unmarked table failing.
- The two tables `data/sound-names.csv` is tested against (`numbers.md`, `letter-names.md`) are either moved under the marker check or named in the phase report as left with their own test, with the reason.
- `npm run page-readers -- --write` lists the new marker in each page's read-by block, in a commit of its own.
- [Read-by blocks](../../meta/grammar-docs.md#read-by-blocks) and [what the build checks](../../meta/doc-style.md#what-the-build-checks) state the marker, the check and the record.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
