# forms-word-drill: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

The Definition of Done's first two items are split by the set groups of the story's *Where it stands*.

- D1a (role letters `parser.JOIN_BY_POS`, `parser.STACKED_JOIN_R_POS`, `parser.WORD_PLURAL_CONSTRUCTIONS` row-driven; the full drill no longer throws): C1, open.
- D1b (ending constructions `parser.WORD_ENDING_CONSTRUCTIONS` row-driven, or its held-back members named with their row): C1, open.
- D1c (number markers `parser.SPAN_ENDPOINT_KIND` row-driven): C2, open.
- D1d (the full drill reports every set row-driven, saved as the baseline): C3, open.
- D2a (the role-letter sets read and spelled through the code table, or the code names why): C1, open.
- D2b (the ending constructions read and spelled through the code table, or the code names why): C1, open.
- D2c (the number markers read and spelled through the code table, or the code names why): C2, open.
- D3 (`npm test` runs the drill on a sample within the test cost budget; the full drill stays a command): C3, open.
- D4 (grammar-tables.md describes the drill as it reads the sets: by code, `placedAfter`, `hostSet`): C3, open.
- D5 (`src/parse/word.test.ts` passes with no test changed): C3, checked at each phase's end.
- D6 (`npm run engine-diff -- --diff` gives zero differences): C3, checked at each phase's end.
- D7 (`npm run verify -- --changed` passes): C3, and each cluster's check.

- C1 (D1a, D1b, D2a, D2b): landable (each set fixed is a whole change; engine-diff stays zero).
- C2 (D1c, D2c): landable (each set fixed is a whole change; engine-diff stays zero).
- C3 (D1d, D3, D4, D5, D6, D7): landable (test, docs and baseline land together).

**Forecast:** 4 phases, the story's `size`: the map (the work crosses the parser, reader, realizer and solver), C1 (~70k by `outline --cluster`, plus drill runs at minutes a set; may take the rest of phase 1 and part of phase 2), C2 (~60k with the realizer's marker sites), C3 (~60k, the full drill run and the test trim). No resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the role letters and the ending constructions** (D1a, D1b, D2a, D2b). Files: `src/forms/drill-sets.ts` (`tradedInventory`, `cycleOf`, `movedInventory`, `senseRoles`, `tradedMembers`, `heldBackMembers`), `src/forms/drill.ts` (`tradedTables`, `recomposedPlaced`, `hostSet`), `src/forms/inventory.ts` (`movedFormInventory`), `src/forms/tables.ts` (`memberForm`, line ~142, the throw), `src/forms/respell.ts`, `src/parse/tokens.ts` (`JOIN_BY_POS` at ~461), `src/parse/series.ts` (`stackedJoinRPos`), `src/parse/code-table.ts`, `src/parse/word-codes.ts`; `docs/backlog/follow-ups.md` (the urgent drill-crash item, removed once fixed). The crash first, since it stops the full drill: `closed.linker.next (xevewom) does not start with form.roleLetter.joiner (z)`.
2. **C2, the number markers** (D1c, D2c). Files: `src/parse/hook-jobs.ts` (`SPAN_ENDPOINT_KIND_BY_JOB`, ~36-55), `src/parse/number-marker.ts`, `src/parse/gloss-leaf-number-label.ts` (literal `"ye"`, `"ya"`), `src/parse/word-shape.ts` (`bodyEnds`, `parseNumberStem(text, parser?)`), `src/parse/code-table.ts`, and the realizer site that writes a range end's marker (first difference `realize`, `slot marker`).
3. **C3, the drill in `npm test`, the docs and the baseline** (D1d, D3, D4, D5, D6, D7; D5, D6 and D7 are also checked at each cluster). Files: `src/forms/drill.test.ts`, `scripts/lib/test-cost-allow.tsv` (only on decision 3's (b)), `scripts/forms.ts` (help text), `docs/meta/grammar-tables.md` (`#forms-drill`, ~189-197), `src/forms/drill-baseline.json` (`npm run forms -- --drill --save`, committed alone, last).

## Open files

none.

## Facts

- `npm run verify -- --baseline --reuse --snapshot --harness` ran at phase 1's start; the engine-diff record is of `c8ded8cf9`.
- The role letters: `form.roleLetter` holds `z d b v g w h th x y`; `parser.JOIN_BY_POS` names nine of them through `same` (all but `y`), `parser.STACKED_JOIN_R_POS` eight (not `th`, `y`), `parser.WORD_PLURAL_CONSTRUCTIONS` eight (not `w`, `h`).
- `parser.SPAN_ENDPOINT_KIND` holds the written markers `+ - # #- _ _-` and the spoken ones through `same` to `form.numberMarker` (`ra ru ro ruo re roe rue`).
- The drill baseline file (`src/forms/drill-baseline.json`) is still the one `forms-word-codes` C5 saved; the full drill has not run to its end since.

## Decisions settled

none yet.

## Open decisions

1. **The ending-construction trade.** `parser.WORD_ENDING_CONSTRUCTIONS` holds composed endings (`rl` is **-r** then **-l**); its cycle `l, ln, m, n, r, rl, rm, rn, rth` maps the one-letter **-l** onto the composed `ln`, a trade no inventory makes, since a composed ending is spelled by its parts.
   - (a) The drill trades the one-letter members among themselves, and each composed member follows its parts' trade; the composed members are held back from the cycle, named with the row that composes them.
   - (b) Keep the full cycle, and make the engines read a composed ending as one member.

   **Class:** autonomous, Following the grammar (the epic's `forms-from-rows.md#drill` already says the drill trades only among members that differ in the one job).
   **Recommendation (high):** (a). A composed ending carries two jobs, so the epic's rule holds it back; (b) would teach the engines a reading no page states.
2. **The role-letter trade and the closed words.** A trade of role letters leaves each closed word (`closed.linker`, `closed.pronoun`, …) spelled as written, so a word that starts with a traded letter no longer starts with its job's letter, and `movedFormInventory` throws.
   - (a) The trade moves every closed and overlay word that starts with a traded role letter, by its parse: the word takes the new letter, the rest kept.
   - (b) The drill holds back each role letter that a closed set spells with, a row naming why.

   **Class:** autonomous, Following the grammar (`clause.md#role-letters`: a word's first letter is its role letter, closed words included).
   **Recommendation (medium):** (a). Nearly every role letter starts some closed word, so (b) would hold back most of the set and measure nothing; (a) keeps the trade a bijection on first letters, so no spelling is new.
3. **The drill test's cost.** `src/forms/drill.test.ts` takes about 45 s, over the test cost budget.
   - (a) Share one drill context across the tests and trim the corpora and the sample until the file fits the budget.
   - (b) Give the file a row in `scripts/lib/test-cost-allow.tsv` naming what only it covers.

   **Class:** autonomous, Code shape, while (a) holds; (b) adds to an allowlist and would be blocking (Weaker checks), raised then.
   **Recommendation (high):** (a). The Definition of Done asks for the sample within the budget.
