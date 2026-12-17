# gap-classes-row-checks: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 3 ended after C1 (the checks, written and tested, not yet called by `checkGrammarFiles`); phase 4 starts at C2.

Story `gap-classes-row-checks.md`, epic `engine-gap-classes.md#row-checks`.

## Work map

- D1: every accept witness of an allowed row holds a word one of its slots picks out, checked; failing rows settled (the seven `numeric.body.*` rows included). Clusters C1 (the check, done), C2 (number rows), C6 (other rows, wiring). Open.
- D2: a word row whose form also stands as a numeric prefix names its twin in `numeric-prefixes.ts`; a check holds each pair to the same slots. Clusters C1 (field and check, done), C2 (the pairs), C6 (wiring). Open.
- D3: a slot whose row runs at a site of one family states it, checked; `handDepth`, `handDepth.digitless`, `reading.*Scale` say `family: ["number"]`. Clusters C1 (check, done), C2 (rows), C6 (wiring). Open.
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
- `src/grammar/check-slots.ts`, `src/grammar/check-slots.test.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/grammar/types.ts`, `src/parse/construction-sets.ts`, `src/parse/construction-sets.test.ts`, `src/lint/grammar-literals.ts`

## Clusters left

1. **C2, the number rows.** `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/special-values.ts`, `src/grammar/numbers/core.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/numbers/markers.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/core.ts`, `src/grammar/comparatives/arity.ts`. Settles the number rows of D1, D2's pairs, D3's rows:
   - a `family` on every slot with a `body` (D3; `["number"]` for a number word, `["x"]` for a numeric prefix): the rows are under **Facts**;
   - the slots of `numeric.approx` (`{ seam: "mx" }`: `joinSeam` reads `mx` only on a hooked join, so `dragemxezuyol` misses it) and of the seven `numeric.body.*` rows of the story's item, restated in the fields `bodyMatches` reads (`src/parse/number-body.ts`);
   - `resolve.carry.channel` (`channels.ts`): its witness `zalazun theyomazozon vudurul. zalazun vehohel.` holds a holder, which carries no overlay, so `{ letters: ["th"], set: "overlay.evidential" }` misses it; a second slot `{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", seam: "x" }` would read it;
   - `prefixTwin` on `number.reserved.fromEndSpecial` (twin `numeric.reserved.rankFromEndSpecial`), `number.reserved.dateSpecial` (`numeric.body.calendarMarker`) and `number.reserved.negativeLabelSpecial` (`numeric.reserved.negativeLabelSpecial`), each pair's bodies made the same.
2. **C6, the other rows and the wiring (owner).** Settles D1, D2, D3 (the checks run), D9, D10, D11:
   - the rows the probe still fails outside C2 (each witness the probe names, settled by `grammar-tables.md#settling`): `sentence.leftEdge.Hook` (`hooks/discourse.ts`: `yem yal zalazun vowurol.` reads `yal` as no left-edge hook); `sentence.hookUnit.ExtraNoun` (`hooks/core.ts`: `aon` in `zazozon vozuyel aon bledudal.` is no member of `parser.EXTRA_NOUN_HOOKS`, which has no `-n` hook); `word.xFamily.holder` and `resolve.carry.holder` (`knowing/holder.ts`: `endings: ["l", "m", "r"]` reads the word's own last ending, `n` in `theyomazozon`, not the host's grade, which `grade` holds); `word.ending.ln` (`endings.ts`, closed: `azozoln.` has no part letter); `force.a` (`speech/turns.ts`: `zodozel vowurol.` has no act word and its trace no `force.a`); `pointer.new` (`pronouns/pointers.ts`: `zodozel vowurol. zodozel veruvol.` holds no pointer); `link.addressees` (`plurality.ts`: root `awan`, while `zawanx` reads as the member `awanx`); `word.reading.sake` (`sakes/core.ts`: letters `th` only, witness `zanal guwatham.` a sake on `/ɡ/`); `hookJob.genitive` (`relations/core.ts`: `zodozel om blazozor zal vowurol.` parses `om` as a head, not a hook unit). A row in a closed file is fixed there and named under Incidents.
   - the wiring, in `src/grammar/check.ts` and `src/grammar/check.test.ts`: `checkWitnesses` parses each accept witness once with `parseWithTables(text, tables, { constructions: true })` (it parses with no options today, `parseError`) and adds `slotMiss`'s message as an `accept` finding, with `sharedWitnesses(file.constructions ?? [])` for each file; `checkGrammarFiles` adds each `slotRuleProblems` item as a `field` finding, over every file's expanded rows with `prefixFile` `src/grammar/numeric-prefixes.ts`; a fixture test in `check.test.ts` for each.
   - then `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, the build and the full verify; then the style tail on `spans-as-words.md#span-noun` (phase 2's new paragraph).

## Open files

None.

## Facts

- Twins named in comments today: `number.reserved.fromEndSpecial` with `numeric.reserved.rankFromEndSpecial`, `number.reserved.dateSpecial` with `numeric.body.calendarMarker`, `number.reserved.negativeLabelSpecial` with `numeric.reserved.negativeLabelSpecial`.
- New rejection ids (phase 2): `wJoinRelation` (row `reserved.wJoinRelation`, run by `enforceWordRow` in `enforceTokens`, `src/parse/enforce.ts`, before the sentence parse) and `joinNameInstance` (row `reserved.joinNameInstance`, `src/grammar/endings.ts`, run in `enforceWord` before `enforceNameInstance`). The word grammar reads a join series with `-rth` or `-ln` as a `joinMarker` word with that ending, so rows reject it.
- `isBItemToken(token: IToken | undefined): boolean` and `B_ITEM_TOKENS = [B, WritingSpanB]` (`src/parse/tokens.ts`); `OdoB` is left out (decision 6).
- `shapeSentenceFailure(error: unknown, images: readonly string[]): void` (`src/parse/parse-core.ts`) is the fallback that gives a `SentenceParseError` with no id the reservation row of its first shaped word; no form the slot-forms test builds reaches it now.
- The checks (`src/grammar/check-slots.ts`): `slotMiss(row: ConstructionRow, text: string, result: ParseResult, tables: ClassifyTables, shared = false): string | undefined`, with `result` from `parseWithTables(text, tables, { constructions: true })`, holds only allowed rows with slots and no `rejection` (decision 9); `sharedWitnesses(rows: readonly ConstructionRow[]): Map<string, ReadonlySet<string>>` takes a file's unexpanded rows and gives, by member row id, the witnesses its set row wrote with no `{member}`, which `slotMiss` reads with `shared` true (any member); `slotRuleProblems(rows: readonly { file: string; row: ConstructionRow }[], prefixFile: string): { row: string; message: string }[]`; `witnessOf`, `slotPicks` and the type `Witness` are exported too. `check-slots.ts` is out of `grammar-literals`' scope, as `check.ts` is.
- `prefixTwin?: string` on `ConstructionRow` (`src/grammar/types.ts`): the twin row's id. The rule: the twin is a row of `prefixFile`, and the two rows' own `slots` state the same set of bodies (key order ignored), not none. The family rule: every slot of a row with a `body` object (its `slots`, a partner's `slot` and `amount`, a placement's or a count's; not `solve`, `reads`, `prefer`, `cite` or the witnesses) states `family`.
- The slot readers (`src/parse/slot-match.ts`) read every set a slot names but the construction groups: every `overlay.*` set by `overlayForm` (`word.overlay.senseForm`, else `word.hostOverlay.senseForm` for a sake or hostless ability `x` word: `unam` for `thunatham`), `parser.EXTRA_NOUN_HOOKS` and `closed.discourseHook` by the hook form, `closed.pronoun` by root, ending and plural (`awanx` for `zawanx`), `parser.HOLDER_HOST_KINDS` by `holderKind` (it needs the tables: an error with none). A slot whose `root` is a member of its `set` reads the root as the set's part (decision 2). `readsSet(set: SetName): boolean` is exported. The construction groups (`CONSTRUCTION_ID_PREFIXES`, `src/parse/construction-sets.ts`, keyed by group name: `NUMBER_FEATURE_CONSTRUCTIONS: "number"`) are read by `slotPicks` through the trace only; the parser still refuses them, and the `act` kind, in a slot.
- The probe: `npx --no-install tsx tmp/scratch/c1-probe.ts > tmp/scratch/c1-probe.out` (untracked, in the run worktree; about 1 minute) prints the failing rows by file, each with its first missed witness and slots, then `slotRuleProblems`. At phase 3's end: 19 failing rows (the 9 of C6, the 8 `numeric.*` and `resolve.carry.channel` of C2, and none else) and 81 rule problems.
- The rows whose body slots lack `family` (81): `offsetHost` (`knowing/core.ts`); `handDepth`, `handDepth.digitless` (`knowing/channels.ts`); `word.xFamily.numeric`, every `numeric.body.*` and `numeric.reserved.*` row with a body (`numeric-prefixes.ts`); `numberPlural`, `number.errorBoundHost`, `number.errorBoundPoints`, `number.writingMarkOne`, `number.resumeMarkAlone`, `number.labelUnsigned`, `number.bareMarkerEnding`, `number.codeComma`, `number.percentMarker`, `number.percentGroups`, `number.percentExponent`, `sentence.hUnitRule.G` and every `number.reserved.*` row with a body (`numbers/*.ts`); `reading.amountScale`, `reading.frequencyScale`, `sentence.sharedAfterJoin.scale`, `sentence.npJoinClose.factor` (`comparatives/arity.ts`). The probe lists them in order.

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
