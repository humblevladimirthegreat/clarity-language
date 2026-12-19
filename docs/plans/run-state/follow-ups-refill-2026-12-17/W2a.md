# follow-ups-refill-2026-12-17 W2a: the language engine (interpreter and solver)

## Groups

### interpreter reader: list hooks, join words and pronoun roots

kind `other`, tier `review` (items 25, 69 and 76 change the reader's output, and 76 the realizer's: always-review), cloud yes, after `hygiene-split-resolve-read-test` (splits `src/interpret/read.test.ts`, where the reader tests go)

- 2026-12-17 (`lone-vul-after-place-claim`, phase 1): in `zazozon el blohahal al blezahol blul.` the reader keys the nested `al` as `unit:hook`, not `hookJob:extraNoun`, so the denial does not clash with `zazozon el blohahal al blezahol.` (`src/interpret/read.ts`, the extra-noun job, about line 383)
- 2026-12-17 (`rulings-realizer-doc-residue`, phase 2): a join word on `-l` that a hinge or a relation hosts (`zazozon vowurol thahum blual.`) reads as a `thing` whose stem is its own spelling, with no binder frame, while in a role (`zual`) it is a list under its `joinSeries` frame; `buildHeadTerm` (`src/interpret/read-terms.ts`) falls through to `thing(word)`. The `-r` word there now reads as the list it is in a role.
- 2026-12-17 (`rulings-realizer-unread-forms`, phase 2): an unbound role compound on `-r` (`zwuzoguyor vowurol.`, glossed `z-←episode-agent-construct`) still stops the realizer on *a pronoun with no antecedent*: its bind is `role`, so `buildPronounTerm` (`src/interpret/read-terms.ts`) records no `root` for it, and `pronounLeaf` (`src/realize/terms-pronoun.ts`) would write it as the built word once it does. No doc example holds the form.
- 2026-12-17 (`engine-follow-ups-2026-12-16`, phase 1, leaf C2): the `Ctx.shares` doc comment (`src/interpret/read-context.ts` about line 254, *Each share term …*) should also say it holds `y` turn pointers, which `shareEvents` (`src/interpret/read-terms.ts`) now resolves to the reading their turn made.

**State at the refill:**
- Item 25: holds. `node scripts/reading.mjs 'zazozon el blohahal al blezahol blul.'` reads `detail place hookJob:extraNoun el of list blul(blohahal {adjective unit:hook al of blezahol})`, while `zazozon el blohahal al blezahol.` reads the nested hook as `{place hookJob:extraNoun al of blezahol}`; the probe of the two in one log prints `no clash`. The meaning is stated by the landed design of `lone-vul-after-place-claim` (`blul(blohahal {al of blezahol})`, *not at the house at the station*). Inside the list, the hook reaches the reader as a list member's adjective package: `itemTerm` (`src/interpret/read-terms.ts:520`) reads `pkg.adjs` through `adjDetail` (line 480), whose `wordKey` (`src/interpret/read-context.ts:48`, `case "hook"` at line 66) gives `unit:hook`; the plain landmark's hook goes through `readHook`'s extra-noun case (`src/interpret/read.ts:399`, `hookJob:${unit.job}` at line 404).
- Item 69: holds. `zazozon vowurol thahum blual.` reads `frame hinge … hosted blual` with the hosted term a `thing` whose stem is `{"spelling":"blual"}`. `buildHeadTerm` (`src/interpret/read-terms.ts:281`) reads a join word on `-r` with no items as the list at line 341 and falls through to `thing(word)` at line 345 for one on `-l`.
- Item 76: holds. `npm run -s realize -- view 'zwuzoguyor vowurol.'` stops on `gap:noRule anaphor:role: a pronoun with no antecedent (at pronounLeaf (terms-pronoun.ts:105) …)`. In `pronoun` (`src/interpret/read-terms.ts:25`; the item's `buildPronounTerm`), `known` (about line 69) records a `root` only for a content word or a `content` bind with a built word, never for bind `role`; `pronounLeaf` throws at `src/realize/terms-pronoun.ts:105` before its `term.bind === "role"` branch (line 106).
- Item 80: holds. The `Ctx.shares` doc comment (`src/interpret/read-context.ts:267`) reads *Each share term (pronouns.md#share), given its event once every reading is read*; `pronoun` pushes a `y` turn pointer there too (`src/interpret/read-terms.ts:98`), and `shareEvents` (line 117) resolves it to its turn's reading.

**The change.**
1. Item 25. Find where the parser hands a landmark list member's hook to the reader as an adjective package (`itemTerm`, `src/interpret/read-terms.ts:520`, `pkg.adjs`), and read a `hook`-family word there by its hook job as the plain landmark's is (`readHook`, `src/interpret/read.ts:399`): a detail keyed `hookJob:extraNoun` with its landmark hosted. If the parser gives the word no job inside the list, take the job the same word has outside it (`unit.job`) rather than a new key. Test in `src/interpret/read.test.ts` that the nested hook reads `hookJob:extraNoun`, and with `node scripts/reading.mjs probe` that the two sentences clash.
2. Item 69. In `buildHeadTerm` (`src/interpret/read-terms.ts:341`), read a join word on `-l` with no items, hosted by a hinge or a relation, as a role reads it (`zual` in a role: the list under its `joinSeries` frame, the frame on its own join word by `hostOnJoin`, line 652), not as `thing(word)`. Test in `src/interpret/read.test.ts` that the hinge's hosted term is a list with the `joinSeries:ua` frame.
3. Item 76. In `pronoun` (`src/interpret/read-terms.ts`, `known`, about line 69), record the built word's `root` (and `built`) for an unbound role compound on `-r`, as for a `content` bind; in `pronounLeaf` (`src/realize/terms-pronoun.ts`, about line 95), write a role pronoun with no antecedent as the built word, as the known `-r` branch above it does, before the throw at line 105. Test in `src/realize/terms-pronoun.test.ts` that `zwuzoguyor vowurol.` realizes.
4. Item 80. Extend the doc comment at `src/interpret/read-context.ts:267`: each share term, and each `y` turn pointer, which `shareEvents` resolves to the reading its turn made.

**Files:** `src/interpret/read-terms.ts`, `src/interpret/read-context.ts`, `src/interpret/read.test.ts`, `src/realize/terms-pronoun.ts`, `src/realize/terms-pronoun.test.ts`.

**Proof:**
- `node scripts/reading.mjs 'zazozon el blohahal al blezahol blul.' 'zazozon vowurol thahum blual.'` shows `hookJob:extraNoun al` in the first and a list (no `"spelling":"blual"` stem) as the second's hosted term
- `npm run -s realize -- view 'zwuzoguyor vowurol.'` prints a `realized` line and no `gap:noRule anaphor:role`
- `npm test -- src/interpret/read.test.ts src/realize/terms-pronoun.test.ts`
- `npm run engine-diff -- --diff` shows only these readings and trips moved

### interpreter self-answer check: denials under a frame that does not deny

kind `other`, tier `review` (it changes the sweep's self-answer output and narrows what the check tries: always-review), cloud yes, after none

- 2026-12-17 (`gap-classes-question-goals`, phase 4): the self-answer check's `denied` half expects *no* where the denial sits under a frame that does not deny the question: after `zazozon thomam vowurol vul.` (*may not*) the question `yel zazozon thomam vowurol.` is rightly not *no*, as after a denied outcome of a hinge (`zazozon vowurol vul thohem blerulal.`), a denied universal with no member (`zual gogozel vehohel vul.`) and a likelihood (`zalazun vowurol vul th+70.`); these count as `denied:unknown` misses (`overlay:may:th` 52, `overlay:clause_hinge:th` 49, `joinSeries:ua` 17, `lexReading:number:th` 9), which no solver change should clear (`denialOf`, `src/interpret/self-answer.ts`).

**State at the refill:** holds. `checkSelfAnswer` (`src/interpret/self-answer.ts`, the denied half at lines 124 to 128) asks `denialOf(text, reading)` (line 79) with `want` `no` for every statement whose verb is one word; the probe of `zazozon thomam vowurol vul.` then `? yel zazozon thomam vowurol.` answers `unknown`. `denialOf` reads no frame of the reading. `scripts/lib/sweep.test.ts:86` tests `denialOf` on a plain statement.

**The change.**
1. In `denialOf` (`src/interpret/self-answer.ts:79`), return `undefined` (no denied half) when the reading has a frame under which a denial does not deny the question: MAY (`overlay:may:*`), a hinge other than *because* or *although* (`overlay:clause_hinge:th` whose gloss is not `because` or `although`, so a denied hinge outcome is left out), a universal with no member (`joinSeries:ua` with no instance in the log), and a likelihood (`lexReading:number:th`). Skip rather than expect `unknown`: an `unknown` expectation would pin the answers of rows the check is not about. Update the doc comment (line 74) to say so.
2. In `scripts/lib/sweep.test.ts` (beside line 86), test that `denialOf` returns undefined for `zazozon thomam vowurol.` and still returns the denial for `zazozon vowurol.`.

**Files:** `src/interpret/self-answer.ts`, `scripts/lib/sweep.test.ts`.

**Proof:**
- `npm test -- scripts/lib/sweep.test.ts`
- `npm run sweep -- --diff` shows `denied:unknown` dropping under `overlay:may:th`, `overlay:clause_hinge:th`, `joinSeries:ua` and `lexReading:number:th` (with `tried` down by the same), and no `asserted` key moved

### interpreter CLI and view tests

kind `other`, tier `review` (item 93 changes the reading CLI's output: always-review), cloud yes, after none

- 2026-12-17 (`engine-follow-ups-2026-12-16`, phase 1, leaf C5): `view.test.ts` keeps *view: access, three speakers* whole, since `src/interpret/fixtures/view-cases.txt` has no fourth turn; a turn-3 question in *three speakers, no call* (and its expected line in `view-audit.test.ts`) would let the unit test go.
- 2026-12-17 (`prose-in-step-judge-beginner`, phase 4, leaf C15r): `src/interpret/cli.ts:40` prints `(indefinite group)` for one group value but nothing for the new `group: "list"` on a `-x` pointer over a joined list.

**State at the refill:**
- Item 82: holds. `src/interpret/view.test.ts:44` (*a log of three speakers with no call*) builds four turns (Azozon, Alazun, Ahelan, Azozon) and asserts each party's view; the fixture case `--- three speakers, no call` (`src/interpret/fixtures/view-cases.txt:24`) has three turns and one question (`? yel zalazun vozuyel.`), and `src/interpret/view-audit.test.ts:86` expects one line for it.
- Item 93: holds. `groupMarks` (`src/interpret/cli.ts:39`) prints ` (indefinite group)` for `group` `indefinite` and nothing for `group` `list`, which `pronoun` sets (`src/interpret/read-terms.ts:63`): `node scripts/reading.mjs 'zazozon zalazun zal vowurol. zazozonx veruvol.'` prints `z pronoun zazozonx -> list zal(…)` with no mark.

**The change.**
1. Item 82. In `src/interpret/fixtures/view-cases.txt`, give *three speakers, no call* the unit test's fourth turn (`azozon: zodozel vowurol.`) and a question each turn the unit asserts on answers alone (`? yel zodozel veruvol.` for turn 1, `? yel zodozel vowurol.` for turn 3); write the expected lines in `src/interpret/view-audit.test.ts:86` from the audit's output, check each assertion of `view.test.ts:44` against them (turn 1 addressed to Azozon from Alazun, turn 3 Azozon's), then remove that `it`.
2. Item 93. In `groupMarks` (`src/interpret/cli.ts:39`), print ` (the list as one group)` for `group` `list`, the reading plurality.md#associative gives a `-x` pointer over a joined list; update the comment above it (line 35). Test it in `src/interpret/cli.test.ts` on `zazozon zalazun zal vowurol. zazozonx veruvol.`.

**Files:** `src/interpret/fixtures/view-cases.txt`, `src/interpret/view-audit.test.ts`, `src/interpret/view.test.ts`, `src/interpret/cli.ts`, `src/interpret/cli.test.ts`.

**Proof:**
- `npm test -- src/interpret/view.test.ts src/interpret/view-audit.test.ts src/interpret/cli.test.ts`
- `node scripts/reading.mjs 'zazozon zalazun zal vowurol. zazozonx veruvol.' | grep -c 'one group'` prints 1

### translator: a climate word beside a restrictor and a carried channel

kind `other`, tier `review` (it changes the solver's output: always-review), cloud yes, after none

- 2026-12-18 (`gap-classes-carry-consumers`, phase 1): a climate word with a restrictor leaves its reading with no row when a channel carries to it (`(carried.length && restrictor)`, `climateOf` in `src/interpret/translate-climate.ts:48`), though the claim path now takes a carried channel beside a restrictor (`carriedChannelOf`, `src/interpret/translate-steps.ts`); the climate path could take it the same way, and the phase path (`translate-phase.ts:50`) could be checked for the same pair.

**State at the refill:** holds. `climateOf` (`src/interpret/translate-climate.ts`) returns `bad` at line 48 on `(carried.length && restrictor)`; the probe of `zalazun thevum vudurul. zazozon hual vozuyel helam.` leaves `t:0.1 noRow overlay:former_climate:h`. The claim path takes a carried channel beside a restrictor (`carriedChannelOf`, `src/interpret/translate-steps.ts:21`, used at `src/interpret/translate.ts:699`; R4c-8). The header of `src/interpret/fixtures/solve-climate.txt` (line 6) says *a carried channel beside `hual` has no row*. The phase path has no such pair: `phaseOf` (`src/interpret/translate-phase.ts:45`) takes no frame beside the phase (`only(frames, ["phase"])`), so it needs no change.

**The change.**
1. In `climateOf` (`src/interpret/translate-climate.ts:48`), drop the `(carried.length && restrictor)` refusal, so a carried channel beside a restrictor covers the climate word as it covers a plain claim (R4c-8); keep the refusal of any carried frame other than `carry:channel`.
2. Fix the header line of `src/interpret/fixtures/solve-climate.txt` (line 6) and its golden `src/interpret/fixtures/solve-climate.lp` (regenerated by the fixture's test) to the new derivation, and add a case to `src/interpret/translate-climate.test.ts`.
3. The row is autonomous by `docs/meta/solver.md#adding-a-row` only if `npm run sweep -- --diff` shows its own `noRow` cleared and no other fixture's golden moved; otherwise revert it and report it as review-later.

**Files:** `src/interpret/translate-climate.ts`, `src/interpret/translate-climate.test.ts`, `src/interpret/fixtures/solve-climate.txt`, `src/interpret/fixtures/solve-climate.lp`.

**Proof:**
- `npm test -- src/interpret/translate-climate.test.ts`
- `npm run sweep -- --diff` shows only `noRow overlay:former_climate:h` (or the climate key it clears) down
- `npm run engine-diff -- --diff`

### realizer: an extra-noun hook whose landmark covers the subject

kind `other`, tier `review` (it changes the realizer's output: always-review), cloud yes, after none

- 2026-12-18 (`rulings-realizer-variants-claims-frames`, phase 2): the realizer writes an extra-noun hook after the verb even when its landmark is a new member the reader puts over the subject, so `al bler zodozel vezuvel.`, `al blor zodozel vezuvel.` and `al blur zodozel vezuvel.` trip `different` (`slot:newMember`, path `0.order.0.over`); `al blar …` trips `ok` only because *something* commutes with a first mention (`isFirstMention`, `src/interpret/equal.ts`). The realizer's role ranks (`ranks`, `src/realize/claim.ts`) cover roles only, not a hook's landmark; `src/round-trip/trip-cache.test.ts` uses the first text as its `different` trip.

**State at the refill:** holds. `npm run -s realize -- view` writes `al bler zodozel vezuvel.` as `zodozel vezuvel al bler.` with `trip: different slot:newMember (path 0.order.0.over.hosted.kind)`, the same for `al blor …` and `al blur …` (`path 0.order.0.over.hosted.frames` for `blur`), and `al blar …` trips `ok`, since `isFirstMention` (`src/interpret/equal.ts:257`) counts a bare `-ar` new member as a first mention. `ranks` (`src/realize/claim.ts:44`) ranks roles only; the statement order (`STATEMENT_ORDER`, `src/realize/body-order.ts:69`) has a `detailsFront` position before the subject. `src/round-trip/trip-cache.test.ts:29` uses `al bler zodozel vezuvel.` as its `different` trip (expected at line 38).

**The change.**
1. In `src/realize/claim.ts`, where a claim's details take their positions, write an extra-noun hook in front of the roles (`detailsFront`, `src/realize/body-order.ts:69`) when the new member its landmark brings in sits over a role frame in `view.order` (the entry `ranks`, line 44, reads), so the order the reader saw survives; a hook whose member covers nothing keeps its place after the verb.
2. Test it in `src/realize/claim.test.ts` on the four sentences.
3. In `src/round-trip/trip-cache.test.ts:29`, replace `al bler zodozel vezuvel.` with a text that still trips `different` (find one with `npm run -s realize -- view`), so the test keeps its `different` case.

**Files:** `src/realize/claim.ts`, `src/realize/claim.test.ts`, `src/round-trip/trip-cache.test.ts`.

**Proof:**
- `npm run -s realize -- view 'al bler zodozel vezuvel.' 'al blor zodozel vezuvel.' 'al blur zodozel vezuvel.' 'al blar zodozel vezuvel.' | grep -c 'trip: ok'` prints 4
- `npm test -- src/realize/claim.test.ts src/round-trip/trip-cache.test.ts`
- `npm run engine-diff -- --diff`

## Urgent

None.

## Dropped

- 2026-12-17 (`prose-in-step-judge-beginner`, phase 4, leaf C15r): `docs/meta/interpreter.md` *Equal readings* (near line 209) lacks a bullet for the new rule that a noun's closed plain `gal` adjective list compares as its separate adjectives (`closedAdjectiveRow`, `src/interpret/equal.ts`).

Fixed: `closedAdjectiveRow` moved to the normal pass (`src/interpret/normalize.ts:170`, commit `93895de65`), and `docs/meta/interpreter.md` *Equal readings* lists it (*A closed `gal` after a row of adjectives is the row's own adjectives*, line 239).

- 2026-12-18 (prose-in-step-judge-intermediate-2 phase 2): the header of `src/interpret/fixtures/actions-wizard.txt` (line 7) says CAUSE "makes the result hold", while the solver now reads CAUSE right before a hinge by that hinge's own row, with no mechanism term (leaf C11a).

Not wrong: the header gives the meaning, which the grammar states the same way (cause.md#make, quoted by the row at `src/grammar/causation/core.ts:230`: *that is what makes Alazun speak*); that the solver writes the hinge's own row with no mechanism term is the encoding, which the row's `program` (line 205) states, not the authoring header's subject.

- 2026-12-18 (prose-in-step-judge-intermediate-2 phase 2): `g+7e1%` and `g+70%` still read differently under equal readings (`countValues`, `src/interpret/equal.ts`), as a percent with an exponent is compared by its writing (leaf C11g).

Fixed: the parser now rejects a percent with an exponent (`g+7e1%`: *a number with `yo` or `yu` takes no exponent*, measures-and-percent.md#percent-and-percentage-points), so the pair never reaches equal readings.

## Ideas

### `root-cause/question-goals-matched-by-text.md`

- 2026-12-17 (`gap-classes-question-goals`, phase 3): a list question is *unknown* after each member's own statement: after `zazozon vowurol.` and `zalazun vowurol.` the solver answers `zazozon zalazun zal vowurol.` *unknown*, since the goal's list atom `owuro(z(ls(Qid, z)))` is asked as one claim and no held claim says both (`atomHits`, `src/interpret/solve-questions.ts`); a list atom with a member rule could be asked as each member's claim
- 2026-12-17 (`gap-classes-question-goals`, phase 4): a universal hinge does not answer its own question (`zual geyel gwozeduyol thewum blarl zeyer veduyol.`, 5 misses under `asserted:unknown joinSeries:ua`): its template term `iff(c(Id), o(Id))` names the reading's id and is in no `Translation.conditionals` entry (`src/interpret/translate-conditions.ts`, only a member's term is), and with no member of the kind no rule line holds the condition's text, so `ruleHits` (`src/interpret/solve-questions.ts`) cannot tell two such hinges apart.
- 2026-12-17 (`gap-classes-question-goals`, phase 4): `hual zazozon vowurol thomam.` does not answer its own question: the statement writes `always(may(T))`, and the question, run without its own MAY, the rule `always(T)`, which no reading states (`ruleHits`, `src/interpret/solve-questions.ts`).
- 2026-12-17 (`gap-classes-clause-composition`, phase 2): an *or* sentence your own speech act claims is not asked as the list: after `zuwen varn zalazun vehohel xel zahelan veruvol.` the question `yel zalazun vehohel xel zahelan veruvol.` is *unknown*, since row 74 claims the group `grp(Id, K)` and the question's rules are keyed by its own id, which no reading states (`ruleHits`, `src/interpret/solve-questions.ts`).
- 2026-12-17 (`gap-classes-clause-composition`, phase 3): a denial between clauses with a group as an item does not answer its own question: after `zalazun veruvol xal zahelan vezuvel xul zazozon vowurol.` the same sentence asked back, with `yel` or without, is *unknown* (it is *no* once both of the group's clauses are said), on `main` before the story too; solver row 62 names it under *Left* (`src/grammar/joins/clauses.ts`). The statement's `holds(neg(grp(Id,1)))` and the question's are two terms, keyed by their own ids, and nothing fits one to the other (`ruleHits`, `src/interpret/solve-questions.ts`). No doc example holds one.

### `agent-created/zone-channel-hosted-words.md`

- 2026-12-17 (`rulings-close-tables-refactor`, phase 4): the solver has no row for a zone channel with grounds (`zazozon vowurol uom theyom blarl zalazun vezuvel.` → `left noRow hookJob:zone`, from `zoneOf`, `src/interpret/translate-say.ts`), where the unit list's `theyom blarl …` claims the grounds and writes `grounds(G, T)`; the row `sentence.hookUnit.zone` (`src/grammar/residue/contrary.ts`) says it stays left. What the grounds are to `against(T, channel(..))` is an encoding to choose.
- 2026-12-17 (`rulings-close-tables-refactor`, phase 4): the reader's zone case (`readHook`, `src/interpret/read.ts`) reads no hosted word of the stance after `uom` but a grounds stand-in, so `zazozon vowurol uom hwuvul blalazun.` reads as the rules' ban (`say(…)` with no party, where `permission-consent.md#say-words` makes the `bl-` word who says it), and a channel's source or offset there is dropped; reading them as the unit list does leaves `uom thebam blalazur` and `uom thebam blawan` with an unused link in the solver, as the unit list's are left today.

### `agent-created/member-claims-beyond-own-term.md`

- 2026-12-17 (`gap-classes-member-claims`, phase 1): translation row 76 (`src/interpret/translate-members.ts`) writes a derived member claim only from the claim's own term, so three cases stay *unknown*. Inside a holder's view or under a say word nothing is derived (after *Alazun thinks Azozon walks ahead of Ahelan*, whether Alazun thinks Ahelan walks). Under a universal or beside a rank list or a verb join nothing is derived either. A same-role word's B that is a new noun is written as its kind, never as a first mention, so after `zodozel abam zogozel vowurol.` the existence question for `zogozel` (`predication.md#existence`) is not answered from it. Each needs its own reading of `same-role-words.md#same-role-words` first (does the holder hold B's claim too; is B brought in as a new thing), then a wrapped rule or a first mention at a place of its own beside A's.
- 2026-12-17 (`gap-classes-question-goals`, phase 3): a place list after a verb gives no claim per landmark: after `zazozon vowurol el blohahal blezahol blal.` the solver answers `zazozon vowurol el blezahol.` *unknown*, since `claimMemberLists` (`src/interpret/steps.ts`) reads a landmark list only on a verbless place claim, row 75's scope

### `agent-created/sentence-terms-for-denied-and-joined-clauses.md`

- 2026-12-17 (`gap-classes-clause-composition`, phase 1): a `xan` step to a top-level clause with `vul` on its verb still writes a `then` to a list constant, `then(E1, act(ls(Id, v), …))` (`src/interpret/fixtures/solve-links.lp`, reading `t:26.8`), though row 50 writes no `then` for `xun`, the same sentence by `clause-sequence.md#clause-sequence`. `ends()` in `src/interpret/translate-links.ts` skips a denied clause only when it is an item (`node.denial`); skipping it at the top level too moves that golden, so it is a change to what row 50 derives for a fixture in the tree.
- 2026-12-17 (`gap-classes-clause-composition`, phase 2): a stand-in pointing back at a joined sentence is still written from its claim alone, `cl(be)` (R4d-8, the `pronoun` case of `Translator.term`, `src/interpret/translate.ts`), and one pointing back at a sentence with `vul` on its verb as a list constant, though the sentence after a speech-act verb is now its own term (`sentenceTerm`, `src/interpret/translate-speech-acts.ts`): `neg(T)` for the denial and `grp(Id, K)` for the join.

### `agent-created/self-answer-as-the-speaker.md`

- 2026-12-17 (`gap-classes-question-goals`, phase 4): the self-answer check (`src/interpret/self-answer.ts`, `ask`) asks each question as no one the log names, so every statement with a turn person in its goal misses as `asserted:unknown`: *I*, *you* or *we* in a role (about 30 under `plain`), a sake's stake (`sake(T, speaker, …)` against `sake(T, sp("speaker"), …)`, 36 under `lexReading:sake`), a say word's *who* over a rule (`zual gogozel vezuvel hwuvom.`), a view of `we` (`zawan vebal hal thevumayan.`). `readQuestion` takes a `speaker`, but the translator gives a question no turn (`Translator.persons`), so the solver cannot ask as the statement's speaker.

### `agent-created/solver-readings-to-rule.md`

- 2026-12-18 (prose-in-step-judge-intermediate-1 phase 1): the solver writes soft `zayam` exactly as `zayan` (`we(0)`), so the hedge on the shared act (`word.softWe`, `values.hedge`) is lost there; a hedge predicate would be a review-later row (leaf C11c).
- 2026-12-18 (prose-in-step-judge-intermediate-1 phase 1): the translator does not read a bare forward stand-in's link to the next sentence (`zazozon vezuyol balazun darl. zodozel veruvol.`), so the solver takes the next sentence as the speaker's own claim; and the named stand-ins on `-rn` (`zarn.`, `varn.`) before a period raise the same question (leaf C11k).
- 2026-12-18 (prose-in-step-judge-intermediate-1 phase 1): after `zalazun vowurol. zazozon gowuror.`, asking `zazozon gowurol.` answers unknown: a `-r` predicate does not match an `-l` one (leaf C11i).
- 2026-12-18 (prose-in-step-judge-intermediate-2 phase 2): *even if* under a say word (`hwovol … thezem thohem blarl`, `src/interpret/translate.test.ts` near line 297 and `src/spec/fixtures/lending.spec.ab:82`) still takes the say-data path and stays left, while the plain stack now claims its outcome (`evenIf`, `src/interpret/translate-although.ts`).
- 2026-12-18 (`gap-classes-normal-readings`, phase 2): row 61 (`abilityOf`, `src/interpret/translate-ability.ts`) leaves an ability claim whose verb is a `u` list, so the self-answer check's denial of every verb-form ability is `denied:left` (`zazozon vozuyexal.`, can-and-cant.md); since the normal pass reads `zazozon gozuyexal.` and `zazozon gayebexul` (say-tense.md) as their verb forms, their denials are tried now and miss the same way (`npm run sweep -- --diff`: `denied:left plain` 234 → 238, tried 2887 → 2891). Reading *can't* over a denied verb (`neg(able(V, T))`) would answer them all.

## Clusters

- `src/interpret/solve-questions.ts` (items 44, 47, 48, 62, 63): *shared cause*, `root-cause/question-goals-matched-by-text.md`. `ruleHits` holds a rule only by its text with the reading's id swapped, and `atomHits` asks a term keyed by the question's own id (`ls(Qid, z)`, `grp(Qid, K)`, `iff(c(Qid), o(Qid))`) by a shape no held atom has; each item is a case where the log says the goal in another shape. Item 48 (MAY) is the one case not about ids; the idea keeps it, as the rule match is the site.
- `src/interpret/equal.ts` (items 92, 119, 137): *no shared cause*. Item 92 is fixed (the rule moved to `normalize.ts`), item 119 no longer parses, and item 137 is the realizer's placement of a hook (`src/realize/claim.ts`), which `equal.ts` only reports.
- `src/interpret/read-terms.ts` (items 69, 76, 80): *no shared cause*, only a busy file: item 69 is `buildHeadTerm`'s fall-through for an `-l` join word, item 76 the `root` a role pronoun records, item 80 a doc comment in `read-context.ts`. They share the group *interpreter reader* above.
