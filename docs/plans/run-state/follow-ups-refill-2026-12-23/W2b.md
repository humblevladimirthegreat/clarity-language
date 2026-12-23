# W2b: the reader, the solver's rows, hosted joins and the realizer (follow-ups-refill-2026-12-23)

Checked on 2026-12-23: items 19, 20, 36, 39, 40, 41, 43 and 57 of `## Items`. Each change below was tried on a scratch copy of the tree; what it gave stands under **State at the refill**.

## Groups

### Hosted joins read as in a role

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** `stance-word-b-jobs` (it edits `src/parse/enforce-structure.ts`). **Areas:** language, engine. **Effort:** `medium`.

- 2026-12-22 (`rulings-binders-and-rank-glosses`, phase 1): a join with no items on `-m` that a relation or a hinge hosts is still read as a plain head, where the same join in a role is a list under its binder: `node scripts/reading.mjs 'zohahal gaen bluam.' 'zohahal gaen bluam gazurom.' 'zuam vowurol.'`. `hostedJoin` (`src/parse/scope.ts`) asks for `-l`; the user ruled that the same words read alike in a role and hosted, so take `-m` too, and read the engine diff.
- 2026-12-22 (`rulings-binders-and-rank-glosses`, phase 1): a hosted *no K* (`zohahal gaen blul gazurom.`) links its kind as `shared:ordinary` and gets no `joinSeries:not:kind` binder, where `zul gogozel vehohel.` gets both the binder and `shared:kind`: the hosted path of `clauseFrames` (`src/parse/scope.ts`) and of `hostedTerm` (`src/interpret/read-terms.ts`) has no counterpart of `isNoKindFence`.
- 2026-12-22 (`rulings-binders-and-rank-glosses`, phase 1): a count after a hosted join under a time hinge is refused as a signed offset (`zazozon herom blual gragel vowurol.`), and with a command it parses and now reads as the join's shared word (`yol herom blual gragel vowurol.`), so the warrant is asked of a word that is no offset. `offsetSign` (`src/parse/enforce-structure.ts`) looks at the amount whatever the hosted word is; leave out an amount after a join (`hostedJoin`, `src/parse/scope.ts`).

**State at the refill:**

- Item 39 holds: `node scripts/reading.mjs 'zohahal gaen bluam gazurom.'` gives `gaen of bluam {adjective slot:adj gazurom}` and no binder; `zuam vowurol.` gives `frame binder joinSeries:everythingBut "zuam" hosted list zuam()`. `hostedJoin` (`src/parse/scope.ts:481`) returns undefined unless `bound.ending === ENDING.concrete`.
- Item 40 holds: `zohahal gaen blul gazurom.` gives `list blul() shared ordinary` and `link shared shared:ordinary`, no `joinSeries:not:kind`; `zul gogozel vehohel.` gives the binder with `inner (polarity joinSeries:not "zul")` and `shared:kind`. The hosted loop of `clauseFrames` (`scope.ts`, over `unitHosts(unit)`) has only the binder-series branch, where the role loop below it also has `else if (isNoKindFence(part))` (line 653); `hostedTerm` (`src/interpret/read-terms.ts:473`) calls `sharedDetails` and `listTerm` without the `noKind` arguments that `npTerm` (line 831) passes.
- Item 41 holds: `zazozon herom blual gragel vowurol.` is refused under `hingeOffsetWarrant`; `yol herom blual gragel vowurol.` reads with `gragel` as the list's shared kind. `offsetSign` (`src/parse/enforce-structure.ts:183`) is called at line 245 there and in `offsetOf` (`src/parse/carry.ts:94`), which would carry such a count as a channel's offset.
- The user's ruling that the same words read alike in a role and hosted is decision 2 of `rulings-binders-and-rank-glosses.md` (2026-12-22), so none of the three is an open question.
- Tried together on a scratch copy: `zohahal gaen bluam gazurom.` gets the `joinSeries:everythingBut` binder and `shared:kind`, `zohahal gaen bluom gazurom.` gets `joinSeries:rankLess` and `shared:scale`, `zohahal gaen blul gazurom.` and `zazozon herom blul gazurom vowurol.` get `joinSeries:not:kind` and `shared:kind`, `zazozon herom blual gragel vowurol.` parses, `zazozon herom blugorum gragel vowurol.` and `zazozon herom blur gragel vowurol.` are still refused, and every one that parses round-trips (`npm run realize -- view`: `trip: ok`). None of the 4,281 one-line sentences in backticks on the grammar pages changed its reading with the changes of items 39 and 40, and `scope.test.ts`, `read.test.ts`, `parse.test.ts` and `expand.test.ts` passed with all three.

**The change.**

1. (Item 39) In `hostedJoin` (`src/parse/scope.ts:481`), accept `ENDING.abstract` beside `ENDING.concrete`. `-r` stays out: a hosted `-r` join is a blank or an unspecified member. Bring its comment (line 477) and the comment at `src/interpret/read-terms.ts:471` in line: a join on `-l` or `-m`.
2. (Item 40) In `scope.ts`, add and export `isHostedNoKind(hosted)`: true when `hostedJoin(hosted)` gives a join and `isNoKindFence({ items: [], join, shared: hostedShared(hosted) })` holds, so that one test (`src/parse/ast-walk.ts:145`) decides for a role and a host. In the hosted loop of `clauseFrames`, when no binder-series frame was made and `isHostedNoKind(hosted)`, push `frame("joinSeries:not:kind", join)`, as the role loop does.
3. (Item 40) In `hostedTerm` (`read-terms.ts:474`), take `noKind = isHostedNoKind(hosted)`, pass it as the last argument of `sharedDetails` (line 679) and `new Set(noKind ? [join] : [])` as the last argument of `listTerm` (line 741), as `npTerm` does. That gives the binder its inner denial and the link `shared:kind`.
4. (Item 41) Make `offsetSign` take the host, `offsetSign(hosted: Hosted | undefined)`, and return undefined when `hostedJoin(hosted)` gives a join: the amount after it is the list's shared word, no offset. Change its two callers (`enforce-structure.ts:245`, `carry.ts:96`), so neither asks a warrant of such a count nor carries it. `enforce-structure.ts` already imports from `scope.js` (line 21).
5. Rows and tests: add `zohahal gaen bluam gazurom.` to the `accept` list of `joinSeries.everythingBut` (`src/grammar/joins/clauses.ts:151`) and `zohahal gaen blul gazurom.` to that of `scope.joinSeries.not.kind` (`src/grammar/joins/universals.ts:81`). In `src/parse/scope.test.ts:200`, add the frames of `zohahal gaen bluam.`, `zohahal gaen blul gazurom.` and `zazozon herom bluam vowurol.`, and assert that `zazozon herom blual gragel vowurol.` parses while `zazozon herom blugorum gragel vowurol.` raises `hingeOffsetWarrant`. In `src/interpret/read.test.ts:327`, add the shared role `kind` of `zohahal gaen blul gazurom.`.
6. The pages teach none of these forms wrongly, so no page changes: `dated-channel.md#counting-from-now` speaks of a time measure, which a join is not.

**Files:** `src/parse/scope.ts`, `src/parse/enforce-structure.ts`, `src/parse/carry.ts`, `src/interpret/read-terms.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/joins/universals.ts`, `src/parse/scope.test.ts`, `src/interpret/read.test.ts`, and, if `npm test -- src/grammar/expand.test.ts` asks for it, `src/grammar/fixtures/expand-rows.jsonl`.

**Proof:**

- `npm test -- src/parse/scope.test.ts src/interpret/read.test.ts src/parse/parse.test.ts src/grammar/expand.test.ts` (the new cases)
- `node scripts/reading.mjs 'zohahal gaen bluam gazurom.' 'zohahal gaen blul gazurom.' 'zazozon herom blual gragel vowurol.'` (a binder and `shared:kind` in each)
- `npm run engine-diff -- --diff` (expected: only sentences where a hinge, a relation, a channel or an as-of word hosts a join with no items on `-m`, a `blul` with a kind or count after it, or a join with a count that was refused; no other change)
- `npm run round-trip -- --check`

### A denied or listed adjective is the predicate in every clause

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** language, engine. **Effort:** `medium`.

- 2026-12-22 (`generic-ui-two-applications`, phase 1): inside a hinge's clause, a pointing word with a denied kind (`thebem blarl zwer ganozal gul.`, *only if E is not an animal*) reads with the denied list as a detail on the noun (`unit:gCoord`) and no predicate, so the clause claims nothing; alone, `zwer ganozal gul.` and, in the same clause, `zwer ganozal.` read with it on `/g/`. Put it on `/g/` there too, in the reader (`src/interpret/read.ts`; the site was not traced), then drop the workaround `conditionClaim` in `src/generic-ui/narrow.ts`.
- 2026-12-23 (`wizard-descriptions`, phase 1): a denied or listed adjective after a tag pronoun reads as a description and not as what is said: in `zwal dwol velobal thebem blarl zwor gelazem gul.` the hosted clause has an empty `predicate` and the *not* list as an adjective on `zwor`, where `zazozon gohovam gul.` has it as the predicate. `qualitiesOf` (`src/game/live.ts`) works around it. Read it as the predicate in `src/interpret/read.ts` when the clause has no verb and no other predicate, then drop the workaround.

**State at the refill:**

- Items 43 and 57 hold, and they are one gap, wider than either says: it is in the parser, not in `src/interpret/read.ts`, and neither the pointing word nor the tag pronoun matters. `node scripts/reading.mjs 'zazozon vowurol thebem blarl zalazun gelazem gul.'` gives the hinge's clause `z zalazun (named) {adjective unit:gCoord of list gul(…)}` and no predicate, with a plain name; so does `zuwen vudurul darn zalazun gelazem gul.`. Alone, `zazozon gohovam gul.` has it as the predicate.
- The same gap before a hinge refuses the sentence: `zazozon gohovam gul thebem blarl zalazun vowurol.` is rejected as a short reply with no subject and predicate, though `zazozon gohovam thebem blarl zalazun vowurol.` reads; and `zazozon gohovam gelazem gal thebem blarl …` takes the list as a detail of the noun.
- The cause: `mergeAdjLists` (`src/parse/sentence-build.ts:801`) puts every joined `/ɡ/` list after a noun on that noun's package, and only the first branch of `disambiguateClause` (line 123) takes it off again as the predicate. That runs in `splitClause` (line 248) over the whole unit run before it is split at the stand-in, so it misses a dependent's clause (`splitAtStandIn`, line 80, builds it with `splitResolved` alone) and a main clause that has a dependent after it. `markPredicateAdj` (line 309), which runs on each clause, skips a package with an `adjCoord`.
- `predication.md#property-is-adj` settles it: a noun and its `/ɡ/` word with no verb are the claim; no page makes a hosted clause differ.
- Tried on a scratch copy: all of the sentences above read with the list as `pred`, `zazozon vehohel thovam blarl zalazun gelazem gul hual.` reads as *never* (`read-never.ts`), each round-trips, and none of the 4,281 one-line sentences in backticks on the grammar pages changed its reading. With both workarounds dropped too, `two-applications.test.ts`, `descriptions.test.ts`, `host.test.ts` and `place.test.ts` passed.

**The change.**

1. In `src/parse/sentence-build.ts`, move the first branch of `disambiguateClause` (the verbless noun with an `adjCoord`, with only `/h/` and `/th/` words around it) into a function of its own over a clause's `units`, `splitPredicateList(clause)`, and call it in `splitResolved` (line 253) between `foldBlankAdjs` and `markPredicateAdj`. It then runs on each clause after the split, so one place covers a sentence, a dependent and a main clause before its dependent.
2. In what stays of `disambiguateClause`, return the units unchanged when the package has an `adjCoord` (at the test `pkg.adjs.length !== 1`): without that, a list with one member (`gelazem gul`) is split there and loses its join. Correct the comment on `markPredicateAdj` (line 305), which says a dependent's clause is not disambiguated.
3. Drop the workaround `conditionClaim` in `src/generic-ui/narrow.ts:91`: at its one call (line 109) keep only its guard, a claim with no verb, predicate or detail says nothing, so `about` returns undefined.
4. Drop the workaround `qualitiesOf` in `src/game/live.ts:46`: its one caller (`src/game/host.ts:389`) loops over `claim.predicate`, and the import at `host.ts:20` loses the name.
5. Tests: in `src/parse/parse.test.ts` (*parse — /ɡ/ join fences*, near line 449), that `zazozon vowurol thebem blarl zalazun gelazem gul.` has a `gCoord` unit in the dependent's clause and `zazozon gohovam gul thebem blarl zalazun vowurol.` one in the main clause. In `src/interpret/read-audit.test.ts`, beside the `predication.md#property-is-adj` cases (line 331), the predicate of both, of `zwal dwol velobal thebem blarl zwor gelazem gul.`, and of `zazozon vowurol thebem blarl zalazun gelazem guzemel gal.`.

**Files:** `src/parse/sentence-build.ts`, `src/generic-ui/narrow.ts`, `src/game/live.ts`, `src/game/host.ts`, `src/parse/parse.test.ts`, `src/interpret/read-audit.test.ts`.

**Proof:**

- `npm test -- src/parse/parse.test.ts src/interpret/read-audit.test.ts src/interpret/read-never.test.ts src/interpret/read-reply.test.ts`
- `npm test -- src/generic-ui/two-applications.test.ts src/game/descriptions.test.ts src/generic-ui/host.test.ts` (unchanged, with the workarounds gone)
- `npm run engine-diff -- --diff` (expected: only a verbless clause with a joined `/ɡ/` list, inside a dependent or before one; refused ones now parse)
- `npm run round-trip -- --check`

### A date on MAY and NOTIONAL

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** `solver-universal-set-step` (it edits `src/interpret/translate.ts`). **Areas:** engine. **Effort:** `medium`.

- 2026-12-22 (`engine-follow-ups-2026-12-22`, phase 1): a date after MAY or NOTIONAL (`zazozon thomam bl_#22,7 vowurol.`, `zazozon theyum bl_#22,7 vowurol.`, dated-channel.md#counting-from-now) dates the event in the reader (`channelDate`, `DATED_STANCE_KEYS` in `src/interpret/read.ts`), but the realizer writes the date twice (`zazozon thomam bl_#22,7 h_#22,7 vowurol.`, `npm run realize -- view` gives `trip: different overlay:may:th`), since `channelDateDetails` in `src/realize/grounds-offset.ts` counts only channels and PLAN as dated frames; and the translator writes no `at(Id, When)` for them, since row 93 (`channelFacts`, `src/interpret/translate-say.ts`) is written for channels and PLAN only. Count MAY and NOTIONAL as dated frames in `channelDateDetails`, and decide whether row 93 covers them.

**State at the refill:**

- Item 19 holds: `npm run realize -- view 'zazozon thomam bl_#22,7 vowurol.'` writes `zazozon thomam bl_#22,7 h_#22,7 vowurol.`, `trip: different`, and the same for `theyum`; `reading.mjs probe --program` has no `at(…)` for either, where `zazozon thagom bl_#22,7 vowurol.` has `at("t:0.0",cd("22","7"))`.
- Row 93 covers them. `dated-channel.md#counting-from-now` says of both what it says of PLAN: "After MAY `thomam`, and after NOTIONAL, a date dates the event too". The fact is data that no rule reads, so writing it claims nothing.
- Tried on a scratch copy: both round-trip (`trip: ok`), both programs gain `at("t:0.0",cd("22","7"))` and nothing else, and `translate-holder.test.ts`, `translate.test.ts`, `grounds-offset.test.ts` and `frames-stance.test.ts` passed.

**The change.**

1. Export `DATED_STANCE_KEYS` from `src/interpret/read.ts:244` and use it in `channelDateDetails` (`src/realize/grounds-offset.ts:52`) in place of its test for `overlay:plan:stance`, so the reader and the realizer share one list. Files under `src/realize/` already import `../interpret/read.js`. Say MAY and NOTIONAL in that function's comment.
2. In `src/interpret/translate.ts:854`, where your own channel's row 93 facts are written, take `[frames.may, frames.notional].find((f) => f?.hosted?.kind === "number")` when there is no own channel, and call `channelFacts` (`src/interpret/translate-say.ts:285`) on it. PLAN keeps `planFacts`.
3. Say it in row 93's table text (`src/grammar/knowing/channels.ts:49`): its `keys` name `overlay:may:stance` and `overlay:notional:stance` hosting a date, and its `program` gives `zazozon thomam bl_#22,7 vowurol.`.
4. Tests: `zazozon thomam bl_#22,7 vowurol.`, `zazozon theyum bl_#22,7 vowurol.` and `zazozon thomam h_#22,7 vowurol.` in the texts of `src/realize/grounds-offset.test.ts:25`, and the first two with their `at` fact in `src/interpret/translate-holder.test.ts:313`.

**Files:** `src/interpret/read.ts`, `src/realize/grounds-offset.ts`, `src/interpret/translate.ts`, `src/grammar/knowing/channels.ts`, `src/realize/grounds-offset.test.ts`, `src/interpret/translate-holder.test.ts`.

**Proof:**

- `npm test -- src/realize/grounds-offset.test.ts src/interpret/translate-holder.test.ts src/interpret/translate.test.ts`
- `npm run realize -- view 'zazozon thomam bl_#22,7 vowurol.' 'zazozon theyum bl_#22,7 vowurol.'` (`trip: ok`)
- `npm run engine-diff -- --diff` (expected: `realize` values of sentences with a date on MAY or NOTIONAL; no `solve` verdict changes)
- `npm run round-trip -- --check`

### A question asked against the log

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** engine. **Effort:** `high`.

- 2026-12-22 (`engine-follow-ups-2026-12-22`, phase 2): `reading.mjs solve FILE --question` (`solveCommand` in `src/interpret/cli.ts`, its `follows` / `couldBe` / `fill` call) and `engine-diff`'s solve job (`scripts/engine-diff.ts`, a lone question with no `asker`) ask with no `SolveOptions.asker`, so a question's *I* there is no turn's speaker and `? zuwen vowurol.` after `zuwen vowurol.` answers *unknown*, where `reading.mjs probe` and the self-answer check answer *yes*. Give `solve` an asker (the file's last speaker, or an `--as` flag as `ask` has).
- 2026-12-22 (`rulings-solver-terms`, phase 1): a question that itself holds a stand-in pointing back has no row: after `zalazun vehohel. zazozon vezuyol darth.`, `? zazozon vezuyol darth.` is `beyond`, left `unused lexReading:standInBack` (`node scripts/reading.mjs probe`). The likely cause, not checked: `readQuestion` (`src/interpret/log.ts`) parses the log again under the text id `q`, so the link's `to` names a reading id the translator's `byId` does not hold. Map such a `to` back to the log's reading, with a case in `src/interpret/solve-rounds.test.ts`.

**State at the refill:**

- Item 20 holds for `solve`: on a file holding `zuwen vowurol.`, `node scripts/reading.mjs solve FILE 'yel zuwen vowurol.'` gives `verdict unknown`; the probe answers *yes*. The question is an argument, not a `--question` flag. `solveCommand` (`src/interpret/cli.ts:491`) builds its `SolveOptions` with no `asker`.
- Item 20's second half needs no change: `engine-diff`'s solve job (`scripts/engine-diff.ts:304`) asks each question on an empty log (`turns: []`), where no turn has a speaker for the question's *I* to match.
- Item 36 holds, and its likely cause is the cause: in `reading.mjs probe`, `zalazun vehohel. zazozon vezuyol darth.` then `? yel zazozon vezuyol darth.` is `beyond`, `left ?q:1.0 unused lexReading:standInBack`. `readQuestion` (`src/interpret/log.ts:342`) reads the log's window again under the text id `q`, so the link's `to` is `q:0.0`, which `Translator.byId` lacks (`src/interpret/translate.ts:343`). A hinge on `blarth` is `beyond` for the same reason (`yel zazozon vowurol thahum blarth.`).
- The item's own example is no *yes* once fixed, and must not be made one. `darth` is the last statement (`stand-in-vowels.md#stand-in-back`), and by the time of the question that is `zazozon vezuyol darth.` itself, so the right answer there is *unknown*. After `zalazun vehohel. zazozon vezuyol darth. zalazun vehohel.` it is *yes*.
- Tried on a scratch copy, with the links mapped: `unknown` for the item's example, `yes because t:0.1` for the three-sentence log and `yes because t:0.0` after `zazozon vezuyol darl zalazun vehohel. zalazun vehohel.`; `log`, `solve-rounds`, `ask`, `solve`, `cli`, `run`, `view` and `reply` tests passed.

**The change.**

1. (Item 36) In `readQuestion`, before the readings are made normal, point every link of the question's readings (nested ones too, `allReadings`) whose `to` names a sentence of the re-read window at the log's own reading of it. The window's sentence number comes from the `index` the function has; the context entry's `sentences.first` (`sentencesOf`) gives its number in the log's parse, and the log reading whose source has that number (`sentenceIndex(log.parse)`) gives the id. Keep what follows the sentence in the id (`/d`, `/m0`). A `to` inside the question stays. Map every kind of link and not only `standInBack`, since each names a reading the solver looks up in `byId` or `wraps`. A sentence outside the log's own parse window has no reading: leave its `to` as it is.
2. (Item 36) Tests in `src/interpret/solve-rounds.test.ts`, beside the back stand-in cases (line 659): the three logs above with their answers, `yel zahelan vezuyol darth.` *unknown* after the second, and one with a `window` that drops the first turn, since the sentence numbers then differ. One in `src/interpret/log.test.ts`: the link's `to` is the log's id.
3. (Item 20) In `solveCommand`, set `asker` in the question's options to `flags.as`, else the last entry's speaker (`log.entries.at(-1)?.speaker`), as the probe's question has the speaker of the line before it. `clashes` and `stands` take no asker. Add the flag `as` to the `solve` command in `src/interpret/cli-args.ts:98` (`value: "PARTY"`, *who asks: a speaker key; default the file's last speaker*).
4. (Item 20) Test in `src/interpret/cli.test.ts` (*reading CLI: solve, clashes and stands*, line 173): a file where `Bo:` says `zuwen vowurol.` and `Cy:` says `zuwen vayebel.` answers `yel zuwen vayebel.` *yes* and `yel zuwen vowurol.` *unknown*, and with `--as Bo` the other way round.

**Files:** `src/interpret/log.ts`, `src/interpret/cli.ts`, `src/interpret/cli-args.ts`, `src/interpret/solve-rounds.test.ts`, `src/interpret/log.test.ts`, `src/interpret/cli.test.ts`.

**Proof:**

- `npm test -- src/interpret/log.test.ts src/interpret/solve-rounds.test.ts src/interpret/cli.test.ts src/interpret/ask.test.ts src/interpret/run.test.ts`
- `npm run engine-diff -- --diff` (expected: no difference; its questions are asked on an empty log)
- `npm run round-trip -- --check`

## Urgent

None.

## Dropped

None.

## Ideas

None.

## Clusters

- `src/interpret/read.ts`: no shared cause: items 43 and 57 are one gap, and it is in `src/parse/sentence-build.ts`, where one change serves both and drops both workarounds (`conditionClaim`, `qualitiesOf`); item 19 only reads a set that `read.ts` holds.
- `src/parse/scope.ts`: no shared cause left to write up: items 39, 40 and 41 are three places where a hosted join was read by a test of its own and not as in a role, and the group *Hosted joins read as in a role* makes `hostedJoin` and `isNoKindFence` the one test for all three. No list grows by a case per item.
