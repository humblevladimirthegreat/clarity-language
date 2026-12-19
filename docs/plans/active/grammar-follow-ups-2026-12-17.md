# Handoff: grammar-follow-ups-2026-12-17

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.
**Landable cut:** none (no cluster's commits are on the branch yet).

Story: `grammar-follow-ups-2026-12-17.md`. Phase 1 maps the story, does C1 and C2 itself, then runs C3 to C10 as leaves at once (the leaf cap is 8), merges them and runs the generators. Forecast: 3 phases (the map, the clusters, the close for the grammar rows), against `size` 2: under the resize trigger, so no resize.

## Work map

The `D` ids follow the story's `## Definition of Done` bullets in order.

- D1 (Part 1, `--check src/grammar/knowing/core.ts` 0 findings): C1, open.
- D2 (Part 1, `--check` 0 findings): C1, open.
- D3 (Part 1, `check.test.ts`): C1, open.
- D4 (Part 2, `render-reserved.test.ts`, `render.test.ts`): C1, open.
- D5 (Part 2, no `the rule rejects a shape`): C1, open.
- D6 (Part 2, no stale block): C1, open.
- D7 (Part 3, no `"reach"` shape): C1, open.
- D8 (Part 3, `--check`): C1, open.
- D9 (Part 3, the four tests): C1, open.
- D10 (Part 3, no stale block): C1, open.
- D11 (Part 4, `--check` on its seven files): C7, open.
- D12 (Part 4, `--prose topic.md clause.md restrictors.md`): C7, open.
- D13 (Part 4, `--teaching topic.md clause.md restrictors.md`): C7, open.
- D14 (Part 4, no stale block): C7, open.
- D15 (Part 5, `ERROR [percentNotLast]`): C1, open.
- D16 (Part 5, the three parser tests): C1, open.
- D17 (Part 6, `--check` on its four files): C3, open.
- D18 (Part 6, no stale block or stamp): C3, open (the owner confirms `digit-strings.md#digit-strings` after the merge).
- D19 (Part 6, `engine-diff` no reading change): C3, open.
- D20 (Part 7, `yel thahum blar` and the other two gloss `bl-wh`): C8, open; the parse already does.
- D21 (Part 7, `--prose joins.md fill-ask-jobs.md`): C8, open.
- D22 (Part 7, `lint:ageben` on the two pages): C8, open.
- D23 (Part 8, `--prose` on stance-bars, want-and-decide, dependents, joins): C8, open.
- D24 (Part 8, 3 fewer `pending` in `comparatives/core.ts`, `intention/core.ts:315` `pending: []`): C8, open.
- D25 (Part 8, `check.test.ts`): C7, C8, C9 and C10, open.
- D26 (Part 9, more than one preferred form for `leftEdge.Force`): C4, open.
- D27 (Part 9, `prefer-witnesses.test.ts`): C4, open.
- D28 (Part 10, `grammar-absolutes.test.ts`): C2, open.
- D29 (Part 10, `--rulings --check --render --prose`): C2, open.
- D30 (Part 11, 7 `point-back-hook` rows): C5, open.
- D31 (Part 11, the three tests): C5, open.
- D32 (Part 11, `engine-diff` no gloss or reading change): C5, open.
- D33 (Part 12, the `darl … varn` sentence parses): C6, open.
- D34 (Part 12, the four parser tests): C6, open.
- D35 (Part 12, `engine-diff` only the item 23 change): C6, open.
- D36 (`verify --changed`): the owner, at the phase's end.

- C1 (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D15, D16): landable once its generators (`grammar-sets`, `grammar-rows --render --write`, `unassigned-rows`, the golden) are committed.
- C2 (D28, D29): landable.
- C3 (D17, D18, D19): landable once the owner confirms the `digit-strings.md#digit-strings` stamp.
- C4 (D26, D27): landable.
- C5 (D30, D31, D32): landable once the merge's generators run.
- C6 (D33, D34, D35): landable.
- C7 (D11, D12, D13, D14, part of D25): landable.
- C8 (D20, D21, D22, D23, D24, part of D25): landable.
- C9 (part of D25): landable.
- C10 (part of D25): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the owner: Parts 1, 2, 3 and 5, and Part 8 step 4 on `numbers/measures.ts` (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D15, D16).** `src/grammar/check.ts`, `src/grammar/check.test.ts`, `scripts/grammar-rows.ts`, `src/grammar/render-reserved.ts`, `src/grammar/render.ts`, `src/grammar/types.ts`, `src/grammar/render-reserved.test.ts`, `src/grammar/render.test.ts`, `src/grammar/expand.test.ts`, `src/grammar/fixtures/expand-rows.jsonl` (golden), `src/parse/number-body.ts`, `src/parse/number-body.test.ts`, `src/grammar/numbers/measures.ts` (the new row and its two `noTeaching` reasons, lines 37 and 55), `src/grammar/ids.generated.ts` (generated), `src/parse/invalid-forms.test.ts`; the scripted `shape: "reach"` to `shape: "binding"` rename in `src/grammar/topic.ts`, `pronouns/tags.ts`, `pronouns/resume.ts`, `knowing/channels.ts`, `knowing/holder.ts`, `residue/core.ts`, `hooks/joined.ts`, `joins/universals.ts`, `relations/as-of.ts`, `roles/core.ts` (a one-token respell that closes none of them); generated: `docs/meta/unassigned-reserved.md` and the row blocks `--render` names.
2. **C2, the owner: Part 10 (D28, D29).** `src/lint/grammar-absolutes.ts`, `src/lint/grammar-absolutes.test.ts`, `src/grammar/numbers/special-values.ts` (line 276), and each `summaries` verdict the new split changes. Done before the leaves fork, since the split can change summary verdicts in any row file.
3. **C3, leaf: Part 6 (D17, D18, D19).** `src/grammar/hooks/core.ts` (lines 64-80, 196-204), `src/grammar/numeric-prefixes.ts` (line 392), `src/grammar/numbers/core.ts` (line 141), `src/grammar/numbers/markers.ts` (line 288).
4. **C4, leaf: Part 9 (D26, D27).** `src/round-trip/prefer-witnesses.ts`, `src/round-trip/prefer-witnesses.test.ts`, `scripts/round-trip.ts` (only if it reads `preferred` as one string); a row the wider check fails is fixed only in a file no other cluster lists, else reported to the owner.
5. **C5, leaf: Part 11 (D30, D31, D32).** `data/closed-words.csv`, `docs/grammar/intermediate/in-clause-hooks.md` (lines 273, 344), `src/flashcards.ts` (only if a `key` reader needs it); generated by the merge: `src/grammar/sets.generated.ts`, `src/grammar/data-forms.generated.ts`, the `joins-hooks` cheat sheet.
6. **C6, leaf: Part 12 (D33, D34, D35).** `src/parse/sentence-build.ts` (lines 14, 323-334, 586-587), `src/parse/enforce-structure.ts` (line 664), `src/parse/parse.test.ts` (line 284), `docs/grammar/advanced/stand-in-roles.md` (line 151).
7. **C7, leaf: Part 4, Part 8's named rows `sentence.bodyClause.topicMarker`, `tone.scope.island`, `sentence.npPackage.Citation`, and Part 8 step 4 on its files (D11, D12, D13, D14, D25).** `src/grammar/topic.ts` (line 207; reasons at 52-54, 120, 123), `src/grammar/dependents/linkers.ts` (line 28), `src/grammar/spans/words.ts` (lines 91, 116, 167), `src/grammar/clause/core.ts` (lines 423-424), `src/grammar/clause/modifiers.ts` (line 181; reasons at 368, 455, 485), `src/grammar/restrictors/core.ts` (lines 28-82, 259-261), `src/grammar/feelings/more.ts` (line 25; reasons at 59-61), `src/grammar/endings.ts` (line 313), `src/grammar/spans/islands.ts` (line 164; reasons at 176, 309).
8. **C8, leaf: Part 7, Part 8 items 133, 129, 126 and the named row `sentence.gCoordPart.gJoinClose`, and Part 8 step 4 on its files (D20, D21, D22, D23, D24, D25).** `docs/grammar/beginner/fill-ask-jobs.md` (lines 175-177), `docs/grammar/beginner/joins.md` (line 327), `src/grammar/joins/lists.ts` (lines 435, 580-592; reasons at 460, 530, 556, 574, 592), `src/grammar/dependents/stand-ins.ts` (line 48), `src/grammar/comparatives/core.ts` (lines 155-174; reason at 31), `src/grammar/sakes/bars.ts` (lines 236, 267), `src/grammar/intention/core.ts` (line 316), `src/grammar/knowing/holder.ts` (line 172), `docs/grammar/beginner/dependents.md` (only if `#dependent-clauses` shows no such example).
9. **C9, leaf: Part 8 step 4, first half, 25 reasons (D25).** `src/grammar/plurality.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/relations/core.ts`, `src/grammar/relations/same-role.ts`, `src/grammar/sakes/core.ts`, `src/grammar/feelings/core.ts`, `src/grammar/predication/core.ts`.
10. **C10, leaf: Part 8 step 4, second half, 16 reasons (D25).** `src/grammar/speech/turns.ts`, `src/grammar/spans/core.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/roles/core.ts`, `src/grammar/comparatives/arity.ts`, `src/grammar/joins/universals.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/hooks/discourse.ts`, `src/grammar/fill-ask.ts`.

Left to another story: the two `noTeaching` reasons of `src/grammar/questions/core.ts` (lines 72 and 190), and any row of that file the wider prefer check fails (`realizer-follow-ups-2026-12-17` edits it).

D36, the owner's `verify --changed` and full `verify` at the phase's end, after the last merge (D36).

## Open files

None yet.

## Facts

- The context threshold is 300k; the leaf cap is 8.
- Probes at the fork (`7e7e406b1`): `zogozelx g+2%,300 vehohel.` gives `[z-cat-x | g-2yo,300] | v-sit` and `zogozelx g+2,300% vehohel.` gives `g-2,300yo`; `yel thahum blar` gives `bl-wh` (so do `thovam`, `thohem`), bare `thahum blar` gives `bl-something`; `zazozon vayebel darl gamahum zalazun vowurol.` gives `[d-that-clause | g-challenge]`; `zazozon vayebel darl zalazun varn zahelan vehohel.` is refused (two nouns of one role); `zogozelx g+5,860 vuzuvem.` and `g+5860` both give `v-exist` with one value; `zramomxaram` gives `z-zero.about-x-debt`.
- A leaf moves a Part 8 step 4 quote only when the move needs no edit outside its own files; when the old section's sentence would lose its only verdict and its verdict lives in another cluster's file, it keeps the reason and says so.

## Decisions settled

None yet. The story settles its own choices (the shape name `binding`, the one no-spelling sentence, the boolean `percentNotLast`, `yel` in the table cells, keeping the `joins.md` example). Its conditional stops stay open until the work reaches them: Part 11 step 2 (a form in both hook kinds that changes a code or gloss becomes an idea) and Part 9 step 4 (a row whose fix needs a realizer change is reported).
