PARKED
- Incidents: the user's decision rewrote the Definition of Done from D4 on, so the work map was redone; the comment mark from phase 1 in `src/forms/fragments.ts` (an open file) became the `{data-form=…}` tag. The first trial (`overlay.attempt`) showed that `--write` did not write the generated set files again, so `scripts/lib/retie-forms.ts` now runs `grammar-sets --write`.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 124s)
- Inefficient: three trial builds of about 2 minutes each, one per overlay set. A check of the hosted-overlay and ending-grade rules before the first trial would have shown that no overlay trade can build clean.
- Same fix again: none
- Trial (D6): the mode respelled every word and tagged fragment in three trades (`overlay.attempt` owal/owam, 74 respellings in 18 files; `overlay.locative` edam/evam, 86 in 15; `overlay.mirative` emel/emer, 43 in 13), and listed bare old sense forms as review. Each build failed only on checks that the trade itself breaks: the `-m` placeholder, the ending grades, the hosted-overlay rule and the learning order of `-r`. Nothing was merged, and the scratch worktree is removed.

## Open decisions

1. **The trial cannot build clean.** Every set whose trade reaches the engines is an overlay set. An overlay's sense form starts with its host root and ends in a graded ending, so any trade of two members either breaks the hosted-overlay check or swaps endings that the grammar grades. Three trials respelled everything correctly and failed only on those checks.
   - (a) Close D6 on the trials as run. The mode's output broke nothing, and retie.md now states the failures as the trade's own.
   - (b) Move D6 to after story `forms-word-grammar`, when a trade of a non-overlay set reaches the engines, and land the rest now.
   - (c) Run a fourth trial with the hand edits the trade needs (grades, flashcard order, learning-order rewrites) until the build passes.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The trial was meant to prove the mode, and it did. (c) would test the design of a trade rather than the retie, and (b) holds a finished story open.
