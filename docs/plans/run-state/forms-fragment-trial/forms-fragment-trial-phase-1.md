PARKED
- Incidents: none. The trial ran a second time after `forms-fixed-codes` landed. Neither half of D1 holds. The build fails in 11 jobs: the act-word invariant at `src/parse/classify.ts:825` alone gives 780 errors, then the overlay, pronoun and hook inventories and the hook compounds. The oracle, which passed before, now fails with 2732 undeclared changes, because a name's label is spelled two ways. The handoff's **Facts** has the details.
- Checks: verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open (the handoff only; no code changed in this rest).
- Inefficient: the first `forms --map` threw, because a trade also needs `grammar-sets --write` and `generate:word` before the map, and `retie.md#closed-forms` does not say so. The first trial likely missed this as well. The 264 stamp confirmations were run without reading the sections.
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **The trial still fails beyond the trade.** With `forms-fixed-codes` landed, the trial's build fails in 11 jobs and the oracle in 2732 cases, and almost none of it is the trade itself. The closed act words, overlays, pronouns, hooks and hook compounds spell the ending in their inventories and are read by those letters (`forms-job-closed-sets`). The retie respells such words on the pages but not in `data/closed-words.csv`, `data/lexicon-overlays.csv` or `data/lexicon-compounds.csv`, and it respells a hook compound at the wrong letter. Name labels are spelled two ways, which the oracle counts as changed readings. The handoff's **Facts** lists each failure.
   - (a) Wait again: this story's `after` adds `forms-job-closed-sets` and a new story, written on `main`, for the gaps no story holds (the retie respells the inventories whose members spell an ending and runs `grammar-exceptions`, a trade's steps regenerate the word grammar, one spelling of a name label and the oracle's expected side respelled to it, the letter tests left); then the trial runs a third time.
   - (b) Narrow D1 to what the trial can show now: the fragment tags carry the trade (the retie's respellings, with one stale fixture tag), with the build and oracle failures named; land the tool fixes, and log the gaps as follow-ups of `forms-job-closed-sets`.
   - (c) Fix the ending-set gaps here (the name labels, the oracle's expected side, the retie's inventories, the letter tests) as clusters of this story, and wait on `forms-job-closed-sets` for the rest.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It keeps decisions 1 and 2 as the user gave them (a tree trade has to build, and the trial reruns once the code is ready) and gives each gap to the story whose design it is; (b) drops the build half again, as decision 1's (c) would have, and (c) turns a trial into engine and retie work that the set stories and the epic's retie own.
