# gap-classes-row-checks: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 2 ended after C3, C4 and C5 (leaves, merged; the owner finished C3); phase 3 starts at C1.

Story `gap-classes-row-checks.md`, epic `engine-gap-classes.md#row-checks`.

## Work map

- D1: every accept witness of an allowed row holds a word one of its slots picks out, checked; failing rows settled (the seven `numeric.body.*` rows included). Clusters C1 (the check), C2 (number rows), C6 (other rows, wiring). Open.
- D2: a word row whose form also stands as a numeric prefix names its twin in `numeric-prefixes.ts`; a check holds each pair to the same slots. Clusters C1 (field and check), C2 (the pairs). Open.
- D3: a slot whose row runs at a site of one family states it, checked; `handDepth`, `handDepth.digitless`, `reading.*Scale` say `family: ["number"]`. Clusters C1 (check), C2 (rows). Open.
- D4: a test builds forms from slot values and fails on any rejection with no id; `zazozon waer guzemel.` fails with an id. Cluster C3. Holds.
- D5: `daerth`, `blaerth` fail with a rejection id from a row. Cluster C4. Holds.
- D6: one predicate names a `bl-` word token, used by the six list loops. Cluster C5. Holds.
- D7: the two span sentences parse, the plain span after a hosted span is `blListItem`. Cluster C5. Holds.
- D8: `spans-as-words.md` says a span stands as any item of a hosted or landmark list, with a witness on its row. Cluster C5. Holds.
- D9: `grammar-rows -- --check` and `unassigned-rows -- --check` pass. Cluster C6 (last). Open.
- D10: `npm run build` passes. Cluster C6 (last). Open.
- D11: `npm run verify -- --changed` passes. Cluster C6 (last). Open.

## Done items that hold

- D4: phase 2, `src/grammar/slot-forms.test.ts` (3600 forms: the ten role letters, `parser.JOIN_SERIES`, `parser.WORD_ENDING_CONSTRUCTIONS`, four places; about 3 s) passes; `zazozon waer guzemel.` is a reject witness of `stackedJoinResume`.
- D5: phase 2, `daerth`, `blaerth` and others are reject witnesses of `reserved.standInSeries` (`standInSeries`), checked by `src/grammar/check.test.ts`.
- D6: phase 2, `isBItemToken` (`src/parse/tokens.ts`) in the six loops.
- D7: phase 2, accept witnesses on `word.bl` and reject witnesses on `blListItem` (`src/grammar/clause/core.ts`), checked by `check.test.ts`.
- D8: phase 2, `spans-as-words.md#span-noun` and its witness on `word.bl`.

## Closed files

- `src/grammar/joins/verbs.ts`, `src/grammar/joins/relations.ts`, `src/grammar/forms/stacked-join-r-pos.ts`, `src/parse/enforce.ts`, `src/grammar/slot-forms.test.ts`
- `src/parse/word.peggy`, `src/grammar/dependents/stand-in-vowels.ts`, `src/parse/morph-gloss-labels.ts`, `src/grammar/endings.ts`
- `src/parse/tokens.ts`, `src/parse/mark-context.ts`, `src/parse/enforce-word.ts`, `src/parse/grammar/package-rules.ts`, `src/grammar/clause/core.ts`, `docs/grammar/intermediate/spans-as-words.md`
- `src/parse/parse-core.ts`, `src/parse/word-shape-rows.test.ts`

## Clusters left

1. **C1, the row checks (owner).** `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/grammar/types.ts`. Settles the check halves of D1, D2, D3. The checks are written and tested on fixtures, and run by a probe (the untracked `tmp/scratch/d1-probe.ts` held the first draft: every allowed expanded row with slots, each accept witness parsed with `parseWithTables`, its words gathered with `visitResult`'s `word` and `join` handlers and its clause units from `enter`, a hook's job from its unit, then `slotMatches` / `unitMatches`); `checkGrammarFiles` calls them only in C6, once every row passes, so the build stays green between.
2. **C2, the number rows.** `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/special-values.ts`, `src/grammar/numbers/core.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/numbers/markers.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/comparatives/arity.ts`. Settles the number rows of D1 (the seven `numeric.body.*`, `numeric.approx`, the percent rows, `numberPlural`, `number.errorBoundPoints`), D2's pairs, D3's rows.
3. **C6, the other rows and the wiring (owner).** The grammar files the D1 probe still fails after C1 and C2 (about 20 rows: `hooks/discourse.ts`, `hooks/core.ts`, `knowing/holder.ts`, `knowing/core.ts`, `pronouns/resume.ts`, `pronouns/pointers.ts`, `sakes/core.ts`, `relations/as-of.ts`, `intention/ability.ts`, `feelings/*.ts`, `joins/universals.ts`, others the final check names; a row in a closed file is fixed there and named under Incidents); then `checkGrammarFiles` calls the C1 checks, `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, build and the full verify. Then the style tail on `spans-as-words.md#span-noun` (phase 2's new paragraph). Settles D1, D9, D10, D11.

## Open files

None.

## Facts

- The D1 probe over the 655 allowed rows with slots (phase 1): 283 have a slot the parser's slot reader cannot read (`checkSlot` refuses a set with no word part in `SET_PARTS`, `src/parse/slot-match.ts`); of the 372 it reads, 175 fail, about 140 of them because a set row's member row gets the member as its slot's `root` (`memberRow`, `src/grammar/expand.ts`), while `slotRoot` reads a content word's root (`abe` in `thabel`), not the set's part (the sense form `abel`). With that read as the set's part, 33 rows fail. Phase 2 added rows with slots `{ letters, set: "parser.JOIN_SERIES", root: "<two vowels>", endings }` (`standInRole`, `reserved.standInRole.hwth`), read as the join series' part, like `stackedJoinResume`'s.
- The sets with no word part: every `overlay.*` set (part: the sense form, `overlayForm`), `closed.discourseHook`, `parser.EXTRA_NOUN_HOOKS` (the hook form), `closed.pronoun`, and the construction sets `parser.*_CONSTRUCTIONS` (`src/parse/construction-sets.ts`), whose members are construction ids, not spellings (`{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.landmark" }` on row `number.exp.landmark`).
- Twins named in comments today: `number.reserved.fromEndSpecial` with `numeric.reserved.rankFromEndSpecial`, `number.reserved.dateSpecial` with `numeric.body.calendarMarker`, `number.reserved.negativeLabelSpecial` with `numeric.reserved.negativeLabelSpecial`.
- New rejection ids (phase 2): `wJoinRelation` (row `reserved.wJoinRelation`, run by `enforceWordRow` in `enforceTokens`, `src/parse/enforce.ts`, before the sentence parse) and `joinNameInstance` (row `reserved.joinNameInstance`, `src/grammar/endings.ts`, run in `enforceWord` before `enforceNameInstance`). The word grammar reads a join series with `-rth` or `-ln` as a `joinMarker` word with that ending, so rows reject it.
- `isBItemToken(token: IToken | undefined): boolean` and `B_ITEM_TOKENS = [B, WritingSpanB]` (`src/parse/tokens.ts`); `OdoB` is left out (decision 6).
- `shapeSentenceFailure(error: unknown, images: readonly string[]): void` (`src/parse/parse-core.ts`) is the fallback that gives a `SentenceParseError` with no id the reservation row of its first shaped word; no form the slot-forms test builds reaches it now.

## Decisions settled

1. **Rows whose slots the slot reader cannot read.** Autonomous (code shape, following the grammar): the check reads them rather than skipping them. `SET_PARTS` gains a word part for each spelling set a slot names (every `overlay.*` set by its sense form, the hook sets by the hook form, `closed.pronoun` by its spelling); a slot naming a construction set is read through the witness parse's construction trace (`parse(text, tables, { constructions: true })`): the witness uses that member's construction id.
2. **A member row's `root` on a set.** Autonomous (following the grammar): where a slot names a set and a `root` that is a member of it, the slot reader reads the set's part for the root, as the set row means it; a join series reads the same as before.
3. **Two vowels with `-rth`.** Autonomous (following the grammar; the story allows either): a third ending, `-rth`, on `reserved.standInSeries`, since `-rth` takes one vowel as `-rl` and `-rm` do (`darth`), and its message names the three.
4. **`/w/` forms with no id.** Autonomous (the epic's design authority: a rejection with no id gains one, no form newly rejected): two vowels with `-r` on `/w/` join `stackedJoinResume`'s slots; `reserved.wJoinRelation` drops `noWord` for a rejection id of its own and a message.
5. **The twin and family rules.** Autonomous (code shape): a word row names its twin in a new row field `prefixTwin` (the twin's id), and the check holds the two rows' slots to the same `body`; a slot that states a `body` states its `family`, since a body alone picks out a number word and a numeric prefix alike.
6. **`OdoB` in the `bl-` item predicate.** Autonomous (following the grammar): left out, since with it the offset `blral` in the witness `zalazun vabuvul thabem blral blarl zazozon vozumul.` reads as a list item and the sentence stops parsing, and `blodozel blarl bal` would become a new form.
7. **`-ln` on a join word.** Autonomous (the epic's design: every rejection on a form built from slot values carries an id; no form newly rejected): a reservation of its own, `reserved.joinNameInstance`, open, since `-ln` names one thing and a join word names none.
8. **Two vowels with `-rn` on `/ɡ/` `/h/` `/w/` `/th/`.** Autonomous (following the grammar: the page says no stand-in goes on these letters, and `reserved.standInNamed.oe` set the precedent): `standInRole` (on `/ɡ/`) and `reserved.standInRole.hwth` take the series `ao ua uo ae ue` with `-rn`, and `reserved.standInNamed.oe` takes `/w/`. This newly rejects `gaern`, `haern`, `thaern` and the like, which parsed with the ending dropped (`h-and/or`); no doc used them.
