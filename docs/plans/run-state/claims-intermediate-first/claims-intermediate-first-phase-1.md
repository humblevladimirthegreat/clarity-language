PARKED

- Incidents: 160 of 161 sentences have claims, compared by readers who wrote none; one waits (below). **D8 is open:** the solver's claims take 468 to 516 s a part, against 157 s for the slowest other job; C11 takes it. C8's worker was refused an edit of `holds` by the permission check and asked me to make it; I did not. C3's first worker ran out of context. C1 was committed with two word groups not yet compared, settled later. F2's worktree was missing when its worker started. `wubam blal` was cut from its sentence to match the parser; it waits for the user in the epic. I added a slot field, `pinned`.
- Checks: `verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 597s)`; `engine-diff`: 0 differences. `npm run build` and `verify --since origin/main` were not run on their own.
- Inefficient: up to five comparison rounds; uncached solver runs of 6 to 11 minutes in each worktree; 13 claims a sentence; context ran past 300k before a compaction; I dealt claims out by word count on a wrong guess and undid it.
- Same fix again: none
- Approach check: `no-group-by-its-noun.md`: kept, C1 built the general change
- Resized: none

## Open decisions

1. **How a claim may name `…thom`.** The one sentence left without a claim (`for-a-sake.md#motive-tho-time-horizon`) names the motive ending as `…thom`. The check that a claim holds each form its sentence names (`holds` in `src/grammar/claim-checks.ts`) knows `-thom` but not `…thom`, so it refuses claims that a reader found right. A worker's edit of `holds` was refused by the permission check as weakening oversight; the phase owner did not make it in its place, nor reword the page to get past the check.
   - (a) `holds` reads a form that starts with `…` as it reads one that starts with `-`: a word tried must end in it.
   - (b) The page names a whole word, `thawethom`, in place of `…thom`.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The page writes `…thom` because the ending goes on every motive word, which one whole word would hide from a learner, and the check stays as strict as it is for `-thom`.
