---
{
  "status": "running",
  "epic": "simplify-numbers.md",
  "priority": 2,
  "after": [
    "simplify-numbers-grid"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The cross-page trait lines, `simplify-numbers.md#trait-lines` (audit S3, S5 option B, S6, S7 and the §2 *fully predicted* lines). No reading change. Each rule is stated once at its owning anchor and cited from the other pages: rank counts from 2 where first has its own word (`number-roles.md#number-as-degree`, cited from `#number-as-stance-by-marker`); comma by marker as one table on `digitless-exponents.md#group-separator`, cited from stacked-markers' dates and the prefix pages' long counts (beginner `digit-strings.md#code-fields` keeps its own line); outline depth taught only on `generations.md#generation-counting`, with the contrast *comma = absolute address, exponent = steps from the focus*, and `special-values.md#special-number-as-discourse` linking there; the `g-N` host principle on `measures-and-percent.md#fractions`; `#-` has no landmarks on stacked-markers; the mantissa-class and `wa` / `wu` lines at their first teaching site. The number ending table on `number-markers.md#number-endings` is reworded to the four grades, with no link to `ending-grades.md`'s home yet.

Pages: `intermediate/number-roles.md`, `intermediate/number-markers.md`, `intermediate/digitless-exponents.md`, `intermediate/measures-and-percent.md`, `beginner/numbers.md`, `beginner/digit-strings.md`, `advanced/stacked-markers.md`, `advanced/generations.md`, `advanced/special-values.md` (the outline-depth paragraph only), `advanced/more-numeric-prefixes.md` (a comma cite only), `advanced/open-ranges.md` and `advanced/initials.md` (only where a line restates one of these rules), and the matching rows in `src/grammar/numbers/*`.

**Definition of Done:** `npm run verify -- --changed` passes; `npm run -s lint:forward-links` clean; `npm run build` clean; no form or reading changed.
