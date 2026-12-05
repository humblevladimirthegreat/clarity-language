# Grammar tables: the close, the refactor and the migration's end

**Status:** READY, 2026-12-05; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`). P1 done 2026-12-05 (the rejection probe; F1's slot-match split, `Slot.roots`, `Slot.bracket`; the surveys S1 to S6, recorded under [Settled in P1](#settled-p1)). P2 done 2026-12-05 (F2's `Slot.stanceVowel`, `horizon`, `leftRoots`, `rightRoots`, `bl`; R1 and R2 restated five rows, recorded under [Settled in P2](#settled-p2)); `engine-diff` 0, `sweep` unchanged, verify PASS. P3 done 2026-12-05 (F3's `ConstructionRow.bind` and its reader, `Slot.pointerVowel`, `part`, `tagVowels`; R3 restated six rows of shape 4, R4 one; E1 and E2 switched the span and retired-root sites, recorded under [Settled in P3](#settled-p3)); `engine-diff` 0, `sweep` unchanged, verify PASS. P4 done 2026-12-05 (F4's sited unit positions and `sentenceStart`, `Slot.unit`, `Slot.hosts`, `AtPosition.skip`; R5 restated eleven rows, R6 five; E3 switched the shape-4 branches and `enforceLooseIdentity`, recorded under [Settled in P4](#settled-p4)); `engine-diff` 0, `sweep` unchanged, verify PASS. P5 done 2026-12-05 (F5's counted scopes `listPart`, `unitList`, `sentence`, `clause`, `Count.when` and `onFailure` with its reader `src/parse/enforce-failure.ts`; R7 restated three rows of shape 6, R8 three; E4 switched `enforceBindings` and `enforcePointer`, E5 `enforceTag`'s `tagPairAssign`, recorded under [Settled in P5](#settled-p5)); `engine-diff` 0, `sweep` unchanged, verify PASS. P6 done 2026-12-05 (F6's `whenAct` with its reader `src/parse/enforce-act.ts`, the slot fields `reading`, `answer`, `overlayKind`, `holderKind`, `family`, `notSet`, `NumberBody.groupCount`; R9 and R10 restated none, R11 seven rows of shape 1; E6 and E7 switched the sites of 6, recorded under [Settled in P6](#settled-p6)); `engine-diff` 0, `sweep` unchanged, verify PASS. P7 done 2026-12-05 (F7's `Partner.amount`, `Partner.grounds`, `NumberBody.sign` and the `whenAct` text; R12 restated none, R13 four rows of shape 9, R14 four of L; E9 switched `diagnoseParseError`'s seven rows of shape 1; E8 left out, recorded under [Settled in P7](#settled-p7)); `engine-diff` 0, `sweep` unchanged, verify PASS. Next: P8.
**Proposal:** `grammar-tables-later-batches.md`, the part *the close, the refactor* (the ticket `grammar-tables-close-refactor` of the table in `grammar-tables-later-batches.md#the-queue`, the end of the last batch of `grammar-tables-later-batches.md#design`), all of it: the other ten rule shapes of the named-function refactor, the rows the first four shapes left, the hosted partners left, the functions that are no parser rejection, the solver functions several translation rows name, the last check of the two rejection ids with no status, and the migration's end. Nothing is handed back.
**Related:** [grammar tables](../../meta/grammar-tables.md), [solver.md](../../meta/solver.md#translation-table), [code layout](../../meta/code-layout.md), [`types.ts`](../../../src/grammar/types.ts), [`check.ts`](../../../src/grammar/check.ts), [`render.ts`](../../../src/grammar/render.ts), [`enforce-rows.ts`](../../../src/parse/enforce-rows.ts), [`enforce.ts`](../../../src/parse/enforce.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`enforce-binding.ts`](../../../src/parse/enforce-binding.ts), [`enforce-retired.ts`](../../../src/parse/enforce-retired.ts), [`translate.ts`](../../../src/interpret/translate.ts), [`translate-rows.ts`](../../../src/interpret/translate-rows.ts), [`solve-fns.ts`](../../../src/interpret/solve-fns.ts), [unassigned-reserved.md](../../meta/unassigned-reserved.md).
**Depends on:** none; `grammar-tables-close-tables.md` has landed. **Order:** the last ticket of the queue `grammar-tables.json`.
**Decisions:** *audited*

## Implementation plan

The end of the close, under the rules of [a migration batch](../../meta/grammar-tables.md#batch-template): nothing changes what the parser, the reader or the solver give, every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged, no sentence on a grammar page is edited, and every difference between a page and an engine is logged for a rulings idea and not settled. Eleven phases. The first nine move the parser's rule shapes in a pipeline of three steps (a field, the rows restated with it, the sites switched to the rows), one field unit a phase; the last four of them also carry the solver's functions (surveyed in P1); P10 and P11 switch the translator, record the functions that stay, write the notes and end the migration.

**What this plan builds**, of the ticket's three items:

- *(1) The refactor:* whole. The ten rule shapes the worklist of `grammar-tables-close-tables.md` names (Findings, 90 rows, five of them readings), the 10 rows the first four shapes left with a predicate, the 16 hosted-partner rows, the classifier and reader functions (restated where a field of this plan states them, else recorded as functions that stay), and the nine solver functions that two or more translation rows name (eight tried as templates the translator reads from its rows, one recorded as staying).
- *(2) The rejection ids:* checked at the end (`grammar-rows -- --statuses` lists `pointerOtherState` and `pointerOtherExtent` and no other), and recorded as waiting on item 9 of `grammar-tables-roles-intention-rulings.md`.
- *(3) The migration's end:* what is still by hand goes into one idea, `grammar-tables-leftovers.md`, and the proposal goes with this plan's landing ([the end](#the-end)).

**Why it fits in one plan.** The budget is 23 phases; this plan has 11, each forecast at 1 point of the 7-day window. The last ticket's seven phases cost +1, +0, +1, +0, +0, +1 and +0 points (`usage-window --deltas`), 14 to 28 minutes each. A shape is three phases long because its field unit, its row units and its site units each need the one before, and the field units all edit `src/grammar/types.ts` and `src/grammar/check.ts`, so one runs a phase. Seven parser field units and one solver field unit give eight field phases, the last sites land in P9, and the translator's two units on `translate.ts` need P10 and P11.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends, and deletes each finished phase's bullet from *Phases* (ledger entry OPT-013).

Each unit writes what later phases need to `docs/plans/run-state/grammar-tables-close-refactor/<unit-id>.md`. A survey writes a worklist. Every other unit writes what it changed and these lists: **Differences**, each difference between a page and an engine, with its reproduction line and what printed; **Fields**, each rule it left in code and the field it would need; and **Order**, **Unused** or **Stays** where its step says so. Later units are briefed from their item text, the run-state files and the conductor's notes (`npm run brief -- … --notes DIR`), never from another unit's report or diff. After each merge the conductor records in this plan, under *Settled in P<n>*, what the next phase's units need: for each row unit, the rows restated and the rows left; for each field unit, the fields added.

From the last batches' runs:

- The conductor builds a phase's briefs (`npm run brief`) after `npm run unit-worktree -- add`, so the stub-read lines carry the worktree paths.
- Each engine unit saves its `engine-diff` record before its first edit. The conductor starts the phase's `npm run engine-diff -- --diff --save` once and never stops and reruns it.
- One suite run per phase: the full verify's `test` job (OPT-012).
- To block until a background run ends, the conductor polls its log with a bounded `until grep -q` loop, never `tail -f LOG | grep -m1 …`.
- A failure the phase's baseline already holds is not this run's: a conductor does not rerun it.
- A worker that stops with several subjects left gets one continuation per subject, all in one message (the retro `tips-from_grammar-tables-close-tables.md`); the surveys here are already one subject each.

**The rejection probe.** `node scripts/parse.mjs` prints a failed parse's message and not its rejection id, and no tool prints the id. In P1, before the units, the conductor writes `scripts/rejection-of.ts` (Open decision 4): it takes sentences as arguments and prints one line for each, the `value` of `parseOne(text, tables)` (`scripts/lib/engine-diff-shard.ts` 27: `reject <id>`, an error's class name, or `accept #hash`) on the tables of `loadDefaultTables()` (`src/parse/index.ts` 42), then a tab and the sentence. It adds the line `"rejection-of": "tsx scripts/rejection-of.ts"` to `package.json` beside `solve-rows`, checks it on two witnesses of `src/grammar/pronouns/pointers.ts`, and commits both, so every unit worktree has the tool.

### Findings

Measured on `e8bbc214` by eight read-only research units and a census script over `src/grammar/`.

| What | Count | How |
|---|---|---|
| Rows that name a `predicate` | 147 rows, 71 functions; 31 functions named by two or more rows (107 rows); 116 rejection rows and 31 readings | the census |
| Registered predicates | `PREDICATES` (`src/parse/enforce-rows.ts` 23): `isHolderSeamW`, `isNonHostSeam`, `isSameRoleWord`, `retiredSomeone`, `retiredChannelRoot`, `isZoneStance`; `SIDE_PREDICATES` (659): `enforceSameRole`; `UNITS_PREDICATES` (750): `islandHasBinder`. The other 63 names are checked by nothing: `check.ts` validates no predicate name, and `turnWord` names a local closure (`src/parse/ast-walk.ts` 187) | the files |
| The fields today | `Slot` (`src/grammar/types.ts` 130, 14 fields: `letters`, `endings`, `notEndings`, `set`, `root`, `seam`, `body`, `kind`, `notKind`, `vowels`, `job`, `notBl`, `landmark`, `plural`); `NumberBody` (166, 11 fields); `Partner` (217); `Count` (255: `slot`, `min`, `max`, `key`, `scope`); `AtPosition` (264); `ConstructionRow` (391; `predicate` at 441, `FnName = string` at 18); `POSITIONS` (91, 16 names); `SCOPES` (118, 7 names) | the file |
| The readers | `SLOT_FIELDS` (`enforce-rows.ts` 43), `SET_PARTS` (57, 17 entries), `SITED_POSITIONS` (100: `leftEdge`, `afterJoin`, `afterLinker`, `beforeJoin`, `clauseEnd`, `beforeVerb`), `SITED_SCOPES` (101: `clause`, `mainClause`), `COUNTED_SCOPES` (103: `island`), `checkSlot` (121), `slotRoot` (142), `slotMatches` (216), `enforceWordRow` (255), `runWordRow` (266), `rowPredicate` (284), `checkAfterRow` (315), `enforceAfterRow` (336), `runAfterRow` (354), `partnerHolds` (375), `placedRow` (427), `enforceAt` (486), `runAt` (503), `runScope` (529), `unitRole` (547), `countedRow` (559), `runCount` (594), `enforceCount` (608), `runSidesRow` (711), `enforceUnitsRow` (759); `BODY_FIELDS` (`src/parse/number-body.ts` 8) | the file |
| The checks | `checkFields` (`src/grammar/check.ts` 333), `checkPartner` (377), `checkSlot` (394), `checkBody` (406), `checkRule` (596); `checkWitnesses` (484) holds each reject witness to its row's exact rejection id | the file |
| File sizes | `enforce-rows.ts` 765, `enforce-structure.ts` 810, `enforce-word.ts` 429, `enforce.ts` 372, `enforce-binding.ts` 66, `enforce-retired.ts` 57, `classify.ts` 924, `resolve.ts` 1490, `check.ts` 667, `translate.ts` 1447; soft target 800, ceiling 1500 ([code layout](../../meta/code-layout.md)) | `wc -l` |
| Positions no site runs | `turn`, `sentenceStart`, `afterTopic`, `clauseStart`, `afterVerb`, `listFirst`, `listLast`, `afterListJoin`, `hosted`, `anywhere`. Rows that state one and name a predicate: `listFirst` 1 (`leftFence`); `listLast` 3 (`joinDetail`, `respectivePartner`, `unpickedJoin`); `afterListJoin` 10 (`rankJoinNumberManner`, `reserved.tieDegree`, `pluralKindAfterUniversal`, `tagConstantBound`, `tagNegatedEvery`, the five `shared.*`); `clauseStart` and `afterVerb` 0 | `grep` |
| What holds a rejection's id | `engine-diff`: 2,116 doc examples and 168,755 substitutions, 28,031 of them rejected under 50 distinct ids (its saved record is stale: P1 saves it); `src/parse/invalid-forms.test.ts`: 337 cases, 153 ids, each held to its exact id; `checkWitnesses`: every row's reject witnesses | the scripts |
| The solver | 60 translation rows; 50 name one of the 26 functions of `SOLVE_FNS` (`src/interpret/solve-fns.ts` 24); nine functions are named by two or more rows ([the solver's functions](#solver)); 23 golden programs (`src/interpret/fixtures/solve-*.lp`, compared by `src/interpret/translate.test.ts` 42 to 60) | `solve-rows`, the files |
| Rejection ids; with no status | 161; 2 (`pointerOtherState`, `pointerOtherExtent`; 40 ruled, 67 open, 52 closed) | `grammar-rows -- --statuses` |
| By hand at the migration's end | `EXCEPTIONS` (`src/parse/scope-profiles.ts` 138 to 170): 4 (`hinge-occasion`, `contrary-stance`, `contrary-intention`, `stacked-acts`); `NEVER_PAIRS` (`src/parse/scope.ts` 180): 3; class keys, frame keys and profiles by hand: 0; `constructionFor` (`src/interpret/read-context.ts` 88 to 110), a hand switch from key to id; about 52 pairs no row names (16 of `call`, 12 of `force`, 24 others, read from the rows, not run); 39 hand entries of `unassigned-reserved.md` in 20 sections | the files |
| Mentions of the proposal's file name | `TODO.md` 28 and 29; `docs/meta/grammar-tables.md` 199 (and *the proposal* at 217 and 219); `docs/meta/procedures/queues.md` 20 (a sample ticket); line 4 of 14 rulings ideas under `docs/proposals/ideas/`; `backlog-tracker.md` 73 and 110 and `executable-grammar-tables.md` 391; the queue file | `grep` |

**The shapes**, with their rows by grammar file (paths under `src/grammar/`). The numbers are the worklist's.

| Shape | Field | Rows |
|---|---|---|
| 1. A failed parse's tokens | a token pattern on the failed stream (`onFailure`) | `wNoHost`, `glNoNoun` (`clause/modifiers.ts`); `slotlessHost` (`numbers/measures.ts`); `checkBackBody` (`questions/polar.ts`); `islandUnclosed`, `islandStrayClose` (`spans/islands.ts`); `reserved.wOnActOrPolar`, `reserved.betweenStackedActs` (`speech/more-turns.ts`); `turnMidSentence` (`speech/turns.ts`) |
| 2. A binding reader | a condition on `AnaphorBind` (`bind`) | `tagBoundExpired`, `tagBoundRebind`, `tagConstantBound`, `tagNegatedEvery` (`joins/universals.ts`); `numberResumeUnbound` (`numbers/markers.ts`); `resumeUnbound` (`pronouns/resume.ts`); `tagUnbound`, `tagNameHeld`, `tagPairMixed`, `tagPronoun` (`pronouns/tags.ts`); `topicUnbound` (`topic.ts`); `pointerUnbound`, `pointerOwnSlot` (`pronouns/pointers.ts`) |
| 3. A part consonant or a pointer vowel | `Slot.pointerVowel`, `Slot.part`, a tag's vowel count | `reserved.pointerSlot`, `reserved.pointerSlot.turn`, `reserved.pointerShareSelf`, `reserved.pointerNewUnsaid`, `reserved.pointerNewSpecial` (`pronouns/pointers.ts`); `reserved.contentPartCompound` (`roles/core.ts`); `sayHost` (`knowing/say.ts`); `tagPairAssign`, `reserved.tagPairPlural` (`pronouns/tags.ts`) |
| 4. X-family slot fields | `stanceVowel`, `horizon`, `leftRoots`, `rightRoots` | `sakeStackedVowel` (`sakes/core.ts`); `emotionTail` (`feelings/core.ts`); `reserved.labelReachSlot`, `reserved.labelReachStem` (`predication/reach.ts`); `labelReachArrow`, `roleCompoundStem` (`roles/core.ts`) |
| 5. A root list | `Slot.roots`, a root set | `retiredDeonticRoot` (`knowing/say.ts`); `retiredPurposeHinge`, `retiredDespiteHinge` (`dependents/hinges.ts`); `reserved.sameRoleEnding` (`relations/same-role.ts`); `reserved.looseIdentityNoLabel` (`predication/core.ts`, also 10) |
| 6. Sited positions | `afterVerb`, `clauseStart`, `listFirst`, `listLast`, `afterListJoin` and a token position, sited | `predicateAfterVerb` (`predication/core.ts`); `predicateBeforeNoun` (`clause/modifiers.ts`); `dependentStanceOnly` (`dependents/stand-ins.ts`); `linkerMidSentence`, `linkerAlone`, `choiceJoinOpens` (`dependents/linkers.ts`); `sentenceEndMark`, `toneTarget`, `toneStack` (`speech/tone.ts`); `citationInClause` (`questions/core.ts`); `leftFence` (`joins/lists.ts`); `verbSharedOwn` (`joins/verbs.ts`); `pluralKindAfterUniversal` (`joins/universals.ts`); `rankJoinNumberManner` (`comparatives/arity.ts`); `reserved.tieDegree` (`comparatives/core.ts`) |
| 7. A count over another scope | `COUNTED_SCOPES` beyond `island`, `Count.when` | `barCount`, `reserved.barCount` (`sakes/bars.ts`); `asOfPerHost` (`relations/as-of.ts`); `hingeOffsetWarrant` (`knowing/core.ts`); `citationFragmentOnePhrase` (`questions/core.ts`); `reserved.feelingNounNoVerb` (`predication/core.ts`); `shortReplyNoSentence`, `reserved.loneBNoun` (`fill-ask.ts`); `pluralKindReference` (`joins/universals.ts`); `joinDetail`, `respectivePartner` (`joins/structure.ts`); `joinlessRun` (`joins/lists.ts`) |
| 8. A span bracket | `Slot.bracket` | `ySpanType`, `reserved.spanSlot`, `reserved.spanSlotTopicAside`, `closedSpanBracket` (`spans/core.ts`); `reserved.turnWordModifier.numberOrSpan` (`speech/more-turns.ts`) |
| 9. Act-series agreement | a condition on the utterance's act word (`whenAct`) | `directiveChannel` (`knowing/channels.ts`); `directiveMay` (`knowing/may.ts`); `directiveMirative` (`residue/contrary.ts`); `saySpeaker` (`knowing/say.ts`); `citationTurn` (`questions/core.ts`); `turnSeriesCall` (`speech/turns.ts`); `polarOrder` (`questions/polar.ts`); the four readings `sentence.leftEdge.Force*` (`speech/more-turns.ts`, `stackKind`) |
| 10. A `bl-` slot | `Slot.bl` | `blListItem`, `reserved.blAfterRole`, `reserved.blNoHost`, the reading `word.bl` (`clause/core.ts`); `reserved.feelingSecondBl` (`feelings/core.ts`) |
| L. Rows the first four shapes left | the fields S6 lists | `number.reserved.degreeCount` (`numbers/roles.ts`); `number.reserved.shortGroup` (`numbers/exponents.ts`); `numberPlural` (`numbers/core.ts`); `genericPlural` (`pronouns/resume.ts`); `reserved.pluralOnPos`, `reserved.pluralStance` (`plurality.ts`); `barKind`, `reserved.barKind` (`sakes/bars.ts`); `sentence.hookUnit.zone` (`residue/contrary.ts`); `reserved.tagPairPlural` (with 3) |
| H. Hosted partners left (16) | the fields S5 lists | `standInHost` (`dependents/stand-ins.ts`); `standInHostUndo`, `unpickedStandIn` (`dependents/stand-in-vowels.ts`); `hingeStack` (`causation/because.ts`); `retiredDespiteHinge` (`dependents/hinges.ts`); `intentionHost` (`intention/core.ts`); `channelOffsetSign`, `.live`, `.plan`, `unpickedContent` (`knowing/core.ts`); `asOfOffset` (`relations/as-of.ts`); `genitiveHost` (`relations/core.ts`); `reserved.sameRoleExtraNoun` (`relations/same-role.ts`); `reserved.degreePlaceShape` (`comparatives/arity.ts`); `wReplyHostless`, `replyLetterMismatch` (`fill-ask.ts`) |

Functions named by one row that no shape above holds stay as they are and are recorded by K1: the registered `isHolderSeamW`, `isNonHostSeam`, `isSameRoleWord`, `retiredSomeone`, `retiredChannelRoot`, `enforceSameRole` and `islandHasBinder`, `isUnpickedJoinHost`, and the readers and classifiers (`classifySharedRole`, `markMentions`, `hookJob`, `addFeelingHost`, `buildHeadTerm`, `fillAnswers`, `covaryingScales`, `greetingHead`, `newMemberHead`, `orderPair`, `resolveVisitor`, `verblessKind`, `isQuestionForce`, `turnWord`, `hostedTerm`).

### The three steps of a shape
<a id="steps"></a>

#### A field unit
<a id="field-step"></a>

A field unit adds what a rule shape needs and switches nothing. For each field its item names: the type in `src/grammar/types.ts`; its check in `src/grammar/check.ts` (`checkFields` 333, `checkPartner` 377, `checkSlot` 394, `checkBody` 406), with a case in `src/grammar/check.test.ts`; its reader, in the file the item names, with a test for each field, one case that holds and one that fails, on rows given whole; and its text in `slotString` (`src/grammar/render.ts` 70) where it is a slot field. No row is edited and no site calls a new reader, so no parse changes: a row that still names a `predicate` is not read by slot. Before writing a reader, check with one `grep` that the value it reads is on the parser type the item names; a value that is not there is reported, not computed anew. A reader for a new kind of rule (bindings, a failed parse, the act word) goes in the new file the item names, never in `src/parse/enforce-rows.ts`. In the run-state file, give the exact text a row gains for each field, with one worked row for each row unit that will use it, and under **Fields** each rule of the shape the field cannot hold. Check: `npm test -- FILE` on the tests you touched, `npm run grammar-rows -- --check` and `--lint` at 0, then the engine checks of the digest.

#### A row unit
<a id="row-step"></a>

A row unit restates rows and touches no engine. Each row its item names that the fields can now state whole is written with them, in the text the field unit's run-state file gives (your notes carry it), and loses its `predicate`; its id, status, cites and witnesses stay as they are, and a witness is added where a field has none of its own. A row the fields state only in part is not edited: list it under **Fields** with the field it still needs. The sites still run their code, so no parse changes, except for a row whose `predicate` is registered (`PREDICATES`, `SIDE_PREDICATES`, `UNITS_PREDICATES`), which its site reads as soon as the `predicate` goes: for that row run the engine checks of the digest, and revert it and list it under **Fields** when `engine-diff` is not 0. Under **Order**, for each row you restated, give probe lines for its site unit: each of its reject witnesses, and, where [the order of rejections](#order) names a rule raised just before or just after it at its site, one sentence that carries both faults, built from the two rows' witnesses; run them all in one `npm run -s rejection-of -- '<a>' '<b>' …` and paste what it prints. Check: `npm run grammar-rows -- --check FILE…` on your files and `--lint`, then `npm run verify -- --changed`.

#### A site unit
<a id="site-step"></a>

A site unit switches parser sites to the rows and edits no row. Your notes say which rows the row units restated and carry their **Order** probes. Each test in your files that a restated row states is run through the reader the field unit wrote, at the place the code raised it, and the code goes. A row left with its `predicate` keeps its code. A function with nothing left is deleted with its imports when every caller is in your files; one called from another file keeps its name and signature, and you list it under **Unused** for K1. Tripwire, for each site: `engine-diff` is not 0, a case of `src/parse/invalid-forms.test.ts` gives another rejection, or a line of the **Order** probes prints otherwise; then that site is reverted and listed under **Fields** with what failed. Run the **Order** probes before your first edit and after your last. Check: `npm test -- src/parse/invalid-forms.test.ts`, then the engine checks of the digest.

### The order of rejections
<a id="order"></a>

Which rejection a sentence with two faults gets is the order the code raises them in. A site switched to a row must raise at the same place. Lines are those of `e8bbc214`.

#### `enforce.ts`
<a id="order-enforce"></a>

- `enforceTokens` (107 to 137): `sentenceEndMark` 110; `linkerMidSentence` 126; per token `enforceWord` 130, `enforceSidesRow("stackedHookResume")` 131, `enforceLooseIdentity` 132, `enforceUnpicked` 133; after the loop `enforceSameRoleEndings` 135, then `enforceLocks` 136. `enforceTones` runs before all of it, at `src/parse/parse-core.ts` 25.
- `enforceResult` (155 to 202), for each body: `linkerAlone` 162, `choiceJoinOpens` 165, `citationTurn` 172, `enforceOffsets` 173, `enforceMainClause` 174; then once `enforceForcePair` 176, `enforceTurnWordMods` 177, `structureVisitor` 180, a second visitor (`enforceTagHost` 183, `enforceFenceTag` 184, `enforceLeadingPredicate` 185), `enforceSaySpeaker` 188, `enforceDirectiveRemarks` 189, `degreePlaceShape` 190, `enforceVerbPredicate` 191, `enforceBindings` 192, `enforceVerbless` 193, then `enforceOnePerRole` 197 to 199 (`joinlessRun` at 218).
- `diagnoseParseError` (259 to 341), first match wins: `islandStrayClose` 268, `islandUnclosed` 269 and 271, `enforceCitationSentences` 272 (`citationFragmentOnePhrase` 359, `citationInClause` 360), `sameRoleSides` 277, `slotlessHost` 280, `checkBackBody` 286, `joinDetail` 290, `glNoNoun` 300, `leftFence` 317, `joinlessRun` 318, 320 and 331, `wNoHost` 335, `turnMidSentence` 339 (which `src/game/recast.ts` 37 reads by id).
- `enforceSpanClosers` (97): `closedSpanBracket` 101.

#### `enforce-word.ts`
<a id="order-word"></a>

- `enforceWord` (280 to 369): `enforceHookedJoinWord` 281; row `pluralOnPos` 287 (gated at 283 and 285); rows `topicOfTopic` 289, `enforceTag` 290, `holderSeamW` 291, `holderHost` 292, `holderSeamSpeaker` 294, `joinPlural` 295, `retiredSomeone` 296, `retiredChannelRoot` 297, `retiredNotYet` 298, `retiredIntentionRoot` 299; `enforceRetiredWord` 300; the stance-number rows 302; `number.reserved.degreeRank` 304; `enforceDegreeNumber` 305 (declared 404, raise 409); `enforceThousandsGroups` 307 and 309 (declared 385, raise 390); `enforcePrefixSpecialValueMarker` 310; `number.reserved.fromEndSpecial` 314; `genericPlural` 315; `numberPlural` 317 (`isPluralLabel` 425); `pluralInterjection` 320; `ySpanType` 324; `enforceSpanSlot` 326 (declared 202, rows `spanSlot.aside` or `spanSlot.cite` at 206); `enforceNameInstance` 327; `stackedJoinResume` 329; `enforceStandIn` 330; `sequenceSeries` 331; `stanceJoinNamed` 332; the sake branch (row `sakeSlot` 335, `sakeStackedVowel` 337, `emotionTail` 339, rows `prescriptionSlot` 341 and `sakeEnding` 342, 346); the scope branch (row `labelReachSlot` 350, `labelReachArrow` 351, `labelReachStem` 352); the role branch (row `roleCompoundSlot` 357, `roleCompoundSlot` again 358, `roleCompoundStem` 360); `hookPrefixSlot` 363; `abilitySlot` 367.
- `enforceTag` (416): `tagPairAssign` 420, then row `tagPlural` 421.
- `enforceTones` (59): `toneStack` 70, 77 and 86; `toneTarget` 74 and 82.
- `enforceSameRoleEndings` (135): `sameRoleEnding` 149. `enforceLocks` (158): `blListItem` 176, row `hookedJoinClause` 180, `blNoHost` 181. `enforceLooseIdentity` (235): 239. `enforceUnpicked` (249): `unpickedContent` 258, `unpickedJoin` 269 (`isUnpickedJoinHost` 262), `unpickedStandIn` 268 and 276.

#### `enforce-structure.ts`
<a id="order-structure"></a>

- `structureVisitor` (437): at a join, `enforceShared` 453 and 454 (declared 84: `pluralKindAfterUniversal` 89, `rankJoinNumberManner` 92, `tieDegree` 96); entering a clause, `enforceUnitList` 473, `enforceDependentContent` 474 (declared 364, raise 375), `enforceKindSingular` 475 (declared 105, raise 112); an island, `enforceIsland` 484; a noun phrase, `enforceBars` 487 then `enforceLeadingFence` 489 (declared 687, raise 690); a verb phrase, `enforceUnitList` 493 then `enforceLeadingFence` 494; `asOfOffset` 503; a hinge unit, `enforceIntentionHost` 512 (declared 283, raise 289) then `enforceRetiredHUnit` 513 (`src/parse/enforce-retired.ts` 55).
- `enforceUnitList` (393): `verbSharedOwn` 395 (`doubledVerbSlot`, `src/parse/verb-items.ts` 177); `enforceRespectively` 396 (declared 54: `joinDetail` 60 to 67, `respectivePartner` 74); `enforceHostedStandIn` 404 (declared 116: raises at 123, 126, 133, 136, 142); `enforceSayHost` 406 (declared 238, raise 243); `enforceSameRoleWord` 412 (declared 337, raise 342); `genitiveHost` 415; `enforceZone` 425 (declared 296: `zoneKind` 297, `enforceChannelSign` 298, `standInHost` 300); `asOfPerHost` 433.
- `enforceBars` (216): `barKind` 223, `enforceChannelSign` 224, `enforceHostedStandIn` 228, `barCount` 232. `enforceOffsets` (192): `asOfOffset` 205, `enforceChannelSign` 206 (declared 180, raise 188), `hingeOffsetWarrant` 211.
- Called from `enforce.ts`, so each keeps its name: `enforceSaySpeaker` (251, raise 260), `enforceForcePair` (531: `turnSeriesCall` 535, `polarOrder` 538), `enforceVerbPredicate` (546, raise 552), `enforceLeadingPredicate` (561, raise 566), `enforceFenceTag` (574: 581, 584), `enforceTagHost` (593, raise 599), `enforceDirectiveRemarks` (610: `directiveMirative` 618, `directiveMay` 619, `directiveChannel` 621; `DIRECTIVE_ACTS` 604), `enforceTurnWordMods` (632: row `turnWordModifier` 636, the raise 642), `enforceVerbless` (709: `feelingNounNoVerb` 717, `shortReplyNoSentence` 718), `enforceOffsets`. `wReplyHost` (800: 803, 809) is also called from `src/interpret/read-reply.ts` 420.

#### `enforce-binding.ts` and `enforce-retired.ts`
<a id="order-binding"></a>

- `enforceBindings` (13 to 29), for each bind: `enforcePointer` 15, `tagBoundRebind` 16, a `continue` at 17 when an antecedent is bound, `tagBoundExpired` 18, `numberResumeUnbound` 19, `tagNameHeld` 20, `tagPairMixed` 21, `tagUnbound` 22, `topicUnbound` 23 (skipped under a cite), `hookedJoinUnbound` 24 (no predicate row), `resumeUnbound` 25 to 26 (`isLexiconStemResume` 58).
- `enforcePointer` (35 to 51): row `pointerSlot` 38, `pointerShareSelf` 39, row `reserved.pointerSharePlural` 41, `pointerNewUnsaid` 42, `pointerOwnSlot` 43, `pointerOtherState` 44, `pointerOtherExtent` 45 (neither has a row: Open decision 7), `pointerUnbound` 46, `pointerNewSpecial` 49.
- The fence and host rows of the tags (`enforceFenceTag`, `enforceTagHost`) run in `enforceResult`'s second visitor (`enforce.ts` 183 to 184), before `saySpeaker`, the directive rows, `degreePlaceShape` and `predicateAfterVerb`, and long before `enforceBindings` (192): they stay at that place.
- `RETIRED` (`enforce-retired.ts` 26): `retiredDeonticRoot` 28 to 32, `retiredPurposeHinge` 34, `retiredDespiteHinge` 37 to 44; `enforceRetiredWord` (50) is called at `enforce-word.ts` 300, after the registered retired rows, and `enforceRetiredHUnit` (55) at `enforce-structure.ts` 513.

### The solver's functions
<a id="solver"></a>

The nine functions two or more translation rows name. *Rule calls* are the `this.rule(` or `tr.rule(` calls inside the function. Today's `SolverField` (`src/grammar/types.ts` 515 to 534) is either `{ takes, rules, noRule?, withdraws?, table? }` or `{ fn, takes?, table? }`; `RuleKind` (490) is `holds`, `choice`, `clash`, `gate`, `marker`, `fact`, `some`; `SolverRule` (492) is `{ head, body, kind, trace? }`. `src/interpret/translate-rows.ts` (122 lines) reads templates only for the hooks (`hookAction` 18), the holder's view (`VIEW` 67, `viewTerm` 74), `HELD_INTENTION` (79) and the every-program clashes (`viewClashes` 116), through `fill` (39).

| Function | File and lines | Translation rows (the `solve` in `src/grammar/`) | Rule calls | What it does beyond a fixed rule list |
|---|---|---|---|---|
| `Translator.body` | `src/interpret/translate.ts` 739 to 956 | 1 (`clause/core.ts` 37); 2, 4, 26 (`joins/lists.ts` 105, 114, 141); 8, 10 (`joins/clauses.ts` 48, 58); 9 (`joins/universals.ts` 56); 15, 38 (`restrictors/core.ts` 37, 47); 25 (`joins/structure.ts` 365) | 17, and 2 in `open` (959 to 963) | the dispatcher: guards on the frames over the clause, the *no row* refusals, the holder wrap, heads per denied item; kinds `always` and `never`, which `RuleKind` lacks |
| `hinge` | `src/interpret/translate-conditions.ts` 169 to 301 | 5, 22, 6, 7 (`causation/core.ts` 20, 30, 87, 122); 18 (`joins/lists.ts` 132) | 18 | about ten *no row* guards (186 to 216), the `c(Id)` and `o(Id)` slots, MAY over or under the hinge |
| `Translator.ranked` | `translate.ts` 965 to 1045 | 17 (`joins/clauses.ts` 84); 23, 32, 24 (`joins/structure.ts` 273, 283, 407) | 0 | returns heads, for each pair of members or for one |
| `wrapOf` | `src/interpret/translate-say.ts` 79 to 145 | 45 (`residue/core.ts` 63); 56 (`intention/core.ts` 46); 57 (`knowing/holder.ts` 32) | 1, of kind `via` | returns a wrap (view, intention or say) |
| `Translator.verbJoin` | `translate.ts` 1065 to 1138 | 43 (`joins/lists.ts` 53); 44 (`joins/structure.ts` 20) | 0 | heads for each verb, or the paired `member(ls(Id, z), X, k)` body |
| `Translator.asOne` | `translate.ts` 1140 to 1173 | 28 (`joins/structure.ts` 241); 29 (`plurality.ts` 118) | 0 | heads for each ordered pair, or one collective head |
| `Translator.finish` | `translate.ts` 1317 to 1399 | 12 (`compounds.ts` 67); 13 (`numbers/core.ts` 21) | 0 | assembles the whole program: facts computed over the log and the lexicon |
| `talkRules` | `src/interpret/translate-links.ts` 161 to 190 | 33 (`speech/turns.ts` 403); 34 (`questions/polar.ts` 41) | 2 | a signed rule for each talk link; `cause(Prior, Next)` for `xahom` |
| `clauseSequence` | `translate-links.ts` 227 to 288 | 50 (`joins/clauses.ts` 186); 51 (`hooks/discourse.ts` 174) | 0 itself | calls `body` on each member clause, and `thenRules` (296 to 298) writes one `then(E1, E2)` for each adjacent pair |

**How a function becomes a template** (Open decisions 2 and 3). The function stays the guard: it decides when a rule is written. What it writes, each rule's head, body and kind, or each head term, moves to the `solve` entry of the translation row it belongs to, beside the `fn`, and the function reads it from the row through one reader in `translate-rows.ts`. `Translator.finish` stays a named function with no template. The check is exact: the 23 golden programs (`npm test -- src/interpret/translate.test.ts`, never with `UPDATE_GOLDEN`), `engine-diff`'s `solve` records at 0, and `sweep` unchanged. A rule text that cannot be read from the row with the program identical stays in code and is listed under **Stays**.

**A rule-text unit** (Q1 to Q4) edits rows and no translator. For each translation row its item names that *Settled in P1* marks as tried (your notes carry it), the row's `solve` entry gains the `rules` or `heads` the worklists S1 to S4 give for it, in the form F8's run-state file gives, beside its `fn`; the `table` line and everything else of the row stay character for character. A row marked to stay is not edited. No translator reads the texts yet, so no program changes. Check: `npm run grammar-rows -- --check FILE…` on your files and `--lint`, `npm run -s solve-rows -- N` for each row, `npm test -- src/interpret/translate.test.ts src/interpret/solve-fns.test.ts`, then `npm run verify -- --changed`.

**A translator unit** (T1 to T5) edits one translator file and no row. Each rule call or head of its functions whose text a Q unit put on a row takes it from that row through F8's reader (`src/interpret/translate-rows.ts`), and the inline text goes; the guards, the refusals, the loops and the dispatch stay as they are. Do one translation row, run `npm test -- src/interpret/translate.test.ts`, then the next. Tripwire, for each row: a golden program differs, or `engine-diff` or `sweep` moves; then that row's calls are reverted and listed under **Stays** with what differed. Never run with `UPDATE_GOLDEN`, and never edit `src/interpret/translate-rows.ts`: a reader it lacks is reported. Check: `npm test -- src/interpret/translate.test.ts src/interpret/solve-fns.test.ts`, then the engine checks of the digest.

### Phases

- **P8 The sites of 9 and L; shape H restated; the solver's fields.** Units: F8, R15, R16, E10, E11, E12. F8 is the phase's one unit on `types.ts` and `check.ts`; R15 and R16 grammar files; E10 edits `enforce-structure.ts` and `classify.ts`; E11 `enforce.ts` and `series.ts`; E12 `enforce-word.ts`. No file is shared.
- **P9 The sites of H; the solver's rule texts on the rows.** Units: Q1, Q2, Q3, Q4, E13, E14. Q1 to Q4 split the fourteen grammar files of [the solver's functions](#solver) with none in two lists; E13 edits `enforce-structure.ts`; E14 `enforce-word.ts` and `enforce.ts`. No file is shared, and no unit needs another's output: the texts come from *Settled in P1*. A Q unit all of whose functions *Settled in P1* marks to stay is left out.
- **P10 The translator reads its rows; the functions that stay.** Units: T1, T2, T3, T4, K1. T1 to T4 each edit one file of `src/interpret/`; K1 is the one parser unit and adds a registry no T unit reads. No file is shared. Cut: `translate.ts` has a second unit, T5.
- **P11 The last of the translator, the notes, and the end.** Units: T5, N1. Tail: L1. T5 edits `translate.ts`; N1 two meta notes. *After the merge* the conductor does steps 1 to 4 of [the end](#the-end), then launches L1 (step 5), which reads the merged tree, then does steps 6 and 7 and the phase checks. This is the last phase.

A site unit whose rows its row units left all with their `predicate` is left out. When that would leave a phase with one worker unit, the conductor carries that unit out itself.

Several units of one wave name the folder `src/realize/` for the round-trip rule and edit nothing in it, so the `shared src/realize/` warning `npm run brief` prints for P9 and P10 is expected.

### Settled in P1
<a id="settled-p1"></a>

From the run-state files of F1 and S1 to S6 (`docs/plans/run-state/grammar-tables-close-refactor/`), which hold the templates line by line; each later unit's notes carry its part. Open decisions 2 and 3 are taken as recommended, (a), with the verdicts below.

**F1's fields.** `Slot.roots` (read by `slotRoot`; the check refuses it empty or beside `root`) and `Slot.bracket` (read from `word.family.bracket` of a `writingSpan` family). The slot readers now live in `src/parse/slot-match.ts` (`checkSlot` exported there); `enforce-rows.ts` is 648 lines. `slotString` prints `roots`, `span`, `plural`, `landmark` and `body`. Skipped: `SET_PARTS` entries for `arrowRoots()`, `rolePronounRoots()` and the same-role roots, since `Slot.set` takes only a name of `sets.generated.ts` and those are derived functions or overlay lookups. Settled (autonomous, medium): rows of shapes 4 and 5 state those roots as literal `roots` spellings, not set names.

**The solver's functions** (S1 to S4). The function stays the guard in each; the texts below move to the row's `solve` entry beside its `fn`.

| Function | Tried | Texts by row (worklist) | Stays in code |
|---|---|---|---|
| `Translator.body` | yes | calls 823 (row 9; the `X!=m` exceptions stay a loop), 841 (row 4, with `…k`), 906 and 913 (rows 15, 38: a `hual` and a `hal` template), 928 (rows 1, 2, 8, 25, 26), 961 and 962 (row 10, and row 15's `huam`); 890 to 894 (*`hual` over MAY*) as a second rule list on row 15 (S1's recommendation, taken) | 776 and 944 (MAY), 817 (R4a-11, `T[every(K)]` computed), 917, 918, 933, 934 (the zone) |
| `hinge` | yes | calls 1, 4, 5, 14, 16, 17, 18 from rows 5, 6, 7, 18, 22; row 22's text is call 5 alone with `T`/`T[X]`; a say-wrapped hinge takes rows 5 to 7's texts with the say wrap | calls 7 to 13 (their text is on `stance.may`'s pair exceptions in `src/grammar/hinge.ts`, read today only as a guard: S3's recommendation, taken), 2 and 3 (MAY over a hinge), 6 and 15 (the zone); the *no row* guards (185 to 215) |
| `Translator.ranked` | yes | heads `more` row 17, `most` 23, `place` 32, `tie` and `ratio` 24 | the verb case's `T` head and `acts`, the computed letters, `pair()` claims |
| `Translator.verbJoin` | in part | row 44's body `member(ls(Id, P), X, k)` | row 43 (its `T[v]` is the encoder's own output, no text), row 11's `member` fact, the pool, `mention()` |
| `Translator.asOne` | yes | row 29 `isa(ls(Id, z), K)`; row 28 `T[a][b]`, which no golden holds, so T5 adds `src/interpret/solve-rounds.test.ts` to its check | the built claims |
| `Translator.finish` | no | none | all: S2 lists the seven things it computes over the whole log, for K1 and N1 |
| `wrapOf` | yes | row 56 `holds(W(T))` (written today in `translate-types.ts`), row 57 `via(Id, Channel)`; row 45's `view(notional(Id), T)` is on the notional family's `wrap.term` already and needs a reader only | row 56's intention name by key, row 45's reply holder name |
| `talkRules` | yes | row 33 `holds(cause(Prior, Next))`; row 34 `holds(T)` and `holds(neg(T))`, picked by the verdict's sign | the guards |
| `clauseSequence` | yes | row 50 `holds(then(E1, E2))` | row 51 (nothing to move), the call of `body` per member |

**What F8 adds.** On the `fn` branch of `SolverField`: `rules?` (`SolverRule[]`, each optionally keyed by `when`, so a function picks one by a key it computes: row 34's sign, row 15's two lists, rows 15 and 38's `hual`/`hal`), and `heads?: { term; over: "one" | "pair" | "orderedPair" | "each" | "verb"; body?: string[] }[]` (S2; a bare term, since `body` applies the sign, the wrap and `on(Id)`), both checked with `badPlaceholders` as `checkRule` checks a template. `RuleKind` gains `always`, `never` (S1) and `via` (S4), not a reuse of `marker` or `fact`. The reader in `translate-rows.ts`, beyond `fill`'s `H`, `T`, `W`: fills `Id`, `K`, `Z`, `S`, `A`, `B`, `E`, `N`, `V`, `P` (a logic variable in `hinge`), `X`, `k`, `Out`, `Cond`, `Channel`, `Prior`, `Next`, `E1`, `E2`; expands `…k`; splits a head atom into `rule()`'s head and kind and drops `on(Id)`; takes a caller's leading body before the template's literals; applies any wrap (view, intention, say), the sign inside the wrap, and S3's slot rewrites (`c(Id, X)`, the outcome swap for a denied outcome, `neg(neg(..))` cancelled); marks `holds` and `never` premises for the `used` lines; and reads the notional holder from the family's `wrap.term` (row 45). S3's risk: no golden covers a denied outcome, a say-wrapped *only if* or *iff*, *iff* over MAY, MAY on a universal's condition, or a universal outside a view; there `engine-diff` and `sweep` are the only tripwire.

**What F6 adds (item 2, from S6),** each waiting on two or more rows: `Slot.reading`, `Slot.answer` (a say family's answer), `Slot.overlayKind`, `Slot.holderKind` (a holder host's overlay row kind) and `Slot.family` (`barKind`, `reserved.barKind`, `sentence.hookUnit.zone`; `family` also `pluralOnPos`); `NumberBody.groupCount` (`number.reserved.degreeCount`, `numberPlural`); a `body` read on a numeric prefix's `numberStem` (`number.reserved.shortGroup`, `numeric.reserved.rankFromEndSpecial`; check that no word-site row with a `body` starts matching numeric prefixes); `Slot.notSet` with a `SET_PARTS` entry for `parser.LINKER_ENGLISH` (`pluralOnPos`, `reserved.pluralOnPos`). Not added, one row each: `runGroupDigits`, `hostOverlayKind`, `xFamily`, `overlay: false`, `notSeam`, and a slot list on a placement position.

**What F7 adds (from S5):** `Partner.amount` (`Hosted.amount`: `channelOffsetSign`, `.live`, `.plan`, `asOfOffset`, `intentionHost`), `NumberBody.sign`, signed and not zero (the first four of those), a `parser.GROUNDS_CHANNELS` set in `SET_PARTS` (`standInHost`, `hingeStack`; `src/parse/classify.ts` 444 exports it, so F7 may edit that file for the export alone), `Partner.grounds` (`standInHost`, `retiredDespiteHinge`); `Slot.reading` (`unpickedContent`, `reserved.sameRoleExtraNoun`) is F6's. Not added, one row each: `Slot.hosts` with `Placed.before`, `Slot.zone`, `Slot.gl`, a `joinShared` scope; so F7's item 2 adds no field and lists them under **Fields**.

**Rows marked to stay** (keep their `predicate`, Open decision 6 (a)): `wReplyHostless` and `replyLetterMismatch` (S5); `number.reserved.shortGroup` and `reserved.pluralStance` (S6); `barKind`'s `/h/` ability arm (so `barKind` keeps `isBarStance` unless the rest states it whole); `pluralOnPos`'s topic-compound arm; `hingeStack` (the unit before), `unpickedStandIn` at 276 (`gl`) and `reserved.degreePlaceShape` (`joinShared`), unless the row unit finds today's fields state them; `sentence.hookUnit.zone` when its alternatives need more than one slot at its position (R12 tries it). S5 finds `unpickedStandIn` at 268, `genitiveHost`, `retiredDespiteHinge` but its grounds clause, and `reserved.sameRoleExtraNoun` (as two rows) statable with today's fields. S2 settles nothing on F2's `rightRoots`: F2 states whether it means the whole list or any root of it (`genericPlural` wants exactly one).

**Differences logged** (for the rulings idea): S3 one (the say pair exceptions' `C`, `S` against the program's `P`), S5 four, S6 one; F1 none.

### Settled in P2
<a id="settled-p2"></a>

From the run-state files F2, R1 and R2.

**F2's fields** (read in `slotMatches`, checked in `checkSlot`, rendered by `slotString`). `stanceVowel`: a count (0 to 2, 0 meaning none) or a list of vowels. `horizon`: `true` the word has one, `false` it has none. `leftRoots`, `rightRoots`: literal root lists, matching when **any** root on that side is listed (settled, autonomous, high: the `some` of `labelReachArrow`, `labelReachStem`, `roleCompoundStem`; a holder has one right root, so `genericPlural` still says exactly `eye`). No root-set arm: no root set exists in `sets.generated.ts` (F1's finding); it comes with the first one. `bl: true`: the word is `bl-`. F2.md gives the worked rows for R3 and R4. **Fields:** the x family itself (`WORD_XFAMILY_CONSTRUCTIONS` has no `SET_PARTS` entry, so the restated shape-4 rows keep the site's family gate); `enforceLocks`' hosted-list state (`blListItem` stays); whether a `bl-` word was hosted (`reserved.blNoHost`, `reserved.feelingSecondBl` stay); `reserved.blAfterRole` states as a partner row but would raise at `runAfterRow`'s site, so R4 checks its order.

**R1 (shape 5).** Restated: `retiredDeonticRoot` (`{ letters: ["th"], roots: ["olo", "egu", "ona"], notEndings: ["n"] }`) and `retiredPurposeHinge` (`{ letters: ["h"], root: "ova", endings: ["m"] }`), both `shape: "word"`, `slotsList: "rejected"`, each with one accept witness added. Left: `retiredDespiteHinge` (a hosted-noun field, R15), `reserved.sameRoleEnding` (no *no letter* field, no same-role root set, no clause scope). E2's notes carry R1.md's **Order** probes.

**R2 (shape 8).** Restated with `bracket`: `ySpanType` (`{ letters: ["y"], bracket: ["("] }`, shape now `word`), `reserved.spanSlot` (`z d b v` with `(`, `th` with `[ <`), `reserved.spanSlotTopicAside` (`x` with `(`), all `slotsList: "rejected"`. Left: `closedSpanBracket` (raw text after a close-all `|`), `reserved.turnWordModifier.numberOrSpan` (no field for the word it describes). E1's notes carry R2.md's **Order** probes.

**Differences logged:** none in P2.

### Settled in P3
<a id="settled-p3"></a>

From the run-state files F3, R3, R4, E1 and E2.

**F3's fields.** `ConstructionRow.bind`: `{ kind, state? }`, `kind` of `BIND_KINDS`, `state` of `BIND_STATES` (`rebind`, `expired`, `nameHeld`, `pairMixed`, `unbound`, `ownSlot`; the four tag states on a `tag` only, `ownSlot` on a `pointer` only), on a `reach` or `predicate` row with a `rejection` and no `predicate` (`checkBind`). Reader `src/parse/enforce-bind-rows.ts`: `enforceBindRow(id, bind)`, `readBindRow(row, bind)`; `enforce-rows.ts` exports `grammarRow(id)`. Slot fields `pointerVowel` and `part` (lists, read from the binding, else the x family, else a say word's part) and `tagVowels` (1 or 2); `slotMatches`, `enforceWordRow` and `readWordRow` take an optional binding. F3.md gives the worked rows for R5 and R6. **Fields:** `resumeUnbound`'s lexicon lookup and `topicUnbound`'s cite exemption stay at the site, which calls the row only when they fail; `reserved.pointerNewSpecial` (needs a slot on the antecedent); `reserved.contentPartCompound` (a missing part, and the role-family gate); `sayHost` (the say word's `reach`, a hosted bound word); `tagConstantBound`, `tagNegatedEvery`, `tagPronoun` (fence and host, not a binding); `hookedJoinUnbound` could be `bind: { kind: "landmark", state: "unbound" }` (no unit names it).

**R3 (shape 4).** Restated, `shape: "word"`, `slotsList: "rejected"`, with no family gate on the row (the site keeps it and runs the row inside it): `sakeStackedVowel` (`stanceVowel: 2`), `emotionTail` (two slots, `horizon` with stance `e`, `horizon` with `-n`), `reserved.labelReachSlot`, `reserved.labelReachStem` (`-n`, `leftRoots`), `labelReachArrow` (`leftRoots`), `roleCompoundStem` (`-n`, `rightRoots`). Left: `reserved.feelingSecondBl` (needs a hostless `bl-` token field).

**R4 (shape 10).** Restated: `reserved.looseIdentityNoLabel`, now `shape: "partner"` (its slot, and `partner: { side: "after", need: "required", adjacent: true, slot: { letters: ["b"], bl: true } }`), so E3 switches `enforceLooseIdentity`. Left: `reserved.blAfterRole` (F2's partner text rejects a `bl-` word after a hooked join, 82 doc examples, or a reach-seam word), `word.bl` (the same hosts, and the hosted list), `reserved.blNoHost` (a hosted-token field), `blListItem` (the list state). So E3's sites of shape 10 are `enforceLooseIdentity` alone; `enforceLocks` keeps its code.

**E1 and E2 (sites of 5 and 8).** `enforceWord` runs `ySpanType`, then `reserved.spanSlot` and `reserved.spanSlotTopicAside` (`enforceSpanSlot` deleted; the `allowed` rows `spanSlot.aside` and `spanSlot.cite` are now run by no site, for K1), and `retiredDeonticRoot` then `retiredPurposeHinge` after `retiredIntentionRoot` (`enforceRetiredWord` and their `RETIRED` entries deleted; `retiredDespiteHinge` and `enforceRetiredHUnit` stay). E2's switch needed `enforce-word.ts`, E1's file: E2 wrote it as a patch and the conductor applied it after the merge. Keep their code: `enforceSameRoleEndings`, `enforceTurnWordMods`, `enforceSpanClosers` (their rows were left). **Unused:** none.

**Differences logged:** none in P3.

### Settled in P4
<a id="settled-p4"></a>

From the run-state files F4, R5, R6 and E3.

**F4's fields.** `afterVerb`, `clauseStart`, `listFirst`, `listLast`, `afterListJoin` and `sentenceStart` join `SITED_POSITIONS` and a new `UNIT_POSITIONS` (`src/parse/enforce-rows.ts`); no site calls them yet, and a row that names a `predicate` is not placed there (14 rows, tested). `Slot.unit` (of `UNIT_KINDS`), `Slot.hosts` (a predicate or `/h/` unit hosts a `/b/`; added because `predicateAfterVerb` and `predicateBeforeNoun` both need it), `AtPosition.skip` (units passed over), a later-unit `AtPosition.when`, a partner after at a unit position, `Placed.unit` and `Placed.later`; readers `unitMatches`, `unitWord` (`src/parse/slot-match.ts`); `SET_PARTS` reads `parser.KIND_SERIES` and `parser.RANK_SERIES`; `slotString` and `atString` print the new fields; the positions section of [grammar tables](../../meta/grammar-tables.md#positions) names them. F4.md gives the worked rows for R7 (`predicateAfterVerb`, `predicateBeforeNoun`, `choiceJoinOpens`, `linkerAlone` in part) and R8 (`leftFence`, `pluralKindAfterUniversal`, `reserved.tieDegree`). Settled (autonomous): no `afterTone` position, since `toneTarget` and `toneStack` need a token-type slot either way. **Fields:** `rankJoinNumberManner` (*a number but not the `ra` scale*), `verbSharedOwn` (a per-item count), `dependentStanceOnly` (an all-units condition), `citationInClause` (a failed parse), `linkerAlone`'s topic effect, `linkerMidSentence` (`notAt` on an `anywhere` row), `sentenceEndMark`, `toneTarget`, `toneStack` (a token-type slot).

**R5 (shapes 2 and 3, pronouns).** Restated with `bind`, `pointerVowel`, `part` and `tagVowels`: `pointerUnbound`, `pointerOwnSlot`, `reserved.pointerShareSelf`, `reserved.pointerNewUnsaid`, `reserved.pointerSlot`, `reserved.pointerSlot.turn` (`pronouns/pointers.ts`); `tagUnbound`, `tagNameHeld`, `tagPairMixed`, `tagPairAssign`, `reserved.tagPairPlural` (`pronouns/tags.ts`). The pointer rows lost their `{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "pointer" }` slot (no `SET_PARTS` entry; `bind.kind` says it), so their site keeps the pointer-family gate, as R3's rows do. Left: `reserved.pointerNewSpecial` (a slot on the antecedent), `tagPronoun` (a fixed-pronoun slot). The conductor retargeted `src/parse/enforce-bind-rows.test.ts`'s refusal case from `tagUnbound` to `tagPronoun`.

**R6 (shapes 2 and 3, the rest).** Restated with `bind`: `tagBoundExpired`, `tagBoundRebind` (`joins/universals.ts`), `numberResumeUnbound` (`numbers/markers.ts`), `resumeUnbound` (`pronouns/resume.ts`), `topicUnbound` (`topic.ts`). The last two were restated by the conductor (autonomous, high: F3's design, *Settled in P3*): the site keeps `isLexiconStemResume` and the cite exemption and runs the row only when they fail. Left: `reserved.contentPartCompound` (a missing part), `sayHost` (the say word's reach, a hosted bound word), `tagConstantBound`, `tagNegatedEvery` (no binding condition; fence rows). E4's notes carry R5.md's and R6.md's **Order** probes.

**E3 (sites of 4 and 10).** `enforceWord`'s sake, scope and role branches run `sakeStackedVowel`, `emotionTail`, `labelReachArrow`, `reserved.labelReachStem`, `roleCompoundStem` as rows inside their family gates (the `/h/` raise of `roleCompoundSlot` stays code); `enforceLooseIdentity` runs `reserved.looseIdentityNoLabel` through `enforceAfterRow`. `enforceLocks` keeps its code. **Unused:** none.

**Differences logged:** none in P4.

### Settled in P5
<a id="settled-p5"></a>

From the run-state files F5, R7, R8, E4 and E5.

**F5's fields.** `COUNTED_SCOPES` (`src/parse/enforce-rows.ts`) now holds `island`, `listPart`, `unitList`, `sentence` and `clause`; only the island has a site today, and a row that still names a `predicate` is skipped by the count reader (so the `unitList` rows `verbSharedOwn`, `joinlessRun`, `respectivePartner` are not run). The count's `slot` is read through `unitMatches`, with every key (`perRole`, `perLetter`, `distinctRoles`); `Count.when` (a slot: the count applies only when some unit of the scope matches it). `ConstructionRow.onFailure` (`FailurePattern`: `at`, token names of `tokens.ts`; `before`, a list of `{ tokens?, not?, many? }`, the last nearest the failed token; `depth`, `below` or `open`), checked to need a `rejection` and no `predicate`; reader `src/parse/enforce-failure.ts`: `failureRow(ids, tokens, at)` and `readFailureRows(rows, tokens, at)` return the first matching row and the tokens it matched, and the caller words the detail. `render.ts` prints `when` in `countString` and an `on failure` fact (`failureString`), added by the conductor. F5.md's *Field texts* give the worked rows for R9 to R11: shape 7 `joinlessRun` (its parsed half), `respectivePartner` as it stands, and in part `asOfPerHost`, `hingeOffsetWarrant`, `pluralKindReference`, `barCount`, `citationFragmentOnePhrase`, the short-reply rows; shape 1 `islandStrayClose`, `islandUnclosed`, `slotlessHost`, `checkBackBody`, `wNoHost`, `turnMidSentence`. **Fields** (F5.md, 13 entries): `joinlessRun`'s hook exception and its failed-parse half, `leftFence`'s failed-parse half, `joinDetail` and `glNoNoun` (an `after` list with a skip), `sameRoleSides`, counts over citation tokens (`citationFragmentOnePhrase`, `citationInClause`) and over a part's bar items (`barCount`, `reserved.barCount`), `hingeOffsetWarrant` and `pluralKindReference` (no slot field for the offset, the warrant, a kind subject), `asOfPerHost` (an as-of overlay set), the short-reply rows (talk context), `respectivePartner` (lists by length); the count reader's detail differs from the code's for `asOfPerHost`, `barCount`, `hingeOffsetWarrant`, `pluralKindReference`, so a site that switches them keeps its detail or is reverted.

**R7 (shape 6, clause positions).** Restated with F4's texts: `predicateAfterVerb` (`shape: "partner"`, `at: ["afterVerb"]`, `{ unit: ["predicate"], hosts: false }`, a required adjacent `np` partner after, `atOnly.afterVerb.skip` a `resume` hook), `predicateBeforeNoun`, `choiceJoinOpens`; reject witnesses added `zalazun vudurul or gadamul.` and `thomam gonumul zodozel vowurol.`. Left: `linkerAlone` (a topic-effect field), `linkerMidSentence` (`notAt` on an `anywhere` site), `dependentStanceOnly` (an all-units condition), `sentenceEndMark`, `toneTarget`, `toneStack` (a token-type slot), `citationInClause` (F5's `onFailure`, for R9 to R11 to try). R7.md's **Order** holds 22 probe lines for E6 and E7 (`zazozon vowurol. xen.` is accepted today and stays so).

**R8 (shape 6, list positions).** Restated: `leftFence` (`enforceLeadingFence` gone), `pluralKindAfterUniversal` (`slots: [{ letters: ["g"], plural: true }]`), `reserved.tieDegree` (`slots: [{ letters: ["w"] }]`, a forbidden adjacent partner before, `{ set: "parser.JOIN_SERIES", root: "oe" }`), the last two from `enforceShared`. Left: `rankJoinNumberManner` (a number but not the digitless scale), `verbSharedOwn` (a count per verb item), `tagConstantBound` (the fence `ua` not on `-n`, or `u` on any ending), `tagNegatedEvery` (the previous part's join and an empty part). R8.md's **Order** holds 16 probe lines: `enforceShared` raises per shared item in text order. The test *does not run a row at a unit position that still names a predicate* (`src/parse/enforce-rows.test.ts`) now counts 11.

**E4 (sites of 2 and 3, the bindings).** `enforceBindings` runs `tagBoundRebind`, `tagBoundExpired`, `numberResumeUnbound`, `tagNameHeld`, `tagPairMixed`, `tagUnbound`, `topicUnbound` (outside a cite) and `resumeUnbound` (when `isLexiconStemResume` fails) through `enforceBindRow`; `hookedJoinUnbound` stays code. `enforcePointer` runs `pointerSlot`, `reserved.pointerShareSelf`, `reserved.pointerSharePlural`, `reserved.pointerNewUnsaid` with the binding, then `pointerOwnSlot`, the two raises with no row, `pointerUnbound`; `pointerNewSpecial` stays code. **Unused:** none.

**E5 (sites of 2 and 3, tag, say, part).** `enforceTag` runs `tagPairAssign` as a row; `reserved.tagPairPlural` was already raised through the `tagPlural` row. `enforceFenceTag`, `enforceTagHost`, `enforceSayHost` and the `reserved.contentPartCompound` raise keep their code (their rows were left). **Unused:** none.

**Differences logged:** none in P5.

### Settled in P6
<a id="settled-p6"></a>

From the run-state files F6, R9, R10, R11, E6 and E7.

**F6's fields.** `ConstructionRow.whenAct` (`ActCondition`: `act`, `notAct`, `inner`, `agree` of `ACT_AGREES`, `word` or `series`; settled, autonomous, medium: `word` added beside the plan's `series`, since `stackKind` calls two act words an echo only when they are the same word), checked by `checkAct`; reader `src/parse/enforce-act.ts` (`actMatches`, `actRow`, `readActRow`); `SET_PARTS` entries `parser.DIRECTIVE_ACTS` and `parser.LINKER_ENGLISH`. Slot fields `reading`, `answer`, `overlayKind`, `holderKind`, `family`, `notSet`; `holderKind` reads the overlay table as `isBarStance` does, so `slotMatches` and `unitMatches` take the classify tables as a last optional argument and a `holderKind` slot read without them throws (settled, autonomous: *Settled in P1* names that lookup). `NumberBody.groupCount`; a `body` now also reads a numeric prefix's `numberStem` (`bodyStem`). `render.ts` prints the slot and body fields; nothing prints `whenAct` yet, so the first row unit that writes one adds its text (`when act …`, `unless act …`, `inner …`, `agree …`) or reports it. F6.md's *Field texts* give the worked rows for R12, R13 and R14. **Fields:** the frame half of `directiveChannel`, `directiveMay`, `directiveMirative`; `saySpeaker` (a clause-scope partner on the speaker `np`); `citationTurn` (`body.fragment`); `sentence.leftEdge.ForceStack` (needs first-match order or a `notInner`); `polarOrder` (a count and order over the polars); and the one-row fields not added: `runGroupDigits`, `hostOverlayKind`, `xFamily` with `overlay: false`, `notSeam`, a slot list on a placement position.

**R9 and R10 (shape 7).** Restated none: every row needs a field no count has (R9.md and R10.md list each). Only the `island` scope has a count site today. So E8, the sites of 7, has no restated row and is left out of P7.

**R11 (shape 1).** Restated with `onFailure` (`predicate` dropped, `shape: "predicate"` kept): `islandStrayClose`, `islandUnclosed`, `slotlessHost`, `checkBackBody`, `wNoHost`, `turnMidSentence`, and `reserved.wOnActOrPolar` (`{ at: ["Force", "Polar"], before: [{ tokens: ["W"] }] }`, rejection `turnMidSentence`; settled, autonomous: a part of `turnMidSentence`'s pattern, so E9 lists it right before `turnMidSentence`). Left: `glNoNoun` (an `after` with a skip), `reserved.betweenStackedActs` (a place anchored at a turn's start). R11.md's **Order** holds 34 probe lines for E9.

**E6 and E7 (sites of 6).** `enforceLeadingFence` runs `leftFence` at `listFirst`; `enforceShared` keeps its per-item loop and runs `pluralKindAfterUniversal` (`afterListJoin`), `rankJoinNumberManner` as code, then `reserved.tieDegree`; `enforceVerbPredicate` and `enforceLeadingPredicate` run `predicateAfterVerb` (`afterVerb`) and `predicateBeforeNoun` (`clauseStart`) and now take `tables` (E6 wrote that switch as a patch, since the two calls are in `enforce.ts`, E7's file; the conductor applied it after the merge, with R7's, R8's and E7's 41 **Order** probes unchanged). `enforceResult` runs `choiceJoinOpens` through `enforceAt("sentenceStart")`. Keep their code: `enforceDependentContent`, `verbSharedOwn`, `enforceFenceTag`, `sentenceEndMark`, `linkerMidSentence`, `linkerAlone`, `enforceTones`. **Unused:** `isChoiceSequenceJoin` (`src/parse/linkers.ts`), for K1.

**Differences logged:** none in P6.

### Settled in P7
<a id="settled-p7"></a>

From the run-state files F7, R12, R13, R14 and E9. E8 was left out (*Settled in P6*).

**F7's fields.** `Partner.amount` (a slot: the partner holds when its slot picks the hosted `/b/`, or, when that `/b/` is no number, when `amount` picks `Hosted.amount`, as `offsetSign` reads the first number of the two; an `except` pair takes it too), `Partner.grounds` (a boolean on `Hosted.grounds`), `NumberBody.sign` (`+` or `-`, signed and not zero; reader `bodySign` in `src/parse/number-body.ts`, which repeats `offsetSign`'s test, so the site unit may make `offsetSign` call it). The sites hand them over as `Placed.amount` and `Placed.grounds`; `partnerHolds` takes them as an optional fourth argument, `hosted`. `render.ts` prints `whenAct` as the fact `act:` (`actString`, added on the conductor's note). `classify.ts` exports `GROUNDS_CHANNELS`, but its `SET_PARTS` entry is not added: it needs `scripts/grammar-sets.ts` and the classify tables in the set readers, and both its rows need another field not added (`standInHost` a `Slot.zone`, `hingeStack` `Slot.hosts` on `Placed.before`), so neither could be restated whole (settled, autonomous: Open decision 6 (a)); F7.md's **Left** gives the steps, for the leftovers idea. F7.md's *Field texts* give the worked rows for R15 and R16, with S5's roots corrected: a slot's `root` has no ending (`hezem` is `root: "eze"`). **Fields:** `hingeStack`, `standInHost` (the zone site and the grounds set), `unpickedStandIn` at 276 (`Slot.gl`), `reserved.degreePlaceShape` (`joinShared`).

**R12 (shape 9, the directive, say and citation rows, the zone).** Restated none: the directive rows need the frame half, `saySpeaker` a clause-scope partner on the speaker, `citationTurn` `body.fragment`, `sentence.hookUnit.zone` a slot list on a placement position. The zone row's `predicate` cannot simply go: `enforceZone` calls `rowPredicate("sentence.hookUnit.zone")`, which throws for a row with no registered predicate, so its switch needs an engine unit with the field. So E10 has no site for R12's rows.

**R13 (shape 9, the act words).** Restated: `turnSeriesCall` (`{ letters: ["y"], endings: ["n"], set: "parser.JOIN_SERIES" }`, `slotsList: "rejected"`; the call slot states the whole rule at `enforceForcePair`), and the readings `sentence.leftEdge.ForceEcho` (`agree: "word"`), `.ForceAnswer`, `.ForceQuiz` with F6's `whenAct` (each dropped `predicate: "stackKind"`; a probe over the four readings' 19 witnesses matched `stackKind` exactly). Left: `ForceStack` (`inner: {}` also holds on the other three rows' witnesses: needs first-match order or a `notInner`), `polarOrder` (a count over `left.polars` and an order). R13.md's **Order** holds the probe lines for E11.

**R14 (L).** Restated: `number.reserved.degreeCount` (three allowed slots after S6's table, not F6's text: a rank slot, the blank with no marker list, *barely* and *almost* with `digits: { min: 0, max: 0 }`; R14.md's **Differences** gives F6's text against the code, a difference between two run-state texts and not a page), `numberPlural`, `genericPlural` (all three now `shape: "word"`), `reserved.pluralOnPos` (`slotsList: "rejected"`); witnesses added: accept `wrer`, `wrawul`, `w#_r`, `bl_b12x`, reject `w+3e-l`. A script (`tmp/scratch/r14-rowvscode.ts`) held each row to its code over generated words with 0 differing. Left: `number.reserved.shortGroup`, `reserved.pluralStance`, `pluralOnPos` (its topic-compound arm), `barKind` and `reserved.barKind` (the `/h/` ability arm). R14.md's **Order** holds 24 probe lines for E12.

**E9 (sites of 1).** `diagnoseParseError` raises `islandStrayClose` and `islandUnclosed` (where the brace scan was), `slotlessHost` and `checkBackBody` (after `sameRoleSides`), and `wNoHost`, `reserved.wOnActOrPolar`, `turnMidSentence` (last) through `raiseFailure` (`failureRow`), with a detail table keyed by rejection id. Keep their code: `enforceCitationSentences`, `enforceOnePerRole`, `sameRoleSides`, `joinDetail`, `glNoNoun`, `leftFence`, `joinlessRun`. R11's 34 **Order** probes unchanged. **Unused:** none.

**Differences logged:** none against a page in P7.

### Units

**F2 Fields: the x-family parts and the `bl-` slot.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows).
(1) [A field unit](#field-step) for shape 4: on `Slot`, `stanceVowel` (a count, or a list of vowels), `horizon` (the word has one or has none), and `leftRoots` and `rightRoots` (a list of roots or a root set of `SET_PARTS`), read in `slotMatches` (`src/parse/slot-match.ts`) from the x-family word's `stanceVowel`, `horizon`, `leftRoots` and `rightRoots` (`src/parse/types.ts` 83 to 97).
(2) The same for shape 10: `Slot.bl` (`true`; `notBl` exists), read from `LexWord.bl` (`src/parse/types.ts` 159), so that a partner row read by `runAfterRow` (`src/parse/enforce-rows.ts` 354) can name a `bl-` word. The hosted-list state of `enforceLocks` is no field: list it under **Fields**.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/grammar/render.ts`, `src/grammar/render.test.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `docs/plans/run-state/grammar-tables-close-refactor/F2.md`.

**R1 Rows: shape 5 restated.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `retiredDeonticRoot` (`knowing/say.ts`), `retiredPurposeHinge` and `retiredDespiteHinge` (`dependents/hinges.ts`) and `reserved.sameRoleEnding` (`relations/same-role.ts`), with F1's `roots` and root sets. `retiredPurposeHinge` is statable with the fields `retiredNotYet` uses (`letters`, `root`, `endings`, `slotsList: "rejected"`). `retiredDespiteHinge` reads a hosted noun and is a row of shape H: leave it for R15 unless F1's fields state it whole. Order: [`enforce-binding.ts` and `enforce-retired.ts`](#order-binding).
**May edit:** `src/grammar/knowing/say.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/relations/same-role.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R1.md`.

**R2 Rows: shape 8 restated.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `ySpanType`, `reserved.spanSlot`, `reserved.spanSlotTopicAside` and `closedSpanBracket` (`spans/core.ts`) and `reserved.turnWordModifier.numberOrSpan` (`speech/more-turns.ts`), with F1's `bracket`. `closedSpanBracket` tests raw text after a closer, not a word: restate it only if a slot states that. Order: [`enforce-word.ts`](#order-word) (`ySpanType` raises before the span slot rows).
**May edit:** `src/grammar/spans/core.ts`, `src/grammar/speech/more-turns.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R2.md`.

**F3 Fields: the binding reader, the pointer vowel and the part.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [positions and scopes](../../meta/grammar-tables.md#positions).
(1) [A field unit](#field-step) for shape 2: a row field `bind`, a condition on a resolved binding (its kind, and one of *rebind*, *expired*, *name held*, *pair mixed*, *unbound*, *own slot*), on `ConstructionRow` (`src/grammar/types.ts` 391), checked in `checkFields`; its reader in a new file `src/parse/enforce-bind-rows.ts`, which runs one row on one `AnaphorBind` (`src/parse/types.ts` 511 to 531: `kind`, `ownSlot`, `placeholderHeld`, `pairMixed`, `boundExpired`, `boundRebind`, `antecedent`). The lexicon lookup of `resumeUnbound` (`isLexiconStemResume`) and the cite exemption of `topicUnbound` are conditions of the site: list them under **Fields** unless the field states them.
(2) The same for shape 3: `Slot.pointerVowel` and `Slot.part` (lists), read from the binding's `pointerVowel` and `part` and from a role or say word's part, with the binding passed to the word reader as an optional argument of `enforceWordRow` (`src/parse/enforce-rows.ts` 255) and `slotMatches`; and a count of a tag's vowels, for `tagPairAssign` and `reserved.tagPairPlural`.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/grammar/render.ts`, `src/grammar/render.test.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/enforce-bind-rows.ts`, `src/parse/enforce-bind-rows.test.ts`, `docs/plans/run-state/grammar-tables-close-refactor/F3.md`.

**R3 Rows: shape 4 restated, and the rows of `feelings/core.ts`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `sakeStackedVowel` (`sakes/core.ts`), `emotionTail` (`feelings/core.ts`), `reserved.labelReachSlot` and `reserved.labelReachStem` (`predication/reach.ts`), `labelReachArrow` and `roleCompoundStem` (`roles/core.ts`), with F2's x-family fields and F1's root sets; and, since the file is yours in this phase, `reserved.feelingSecondBl` (`feelings/core.ts`) with F2's `bl`. Order: [`enforce-word.ts`](#order-word), the sake, scope and role branches.
**May edit:** `src/grammar/sakes/core.ts`, `src/grammar/feelings/core.ts`, `src/grammar/predication/reach.ts`, `src/grammar/roles/core.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R3.md`.

**R4 Rows: shape 10 restated.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `blListItem`, `reserved.blAfterRole`, `reserved.blNoHost` and the reading `word.bl` (`clause/core.ts`), and `reserved.looseIdentityNoLabel` (`predication/core.ts`, with F1's `roots` too), with F2's `bl`. Order: [`enforce-word.ts`](#order-word) (`enforceLocks` runs after every token's word rules).
**May edit:** `src/grammar/clause/core.ts`, `src/grammar/predication/core.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R4.md`.

**E1 Engine: the sites of shapes 5 and 8 in `enforce-word.ts`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for `enforceSameRoleEndings` (135, raise 149), `ySpanType` (324) and `enforceSpanSlot` (202, the rows at 206), by [the order in `enforce-word.ts`](#order-word).
**May edit:** `src/parse/enforce-word.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E1.md`.

**E2 Engine: the retired roots, and the other sites of shape 8.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for the entries of `RETIRED` (`src/parse/enforce-retired.ts` 26) that R1 restated: each is run as its row at the place `enforceRetiredWord` (50) is called, so `retiredDeonticRoot` stays after `retiredChannelRoot` ([the order](#order-binding)), and its entry goes.
(2) The same for `enforceTurnWordMods` (`src/parse/enforce-structure.ts` 632, the raise at 642) and `enforceSpanClosers` (`src/parse/enforce.ts` 97), where R2 restated their rows.
**May edit:** `src/parse/enforce-retired.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E2.md`.

**F4 Fields: the sited positions.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) [A field unit](#field-step) for the unit positions of shape 6: `afterVerb`, `clauseStart`, `listFirst`, `listLast` and `afterListJoin` join `SITED_POSITIONS` (`src/parse/enforce-rows.ts` 100) and are read by `placedRow` (427) and `runAt` (503) on a slot that names a unit by its kind (`unitRole`, 547), with `AtPosition.when` for a condition on a later unit and a skip over a resume hook. The 14 rows that state one of these positions and name a `predicate` (Findings) are not read: confirm with the test of `SITED_POSITIONS` in `src/parse/enforce-rows.test.ts`.
(2) The same for the token places of shape 6 that no unit position states: the token before a sentence linker (`linkerMidSentence`), a body that is a linker alone or opens with a choice join (`linkerAlone`, `choiceJoinOpens`), the sentence's end mark, and the token after a tone mark. Use a name of `POSITIONS` (`src/grammar/types.ts` 91) where one states the place; add a position only for a place two or more rows wait on, and list the others under **Fields**.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `docs/plans/run-state/grammar-tables-close-refactor/F4.md`.

**R5 Rows: the pointer and tag rows of shapes 2 and 3.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for the seven rows of `pronouns/pointers.ts` that name `enforcePointer` (`pointerUnbound`, `pointerOwnSlot`, `reserved.pointerSlot`, `reserved.pointerSlot.turn`, `reserved.pointerNewUnsaid`, `reserved.pointerNewSpecial`, `reserved.pointerShareSelf`) and the six of `pronouns/tags.ts` (`tagUnbound`, `tagNameHeld`, `tagPairMixed`, `tagPronoun`, `tagPairAssign`, `reserved.tagPairPlural`), with F3's `bind`, `pointerVowel`, `part` and vowel count and F1's root sets. Order: [`enforce-binding.ts`](#order-binding).
**May edit:** `src/grammar/pronouns/pointers.ts`, `src/grammar/pronouns/tags.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R5.md`.

**R6 Rows: the other rows of shapes 2 and 3.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `tagBoundExpired`, `tagBoundRebind`, `tagConstantBound` and `tagNegatedEvery` (`joins/universals.ts`), `numberResumeUnbound` (`numbers/markers.ts`), `resumeUnbound` (`pronouns/resume.ts`), `topicUnbound` (`topic.ts`), `reserved.contentPartCompound` (`roles/core.ts`) and `sayHost` (`knowing/say.ts`), with F3's fields. The two fence rows state `afterListJoin`, which no site runs until P6: restate their binding condition only if the row then reads the same at its site, else leave them and say so. Order: [`enforce-binding.ts`](#order-binding). End with `npm run round-trip -- --check`.
**May edit:** `src/grammar/joins/universals.ts`, `src/grammar/numbers/markers.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/topic.ts`, `src/grammar/roles/core.ts`, `src/grammar/knowing/say.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/R6.md`.

**E3 Engine: the sites of shapes 4 and 10.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for the sake, scope and role branches of `enforceWord` (`src/parse/enforce-word.ts` 334 to 360: `sakeStackedVowel` 337, `emotionTail` 339, `labelReachArrow` 351, `labelReachStem` 352, `roleCompoundStem` 360), each test in its branch and in line order, by [the order in `enforce-word.ts`](#order-word). The raise at 358 is shape 3's and stays.
(2) The same for `enforceLocks` (158: `blListItem` 176, `blNoHost` 181) and `enforceLooseIdentity` (235), which keep their place after the token loop.
**May edit:** `src/parse/enforce-word.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E3.md`.

**F6 Fields: the act word, and what the first four shapes left.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [number bodies](../../meta/grammar-tables.md#positions).
(1) [A field unit](#field-step) for shape 9: a row field `whenAct`, a slot the utterance's act word must match (a series list; the directive acts of `DIRECTIVE_ACTS`, `src/parse/enforce-structure.ts` 604) or must not, on `ConstructionRow`, checked in `checkFields`; its reader in a new file `src/parse/enforce-act.ts`, over the utterance's left edge, which also reads `agree: "series"` between two act words for the stacked-act rows.
(2) The same for the fields *Settled in P1* lists from S6 (your notes carry the list): a code-group test and a run-of-groups bound on `NumberBody` (`BODY_FIELDS`, `src/parse/number-body.ts` 8; `checkBody`), a body read on a numeric prefix's `numberStem`, and the slot fields the plural, bar and zone rows wait on. A field S6 marks for one row only is not added: list it under **Fields**.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/grammar/render.ts`, `src/grammar/render.test.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/parse/number-body.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/enforce-act.ts`, `src/parse/enforce-act.test.ts`, `docs/plans/run-state/grammar-tables-close-refactor/F6.md`.

**R9 Rows: the counts of shape 7.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `barCount` and `reserved.barCount` (`sakes/bars.ts`), `asOfPerHost` (`relations/as-of.ts`), `hingeOffsetWarrant` (`knowing/core.ts`), `citationFragmentOnePhrase` (`questions/core.ts`), `reserved.feelingNounNoVerb` (`predication/core.ts`), `shortReplyNoSentence` and `reserved.loneBNoun` (`fill-ask.ts`), with F5's counted scopes and `Count.when`. Order: [`enforce-structure.ts`](#order-structure) (`barKind` raises before `barCount`; `asOfPerHost` after every unit of its list).
**May edit:** `src/grammar/sakes/bars.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/knowing/core.ts`, `src/grammar/questions/core.ts`, `src/grammar/predication/core.ts`, `src/grammar/fill-ask.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R9.md`.

**R10 Rows: the counts of shape 7 on the joins.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `pluralKindReference` (`joins/universals.ts`), `joinDetail` and `respectivePartner` (`joins/structure.ts`) and `joinlessRun` (`joins/lists.ts`), with F5's counts and F4's `listLast`. `joinDetail` and `joinlessRun` are also raised in `diagnoseParseError`: the row states the rule once, and both sites read it. Order: [`enforce-structure.ts`](#order-structure) and [`enforce.ts`](#order-enforce). End with `npm run round-trip -- --check`.
**May edit:** `src/grammar/joins/universals.ts`, `src/grammar/joins/structure.ts`, `src/grammar/joins/lists.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/R10.md`.

**R11 Rows: shape 1 restated.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `wNoHost` and `glNoNoun` (`clause/modifiers.ts`), `slotlessHost` (`numbers/measures.ts`), `checkBackBody` (`questions/polar.ts`), `islandUnclosed` and `islandStrayClose` (`spans/islands.ts`), `reserved.wOnActOrPolar` and `reserved.betweenStackedActs` (`speech/more-turns.ts`) and `turnMidSentence` (`speech/turns.ts`), with F5's `onFailure`. Order: [`diagnoseParseError`](#order-enforce), whose first match wins: give one probe for each pair of neighbors in that list.
**May edit:** `src/grammar/clause/modifiers.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/questions/polar.ts`, `src/grammar/spans/islands.ts`, `src/grammar/speech/more-turns.ts`, `src/grammar/speech/turns.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R11.md`.

**E6 Engine: the positions in `enforce-structure.ts`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for the clause positions: `enforceVerbPredicate` (546, raise 552), `enforceLeadingPredicate` (561, raise 566) and `enforceDependentContent` (364, raise 375), each through `enforceAt` at the place it runs today ([the order](#order-structure)); the first two are called from `enforce.ts` and keep their names.
(2) The same for the list positions: `enforceLeadingFence` (687), the raise of `verbSharedOwn` (395, with `doubledVerbSlot`, `src/parse/verb-items.ts` 177) and `enforceShared` (84: 89, 92, 96), and the fence rows of `enforceFenceTag` where R8 restated them.
**May edit:** `src/parse/enforce-structure.ts`, `src/parse/verb-items.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E6.md`.

**E7 Engine: the positions in `enforce.ts`, and the tone marks.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for `enforceTokens` (`src/parse/enforce.ts` 107: `sentenceEndMark` 110, `linkerMidSentence` 126) and the two raises of `enforceResult` (`linkerAlone` 162, `choiceJoinOpens` 165), by [the order in `enforce.ts`](#order-enforce). `citationInClause` waits for E9.
(2) The same for `enforceTones` (`src/parse/enforce-word.ts` 59 to 86), which runs before the token rules (`src/parse/parse-core.ts` 25) and is called from two other files, so it keeps its name and signature.
**May edit:** `src/parse/enforce.ts`, `src/parse/enforce-word.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E7.md`.

**F7 Fields: the hosted partners.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [positions and scopes](../../meta/grammar-tables.md#positions).
(1) [A field unit](#field-step) for the fields *Settled in P1* lists from S5 that test the host or the hosted word (your notes carry the list): the host's overlay kind or gloss, a grounds channel, a hosted offset's sign, a reading, a stand-in kind; on `Slot` or `Partner` (`src/grammar/types.ts` 130, 217), read by `slotMatches` and `partnerHolds` (`src/parse/enforce-rows.ts` 375).
(2) The same for the fields that test a neighbor: a hook's job with the next unit's role, the unit before, a join's shared items as a scope. A field S5 marks for one row only is not added: list it under **Fields**.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/grammar/render.ts`, `src/grammar/render.test.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/parse/number-body.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/classify.ts` (the export of the grounds channels' set alone, [Settled in P1](#settled-p1)), `docs/plans/run-state/grammar-tables-close-refactor/F7.md`.

**R12 Rows: the directive, say and citation rows of shape 9, and the zone.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `directiveChannel` (`knowing/channels.ts`), `directiveMay` (`knowing/may.ts`), `directiveMirative` (`residue/contrary.ts`), `saySpeaker` (`knowing/say.ts`) and `citationTurn` (`questions/core.ts`), with F6's `whenAct`; and, since the file is yours in this phase, `sentence.hookUnit.zone` (`residue/contrary.ts`) with F6's slot fields. The zone row names the registered `isZoneStance`, so its site reads it at once. Order: [`enforce.ts`](#order-enforce) (`citationTurn`, then `saySpeaker`, then the directive rows).
**May edit:** `src/grammar/knowing/channels.ts`, `src/grammar/knowing/may.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/knowing/say.ts`, `src/grammar/questions/core.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R12.md`.

**R13 Rows: the act words' own rows of shape 9.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `turnSeriesCall` (`speech/turns.ts`), `polarOrder` (`questions/polar.ts`) and the four readings `sentence.leftEdge.ForceEcho`, `.ForceStack`, `.ForceAnswer` and `.ForceQuiz` (`speech/more-turns.ts`, which name `stackKind`), with F6's `whenAct` and `agree: "series"`. A reading has no rejection: under **Order** give, for each of the four, two sentences from the row's witnesses with the kind `stackKind` (`src/parse/series.ts` 80) gives today, from a probe file under `tmp/scratch/` whose source you paste beside them.
**May edit:** `src/grammar/speech/turns.ts`, `src/grammar/questions/polar.ts`, `src/grammar/speech/more-turns.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R13.md`.

**R14 Rows: what the first four shapes left.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [number bodies](../../meta/grammar-tables.md#positions).
(1) [A row unit](#row-step) for `number.reserved.degreeCount` (`numbers/roles.ts`), `number.reserved.shortGroup` (`numbers/exponents.ts`), `numberPlural` (`numbers/core.ts`), `genericPlural` (`pronouns/resume.ts`), `reserved.pluralOnPos` and `reserved.pluralStance` (`plurality.ts`), `barKind` and `reserved.barKind` (`sakes/bars.ts`), with F6's fields, each in the text S6's worklist and F6's run-state file give. Order: [`enforce-word.ts`](#order-word) and [`enforce-structure.ts`](#order-structure).
**May edit:** `src/grammar/numbers/roles.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/numbers/core.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/plurality.ts`, `src/grammar/sakes/bars.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R14.md`.

**E8 Engine: the counts in `enforce-structure.ts`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for the counts on a list or a list part: `barCount` in `enforceBars` (216, raise 232, after `barKind` at 223), `asOfPerHost` (433, after the unit loop of `enforceUnitList`) and `enforceRespectively` (54: `joinDetail` 60 to 67, `respectivePartner` 74), each through `enforceCount` at its place ([the order](#order-structure)).
(2) The same for the counts on a clause or a sentence: `hingeOffsetWarrant` in `enforceOffsets` (192, raise 211), `enforceKindSingular` (105, raise 112) and `enforceVerbless` (709: 717, 718).
**May edit:** `src/parse/enforce-structure.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E8.md`.

**E9 Engine: a failed parse's rows, and the counts in `enforce.ts`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for `diagnoseParseError` (`src/parse/enforce.ts` 259 to 341): the tests R11's rows state are run through F5's reader (`src/parse/enforce-failure.ts`) in the order of [the list](#order-enforce), with the raises that belong to other rows (`enforceCitationSentences` 272, `sameRoleSides` 277, `joinDetail` 290, `leftFence` 317, `joinlessRun` 318 to 331) at their places between them. The ids do not change, so `src/game/recast.ts` reads what it read.
(2) The same for `enforceCitationSentences` (347: 359, 360) and `enforceOnePerRole` (211, raise 218), where R7, R9 and R10 restated their rows.
**May edit:** `src/parse/enforce.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E9.md`.

**F8 Fields: the solver's templates beside their functions.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [the translation table](../../meta/solver.md#translation-table).
(1) From *Settled in P1* (your notes carry it) and [the solver's functions](#solver): the form of `SolverField` that names a `fn` (`src/grammar/types.ts` 515 to 534) may also carry `rules` and a `heads` list, the texts the function writes; `RuleKind` (490) gains the kinds the surveys found the code writes; `checkRule` (`src/grammar/check.ts` 596) checks them as it checks a template's, with cases in `src/grammar/check.test.ts`; `solvesOf` and `firstSolve` (`src/grammar/expand.ts` 86, 92) keep giving what they give for every row of today.
(2) One reader in `src/interpret/translate-rows.ts`: the rules and the heads of a translation row by its number, filled through `fill` (39), with tests in `src/interpret/translate-rows.test.ts` on rows given whole. No row is edited and no translator calls it, so no program changes. In the run-state file, give the exact text an entry gains, with one worked row for each of Q1 to Q4. Check: `npm test -- src/grammar/check.test.ts src/interpret/translate-rows.test.ts src/interpret/solve-fns.test.ts src/interpret/translate.test.ts`, `npm run grammar-rows -- --check` and `--lint` at 0, `npm run -s solve-rows` prints its 60 rows, then the engine checks of the digest.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/grammar/expand.ts`, `src/grammar/expand.test.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-rows.test.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/F8.md`.

**R15 Rows: the hosted partners of the stand-ins, the intention and the channels.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `standInHost` (`dependents/stand-ins.ts`), `standInHostUndo` and `unpickedStandIn` (`dependents/stand-in-vowels.ts`), `hingeStack` (`causation/because.ts`), `retiredDespiteHinge` (`dependents/hinges.ts`), `intentionHost` (`intention/core.ts`), `channelOffsetSign`, `channelOffsetSign.live`, `channelOffsetSign.plan` and `unpickedContent` (`knowing/core.ts`), with F7's fields, each in the text S5's worklist and F7's run-state file give. Order: [`enforce-structure.ts`](#order-structure) (`enforceHostedStandIn` and `enforceChannelSign` each run from three sites).
**May edit:** `src/grammar/dependents/stand-ins.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/causation/because.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/intention/core.ts`, `src/grammar/knowing/core.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R15.md`.

**R16 Rows: the hosted partners of the relations and the replies.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A row unit](#row-step) for `asOfOffset` (`relations/as-of.ts`), `genitiveHost` (`relations/core.ts`), `reserved.sameRoleExtraNoun` (`relations/same-role.ts`), `reserved.degreePlaceShape` (`comparatives/arity.ts`), `wReplyHostless` and `replyLetterMismatch` (`fill-ask.ts`), with F7's fields. `replyLetterMismatch` is raised in the resolve stage and stays unless S5 found a field for it. Order: [`enforce-structure.ts`](#order-structure) and [`enforce.ts`](#order-enforce) (`degreePlaceShape` at 190).
**May edit:** `src/grammar/relations/as-of.ts`, `src/grammar/relations/core.ts`, `src/grammar/relations/same-role.ts`, `src/grammar/comparatives/arity.ts`, `src/grammar/fill-ask.ts`, `docs/plans/run-state/grammar-tables-close-refactor/R16.md`.

**E10 Engine: the act-series sites, the bars and the zone.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for `enforceDirectiveRemarks` (`src/parse/enforce-structure.ts` 610: 618, 619, 621), `enforceSaySpeaker` (251, raise 260) and `enforceForcePair` (531: 535, 538), each through F6's reader (`src/parse/enforce-act.ts`) at the place it runs today; all three are called from `enforce.ts` and keep their names ([the order](#order-structure)).
(2) The same for the raise of `barKind` (223) and the zone test (297), with `isBarStance` and `isZoneStance` (`src/parse/classify.ts` 481, 507) deleted where nothing calls them any more; `isZoneStance` is registered in `PREDICATES`, so list it under **Unused** and leave the registry to K1.
**May edit:** `src/parse/enforce-structure.ts`, `src/parse/classify.ts`, `src/parse/classify.test.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E10.md`.

**E11 Engine: the citation's act, and the stacked acts.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for `citationTurn` (`src/parse/enforce.ts` 172), through F6's reader at its place in the body loop ([the order](#order-enforce)).
(2) `stackKind` (`src/parse/series.ts` 80, called from `src/parse/construction-trace.ts` 188 and `src/parse/scope.ts` 494) takes the kind from the four rows R13 restated, first row that matches, and keeps its name and signature. Its tripwire also counts a change in `src/parse/series.test.ts` or in the kinds of R13's **Order** sentences; then the function keeps its code and K1 records it as staying.
**May edit:** `src/parse/enforce.ts`, `src/parse/series.ts`, `src/parse/series.test.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E11.md`.

**E12 Engine: the number, plural and holder tests left in `enforce-word.ts`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for `enforceDegreeNumber` (404, raise 409, called at 305), `enforceThousandsGroups` (385, raise 390, called at 307 and 309) and `numberPlural` (317, with `isPluralLabel` 425), by [the order in `enforce-word.ts`](#order-word).
(2) The same for `genericPlural` (315) and the gates of `pluralOnPos` (283 to 287).
**May edit:** `src/parse/enforce-word.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E12.md`.

**Q1 Rows: the rule texts of the lists and the clause joins.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [the translation table](../../meta/solver.md#translation-table).
(1) A rule-text unit of [the solver's functions](#solver) for rows 2, 4, 18, 26 and 43 (`joins/lists.ts`) and 8, 10, 17 and 50 (`joins/clauses.ts`). End with `npm run round-trip -- --check`.
**May edit:** `src/grammar/joins/lists.ts`, `src/grammar/joins/clauses.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/Q1.md`.

**Q2 Rows: the rule texts of the shared words, the ranks and the universals.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [the translation table](../../meta/solver.md#translation-table).
(1) A rule-text unit of [the solver's functions](#solver) for rows 23, 24, 25, 28, 32 and 44 (`joins/structure.ts`), 9 (`joins/universals.ts`) and 29 (`plurality.ts`). End with `npm run round-trip -- --check`.
**May edit:** `src/grammar/joins/structure.ts`, `src/grammar/joins/universals.ts`, `src/grammar/plurality.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/Q2.md`.

**Q3 Rows: the rule texts of the claim, the restrictors, the hinges and the sequence.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [the translation table](../../meta/solver.md#translation-table).
(1) A rule-text unit of [the solver's functions](#solver) for rows 1 (`clause/core.ts`), 15 and 38 (`restrictors/core.ts`), 5, 6, 7 and 22 (`causation/core.ts`) and 51 (`hooks/discourse.ts`).
**May edit:** `src/grammar/clause/core.ts`, `src/grammar/restrictors/core.ts`, `src/grammar/causation/core.ts`, `src/grammar/hooks/discourse.ts`, `docs/plans/run-state/grammar-tables-close-refactor/Q3.md`.

**Q4 Rows: the rule texts of the wraps and the talk links.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [the translation table](../../meta/solver.md#translation-table).
(1) A rule-text unit of [the solver's functions](#solver) for rows 45 (`residue/core.ts`), 56 (`intention/core.ts`), 57 (`knowing/holder.ts`), 33 (`speech/turns.ts`) and 34 (`questions/polar.ts`).
**May edit:** `src/grammar/residue/core.ts`, `src/grammar/intention/core.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/speech/turns.ts`, `src/grammar/questions/polar.ts`, `docs/plans/run-state/grammar-tables-close-refactor/Q4.md`.

**E13 Engine: the hosted partners in `enforce-structure.ts`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for the hosts of a stand-in, an intention and an offset: `enforceHostedStandIn` (116, called at 228 and 404; the raise at 300), `enforceIntentionHost` (283, raise 289), `enforceChannelSign` (180, called at 206, 224 and 298), the raises of `asOfOffset` (205, 503) and the call of `enforceRetiredHUnit` (513), each through `enforceAfterRow` at every place it runs today ([the order](#order-structure)).
(2) The same for the hosts of a relation and a reply: `genitiveHost` (415), `enforceSameRoleWord` (337, raise 342) and `wReplyHost` (800), which `src/interpret/read-reply.ts` also calls and which keeps its name and what it returns.
**May edit:** `src/parse/enforce-structure.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E13.md`.

**E14 Engine: the unpicked words, and the degree's place.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) [A site unit](#site-step) for `enforceUnpicked` (`src/parse/enforce-word.ts` 249: `unpickedContent` 258, `unpickedStandIn` 268 and 276), by [the order in `enforce-word.ts`](#order-word); `unpickedJoin` (269) names a function of one row and stays.
(2) The same for the raise of `degreePlaceShape` (`src/parse/enforce.ts` 190), where R16 restated its row.
**May edit:** `src/parse/enforce-word.ts`, `src/parse/enforce.ts`, `docs/plans/run-state/grammar-tables-close-refactor/E14.md`.

**T1 Solver: `Translator.body` reads its rule texts.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [the translation table](../../meta/solver.md#translation-table).
(1) A translator unit of [the solver's functions](#solver) for `Translator.body` and `open` (`src/interpret/translate.ts` 739 to 963) and the texts Q1 to Q3 put on rows 1, 2, 4, 8, 9, 10, 15, 25, 26 and 38. The calls it makes to the other functions (`ranked`, `verbJoin`, `asOne`, `hinge`) are not yours.
**May edit:** `src/interpret/translate.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/T1.md`.

**T2 Solver: `hinge` reads its rule texts.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [the translation table](../../meta/solver.md#translation-table).
(1) A translator unit of [the solver's functions](#solver) for `hinge` (`src/interpret/translate-conditions.ts` 169 to 301) and the texts Q1 and Q3 put on rows 5, 6, 7, 18 and 22. The *no row* guards (186 to 216) stay code.
**May edit:** `src/interpret/translate-conditions.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/T2.md`.

**T3 Solver: `wrapOf` reads its wrap terms.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [the translation table](../../meta/solver.md#translation-table).
(1) A translator unit of [the solver's functions](#solver) for `wrapOf` (`src/interpret/translate-say.ts` 79 to 145) and the texts Q4 put on rows 45, 56 and 57.
**May edit:** `src/interpret/translate-say.ts`, `src/interpret/translate-types.ts` (row 56's `wrapText`), `src/interpret/translate-helpers.ts` (row 45's reader), `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/T3.md`.

**T4 Solver: the talk links and the clause sequence read their rule texts.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [the translation table](../../meta/solver.md#translation-table).
(1) A translator unit of [the solver's functions](#solver) for `talkRules` (`src/interpret/translate-links.ts` 161 to 190) and the texts Q4 put on rows 33 and 34.
(2) The same for `clauseSequence` and `thenRules` (227 to 298) and the texts Q1 and Q3 put on rows 50 and 51; its call of `body` on each member clause stays.
**May edit:** `src/interpret/translate-links.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/T4.md`.

**K1 The functions that stay.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [splitting a file](../../meta/code-layout.md#splitting-a-file).
(1) Clean up what the site units left: the entries of `PREDICATES`, `SIDE_PREDICATES` and `UNITS_PREDICATES` (`src/parse/enforce-rows.ts`) that no row names any more (`grep -rn 'predicate: "NAME"' src/grammar`), each function the run-state files list under **Unused** whose body is now one call (the call moves to its caller and the function goes, with the engine checks of the digest at 0 after each file), and `rowTokenKeys` (`src/interpret/read-rows.ts` 71), which has no caller. End the item with `npm run round-trip -- --check`.
(2) A registry of the functions that stay (Open decision 1): a new file `src/interpret/predicate-fns.ts`, as `src/interpret/solve-fns.ts` is for the solver, which holds every name a row still gives as `predicate` to its function and to one line saying why it stays (a classifier that picks by first match, as `hookJob`; a reader; a rule of the resolve stage; a rule that waits on a field, with the field). `turnWord` is a local closure of `src/parse/ast-walk.ts` (187): export it under that name with `npm run move-decl`. Its test, `src/interpret/predicate-fns.test.ts`, as `src/interpret/solve-fns.test.ts`: every `predicate` of a row is a key, every key is named by a row, every value is a function. The file names no grammar page. In the run-state file, under **Stays**, the registry's entries grouped by reason, for N1 and L1.
**May edit:** `src/parse/` and its tests (the one parser unit of its phase), `src/interpret/predicate-fns.ts`, `src/interpret/predicate-fns.test.ts`, `src/interpret/read-rows.ts`, `src/interpret/read-rows.test.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/K1.md`.

**T5 Solver: the head writers read their terms.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [the translation table](../../meta/solver.md#translation-table).
(1) A translator unit of [the solver's functions](#solver) for `Translator.ranked` (`src/interpret/translate.ts` 965 to 1045) and the `heads` Q1 and Q2 put on rows 17, 23, 24 and 32; its iteration over the members and its choice of scale stay code.
(2) The same for `Translator.verbJoin` (1065 to 1138; rows 43, 44) and `Translator.asOne` (1140 to 1173; rows 28, 29). No golden program holds row 28, so add `src/interpret/solve-rounds.test.ts` to each of your test runs.
**May edit:** `src/interpret/translate.ts`, `src/realize/` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-refactor/T5.md`.

**N1 The notes.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [doc style](../../meta/doc-style.md), [grammar tables](../../meta/grammar-tables.md#rows).
(1) `docs/meta/grammar-tables.md`, from the conductor's notes (the run-state files of F1 to F8, K1 and the site units, and the brief of T5). Under [what a row holds](../../meta/grammar-tables.md#rows): the fields F1 to F7 added and what reads each; a `solve` that names a function and carries its texts; a `predicate` as a function that stays, and the registry that holds every one (`src/interpret/predicate-fns.ts`), with the functions grouped by reason from K1's **Stays**. Under [positions and scopes](../../meta/grammar-tables.md#positions): the positions and scopes now sited and counted, a failed parse's rows, the act word's rows, and the sentence at line 141 on rows that stay `predicate` rows, brought up to date. Under [tools](../../meta/grammar-tables.md#tools): `npm run rejection-of`. Under [a migration batch](../../meta/grammar-tables.md#batch-template): the three sentences that name the proposal (199, 217, 219) say instead that the migration is done and that what it left is the idea `grammar-tables-leftovers.md`. The Status line, [families with rows](../../meta/grammar-tables.md#families) and *Sizing* are the conductor's.
(2) `docs/meta/solver.md`, the sentence at line 58 on what a `solve` is: a template, or the name of a function `SOLVE_FNS` lists, which may carry the texts the function writes; and the functions that stay with no template, from the run-state files' **Stays**.
**May edit:** `docs/meta/grammar-tables.md`, `docs/meta/solver.md`, `docs/plans/run-state/grammar-tables-close-refactor/N1.md`.

**L1 The leftovers idea.**
Agent `worker`, `model: opus`, effort `high`. Procedure `ideas.md` (*What an idea holds*, *Rules*); [doc style](../../meta/doc-style.md).
(1) Cut the proposal back to an idea. First `git mv docs/proposals/accepted/grammar-tables-later-batches.md docs/proposals/ideas/grammar-tables-leftovers.md`; the moved file still holds every list of what a batch left, which you read once, by section (`npm run -s outline`). Then rewrite it as an idea of about 100 lines: a Status line (`IDEA`, the date, and one clause that the migration landed, with the day, and that [grammar tables](../../meta/grammar-tables.md) owns it), Related, Problem, Sketch and Open questions. The Sketch lists what is still by hand, each group with its reason and where it sits, merged across the batches and with what this plan built taken out (your notes carry every unit's **Fields** and **Stays**, and the measured counts of Findings): the fields missing, by the rows that wait on each; the functions that stay (the registry of K1 and the solver's **Stays**); the pairs no row names; the scope-order exceptions of `src/parse/scope-profiles.ts` (`EXCEPTIONS`) and `NEVER_PAIRS`; the key-to-id switch `constructionFor`; the hand entries of `docs/meta/unassigned-reserved.md`, by section, each group with the open decision of the batch that left it by hand; the solver rows with no template; the two rejection ids that wait on item 9 of `grammar-tables-roles-intention-rulings.md`; and the other families' cites the batches' pages wait on. Count each group again on the tree before you write its number. The decisions, costs, queue table and per-batch *Done* lines are not kept.
**May edit:** `docs/proposals/accepted/grammar-tables-later-batches.md`, `docs/proposals/ideas/grammar-tables-leftovers.md`, `docs/plans/run-state/grammar-tables-close-refactor/L1.md`.

### Rule digest

> **The batch.** This plan ends the grammar tables' migration with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)): it moves rules that named functions hold into row fields, in three steps for each rule shape (a field, the rows restated, the sites switched), and moves the texts the solver's functions write onto their rows. Rows state what the engines do today. Where a page and an engine differ, the row follows the engine, and you log the difference in your run-state file under the H3 that teaches it, with a reproduction line and what printed. Nothing is settled here.
>
> - A survey edits only its worklist. A row unit never edits an engine, and an engine unit never edits a row (a comment line is not a row). A row that gives another result than the code stops that rule: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - No check is dropped, and no test is loosened to pass: a test that fails for a reason other than your rule's move is reported.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Only F1 to F8 add a field to `src/grammar/types.ts`. Never pick a status the brief does not give; report the id.
> - A rule no field holds stays code or a named predicate. List it under **Fields** in your run-state file: the rule, its row, and the field it would need. Restating half a rule is not restating it.
> - The order of rejections holds: a rule read from a row raises at the place the code raised it. A failed parse's rejection id is what `npm run -s rejection-of -- '<a>' '<b>' …` prints; run a whole batch in one call.
> - A restated row keeps its id, status, cites and witnesses.
> - The solver: a golden program never changes, and nobody runs with `UPDATE_GOLDEN`.
> - Build and check one item before reading for the next. Your notes carry the worklist, the field texts and the probe output for your sites; do not survey code they already map.
> - Row items: `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, then `npm run verify -- --changed`. In a unit worktree, read-by blocks and `grammar-rows` blocks that are stale for the pages your rows cite are refreshed after the merge. Look only at the other lines of `tmp/logs/verify-last.log`.
> - Engine and field items: `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0), `npm run sweep -- --diff` (unchanged) and `npm run round-trip -- --check`, each in the foreground, never in the background with a wait loop. A unit that edits notes only runs none of the four but `verify -- --changed`.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write`, `grammar-sets -- --write` or `realizer-tables -- --write`: the conductor regenerates after the merge.
> - Move a declaration with `npm run move-decl`, never by hand, and make a scripted edit from a script file under `tmp/scratch/`, never a heredoc. A `.ts` probe that imports from `src/` is a file under `tmp/scratch/` with relative imports, run with `npx --no-install tsx`.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)). `src/parse/enforce-structure.ts` is at 810 and `src/parse/enforce-rows.ts` at 765 before F1 splits it: a unit that would take a file past 1500 reports it, and one that grows a file past 800 marks its sections with banners.
> - Your run-state file is `docs/plans/run-state/grammar-tables-close-refactor/<unit-id>.md`. For a survey it is the worklist; else what you changed, **Differences** and **Fields**, and **Order**, **Unused** or **Stays** where your step says so.
> - Report in at most 15 lines: done, files touched, `engine-diff` and `sweep` results where run, the run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts` (but for F1 to F8), `src/grammar/render-reserved.ts`, `src/grammar/registry.ts`, `src/grammar/agent-rulings.tsv`, every `*.generated.ts`, `src/parse/word.peggy`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, every file under `src/realize/`, the golden programs under `src/interpret/fixtures/`, `AGENTS.md`, `.claude/`, `docs/meta/` (but for the pages of N1), every page under `docs/grammar/`.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its step and items name.
- **Phase**, after the merge, the conductor's hand edits and then the regenerations (`npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run page-readers -- --write`, each alone in a commit and only where it changes a file; a field `slotString` now renders moves generated blocks, which is expected): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, `npm run engine-diff -- --diff --save` at 0 and `npm run sweep -- --diff` unchanged. Then one full `npm run verify` against the phase's baseline, whose `test` job is the phase's one run of the suite. P11's full verify is the final check.
- **The order of rejections.** `engine-diff` holds 28,031 rejected substitutions to their ids, `src/parse/invalid-forms.test.ts` 337 cases, and the row check every reject witness; the **Order** probes hold the pairs of neighbors those miss. A site that fails any of them is reverted.
- **The solver's programs.** The 23 golden programs do not change in any phase, `engine-diff`'s `solve` records stay at 0, and `npm run -s solve-rows` prints its 60 rows after P8, P9 and P11.
- **The registry.** After P10, `npm test -- src/interpret/predicate-fns.test.ts` holds every `predicate` of a row to a function.
- **None of:** a style tail, the recall check, checkpoint work: no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.

### The end
<a id="the-end"></a>

In P11, after T5 and N1 merge:

1. `npm run grammar-rows -- --statuses`: it lists `pointerOtherState` and `pointerOtherExtent` and no other id. Another id with no status is a stop-and-alert finding, not a status to pick. The two stay as they are (Open decision 7).
2. The census again (`grep -rn 'predicate: "' src/grammar`, and `npm test -- src/interpret/predicate-fns.test.ts`): the rows and functions left, for the notes below.
3. [Grammar tables](../../meta/grammar-tables.md): the Status line (every family's rules are rows; the functions that stay are registered; what is left is the idea `grammar-tables-leftovers.md`); [statuses](../../meta/grammar-tables.md#statuses), one sentence that the two ids wait on item 9 of `grammar-tables-roles-intention-rulings.md`; and *Sizing*, with this plan's costs for each kind of unit (`npm run token-report -- --agent <ID>`).
4. The rulings idea `grammar-tables-close-refactor-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, each with its reproduction line; none is settled. With no difference logged, the idea says so in one paragraph. Its **Related** line names `grammar-tables-leftovers.md`.
5. The tail L1, briefed with notes that carry every unit's **Fields** and **Stays**, the census of step 2 and the measured counts of Findings. Build its brief before it runs: the unit moves the proposal.
6. After L1 merges, in one commit: line 4 of the 14 rulings ideas under `docs/proposals/ideas/` that name `grammar-tables-later-batches.md` names `grammar-tables-leftovers.md` instead, without the *Left by …* section name (a scripted edit from a file under `tmp/scratch/`); `TODO.md` 28 to 31 (item 4 done, with what the idea holds; items 5 to 7 name the idea). `docs/meta/procedures/queues.md` 20, the other accepted proposals (`backlog-tracker.md`, `executable-grammar-tables.md`) and the queue file are left as they are (Open decision 8); the phase report names them.
7. The plan lands: no proposal is left to carry a Status clause, so the unreviewed ledger lines stay in `src/grammar/agent-rulings.tsv` and the idea's Status clause names the landing; the plan and its run-state folder are deleted.

### Commits

- One commit for each unit after its scoped check: `grammar-tables-close-refactor <unit-id>: <what> [skip-cd]`.
- Before the units of P1, in one commit: `scripts/rejection-of.ts` and its `package.json` line. Before the units of any phase, in one commit: the conductor's notes and the run-state setup.
- Each of `grammar-rows -- --render --write`, `unassigned-rows -- --write` and `page-readers -- --write` alone, in any phase where it changes a file ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
- In P11: steps 3 and 4 of the end in one; L1's unit commit (the move and the rewrite together, so the file's history follows it); step 6 in one; the landing in one: `grammar-tables-close-refactor: end [skip-cd]`.

## Open decisions

Of the conductor's classes: how the rows, the engines and the tools carry what the engines already do, autonomous under [audited runs](../../meta/procedures/conducting.md#audited-runs). An optional field is autonomous there; none of these drops a check or a proposal item, and none changes a procedure page or an agent file.

1. **How a function that stays is recorded.** The ticket asks that each named function that is no parser rejection be restated or recorded as a function that stays. Today 63 of the 71 names are checked by nothing, and one names no function.
   - Options:
     - (a) A registry, `src/interpret/predicate-fns.ts`, that holds every `predicate` name to its function and a one-line reason, with a test, as `SOLVE_FNS` does for the solver; the reasons also go in [grammar tables](../../meta/grammar-tables.md) (N1) and the leftovers idea (L1).
     - (b) A row field `stays`, with the reason on each row.
     - (c) The note alone.
   - **Recommendation: (medium)** (a). It adds a check where there is none and keeps the reason beside the code; (b) repeats one reason on up to eleven rows, and (c) leaves the names unchecked. The registry sits in `src/interpret/` because two of the functions are the reader's and that folder may import the parser.
2. **What a template beside a function is.** The nine functions guard, loop and wrap as well as write, and no template language of today states a guard.
   - Options:
     - (a) The function stays the guard and keeps its `fn` on the row; the texts it writes (rules, head terms) move onto the row beside the `fn`, and the function reads them from there.
     - (b) A template language with guards, so the function goes.
     - (c) All nine stay named functions, recorded.
   - **Recommendation: (medium)** (a), *tentative*. The row then states what a translation row writes, which is what the table's reader needs, and the programs can be held identical call by call; (b) is a new interpreter that must reproduce about forty guards. Tripwire: a golden program differs after a call reads its text from a row; that row's calls are reverted and recorded under **Stays**.
3. **Which solver functions are tried.**
   - Options:
     - (a) Eight: `Translator.body`, `hinge`, `Translator.ranked`, `Translator.verbJoin`, `Translator.asOne`, `wrapOf`, `talkRules`, `clauseSequence`; `Translator.finish` stays, since it assembles the whole program from the log and writes no rule of one reading.
     - (b) Only the three that write a short fixed list (`talkRules`, `clauseSequence`, `wrapOf`).
   - **Recommendation: (medium)** (a), with each function's verdict taken from its survey (S1 to S4): the conductor marks a function, or single calls of it, to stay in *Settled in P1* where the survey finds its text is computed and not fixed. What would settle it is the surveys' worklists.
4. **Where the rejection probe lives.**
   - Options:
     - (a) A tracked script, `scripts/rejection-of.ts`, with an `npm run rejection-of` line, written by the conductor before P1's units.
     - (b) A file under `tmp/scratch/`, pasted into each unit's notes.
   - **Recommendation: (high)** (a). The last run copied the scratch file into each unit worktree by hand, and about forty units of this plan run it.
5. **Where the new readers go.** `src/parse/enforce-rows.ts` is 35 lines under the soft target.
   - Options:
     - (a) F1 first moves the slot readers to `src/parse/slot-match.ts`; each reader for a new kind of rule (bindings, a failed parse, the act word) gets a file of its own.
     - (b) Everything in `enforce-rows.ts`, with banners.
   - **Recommendation: (high)** (a): [code layout](../../meta/code-layout.md) prefers the split, and P1 has no other parser unit to collide with it.
6. **A rule the fields state in part.**
   - Options:
     - (a) The row keeps its `predicate` and its code, and the unit lists the missing field.
     - (b) The row states the part a field holds and keeps a predicate for the rest.
   - **Recommendation: (high)** (a). A row with both would be read by slot at a registered site and change a parse, and the last plan kept `number.reserved.degreeCount` whole for the same reason.
7. **The two rejection ids with no status.** `pointerOtherState` and `pointerOtherExtent` keep their hand entry and sit in `unruledMessages` of `src/grammar/roles/parts.ts`.
   - Options:
     - (a) They stay as they are; the end records that they wait on item 9 of `grammar-tables-roles-intention-rulings.md`.
     - (b) Write the cited `allowed` rows now.
   - **Recommendation: (high)** (a). (b) settles a logged difference, which the standing request forbids a batch.
8. **The idea's name, and the other mentions of the proposal.**
   - Options:
     - (a) The idea is `grammar-tables-leftovers.md`; the 14 rulings ideas and `TODO.md` name it; the sample ticket of `queues.md`, the two other accepted proposals and the queue file keep the old name.
     - (b) The idea keeps the proposal's file name, so no mention changes.
   - **Recommendation: (medium)** (a). An idea named *later batches* would promise batches that have run; a procedure page and another proposal change only at the user's word, and their mentions are history, which the phase report lists.
9. **Which classifier rows are tried as fields.**
   - Options:
     - (a) Those a field of this plan states: the four `sentence.leftEdge.Force*` rows (the act word), `word.bl` (the `bl-` slot) and `sentence.hookUnit.zone` (S6's fields). The others stay and are recorded by K1.
     - (b) A reading field for each classifier.
   - **Recommendation: (medium)** (a). The others pick by first match over several rows (`classifySharedRole`, `hookJob`) or build a term (`buildHeadTerm`, `fillAnswers`), which is the order the worklist says stays code, as `hookJob`'s does.
