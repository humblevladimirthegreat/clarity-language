---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-composed-members"
  ],
  "related": [
    "forms-drill-moves-by-parts"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Split on 2026-12-23 from `forms-drill-moves-by-parts`, the first of its three parts: the two form tables that copy another go, so `forms-subsets-as-job-lists` has one join series to name its jobs in. It builds toward `forms-from-rows.md#inventories`.

## Problem

- **The join series is written twice.** `parser.JOIN_SERIES_CONSTRUCTIONS` copies `parser.JOIN_SERIES` member for member, only to give camelCase jobs. `parser.JOIN_SERIES` breaks the epic's camelCase rule for jobs in 8 of its 10 members (all but `and` and `not`: `rank/more`, `in-order`, `and/or`), the only such jobs in any form table. The copy is named on 93 lines of 58 files under `src/` and `scripts/`, generated files and fixtures included.
- **The number markers are written twice.** `parser.SPAN_ENDPOINT_KIND` spells the glyphs of `form.writtenMarker` (`+`, `-`, `#`, `#-`, `_`, `_-`) a second time, and doubles each job as `…Spoken`. Decision 5 of `forms-from-rows.md#open-decisions` makes the spoken-written twin a member value. `src/parse/hook-jobs.ts` already reads a range end's kind by the marker's job.
- **The drill tells a written member by its having no letter.** `writtenMembers` (`src/forms/drill-sets.ts`) holds back the members of each `written` table, and beside them any member with no letter. That second test catches only the six glyphs of `parser.SPAN_ENDPOINT_KIND`.

## The change

1. `parser.JOIN_SERIES` takes the camelCase jobs of its copy (`rankMore`, `inOrder`, `andOr`), every reader of the copy reads it instead, and the copy goes.
2. `parser.SPAN_ENDPOINT_KIND` names the markers by job, and their written and spoken twins come from `form.writtenMarker` and `form.numberMarker`.
3. `writtenMembers` goes by the table's `written` flag alone.

**Design authority:** none. No spelling, reading, rejection or message changes.

## Definition of Done

- `parser.JOIN_SERIES`' jobs are camelCase, and `parser.JOIN_SERIES_CONSTRUCTIONS` is gone.
- `npm run grammar-sets` fails a job that is not camelCase, with a test.
- `parser.SPAN_ENDPOINT_KIND` names `form.writtenMarker` and `form.numberMarker` members by job, spells no glyph of its own, and has no `…Spoken` job.
- The drill's `writtenMembers` holds members back by the `written` flag of the table that spells them, with no letter test.
- `docs/meta/grammar-tables.md` names neither the copy nor the letter test.
- `npm run forms -- --drill --compare` passes, and `src/forms/drill-baseline.json` changes only in the entries of the two sets this story removes or restates, and where another entry's `madeOf` names or counts one of them; the commit names each set.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
