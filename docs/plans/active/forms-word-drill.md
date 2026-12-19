# forms-word-drill: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (map), parked on the phase cap.
**Landable cut:** C1: D1a's crash part holds through it (the full drill runs to its end); no Done item holds whole yet.

## Work map

The Definition of Done's first two items are split by the set groups of the story's *Where it stands*.

- D1a (role letters `parser.JOIN_BY_POS`, `parser.STACKED_JOIN_R_POS`, `parser.WORD_PLURAL_CONSTRUCTIONS` row-driven; the full drill no longer throws): C1 (the throw, done), C4 (the rest), open.
- D1b (ending constructions `parser.WORD_ENDING_CONSTRUCTIONS` row-driven, or its held-back members named with their row): C2, open.
- D1c (number markers `parser.SPAN_ENDPOINT_KIND` row-driven): C3, open.
- D1d (the full drill reports every set row-driven, saved as the baseline): C5, open.
- D2a (the role-letter sets read and spelled through the code table, or the code names why): C4, open.
- D2b (the ending constructions read and spelled through the code table, or the code names why): C2, open.
- D2c (the number markers read and spelled through the code table, or the code names why): C3, open.
- D3 (`npm test` runs the drill on a sample within the test cost budget; the full drill stays a command): C5, open.
- D4 (grammar-tables.md describes the drill as it reads the sets: by code, `placedAfter`, `hostSet`, and the closed words a role-letter trade moves): C5, open.
- D5 (`src/parse/word.test.ts` passes with no test changed): C5, checked at each phase's end.
- D6 (`npm run engine-diff -- --diff` gives zero differences): C5, checked at each phase's end.
- D7 (`npm run verify -- --changed` passes): C5, and each cluster's check.

- C1 (D1a's throw): landable (the drill's trade only; no engine changed).
- C2 (D1b, D2b): landable (one set fixed whole; engine-diff stays zero).
- C3 (D1c, D2c): landable (one set fixed whole; engine-diff stays zero).
- C4 (D1a, D2a): landable (each role-letter site spelled through the inventory is a whole change; engine-diff stays zero).
- C5 (D1d, D3, D4, D5, D6, D7): landable (test, docs and baseline land together).

**Forecast:** 8 phases (resized from 4): the map (this phase), C2 1, C3 1, C4 about 4 (the realizer and gloss sites 2, the parse-side readers 1 to 2), C5 1. Over the default `phaseCap` of 6, so the story parks with the split-or-raise decision below.

## Done items that hold

none yet (C1 holds the throw part of D1a: `npm run forms -- --drill parser.JOIN_BY_POS parser.STACKED_JOIN_R_POS parser.WORD_PLURAL_CONSTRUCTIONS` runs to its end in about 70 s).

## Closed files

- `src/forms/inventory.ts`
- `src/forms/inventory.test.ts`

## Clusters left

In order; the order holds under either answer to decision 1, since C2 and C3 need nothing from C4.

1. **C2, the ending constructions** (D1b, D2b). `src/forms/drill-sets.ts:157-202` (`heldBackMembers`, `tradedMembers`, `cycleOf`), `src/forms/drill-sets.ts:253-267` (`tradedInventory`), `src/forms/drill.ts:182-197` (`tradedTables`), `src/forms/drill.ts:223-234` (`hostSet`), `src/forms/drill.ts:307-315` (`madeActHomograph`). Settle decision 2 (autonomous) first: the cycle `l, ln, m, n, r, rl, rm, rn, rth` maps **-l** onto the composed `ln`.
2. **C3, the number markers** (D1c, D2c). `src/parse/hook-jobs.ts:35-60` (`SPAN_ENDPOINT_KIND_BY_JOB`), `src/parse/number-marker.ts:1-44`, `src/parse/gloss-leaf-number-label.ts:115-145` (literal `"ye"` at 120 and 141, `"ya"` at 129), `src/parse/word-shape.ts:30-60` (`bodyEnds`, which calls `parseNumberStem` with no parser), `src/parse/code-table.ts:70-100`, and the realizer site that writes a range end's marker (the first difference is `realize`, `slot marker`; find it with `grep -rn numberMarker src/realize`).
3. **C4, the role letters through the engines** (D1a, D2a). The realizer and the glossers write each word's role letter as its code (`${pos}…`): about 105 template sites over about 40 files, most in `src/realize/terms.ts` (16), `src/realize/terms-pronoun.ts` (8), `src/realize/built.ts` (5), `src/realize/words.ts` (4), `src/realize/frames-stance.ts` (4), `src/parse/gloss-leaf-resume.ts` (4), then one to three each in `src/realize/terms-*.ts`, `frames-*.ts`, `details-*.ts`, `claim.ts`, `lists.ts`, `numbers.ts`, `tags.ts`, `src/parse/word-shape.ts`, `scope.ts`, `gloss-numbers.ts`, `enforce-rows.ts`, `src/interpret/reply.ts`, `match.ts` (list them with `grep -rnE '\$\{(pos|role|letter|roleLetter)[^}]*\}' src/realize src/parse src/interpret src/round-trip --include='*.ts'`). The code table (`src/parse/code-table.ts`) gains a part for the role letter, or `spellCode` a role-letter case, by the table's rule that a set read by code is a row. Split it into two clusters by folder (realizer, then parser and interpreter) when it is taken.
4. **C5, the drill in `npm test`, the docs and the baseline** (D1d, D3, D4, D5, D6, D7). `src/forms/drill.test.ts:1-187`, `scripts/forms.ts:25-35` (the help text that says a `parser.*` set's members are read by their letters), `docs/meta/grammar-tables.md:189-197` (`#forms-drill`: by code, `placedAfter`, `hostSet`, and the closed words a role-letter trade moves), `scripts/lib/test-cost-allow.tsv` (only on decision 3's (b)), `src/forms/drill-baseline.json` (`npm run forms -- --drill --save`, committed alone, last).

## Open files

- `src/forms/drill-sets.ts`: C2's edits (`tradedMembers`, `cycleOf`, `heldBackMembers` for the composed endings), and C4 adds nothing more here unless its survey shows a drill-side miss.
- `src/forms/drill.ts`: C2's edits (`tradedTables`, `hostSet` for the endings).

## Facts

- `npm run verify -- --baseline --reuse --snapshot --harness` ran at phase 1's start; the engine-diff record is of `c8ded8cf9`.
- `movedFormInventory(inventory, set, moves, name, also = new Map())` (`src/forms/inventory.ts`): `also` maps other sets to their moves, applied in the same pass before any table resolves again.
- `closedWordMoves(set, cycle, inventory = defaultFormInventory())` (`src/forms/drill-sets.ts`): for a set whose every member's spelling root is `form.roleLetter` (no cut), each `closed.*` word that starts with a traded letter (longest first, so `th` before `h`) to the new letter plus the rest, by closed set; empty otherwise. `tradedInventory` adds those moves to the respeller's `words`, and `tradedTables` passes them as `also`.
- `forward` (`src/forms/drill.ts`) carries a traded word that holds more than letters (a number word, `bl_#22,7`) whole.
- The role letters: `form.roleLetter` holds `z d b v g w h th x y`; `parser.JOIN_BY_POS` names nine through `same` (all but `y`), `parser.STACKED_JOIN_R_POS` eight (not `th`, `y`), `parser.WORD_PLURAL_CONSTRUCTIONS` eight (not `w`, `h`). The drill cycles them in covered order, so for `JOIN_BY_POS` `z→b`, `b→d`, `d→g`, `g→h`, `h→th`, `th→v`, `v→w`, `w→x`, `x→z`. Closed words on a role letter: the nine `closed.linker` words on `x`; `closed.polar`, `closed.stance`, `closed.turn` on `y`; pronouns and hooks start with a vowel.
- The role-letter survey after C1 (`parser.JOIN_BY_POS`, 6991 of 8052 differ, 90 s): 4893 first at `realize` (realized → gap: the realizer writes the code letter, which the traded parser reads as another role), 1312 `parse accept -> reject` (`zazozon zalazun zol wenam b_#22,7 gamahum.`), 50 and more `realize` with the code word written (`bazozon` → `zazozon`), 31 `parse reject -> accept`, 28 `read` link differences, 27 `parse g-role-agent-teach -> g-role-outcome-teach` (`gwozeduyol` as `hwozeduyol`: the role compound reads its letter), then groups of 5 to 21 (clause joins, `blListItem`, `zoneKind` on `hw`, cite spans). `parser.STACKED_JOIN_R_POS` 6946 of 7991, `parser.WORD_PLURAL_CONSTRUCTIONS` 7103 of 8158, the same first texts.
- `parser.SPAN_ENDPOINT_KIND` holds the written markers `+ - # #- _ _-` and the spoken ones through `same` to `form.numberMarker` (`ra ru ro ruo re roe rue`).
- The drill baseline file (`src/forms/drill-baseline.json`) is still the one `forms-word-codes` C5 saved; the full drill has not run to its end since.
- `src/forms/drill.test.ts` passes 13 of 13 in 42 s after C1.

## Decisions settled

- **The role-letter trade and the closed words** (autonomous, Following the grammar, medium; C1): a trade of role letters moves every closed word that starts with a traded letter, the rest kept, rather than holding back each letter a closed set spells with. A word's first letter is its role letter (`clause.md#role-letters`), and holding back `x` and `y` would leave the linkers' and the act words' letters out of every role-letter trade; the moved trade stays a bijection on first letters, so no spelling is new.

## Decisions for the user

1. **The phase cap: split the role letters off, or raise the cap.** The map forecasts 8 phases against the default `phaseCap` of 6. The role letters are read and written by letter across the engines, not in the drill alone: C4 is about 4 phases by itself.
   - (a) Split: a new story takes C4 (D1a and D2a, the role letters through the engines), after this one; this story keeps C2, C3 and C5 and lands with every set but the three role-letter sets row-driven, saving the baseline with them still differing.
   - (b) Raise `phaseCap` to 8 or more and keep the story whole.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Each story then ends where a branch merges, about 4 phases each, and the stories of `design-search.md` that wait on this one can be told whether they need the role letters, which a 9-phase branch would hold back.
2. **The ending-construction trade.** `parser.WORD_ENDING_CONSTRUCTIONS` holds composed endings (`rl` is **-r** then **-l**); its cycle `l, ln, m, n, r, rl, rm, rn, rth` maps the one-letter **-l** onto the composed `ln`, a trade no inventory makes, since a composed ending is spelled by its parts.
   - (a) The drill trades the one-letter members among themselves, and each composed member follows its parts' trade; the composed members are held back from the cycle, named with the row that composes them.
   - (b) Keep the full cycle, and make the engines read a composed ending as one member.

   **Class:** autonomous, Following the grammar (the epic's `forms-from-rows.md#drill` already says the drill trades only among members that differ in the one job); settled by C2's owner.
   **Recommendation (high):** (a). A composed ending carries two jobs, so the epic's rule holds it back; (b) would teach the engines a reading no page states.
3. **The drill test's cost.** `src/forms/drill.test.ts` takes about 42 s, over the test cost budget.
   - (a) Share one drill context across the tests and trim the corpora and the sample until the file fits the budget.
   - (b) Give the file a row in `scripts/lib/test-cost-allow.tsv` naming what only it covers.

   **Class:** autonomous, Code shape, while (a) holds; (b) adds to an allowlist and would be blocking (Weaker checks), raised then; settled by C5's owner.
   **Recommendation (high):** (a). The Definition of Done asks for the sample within the budget.
