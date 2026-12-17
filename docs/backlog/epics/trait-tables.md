# Trait tables: the engine's box, carry and row tables derived from traits

**Status:** READY, 2026-12-07. Drawn from the idea `grammar-simplification.md` and the audits `grammar-simplification/traits-scope.md` (§3b) and `grammar-simplification/metrics.md` (§3–4). Decided 2026-12-07 (user, the recommendation): [cites on derived cells](#decision-cites) (a), each derived box and carry cell keeps its own page cite in a cite map beside the overrides. Decided 2026-12-17 (user): the impact report of the lone story `grammar-rows-impact` learns the derived cells in a story of this epic, [change impact on derived tables](#impact). No open decisions.


**Related:** the family profiles in `src/parse/scope-profiles.ts`; the engine tables in [interpreter.md](../../meta/interpreter.md) ([boundaries](../../meta/interpreter.md#boundaries), [discourse slots](../../meta/interpreter.md#discourse-slots)); the row fields in [grammar-tables.md](../../meta/grammar-tables.md) ([what a row holds](../../meta/grammar-tables.md#rows), [positions and scopes](../../meta/grammar-tables.md#positions), [tools](../../meta/grammar-tables.md#tools)); the glossary of trait values, [word-reach.md](../../grammar/intermediate/word-reach.md); code [scope-profiles.ts](../../../src/parse/scope-profiles.ts), [scope-rows.ts](../../../src/parse/scope-rows.ts), [boundaries.ts](../../../src/parse/boundaries.ts), [discourse-slots.ts](../../../src/parse/discourse-slots.ts), [scope.ts](../../../src/parse/scope.ts) (`FrameReach`), [types.ts](../../../src/grammar/types.ts) (`FamilyRow`, `MemberRow`, `Reach`, `SCOPES`), [expand.ts](../../../src/grammar/expand.ts) (`expandRows`), [check.ts](../../../src/grammar/check.ts), [render.ts](../../../src/grammar/render.ts), [page-readers.ts](../../../scripts/page-readers.ts), [frames.ts](../../../src/find/frames.ts). Consumer: the idea `syntax-highlighting.md`.

**Depends on:** `scope-traits.md`, `simplify-clause-words.md`, `simplify-feelings-sakes.md`, `simplify-hooks-relations.md`, `simplify-knowing.md`, `simplify-numbers.md`, `simplify-reference.md`, `simplify-speech-spans.md`. **Order:** the joins epic is not a dependency: its built stories have landed, and its two left (`simplify-joins-adjective-swap`, `simplify-joins-front-joins`) wait on no date, so they run after this epic and change the join rows through the traits and tables it leaves (the shared-item-after-a-list-join rows of [word-kind traits](#word-kind-traits) among them). The epics `executable-grammar-tables.md` and `after-the-tables.md` have no part left to plan (the first split its rest into ideas, the second landed all three parts), so neither must land first. Two of their leftover ideas touch the same rows: step 2 of `word-grammar-from-rows.md` (generating `word.peggy` from the rows) would read the word-kind traits of [word-kind traits](#word-kind-traits), so it should come after this epic or be planned with it; `numeric-prefix-bodies.md` edits `numeric-prefixes.ts` rows, so it should not run beside [word-kind traits](#word-kind-traits).

**Areas:** `language`

**Design authority:** *none*. No form is newly accepted or rejected, no reading changes, and no rejection id, message, construction id or witness changes. Every derived table equals the table written today (at the time the story runs, after the cluster epics); a difference is an override with its cite, never a change. Data formats change only inside `src/grammar/` and the three engine tables, and `expandRows` writes the same rows as before.

## Problem

The engine already decides frame pairs from a few properties: nine ordered rules over the family profiles give 154 of the 158 pair rows, and a test checks the derived rows against the old hand-written table. Everything around it is still written cell by cell.

- **The box table** (`BOUNDARIES`, 7 nested kinds × 8 travelers, 56 cells) and **the carry table** (`DISCOURSE_SLOTS`, 13 slots × 5 end events plus `kept`, `quote`, `aside`) are filled in by hand. Each cell repeats what a property of its box or its traveler already says, so a new traveler or box decides 7 or 8 cells one at a time.
- **The family rows say the same thing twice.** Epic `scope-traits.md` (story `scope-traits-row-fields`) added a `traits` field (`reach`, `order`, `layer`, `owner`, `carry`, `doubling`; `src/grammar/traits.ts`) on family and member rows, and `traits.test.ts` checks it against `seat`, `remark`, `escapes`, `carries` and `asks`. Both stay written, and the channel's three member cases still state by hand what `layer: ground` predicts.
- **Four lists name reach sizes:** the learner's values on `word-reach.md` (`word` < `operand` < `span` < `clause` < `onward` < `sentence` < `talk`), `FrameReach` (`clause`, `adjective`, `list`, `noun`, `word`, `nested`), `SCOPES` (`unitList`, `listPart`, `island`, `clause`, `mainClause`, `sentence`, `talk`) and `ConstructionRow.reach` (`Reach`: `none`, `antecedent`, `clause`, `fence`, `priorSentence`). The last is not a size at all but what a rule depends on, and it shares the field name.
- **Row shapes repeat across families** (metrics §3): 23 seat-letter rows each with a `reserved.` twin, 16 allowed / reserved pairs, 22 plural rows over 6 families, 21 anaphor-binding rows over 5, 7 retired-root rows, 7 ending rules for closed words, 11 host rules, 7 offset-sign uses, 7 shared-item-after-a-list-join rows, and 102 `overlay.<sense>.<letter>` rows written by hand beside 22 set rows that already write 148 such rows. Each is one rule stated per family, so a family can drift from the others unseen.

## Goals

1. The box and carry tables are derived from traits of the box, the traveler and the slot, with each cell a page states differently kept as an override with its cite, and a test that the derived table equals the one written today, cell for cell, as the pair table has.
2. The family-profile fields that `traits` predicts (`seat`, `remark`, `escapes.holder`, `asks`, `carries`, the channel's member cases) are derived from it and no longer written.
3. One ordered reach scale: `FrameReach` and `SCOPES` each map onto it, and `ConstructionRow.reach` is renamed so the word *reach* means one thing.
4. Each repeated row shape of metrics §3 is stated once, as a trait or table that `expandRows` writes out into today's rows.
5. A new family, box, slot or word kind must state its traits, so its pair rows, box crossings, carry and reserved complement are decided at once and checked.
6. `npm run grammar-rows -- --impact` names the derived cells a change to rows or traits moves ([change impact](#impact)).

## Non-goals

- Any reading or form change, including those the audit lists as grammar changes (traits-scope §4): they belong to `scope-traits.md` and the cluster epics, which land first.
- Deriving `wrap` and `composesWith`: they are solver semantics, and stay hand-written (traits-scope §3b).
- Collapsing `FrameReach` values into the scale's values. `adjective`, `noun`, `list` and `word` are all `operand`, but the reader, the realizer and `find.mjs` (`REACHES`) branch on them; they stay, and each maps to a level.
- Folding rejection ids. The retired-roots list keeps each root's own id and message (the audit counts *7 ids → 1*): one id would change the learner's error text and lose each root's advice.
- The other row shapes of metrics §3 (an `-m` introduces / `-r` resumes ending trait, placement at one site, a stacking trait) and the 42 predicate functions waiting on a field (metrics §4); they stay for a later idea.
- The learner badges and the glossary: `scope-traits.md` owns them.

## Design

Counts are the audits' (2026-12-07); each story recounts with `npx --no-install tsx scripts/lib/design-search/count-rows.ts` (or the engine tables' own tests) at its start, since the cluster epics change rows first. Every item is **no reading change**, and each story saves an `engine-diff` record before its first edit.

### One reach scale {#reach-scale}

(traits-scope §3b, *Unify the reach vocabularies*.)

- The scale `word < operand < span < clause < onward < sentence < talk` is the one ordered list. It exists already: `TRAIT_REACHES` and its type `TraitReach` in `src/grammar/traits.ts`, which `scope-traits-row-fields` added for `traits.reach`. The two maps below sit beside it.
- `FrameReach` keeps its values; a total map gives each its level (`adjective`, `noun`, `list` → `operand`; `word` → `word`; `nested` → `span`; `clause` → `clause`). `forms[].reach` keeps its value and gains the level by the map.
- `SCOPES` keeps its values, which name parser sites; a total map gives each its level (`unitList`, `listPart` → `operand`; `island` → `span`; `clause`, `mainClause` → `clause`; `sentence`; `talk`). A one-to-one rename is not possible: two pairs share a level.
- `ConstructionRow.reach` (`Reach`) is renamed `dependsOn` (type `DependsOn`) across its rows (28 written, 38 after `expandRows`, on 2026-12-17), the check, the registry readers and the renderer. Its values stay. The generated row blocks then print `dependsOn`, so the blocks of the pages these rows cite go stale and are refreshed at the merge.
- `grammar-tables.md` [positions and scopes](../../meta/grammar-tables.md#positions) and [what a row holds](../../meta/grammar-tables.md#rows) state the scale and the two maps once.

### Profiles and boxes from traits {#boxes}

(traits-scope §3b, the `seat` to `boundaryCells` lines; T6.)

- **Profile fields.** `seat` (`reach: sentence` ⇒ edge), `order` (`free` ⇒ today's `commutes`), `remark` (`layer: remark`), `escapes.holder` (`owner: speaker`), `asks` (`layer: ground` or `act`) and the channel's three member cases (`layer: ground` commutes with each remark and covers a hinge) are derived from `traits` in `scope-rows.ts`. A row where the rule would give another result keeps its written value as an override with its cite: NOTIONAL keeps text order against remarks and the hinge, the audit's case (traits-scope §4 row 6). The cites the fields carry today move to the trait (or stay on the override). `derivePairRows` and `explainPair` give the same rows, kinds, cases and anchors; the pair test is unchanged. The machine badge in `render.ts` prints the derived values, so the blocks do not change.
- **Box kind.** Each nested kind gets a `box` trait: `part` (`member`, `island`), `argument` (`standInDependent`, `slotDependent`, `grounds`), `speech` with its speaker (`quote`: another speaker; `aside`: yours).
- **Traveler traits.** Each of the 8 columns states its reach, layer, owner and carry class (`outerFrames`: `clause` and the edge's `sentence`; `holder`: `ground`; `carryStart` / `carryEnd` / `carried`: `talk`, class `frame`; `binder`: `onward`; `boundTag`: `onward` by resolve; `tone`: `onward`).
- **Derivation.** One function gives each cell's verdict and `via` from the box rule of T6 (a `part` box is open inward to all that reaches the clause around it; an `argument` box keeps out the outer `clause`-reach frames and lets in `view` ownership, `onward` binders, tone and `talk` frames; a `speech` box lets nothing in, and `talk` only into your own aside for shared slots). Every cell the rule does not give, and every `unstated` and `today` cell, is an override in `BOUNDARIES` with its cite and today's behavior (the audit expects about 6 of 56, chiefly the `grounds` row and the channel-into-grounds link). Every derived cell keeps its page cite in a cite map beside the overrides ([cites on derived cells](#decision-cites) (a)). The family rows' `boundaryCells` keep their cites and are checked against the derived table, as today against the written one.
- **Test.** The written table moves into the test as a fixture; the derived table must equal it cell for cell (verdict, `via`, `today`, anchor). `interpreter.md` [boundaries](../../meta/interpreter.md#boundaries) states the box kinds, the traveler traits and the rule, and the overrides stay in `src/parse/boundaries.ts`; `src/parse/scope-profiles.ts` says which profile properties are derived and from which trait.
- `traits.test.ts` today holds each row's `traits` to its written fields, one numbered rule per field; those rules become the derivation, and the test checks the overrides instead. The header of `src/grammar/traits.ts`, which says nothing derives from the traits yet, says what does.
- The `word-reach.ts` missing-field note (the force family's join-member cell has no room for its quote) is checked against the derived table: if the derived cell carries it, the note goes; otherwise it stays.

### Carry slots from carry classes {#carry-slots}

(traits-scope §3b, the `carries`, `inShortReply` and `DISCOURSE_SLOTS` lines; T5.)

- Each slot states its class, one of the `TRAIT_CARRIES` values: `frame` (`carriedFrame`, `supposition`), `thread` (`topic`, `answer`), `pointer` (`resume`, `rolePointer`, `tag`, `standInBack`, `hookResume`, `asOfResume`, `sentenceBefore`), `address` (`listener`, `addressees`). The four pointer slots added since this design was written (`resume`, `rolePointer`, `tag`, `asOfResume`) fit the `pointer` rule cell for cell, apart from the `eventSentence` cells of `asOfResume`. One function gives the end cells, `kept`, `quote` and `aside` from the class's rule (a goodbye ends every class; a quote starts with nothing carried; a statement word ends only `frame`; *next* ends `thread`; `pointer` and `address` enter your aside).
- Overrides keep each cell the class rule does not give, with its cite: the topic against the blank on the aside and on the goodbye sentence, `addressees` never ending on a new value, the carried frame blocked from an aside (`spans.md#asides-th`), the `eventSentence` cells, every `unstated` cell. Every derived cell keeps its page cite in a cite map beside the overrides ([cites on derived cells](#decision-cites) (a)). The written table becomes the test's fixture; the derived table must equal it.
- `carries` on the family rows is derived: `layer: ground` with `carry: frame` ⇒ `carriedFrame`, on the members that state it where only members do (the stance family's channel). NOTIONAL is a family whose traits are the holder's (`ground`, `frame`), so its `supposition` is a cited override. `inShortReply` is derived from `layer` (`claim` ⇒ `carried`, any other ⇒ `dropped`), with the families that rule does not give as cited overrides: on 2026-12-17, sake and contrary carried, hinge and bar dropped. Aligning them is not this epic's.
- The parser's one slot-end function, which `engine-gap-classes.md#carry-consumers` builds over the written table, reads the derived table instead.
- `interpreter.md` [discourse slots](../../meta/interpreter.md#discourse-slots) states the four classes and their rule once, then each slot's overrides.

### Word-kind traits {#word-kind-traits}

(metrics §3, rows *Seat letters*, *X / reserved.X twins*, *Plural*, *Retired roots*, *Ending rules*, *Host rules*.)

- **Seats.** A closed word kind states the role letters it fills (`seats`); `expandRows` writes the allowed row and its `reserved.` twin with the letters left over, each with today's id, rejection id, message, witnesses and cite (`pointerSlot`, `sakeSlot`, `tagSlot`, `labelReachSlot`, `roleCompoundSlot`, `abilitySlot`, `prescriptionSlot`, `spanSlot.*`, `hookPrefixSlot`, `hookedJoinSlot`; `reserved.nameInstanceSlot` has no allowed row left).
- **Twins.** Any other allowed row with a `reserved.X` complement (`pluralOnPos`, `tagEnding`, `sakeEnding`, `barKind`, `sameRoleSides`, `stackedJoinResume`, and the rest of the 16) is written once, with the complement's own id and message on the row.
- **Plural, endings, hosts.** A word kind states `plural` (yes, no, reserved), its allowed endings, and `hosts` / `hostedBy`, each expanding to the rows that state it today (`word.plural.*`, `joinPlural`, `tagPlural`, `numberPlural`; `unpickedEnding`, `reserved.identityEnding`, `reserved.sameRoleEnding`; `holderHost`, `sayHost`, `wNoHost`, `standInHost`, `slotlessHost`, `asOfPerHost`, `reserved.blNoHost`).
- **Retired roots.** One list of retired roots, each entry with its letters, root, ending limits and own rejection id and message, expands to the 7 `closed` rows.
- A field goes in only where every row it replaces expands back field for field; a row that does not fit stays as written and is listed in `grammar-tables.md`. `grammar-tables.md` [what a row holds](../../meta/grammar-tables.md#rows) states each new field.

### Shared tables {#shared-rows}

(metrics §3, rows *Anaphor binding*, *Hosted `/b/` offset sign*, *Shared item after a list join*, *Overlay sense × letter*; metrics §4 *Binding*.)

- **Anaphors.** One table keyed by anaphor kind (`content`, `number`, `role`, `tag`, `topic`, `landmark`, the pointers) gives each kind's `dependsOn` (`antecedent`) and its unbound behaviour; it expands to the 21 `resolve.<kind>.bound`, `resolve.<kind>.unbound` and `<kind>Unbound` rows, each in its own family's file, so blocks and coverage stay where they are.
- **Offset sign.** One trait states the hosted `/b/` amount or offset sign once (D-10's rule), and the 7 uses (`channelOffsetSign`, `.live`, `.plan`, `asOfOffset`, `intentionHost`, `standInHostUndo`) name it.
- **Shared item.** One rule keyed by series states the shared item after a list join (`partner` before / required / adjacent at `afterListJoin`), expanding to `shared.scale`, `shared.ordinary`, `shared.kind`, `shared.distribute`, `shared.equative`, `shared.collective` and `rankJoinNumberManner`.
- **Overlays.** The hand-written `overlay.<sense>.<letter>` rows become set rows over a sense's letter set wherever each member's summary, reader, cite and witnesses fit `memberEntries` (extended to hold per-member witnesses if needed); a row whose witnesses cannot move without loss stays by hand.

### Change impact on derived tables {#impact}

The lone story `grammar-rows-impact` adds `npm run grammar-rows -- --impact NAME…`, a report of everything a change to the named rows reaches. Until this epic derives the engine tables, that report can name an engine table only as a file with an entry for a family in view. Once the tables are derived, it can say which cells a change moves.

- **Cells from rows in view.** For each family in view, the report lists each derived cell whose value comes from a trait of a row in view: the profile fields, the box table, the carry table, the word-kind traits and the shared tables. Each cell shows its cite from the cite map, and each override is marked as one, with its cite.
- **A trait change, tried.** `--impact NAME… --trait KEY=VALUE` derives the tables again with that trait set on the named rows. It prints each cell whose verdict or value moves, each override that would then disagree with the derivation, and each pair row that changes, with the page sentence each moved cell's cite quotes. It writes nothing. A change through traits, such as `simplify-joins-front-joins` makes to the join rows, can then be seen before it is made.
- **Still written by hand.** The fields this epic leaves written by hand (`wrap`, `composesWith`) stay marked *hand-written* in the report.

Story `trait-tables-impact` builds it, after `grammar-rows-impact` and the four stories that derive the tables.

### Checks for every story

- A snapshot of `expandRows` over `GRAMMAR_FILES`, taken at the story's start, equals the rows after it, field for field, apart from a renamed field ([reach scale](#reach-scale)); the test stays as the guard for the new fields.
- `npm run engine-diff -- --diff` shows no difference, and `npm run grammar-rows -- --check` passes; `npm run unassigned-rows -- --check` passes, since reserved rows feed the unassigned page.
- A new family, box, slot or word kind with no traits fails `check.ts`.

## Open decisions

1. **Cites on derived cells**
   <a id="decision-cites"></a>

   **Problem.** Every box and carry cell today cites the page sentence that states it, and `scripts/page-readers.ts` ties each page's sentences to those cells. A derived cell could instead cite the definition of the trait value that gives it (a `word-reach.md` anchor), which drops about 100 hand cites but means a page sentence that states a cell is no longer tied to it: dropping that sentence from its page would pass the page-reader check. That weakens a check, so it is the user's.

   **Options.** (a) Derive verdict and `via`; keep each cell's specific cite in a cite map beside the overrides, so only the verdict is derived and checked. (b) Cite the value's anchor on derived cells, and make the page check accept value anchors. (c) (a) now, and (b) per cell later where a page states nothing beyond the value's rule.

   **Recommendation:** (high) (a). The learner reads rules on the family pages, not on the glossary; keeping each cell tied to its page sentence keeps those pages checked against the engine, while the derivation still catches a trait edit that would move a cell. The cost is only the cite map's length, which is no cost to the learner.

   **User decision (2026-12-07):** (a).
