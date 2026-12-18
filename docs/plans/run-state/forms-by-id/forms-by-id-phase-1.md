HANDOFF
- Incidents: ledger line `forms-by-id-1` (flagged, blocking accepted at high confidence): a drill set reported `no-trade` (one member, or none a word spells; 11 overlay sets) meets the row-driven Done item. Mismatch: the story counts 151 data-set literals in 41 engine files; a scan of `src/parse`, `src/interpret`, `src/realize` and `src/round-trip` found 73 in 23 files (recorded in the handoff; the drill, not the count, decides).
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 147s); engine-diff 0 differences
- Inefficient: mapping took most of the phase's context (about 140k before the first edit), including a whole read of the epic (6k) and several one-at-a-time lookups, so only C1 fit. The map left for the next phase is large: C4 alone reads about 44k (×3.25).
- Same fix again: none
