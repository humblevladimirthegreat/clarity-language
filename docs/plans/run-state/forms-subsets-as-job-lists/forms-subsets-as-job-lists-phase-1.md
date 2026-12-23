PARKED
- Incidents: parked at preflight, with no code changed. The story does not say that its change ends the drill's trade of the role letters. The handoff holds the map (four clusters, each landable) and two autonomous decisions.
- Checks: verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open (handoff only; no full verify, since no code changed)
- Inefficient: the first grep over every subset name was too large and was read again in slices; mapping took about 235k of context, much of it whole-module reads.
- Same fix again: none
- Approach check: none
- Resized: none (forecast 3 phases with this one, against a size of 2)

## Open decisions

1. **How the drill goes on trading the role letters.** The forms drill trades each set's spellings and checks that every example still reads the same. It trades the role letters only through `parser.JOIN_BY_POS`, `parser.STACKED_JOIN_R_POS` and `parser.WORD_PLURAL_CONSTRUCTIONS`, and so does `src/forms/boundary.test.ts`. The story turns all three into lists with no drill entry, so both checks would stop trading role letters. The story says no other baseline entry changes, so it leaves no room for one that takes their place. Two tests would still trade role letters, on sample sentences: `z` with `d` and `b` with `g`. In a trial, since undone, `form.roleLetter` drilled as a set of its own read every one of 8,369 texts the same, with all ten letters traded, `x` included.
   - (a) Drill `form.roleLetter` as a set of its own: add it to `FORM_SETS`, let `closedWordMoves` move the closed words for it, and point the role-letter tests at it. The baseline gains that one entry, which the story's Done item on the baseline would then allow.
   - (b) Keep the story as written: the baseline gains no entry, the role-letter cases in `src/forms/drill.test.ts` and `src/forms/inventory.test.ts` go, and only the two sample trades still cover role letters.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The epic's goal is a drill that proves each set can be respelled with every example reading as before, and the role letters start nearly every word. Under (b), a later change could make a role letter's respelling alter a reading without the drill showing it, and `forms-drill-moves-by-parts`, which rewrites the drill's move rule next, would have no role-letter result to compare with. It is not high because (a) changes a Done item you set.
