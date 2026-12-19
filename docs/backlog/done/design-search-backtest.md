---
{
  "epic": "design-search.md",
  "after": [
    "design-search-form-space",
    "design-search-frequency"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
The backtest, as designed in `design-search.md#backtest`: the cost order held to the choices already made in [design decisions](../../meta/design-decisions.md).

Each entry under *Rejected alternatives* gets one tag in a data file: `measurable`, `aims`, or `not encodable`. The tag is a judgment the owner makes and logs in the agent decisions ledger, one line per entry, so the user can review the tagging. Only a `measurable` entry is scored: its chosen design and its rejected one are each written as a candidate and scored by `--cost`.

A miss is reported and nothing more. It changes neither the metric nor the decision: write no term to make a miss agree, and reopen no decision. If the misses point at a term the cost lacks, say so in the phase report as a finding for the user.

## Definition of Done

- A data file tags each entry under *Rejected alternatives* of `design-decisions.md` as `measurable`, `aims` or `not encodable`, and a test fails an entry with no tag.
- Each tag is a line of the agent decisions ledger.
- Each `measurable` entry has its chosen and its rejected design written as candidates.
- `npm run design-search -- --backtest` scores each pair, says whether the chosen design costs no more by the order of `design-search.md#cost`, and prints the agreement over the `measurable` entries.
- Each miss is printed with both lists of terms.
- No cost term, weight or tag is changed to make a miss agree, and the phase report lists each miss with what it suggests.
- `docs/meta/design-search.md` states the tags and what a miss means.
- `npm run verify -- --changed` passes.
