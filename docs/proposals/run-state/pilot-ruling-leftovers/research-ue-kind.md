# Research: `ue` with a kind word (decision 9)

## Question

`zuel gogozel vezuvel.` parses, and the `pluralKindAfterUniversal` message (`src/parse/constructions.ts:880`) names `zuel` / `zuem`, but no page gives the form a reading. Should it be taught (a), reserved (b), or left (c)?

## Evidence

- **Parser.** `KIND_SERIES = {ua, ue}` (`src/parse/series.ts:27`). After either join, a `/ɡ/` word is the shared kind (`shared.kind` row, `src/grammar/joins/universals.ts`, which already lists `zuel gogozel vezuvel.` under `accept`). Its `-x` is refused in `enforceShared` (`src/parse/enforce-structure.ts`). The row's cite quote covers `ua` only: "The kind word after the `ua` join takes no `-x`, because *every cat* already covers every member" (`universals-domains.md#universals-domains-generics`). So the rejection of `zuel gogozelx` points to a page that never teaches it.
- **Parse and gloss.** `zuel gogozel vezuvel.` gives `[z-anything-but | g-cat] | v-sleep`, `zuem …` gives `anything-but.open`, and `zodozel zuel gogozel` gives `[z-dog | z-anything-but | g-cat]`. The gloss for standalone `zuel` is also `anything-but` (`zazozon duel vayebel.` gives `d-anything-but`), although set-joins.md's standalone table reads it as *anything (goes)*. Standalone `dual` gives `d-everything`, so `ue` lacks the position split that `ua` has.
- **Reader.** `zuel gogozel` gives only `link shared shared:kind`, with no frame. `zual gogozel` gets `frame binder joinSeries:ua`. Solver rows 8 and 10 need that binder, and row 25 (`ue`) works on listed items, so no row reads the form.
- **LLM prompt.** It has no note for the form. The nearest example it shows is "anything but tea and coffee", so a reader is steered to *anything but cats*, the wrong side of the join.
- **Doc examples.** `find.mjs --same-clause --seq series=ue role=g` finds 0. The same query for `-r` finds 1, so the search works.
- **Pages that already compose a reading:**
  - list-structure.md, in the SHARED `/ɡ/` table: "`ua` / `ue` | the kind or domain that an *every* phrase covers".
  - universals-domains.md#kind-domains: "The bounding word works after the other joins too, and the join keeps its own meaning".
  - set-joins.md#set-joins-with-one-item-or-none: standalone `zuel` is *anything (goes)*, and `zuem` is *anything offered*.
  - rank-joins.md: `ue` "offers the rest as a free choice".

  Taken together, `zuel gogozel` = *any cat (goes)*, a free choice over the kind. `zodozel zuel gogozel` = *any cat but the dog*, by the leftover rule on universals-domains.md. The reading follows from these rules. What no page has is an example, the no-`-x` reason for `ue`, and a reader/solver row.
- **Neighbours.** `zogozel zer` (single-item `-r`, *any X*: one member you don't name) and plain `zer gogozel` (`shared:ordinary`) already cover *any one cat*. A command with a first-mention noun already means *whichever the listener picks* (joins.md). `zuel gogozel` is not the same: it says every cat is an acceptable pick (*any cat will do*, *any cat is fine*), which matches `zuel`'s *anything goes*. A second form near `zer` is not a cost.
- **Registries.** Nothing in design-decisions.md or unassigned-reserved.md covers `ue` + kind. One open entry in unassigned-reserved.md (rank or route join thresholds) says a number after `zuel` is a SHARED word that counts the list. PR1 has just landed that rule.

## Options, by effect on learners

- **(a) Teach it.** Add a row and an example to universals-domains.md#universals-domains-generics, or a line under set-joins.md's standalone `zuel` row: `zuel` + SHARED `/ɡ/` = *any K (goes)*. Give the no-`-x` sentence its own reason: *any cat* offers members one pick at a time, so the kind stays singular. The rejection message, the list-structure row and the bounding-word rule then all agree. The learner learns little that is new, because the form is what they would build from rules they already have. The gloss (`anything` when nothing comes before the join), the LLM note and a solver row (a free-choice row, or a logged `noRow`) follow from this.
- **(b) Reserve it.** This breaks a pattern learners already have. list-structure.md would have to drop `ue` from its row, and the kind-domains rule ("works after the other joins too") would need an exception. The reservation must also let a counting number through after `zuel`, which PR1 just allowed. Learners have one more exception to remember, and a form they would naturally make gets refused.
- **(c) Leave it.** The form parses with no reading, the gloss points to the opposite meaning, and the `-x` rejection cites a page that doesn't support it. Learners and the LLM reader keep getting it wrong.

## Recommendation

**(a), medium confidence.** This firms up the draft's "(a) if wanted, else (b)" (low). The reading is mostly not new: two pages already give it (list-structure's `ua` / `ue` row and the kind-domains bounding rule), and the only new teaching is the `-x` reason. Option (b) costs learners an exception against rules they already have, plus a carve-out for numbers. Option (c) leaves a misleading gloss. The confidence is not high because two things are still the user's to decide: the English (*any K (goes)* as free choice, compared with `zer`'s *any one K*), and the solver row's shape.

Side finding, whichever option is chosen: the standalone `zuel` / `zuem` gloss (`anything-but`) disagrees with set-joins.md's *anything (goes)* / *anything offered*.
