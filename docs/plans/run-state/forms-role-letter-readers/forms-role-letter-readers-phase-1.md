PARKED
- Incidents: `src/forms/drill.test.ts` (rest-only-with-all test) used `zazozon val.` as a text that differs, which C1 fixed; it now uses `zazozon vowurol. zwuzer vehohel.`. Two experiments (join tokens keyed by code, the respeller's part slot) were edited in and reverted at preflight to measure the map. No leaf ran.
- Checks: verify: PASS, 0 new, 30 resolved, 0 baseline still open (every job passed; 374s); engine-diff --diff 0 differences.
- Inefficient: four full `JOIN_BY_POS` drill runs with `--all` (about 2 min each) to measure each fix; the first grouping script was rewritten once.
- Same fix again: none (the existing idea `surface-words-spelled-once.md` covers it).
- Approach check: raised: "Letters inside words: case by case, or one place that spells a built word."
- Resized: none (forecast 3 phases, as `size` says); `forms-role-letters` before it was sized the same way.

## Open decisions

1. **Letters inside words: case by case, or one place that spells a built word.** After C1, which moved the parse, resolver and respeller readers (landed on the branch, landable), every drill difference left is `realize`: 1351 of 8034 texts on `parser.JOIN_BY_POS`, 876 on `parser.STACKED_JOIN_R_POS`, 1691 on `parser.WORD_PLURAL_CONSTRUCTIONS`. Nearly all are `gap noSpell`, where the glosser's index (`src/parse/gloss-inverse.ts` and about ten `gloss-leaf-*` and `src/realize/` files) writes a role part, a seam `th` or an inner role letter as its code. Fixing them is the fourth round of one recipe (endings, hooks and pronouns, front role letters, now inner letters), each round a `spellCode` / `spellFront` at every builder. The general change is the root-cause idea `surface-words-spelled-once.md`: build and gloss every candidate in codes, then respell each form under the tables' inventory in one step (the respeller's word step), with a browser-safe respeller inventory taken from the `FormInventory`, which does not exist yet. Case by case is about one phase. The general change is a story of about two phases.
   - (a) carry on case by case: C2 spells each letter at its builder.
   - (b) stop for the general change: cut this story at C1 (`npm run backlog -- cut forms-role-letter-readers`), write the general change as a story from `surface-words-spelled-once.md`, and let a new story take C2 and C3 after it.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). The epic's goal is that a spelling move is a data edit, and that holds only when a newly traded part needs no edit at any builder. C1 lands under either answer. (a) is still defensible: it is smaller now, and (b) first needs a browser-safe inventory map.
