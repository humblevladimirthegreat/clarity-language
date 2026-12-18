# Differences a rule of settling covers (leaf C2)

## 1. *Even if* has no solver reading (rule 6)

- **Anchor and quote:** `because-and-iff.md#unless-and-even-if`, "*Even if* = `thezem thohem blarl`: the *although* hinge `thezem` right before `thohem`; the condition is not claimed and the outcome holds either way (`zazozon vowurol thezem thohem blarl zalazun vezuvel.`)."
- **Rule:** 6, a reading the page teaches and the engine leaves out.
- **Forms (parse.mjs):** `zazozon vowurol thezem thohem blarl zalazun vezuvel.` → `z-Azozon | v-walk | th-although | [th-if | bl-that-clause] | z-Alazun | v-sleep`; `zazozon vowurol thezem thohem blerulal.` parses too (a `hingeStack` accept witness).
- **Engine now:** the reader gives both frames on one hosted clause, `although` over `if`. The solver leaves the turn (`left t:0.0 noRow overlay:clause_hinge:th`; row 59 on `overlay.ezem.th` lists *even if* among what stays left): after the example, `yel zazozon vowurol.` and `yel zalazun vezuvel.` are both unknown. The page wants the walk claimed and the sleep not claimed.
- **Fixtures and tests that derive the forms:** `src/grammar/causation/because.ts` (`hingeStack` accept, 2), `src/interpret/read.test.ts` (2), `src/interpret/standing.test.ts` (2), `src/interpret/translate.test.ts` (2; line 297 is a holder over `thezem thohem`, which may assert the turn is left), `src/parse/invalid-forms.test.ts` (1), `src/spec/fixtures/lending.spec.ab:82`, `src/spec/fixtures/lending-summary.spec.ab:36`.
- **Change:** row: a `solve` entry for the stack, as a `hinge.although` over `hinge.if` pair exception in `hinge.ts` (or on `overlay.ezem.th`): `holds(Out) :- on(Id).`, with the condition not claimed, and the *although* marker if wanted. Page: none. Engine: the solver's hinge translation gains the pair. Then the pending entry becomes a cite on the new pair or `overlay.ezem.th`.
- **Recommendation:** the engine side (the solver gains the reading). The page's reading is the reason the stack exists, and the parser already reads it. Confidence: medium-high.

## 2. CAUSE after a hinge parses (rule 1, with rule 4 for the id)

- **Anchor and quote:** `cause.md#mechanism`, "`thewom` right before a hinge: the hinge still names the condition (its `bl-` word), and CAUSE says that condition is how the result is produced (the mechanism)." (prose: "add the stance word **`thewom`** … right before the hinge").
- **Rule:** 1, a form rule the engine misses. If the engine side is taken, rule 4 applies too: `hingeStack` raises the rejection, so the witness goes on that row.
- **Forms (parse.mjs):** `zalazun vobuvul thahum thewom blavulul.` parses as `z-Alazun | v-pour | th-because | [th-CAUSE | bl-fire]`. The reader gives both frames hosting `blavulul`, ordered `clause_hinge:th > cause:th`, which is the reverse of `thewom thahum` (`cause:th > clause_hinge:th`). `zalazun vobuvul thohem thewom blarl zazozon vezuyol.` is already rejected (`standInHost`).
- **Engine now:** `enforceHingeStack` (`src/parse/enforce-structure.ts`) does not count a hinge with no `/b/` right before CAUSE as a stack, so the parser accepts it with a covering no page reads.
- **Fixtures and tests that derive the form:** none. `find.mjs --seq overlay=ahum|ohem|ebem|ewum|ezem|ovam overlay=ewom` finds 0 in `src` and in `docs/grammar`.
- **Change (engine side):** `hingeStack` gains the reject witness `zalazun vobuvul thahum thewom blavulul.`, `enforceHingeStack` throws `hingeStack` for a clause hinge right before CAUSE, and its message or `advice` names `thewom` + hinge as the order. Page: none. **Page side (other option):** `overlay.ewom.th` gains the form as an `accept` witness with a reading, and the page says what the reverse order means.
- **Recommendation:** the engine side. A because hinge over CAUSE has no reading a page gives, and that is the same reason `hingeStack` rejects every stack no page reads (its `note`). Confidence: medium.

## 3. The solver leaves every CAUSE clause unread (rule 6)

- **Anchor and quote:** the same sentence as 2. The pending entry names both differences.
- **Rule:** 6, a reading the page teaches and the engine leaves out.
- **Forms (reading.mjs probe):** `zazozon vowurol thewom thahum blerulal.`, `zazozon vowurol thewom thohem blerulal.` and `zalazun vezuyol thewom blazozon.` are each `left t:0.0 noRow overlay:cause:th`. Even the outcome (`yel zazozon vowurol.`, `yel zalazun vezuyol.`) is unknown.
- **Engine now:** there is no solve row for `overlay:cause:th` or `overlay:cause:w`, so the whole turn is left.
- **Fixtures and tests that derive CAUSE:** `src/grammar/causation/core.ts` (16 witnesses), `src/grammar/causation/because.ts` (1), `src/grammar/clause/modifiers.ts` (1), `src/interpret/read.test.ts` (2), `src/parse/sentence-parser.test.ts` (2), `src/parse/parse.test.ts` (1), `src/parse/invalid-forms.test.ts` (1), `src/realize/claim.test.ts` (1), `src/round-trip/round-trip.test.ts` (2), `src/find/query.test.ts` (2). Docs: 27 examples of CAUSE before a hinge.
- **Change:** row: a `solve` on `overlay.ewom.th`. Before a hinge: the hinge's own rules (rows 5 to 7, 10, 21), plus a mechanism marker on the condition and outcome. With its own `bl-` word (*make*): the outcome claimed, plus a causer marker. Page: none. Engine: the solver's translation gains the rows.
- **Recommendation:** the engine side. It needs a ruling on the marker's encoding (rule 7 if a page calls it the same as another form; none does), so the user decides the term. Confidence: medium.
