HANDOFF

- Done: the preflight (every repro run, batched; the work map and open decisions committed before the first edit) and C1a, item 4 by rule 5: a mark stack is recorded in one order, so `?!` and `!?` read alike, a `same` pair on `tone.mark.stack`. Found already settled at preflight: item 17's `welazem yel` (the generated `reserved.wOnActOrPolar`, `turnMidSentence`) and item 2's cite on *A call takes none*. Left: C1 (items 1, 2, 3, 17), C2 (items 5, 6, 7, 9, 18), the Close.
- Incidents: C1 was split, with item 4 taken alone as C1a, because the whole cluster did not fit the context left after mapping. The regenerated tone page was committed before the scoped verify, so `verify --changed` had nothing to check; the full verify covered it. No decision was the user's; no ledger line.
- Checks: `verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 96s)`; `engine-diff --diff`: 0 differences.
- Inefficient: the mapping took about 140k of context over many single-lookup turns, so only one item was built this phase.
