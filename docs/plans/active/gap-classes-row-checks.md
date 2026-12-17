# gap-classes-row-checks: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 4 ended after C2 and the row rulings of C6 (leaves C2N, C6H, C6K, C6M); phase 5 starts at C6's last two rows and the wiring.

Story `gap-classes-row-checks.md`, epic `engine-gap-classes.md#row-checks`.

## Work map

- D1: every accept witness of an allowed row holds a word one of its slots picks out, checked; failing rows settled (the seven `numeric.body.*` rows included). Clusters C2 (done), C6 (`force.a`, `pointer.new`, the wiring). Open.
- D2: a word row whose form also stands as a numeric prefix names its twin in `numeric-prefixes.ts`; a check holds each pair to the same slots. Clusters C2 (done), C6 (wiring). Open.
- D3: a slot whose row runs at a site of one family states it, checked; `handDepth`, `handDepth.digitless`, `reading.*Scale` say `family: ["number"]`. Clusters C2 (done), C6 (wiring). Open.
- D4: a test builds forms from slot values and fails on any rejection with no id; `zazozon waer guzemel.` fails with an id. Cluster C3. Holds.
- D5: `daerth`, `blaerth` fail with a rejection id from a row. Cluster C4. Holds.
- D6: one predicate names a `bl-` word token, used by the six list loops. Cluster C5. Holds.
- D7: the two span sentences parse, the plain span after a hosted span is `blListItem`. Cluster C5. Holds.
- D8: `spans-as-words.md` says a span stands as any item of a hosted or landmark list, with a witness on its row. Cluster C5. Holds.
- D9: `grammar-rows -- --check` and `unassigned-rows -- --check` pass. Cluster C6 (last). Open.
- D10: `npm run build` passes. Cluster C6 (last). Open.
- D11: `npm run verify -- --changed` passes. Cluster C6 (last). Open.

## Done items that hold

- D4: phase 2, `src/grammar/slot-forms.test.ts` passes; `zazozon waer guzemel.` is a reject witness of `stackedJoinResume`.
- D5: phase 2, `daerth`, `blaerth` are reject witnesses of `reserved.standInSeries`, checked by `src/grammar/check.test.ts`.
- D6: phase 2, `isBItemToken` (`src/parse/tokens.ts`) in the six loops.
- D7: phase 2, witnesses on `word.bl` and `blListItem` (`src/grammar/clause/core.ts`), checked by `check.test.ts`.
- D8: phase 2, `spans-as-words.md#span-noun` and its witness on `word.bl`.

## Closed files

- `src/grammar/joins/verbs.ts`, `src/grammar/joins/relations.ts`, `src/grammar/forms/stacked-join-r-pos.ts`, `src/parse/enforce.ts`, `src/grammar/slot-forms.test.ts`
- `src/parse/word.peggy`, `src/grammar/dependents/stand-in-vowels.ts`, `src/parse/morph-gloss-labels.ts`, `src/grammar/endings.ts`
- `src/parse/tokens.ts`, `src/parse/mark-context.ts`, `src/parse/enforce-word.ts`, `src/parse/grammar/package-rules.ts`, `src/grammar/clause/core.ts`, `docs/grammar/intermediate/spans-as-words.md`
- `src/parse/parse-core.ts`, `src/parse/word-shape-rows.test.ts`
- `src/grammar/check-slots.ts`, `src/grammar/check-slots.test.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/grammar/types.ts`, `src/parse/construction-sets.ts`, `src/parse/construction-sets.test.ts`, `src/lint/grammar-literals.ts`
- `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/core.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/numbers/markers.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numbers/special-values.ts`, `src/grammar/knowing/core.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/comparatives/arity.ts`, `src/grammar/sakes/core.ts`
- `src/grammar/hooks/core.ts`, `src/grammar/hooks/discourse.ts`, `src/grammar/relations/core.ts`, `src/grammar/plurality.ts`

## Clusters left

1. **C6, the last two rows and the wiring (owner).** Settles D1, D2, D3 (the checks run), D9, D10, D11:
   - `force.a` (`src/grammar/speech/turns.ts`) and `pointer.new` (`src/grammar/pronouns/pointers.ts`), by decision 13: `src/round-trip/prefer-witnesses.ts` (and its test) also takes a row's `same` pair texts as candidate preferred forms; then `zodozel vowurol.` leaves `force.a`'s `accept` (it is already in its `same` pair) and `pointer.new`'s witness moves from `accept` to a new `same` pair `["zodozel vowurol. zwuzel veruvol.", "zodozel vowurol. zodozel veruvol."]`; check that `npm run round-trip -- --prefer` keeps both cases and the probe shows no failing row.
   - the wiring, in `src/grammar/check.ts` and `src/grammar/check.test.ts`: `checkWitnesses` parses each accept witness once with `parseWithTables(text, tables, { constructions: true })` (it parses with no options today) and adds `slotMiss`'s message as an `accept` finding, with `sharedWitnesses(file.constructions ?? [])` for each file; `checkGrammarFiles` adds each `slotRuleProblems` item as a `field` finding, over every file's expanded rows with `prefixFile` `src/grammar/numeric-prefixes.ts`; a fixture test in `check.test.ts` for each.
   - then `grammar-rows --confirm` for the sections the two rows' changes name, `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, the build and the full verify; then the style tail on `spans-as-words.md#span-noun` (phase 2's new paragraph).

## Open files

None.

## Facts

- New rejection ids (phase 2): `wJoinRelation` (row `reserved.wJoinRelation`, run by `enforceWordRow` in `enforceTokens`, `src/parse/enforce.ts`, before the sentence parse) and `joinNameInstance` (row `reserved.joinNameInstance`, `src/grammar/endings.ts`, run in `enforceWord` before `enforceNameInstance`). The word grammar reads a join series with `-rth` or `-ln` as a `joinMarker` word with that ending, so rows reject it.
- `isBItemToken(token: IToken | undefined): boolean` and `B_ITEM_TOKENS = [B, WritingSpanB]` (`src/parse/tokens.ts`); `OdoB` is left out (decision 6).
- `shapeSentenceFailure(error: unknown, images: readonly string[]): void` (`src/parse/parse-core.ts`) is the fallback that gives a `SentenceParseError` with no id the reservation row of its first shaped word; no form the slot-forms test builds reaches it now.
- The checks (`src/grammar/check-slots.ts`): `slotMiss(row: ConstructionRow, text: string, result: ParseResult, tables: ClassifyTables, shared = false): string | undefined`, with `result` from `parseWithTables(text, tables, { constructions: true })`, holds only allowed rows with slots and no `rejection` (decision 9); `sharedWitnesses(rows: readonly ConstructionRow[]): Map<string, ReadonlySet<string>>` takes a file's unexpanded rows and gives, by member row id, the witnesses its set row wrote with no `{member}`, which `slotMiss` reads with `shared` true (any member); `slotRuleProblems(rows: readonly { file: string; row: ConstructionRow }[], prefixFile: string): { row: string; message: string }[]`; `witnessOf`, `slotPicks` and the type `Witness` are exported too. `check-slots.ts` is out of `grammar-literals`' scope, as `check.ts` is.
- `prefixTwin?: string` on `ConstructionRow` (`src/grammar/types.ts`): the twin row's id. The rule: the twin is a row of `prefixFile`, and the two rows' own `slots` state the same set of bodies (key order ignored), not none. The family rule: every slot of a row with a `body` object (its `slots`, a partner's `slot` and `amount`, a placement's or a count's; not `solve`, `reads`, `prefer`, `cite` or the witnesses) states `family`.
- The slot readers (`src/parse/slot-match.ts`) read every set a slot names but the construction groups: every `overlay.*` set by `overlayForm` (`word.overlay.senseForm`, else `word.hostOverlay.senseForm` for a sake or hostless ability `x` word: `unam` for `thunatham`), `parser.EXTRA_NOUN_HOOKS` and `closed.discourseHook` by the hook form, `closed.pronoun` by root, ending and plural (`awanx` for `zawanx`), `parser.HOLDER_HOST_KINDS` by `holderKind` (it needs the tables: an error with none). A slot whose `root` is a member of its `set` reads the root as the set's part (decision 2). `readsSet(set: SetName): boolean` is exported. The construction groups (`CONSTRUCTION_ID_PREFIXES`, `src/parse/construction-sets.ts`, keyed by group name: `NUMBER_FEATURE_CONSTRUCTIONS: "number"`) are read by `slotPicks` through the trace only; the parser still refuses them, and the `act` kind, in a slot.

- The probe: `npx --no-install tsx tmp/scratch/c1-probe.ts > tmp/scratch/c4-probe.out` (untracked, in the run worktree; about 1 minute) prints the failing rows with their first missed witness, then `slotRuleProblems`. At phase 4's end: 2 failing rows (`force.a`, `pointer.new`) and 0 rule problems.
- `family` values: `["number"]` (a number word), `["x"]` (a numeric prefix), `["number", "x"]` on the percent rows `number.percentMarker`, `number.percentGroups`, `number.percentExponent` (`numbers/measures.ts`), which `enforceWordRow` runs on a numeric prefix's body too. The family rule (`bodySlots`, `check-slots.ts`) skips `wordShape` and any template position with a `body` of its own (`{ name: "NUM", body }`), a part of a word.
- `joinSeam` (`src/parse/slot-match.ts`) gives `mx` for a numeric prefix with `approx`, so `numeric.approx`'s `{ seam: "mx" }` reads.
- Twins: only `number.reserved.negativeLabelSpecial` names a `prefixTwin` (`numeric.reserved.negativeLabelSpecial`); decision 12.
- `force.a`'s witness `zodozel vowurol.` is its `prefer: { implied: "statementAct" }` form, and `pointer.new`'s `zodozel vowurol. zodozel veruvol.` is `prefer.realize: pronounLeaf`'s (added in c9d32af36); `src/round-trip/prefer-witnesses.ts` takes a preferred form only from `accept`, so dropping either witness loses a `round-trip --prefer` case. `force.a` already has the `same` pair `["yal zodozel vowurol.", "zodozel vowurol."]`.

## Decisions settled

1. **Rows whose slots the slot reader cannot read.** Autonomous (code shape, following the grammar): the check reads them rather than skipping them. `SET_PARTS` gains a word part for each spelling set a slot names (every `overlay.*` set by its sense form, the hook sets by the hook form, `closed.pronoun` by its spelling); a slot naming a construction set is read through the witness parse's construction trace (`parse(text, tables, { constructions: true })`): the witness uses that member's construction id.
2. **A member row's `root` on a set.** Autonomous (following the grammar): where a slot names a set and a `root` that is a member of it, the slot reader reads the set's part for the root, as the set row means it; a join series reads the same as before.
3. **Two vowels with `-rth`.** Autonomous (following the grammar; the story allows either): a third ending, `-rth`, on `reserved.standInSeries`, since `-rth` takes one vowel as `-rl` and `-rm` do (`darth`), and its message names the three.
4. **`/w/` forms with no id.** Autonomous (the epic's design authority: a rejection with no id gains one, no form newly rejected): two vowels with `-r` on `/w/` join `stackedJoinResume`'s slots; `reserved.wJoinRelation` drops `noWord` for a rejection id of its own and a message.
5. **The twin and family rules.** Autonomous (code shape): a word row names its twin in a new row field `prefixTwin` (the twin's id), and the check holds the two rows' slots to the same `body`; a slot that states a `body` states its `family`, since a body alone picks out a number word and a numeric prefix alike.
6. **`OdoB` in the `bl-` item predicate.** Autonomous (following the grammar): left out, since with it the offset `blral` in the witness `zalazun vabuvul thabem blral blarl zazozon vozumul.` reads as a list item and the sentence stops parsing, and `blodozel blarl bal` would become a new form.
7. **`-ln` on a join word.** Autonomous (the epic's design: every rejection on a form built from slot values carries an id; no form newly rejected): a reservation of its own, `reserved.joinNameInstance`, open, since `-ln` names one thing and a join word names none.
8. **Two vowels with `-rn` on `/ɡ/` `/h/` `/w/` `/th/`.** Autonomous (following the grammar: the page says no stand-in goes on these letters, and `reserved.standInNamed.oe` set the precedent): `standInRole` (on `/ɡ/`) and `reserved.standInRole.hwth` take the series `ao ua uo ae ue` with `-rn`, and `reserved.standInNamed.oe` takes `/w/`. This newly rejects `gaern`, `haern`, `thaern` and the like, which parsed with the ending dropped (`h-and/or`); no doc used them.
9. **Which rows the slot check holds.** Blocking (Weaker checks, the stricter class taken), accepted at high confidence and flagged (ledger `gap-classes-row-checks-1`): the allowed rows with slots and no `rejection` (600 of 645), since a rule row's slots name the word its rule constrains and its accept witnesses include near misses that hold no such word by design (`hookDiscourseStack` can have none).
10. **Missing twins.** Autonomous (code shape): the check holds a named `prefixTwin` to the same bodies and finds no twin by itself, since equal bodies also join different forms (`number.codeComma` and `numeric.body.codeLetters`).
11. **The `act` kind and a set row's shared witnesses.** Autonomous (following the grammar): the check reads `kind: "act"` on the turn's act word (`force`, `leadForce`) and a witness a set row gives every member alike against any member; the parser's slot reader is unchanged for both.
12. **Twins whose bodies differ.** Autonomous (following the grammar): a word row names a `prefixTwin` only when its twin means the same set of bodies; `number.reserved.fromEndSpecial` and `number.reserved.dateSpecial` name none, since making their bodies equal would newly reject free forms that parse (`g#-12e`, `h_#22,7`) or newly reserve a prefix body.
13. **A witness kept for `prefer`.** Autonomous (code shape): a row's preferred form that holds none of its slot words (`force.a`'s implied act, `pointer.new`'s copied noun) moves to a `same` pair, and `prefer-witnesses.ts` reads `same` texts as candidates, rather than `slotMiss` letting a preferred form through; the `same` pair says what the witness shows, that the two forms read alike.
