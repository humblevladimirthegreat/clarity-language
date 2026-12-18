# Differences (leaf C6)

## contrary-to.md#contrary-to-holder: MAY right before `thezem`

- **Quote** (agent summary): "MAY right before `thezem` hedges only the expectation: `zazozon vowurol thomam thezem blerulal.`" The prose says the same ("[MAY](/knowing#may) right before `thezem` hedges only the expectation in the same way.", today a prose noise entry in residue/contrary.ts).
- **Rule:** 6 (a reading the page teaches and the engine leaves out).
- **Forms** (parse.mjs): `zazozon vowurol thomam thezem blerulal.` = z-Azozon | v-walk | th-MAY | [th-although | bl-rain]; `thomam zazozon vowurol thezem blerulal.` parses too.
- **Engine now:** `reading.mjs` gives both texts the same reading, `order overlay:may:th:may > overlay:clause_hinge:th (rule)`, with no mark that MAY takes only the expectation (a holder right before `thezem` gets `values.reach: "expectation"` in `copyScope`). The solver leaves MAY right before `thezem` unsolved ("MAY right before `thezem` … stay left", dependents/hinges.ts solver row 21). The realizer writes MAY before the verb, so the position is lost.
- **Fixtures and tests** (`find.mjs --seq overlayKind=may raw=thezem src`): `src/interpret/translate-although.test.ts:55` ("MAY right before `thezem` stays left": `left` is `overlay:clause_hinge:th`); `src/round-trip/round-trip.test.ts:239` (realizes it as `zazozon thomam vowurol thezem blerulal.`). Docs: only contrary-to.md:257.
- **Change:**
  - Row: a `stance.may` over `hinge.although` pair exception (beside the holder × `hinge.although` one in knowing/holder.ts) whose rule is `holds(may(although(Cond, Out))) :- on(Id).` for MAY right before `thezem`, with `holds(Out)` and `holds(Cond)` kept as your claim, cited on contrary-to.md#contrary-to-holder; and a `differ` pair on a hinge or MAY row, `["zazozon vowurol thomam thezem blerulal.", "thomam zazozon vowurol thezem blerulal."]` (MAY elsewhere wraps all three, as a holder elsewhere does). Then cite the summary sentence on that row and drop its pending entry and the prose noise entry.
  - Engine: the reader marks MAY right before `thezem` `reach: "expectation"` as `copyScope` does a holder; the solver's hinge row 21 gains the rule; the realizer keeps MAY right before `thezem` (`placeStanceWords`, as for a held seam word), so round-trip.test.ts:239 expects the input back, and translate-although.test.ts:55 asserts the new terms instead of `left`.
  - Page: none; it already teaches the reading.
- **Recommendation:** engine side, by rule 6 (medium confidence): the page states the reading in two places and models it on the holder case, which the engine already reads this way.
