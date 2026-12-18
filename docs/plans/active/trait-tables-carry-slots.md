# trait-tables-carry-slots: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (each slot has a class; one function gives the end, `kept`, `quote`, `aside` cells; cited overrides; the written table is the test's fixture): C1, open.
- D2 (`carries` and `inShortReply` derived from `layer` and `carry`, NOTIONAL's `supposition` and the short-reply exceptions as cited overrides): C2, open.
- D3 (decision 1 of `trait-tables.md#open-decisions`, (a): a cite map beside the overrides): C1, open.
- D4 (`interpreter.md` *Discourse slots* describes the derivation): C3, open.
- D5 (`engine-diff --diff` shows no difference): checked at the phase's end, open.
- D6 (`grammar-rows -- --check` passes): C2 and the phase's end, open.
- D7 (`unassigned-rows -- --check` passes): the phase's end, open.
- D8 (the `expandRows` snapshot test passes): the phase's end, open.
- D9 (the derived-equals-written slot test passes): C1, open.
- D10 (`verify -- --changed` passes): each cluster, open.
- D11 (`npm run build` is clean): the phase's end, open.
- D12 (the slot-end function `slotEnd` reads the derived table; the parser's tests pass unchanged): C1, open.

- C1 (D1, D3, D9, D10, D12): landable.
- C2 (D2, D6, D10): landable.
- C3 (D4, D5, D7, D8, D11): landable.

Forecast: C1 about 12k, C2 about 25k, C3 about 6k of reads and edits; one phase, as the story's size 1 says. No resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

- **C1** (D1, D3, D9, D10, D12), the slot table from carry classes: `src/parse/discourse-slots.ts`, `src/parse/discourse-slots.test.ts`. `scripts/page-readers.ts` reads `DISCOURSE_SLOTS[].anchors` and `slotCells()`, whose shape stays, so it needs no edit.
- **C2** (D2, D6, D10), `carries` and `inShortReply` derived: `src/grammar/traits.ts`, `src/grammar/traits.test.ts`, `src/grammar/types.ts` (`FamilyRow`, `DerivedFamilyRow`), `src/grammar/check.ts` (`checkTraitCites`), `src/grammar/stamp.ts` (`WORDS_ONLY`), `scripts/lib/grammar-rows-impact.ts` (the discourse-slots entry reads `carries`), `scripts/lib/design-search/count-rows.ts` (counts `family.carries`), and the family rows: `src/grammar/knowing/holder.ts`, `src/grammar/knowing/core.ts`, `src/grammar/knowing/say.ts`, `src/grammar/residue/core.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/residue/phase.ts`, `src/grammar/hinge.ts`, `src/grammar/sakes/core.ts`, `src/grammar/sakes/bars.ts`, `src/grammar/joins/universals.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/speech/frames.ts`, `src/grammar/spans/core.ts`, `src/grammar/restrictors/core.ts`, `src/grammar/intention/core.ts`, `src/grammar/intention/ability.ts`, `src/grammar/feelings/more.ts`. `src/grammar/render.ts` reads the derived row and needs no edit; `src/parse/scope-rows.ts`, which the story names, reads neither field.
- **C3** (D4, D5, D7, D8, D10, D11; the phase-end checks run after it), docs: `docs/meta/interpreter.md` (*Discourse slots*), `docs/meta/grammar-tables.md` (the paragraph on what the traits derive, which says `carries` is still written).

## Open files

none.

## Facts

- The slot classes are the epic's (`trait-tables.md#carry-slots`): `frame` (`carriedFrame`, `supposition`), `thread` (`topic`, `answer`), `pointer` (`resume`, `rolePointer`, `tag`, `standInBack`, `hookResume`, `asOfResume`, `sentenceBefore`), `address` (`listener`, `addressees`), values of `TRAIT_CARRIES` (`src/grammar/traits.ts`).
- The written table has no `unstated` cell today.
- `inShortReply` today, by family layer: every `claim` family is `carried` but `stance`, `hinge` and `bar` (`dropped`); every other layer is `dropped` but `sake` and `contrary` (`carried`). A form's own `inShortReply` (on `forms[]`) stays written.
- The section stamps hash the derived family rows minus `WORDS_ONLY` keys (`src/grammar/stamp.ts`), so the derived row must keep `carries` and `inShortReply` as they are, and any new written field must be in `WORDS_ONLY` or stripped from the derived row.

## Decisions settled

- **The class rule's goodbye cell** (autonomous, Code shape): a goodbye ends `frame` and `address` at once, every speaker's; it ends `thread` and `pointer` after the goodbye sentence, which still reads them. The `pointer` rule follows its four slots with an event-sentence cell (`standInBack`, `hookResume`, `asOfResume`, `sentenceBefore`), so `resume`, `rolePointer`, `tag` and the topic are the goodbye overrides: four overrides against five the other way. The epic's *apart from the eventSentence cells of `asOfResume`* was written before those cells existed.
- **The by-the-way cell** (autonomous, Following the grammar): the epic's rule names no class for *by the way*; the table ends `frame` and `thread` there, so the rule does, with no override.
- **The override fields** (autonomous, Code shape): a family row states `carryCite` (the cite of the carried frame its traits derive), `carrySlot` (`{ slot: "supposition", cite }`, NOTIONAL's override) and `shortReply` (`{ value, cite }`, where the layer rule does not give it); `deriveFamilyRow` writes `carries` and `inShortReply` as before, so the blocks and stamps do not move.
- **`stance` is a short-reply override too** (autonomous, Following the grammar): the epic lists sake, contrary, hinge and bar; `stance` (`claim`, `dropped`, its words are `/th/`) is the fifth family the layer rule does not give, which D2's *each family the rule does not give* covers.
