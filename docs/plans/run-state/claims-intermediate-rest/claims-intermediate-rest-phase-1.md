PARKED

143 of the 149 sentences have compared, stamped claims, none a `noise` verdict; six wait on the decision below. Left: C12 (the six), C11, C10 (epic, follow-ups, timing, `engine-diff --diff`, last checks).

- Incidents: C11 (`noWord` claims) is committed as `39a82fcfa` in its own worktree, not merged: 14 sentences still need a reader, and `claims -- --solver` has not run on it. Keep that worktree. A pipe hid a failing claim, which I committed in C7 and fixed in `fde3b04eb`. A `cd` moved my session into C2's worktree for one call. I passed the 300k threshold to finish five leaves under way. C6 and C7 were removed with `--force`, after a line-by-line check that the branch holds their work.
- Checks: verify: PASS, 0 new, 0 resolved, every job passed, 409 s (only `docs/plans/` changed since)
- Inefficient: listing claims for the whole site; readers reading whole sections; one reworded row message retried every claim (about 5 minutes a job)
- Same fix again: none
- Approach check: kept: the `untestable` reasons that name no rejection id, since C11 builds the general change
- Resized: none; the forecast is 2 phases, as sized

## Open decisions

1. **How a claim may name `bl`, `w#N`, `th_N` and `th#N`.** Six sentences have claims that hold on every word tried, but the check that a claim holds each form its sentence names (`src/grammar/claim-checks.ts`) can't see these four forms. It knows `th` or one letter as part of a word, but not `bl`, so `bl@<Ann>` doesn't count as holding `bl`. It compares a number without its role letter, so `w#3` doesn't count as `w#N`. You settled the same question for `…thom` in `claims-intermediate-first`.
   - (a) The check reads them: `bl` and `gl` as part of a word, as it reads `th`, and a number with its role letter, so that `w#3` is a `w#N`.
   - (b) The pages name whole words in their place, such as `bl@<Ann>` and `w#3`.
   - (c) The six sentences keep no claims, and `spans-as-words.md`, `number-roles.md` and `evidentiality.md` are not listed as claimed.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). A learner needs the general form (`w#N` for any place, `bl` before any bracket), which one whole word would hide, and a sentence whose claims have no such word still fails.
