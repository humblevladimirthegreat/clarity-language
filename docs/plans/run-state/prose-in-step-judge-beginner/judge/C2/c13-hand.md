# Hand edits outside C2's files

## src/grammar/joins/clauses.ts, row `slot.newMember`

Needed by the `c13.tsv` cite under `clause.md#which-covers-which` (teaching witness rule, and a pair that proves the first-mention noun takes part in the order). Readings checked with `reading.mjs`: `zodozel thevemem vowurol.` reads `order slot:newMember > slot:th`, `thevemem zodozel vowurol.` reads `order slot:th > slot:newMember`.

- `accept`: append `{ text: "zodozel thevemem vowurol.", teach: true }` (the section's example block).
- `differ`: append `["zodozel thevemem vowurol.", "thevemem zodozel vowurol."]` after the existing pair.
