PARKED

- Incidents: none
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 229s); engine-diff: 0 differences
- Inefficient: `grammar-rows --prose` prints a line for each of 117 judged pages even when all pass, and I read about 60 of them; the first preflight handoff was committed with the handoff check still failing on its cluster list.
- Same fix again: none
- Approach check: none
- Resized: none

C1 to C4 are built and committed: 71 sound rows, the root sentences over the tail rules, their checks, and the meta page. C5, the deletion of the owned text, waits on the review.

## Open decisions

1. **The coverage report for the sound and root sentences.** 94 owned summary sentences on `phonology.md`, `phonotactics.md`, `letter-names.md`, `singability.md`, `place-name-roots.md`, `root-tails.md` and `tail-suffixes.md` now have a home in a sound row or the root rules, and wait beside it. The report is `tmp/out/summary-homes.md` in the run worktree (`npm run grammar-rows -- --homes` with those seven pages prints it again): each sentence as it is now, beside what replaces it. Most keep every word; the rest change a connecting word, or merge two sentences that said the same (country names have no tail) or belong together (the `ogoze` spelling example). Two are dropped with nothing in their place: the pitch drill's *Check me* and *Strict* tolerances, and the line that only announces the table of singable word shapes. Two also lose a pointer to other pages (*later pages name each family's set*, *as on phonology.md#opposite-vowels*).
   - (a) Accept the report: the owned text goes, and the sound rows and root rules render the seven pages' summaries.
   - (b) Accept it apart from the sentences you name, which keep their owned text.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Every rule a reader acts on is still stated; what goes is a drill control its own page explains, a line about a table, and pointers a summary's reader cannot use.
