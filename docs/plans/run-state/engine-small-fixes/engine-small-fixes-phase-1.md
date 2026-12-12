PARKED
- Incidents: C8 and C6 leaves each stopped on a story premise that did not hold (Part 8 step 1: no solver reading exists for any set join between clauses; Part 6 step 2: an ability row needs a new verbless encoding and new predicates). C6's step 1 fix landed in `src/interpret/read-context.ts`, not the story's `scope.ts`. The C6 commit is mislabelled `C4, C6` (it holds C6 only). Part 3's browser check could not run: headless Chromium lacks `libnspr4.so`. `npm run build` fails on `lint ageben` in pages the story does not touch (baseline only).
- Checks: verify: PASS, 0 new, 0 resolved, 16 baseline still open (baseline only: lint ageben; 127s)
- Inefficient: the first `sweep --save` failed because `tmp/scratch/` did not exist; a `pkill -f` matched its own shell and killed the commit command; `npm run build` ran for a site build it does not make (it builds no site).

## Open decisions

1. **Part 8 step 1, a clause island after a sequence join.** The solver has no reading for any set join between clauses (`xel`, `xam`), not only inside a sequence, so letting a sequence member be an island only moves the `noRow clauseJoin` inside it.
   (a) Add solver rows for the set joins between clauses in this story, from the readings `set-joins.md` and `joins.md` give, then let a sequence take an island.
   (b) Move the item to its own story (clause set-join rows, then islands in a sequence) and drop D24 from this one.
   (c) Drop the item.
   **Recommendation:** (medium) (b). The rows are a feature of their own, with a reading per join to check against the pages, and the rest of this story can land now.
2. **Part 6 step 2, the ability frame's solver row.** 5 of the 8 `noRow overlay:ability:h` sentences are verbless (`zazozon hodaxol.`), with no solver encoding, and the rest need new predicates per ability vowel.
   (a) Leave ability out of the solver for now and drop D18's `noRow` clause.
   (b) Wrap the 3 verb sentences in the intention style and leave the bare ones.
   (c) Design one ability row for both keys, including what a verbless claim says, as its own story, and drop D18's `noRow` clause from this one.
   **Recommendation:** (medium) (c). One designed row serves both keys and the 44 built-in ability verbs; (b) would leave half the frame unread.
3. **Part 3 step 2, the browser check.** Headless Chromium cannot start here (`libnspr4.so` missing).
   (a) Install the libraries (`npx playwright install-deps chromium`, needs root) so the next phase runs the scripted check in the handoff's Facts.
   (b) The user opens the three cases in the handoff's Facts in a browser and reports the result.
   (c) Waive the bullet and rely on the type check.
   **Recommendation:** (medium) (a). It keeps the check scripted and repeatable for later theme changes; (b) is as good for this one change.
