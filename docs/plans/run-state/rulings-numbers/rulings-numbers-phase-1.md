PARKED
- Phase: 1 preflight. Every repro line ran (one `rejection-of`, one `parse.mjs`, one `reading.mjs` call) and each difference still shows, except item 9's page half (`stacked-markers.md:73` already says *no digitless exponent*). The handoff holds the map (C1 number markers, C2 measures and percent, C3 cites, C4 close), the outputs and the doc-example counts. No file but the handoff is edited; the baseline and the `engine-diff` record are saved.
- Parked on: item 7. Its Definition of Done line rejects *a code with a letter and no mark*, but the cited sentence's own example (`z_nl` is `-l`) has no mark, and the parser already reads it so; no named rule fits.
- Settled for later clusters (handoff, **Decisions settled**): item 5 `allowed`, in line with D-61 (review later, its commit and ledger line come in C1); decision 2's search; item 6's and item 20's reach.
- Incidents: none
- Checks: verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open
- Inefficient: the mapping took many single-lookup turns; the first handoff check failed because the clusters named items, not Done ids.

## Open decisions

1. **Item 7: what a letter code with no mark is.** The story's Definition of Done says *a code with a letter and no mark for its ending is rejected*, by rule 1. The sentence it rests on (`number-markers.md#letter-codes`) reads: *A letter at the end of a code is a character, not the ending. A code with a letter always shows its ending by a mark: `z_nl` is `-l`, `z@_nl` is `-n`, `z=_nl` is `-r`.* Its own first example, `z_nl`, has no mark and is `-l`, as the ending-marks table gives *(none)* for `-l`. The parser does what the sentence says: `g_nl` → `g-_nl` (the code *nl*, `-l`), `g@_nl` → `g-_nl.named`, `g_12m` → `g-_12m` (the `m` a character, not `-m`), `g_n` → `g-_n`. So the sentence rules out no spelling the parser accepts, rule 1 has nothing to reject, and the item as written would reject `g_b12`, the section's own taught example and a witness of `number.code` (25 doc examples hold a markless code with a letter).
   - (a) Nothing is rejected. The sentence becomes a cite of `number.code`, with `g_nl`, `g@_nl` and `g_12m` as accept witnesses, and its `pending` verdict goes; the page gains *no mark is `-l`* in that sentence so it cannot be read as *a mark is required*. The Definition of Done item is met as *already in line*.
   - (b) A markless code that ends in `l`, `m`, `n` or `r` is rejected (`g_n`, `g_nl`, `g_12m`), since it looks like a written ending; the page's `z_nl` example goes, and such a code in `-l` has no shorthand and is spelled (`zrenulal`). 3 doc examples change.
   - (c) Every markless code with a letter is rejected, as the item reads word for word; `g_b12` and the section's table go to spelled forms, and 25 doc examples change.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The page's own example makes no mark the `-l` ending, the parser already reads a final letter as a character, and (b) or (c) would take away the shorthand the section exists to teach.
