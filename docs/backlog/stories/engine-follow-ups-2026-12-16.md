---
{
  "epic": "follow-ups.md",
  "after": [
    "rulings-spans-causation",
    "rulings-hooks-and-joins",
    "rulings-realizer-doc-residue",
    "rulings-compounds-pronouns"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "other",
  "audit": "review"
}
---
Closes engine gaps the rulings stories found: four solver rows, three reader fixes for short replies and turn pointers, two round-trip fixes, three parser messages, and one duplicated test. It runs on `fable` at `high` because the solver rows are solver encodings whose mistakes the checks may not show.

Parts, in order: 1, Solver rows; 2, Reader: short replies and turn pointers; 3, Round trip: equal readings and the realizer; 4, Parser messages and word-shape hits; 5, Tests: view access.

## Part 1: Solver rows

**Items:**

- 2026-12-16 (`rulings-speech-dependents`, phase 3): solver row 21 (`nounCondition`, `src/interpret/translate-conditions.ts` about line 350) takes no name, so `zazozon vowurol thahum blalazun.` (*because of Alazun*) is left `noRow overlay:clause_hinge:th`, as *despite Alazun* was before row 59 took a name as its obstacle (`namedObstacle`, `src/interpret/translate-although.ts`); give row 21 the same named term.
- 2026-12-16 (`rulings-comparatives-relations`, phase 2): after `zazozon zalazun zal hewem vowurol.` the solver answers `yel zazozon hewem blalazun vowurol.` with *unknown*, though the reader now marks the `/h/` likeness `distribute` (each member to each other member, `relations.md#likeness`); and `zazozon zalazun zal gewem vowurol.` is left `unused shared:distribute`, since row 28 (`Translator.asOne`, `src/interpret/translate.ts`) writes its ordered pairs only for a list with no verb. Extend row 28's pattern to a claim with a verb, for the SHARED `/ɡ/` word and for a claim detail with key `overlay:likeness:h`, `overlay:exchange:h` or `overlay:proxy:h` and `values.role` `distribute`, by `docs/meta/solver.md`'s steps for a new row.
- 2026-12-16 (`rulings-comparatives-relations`, phase 3): after `zazozon abam zahelan vowurol.` the solver answers `zahelan vowurol.` with *unknown*, and after `zazozon vowurol abam vazuvol.` it answers `zazozon vazuvol.` the same, though the reader now marks a same-role word's B a second member of A's role (`same-role-words.md#same-role-words`: *Ahelan walks too*): a claim detail with key `lexReading:sameRole` or `overlay:likeness:cite`, `values.role` `member` and the role's letter in `values.part`, hosting B. Give the solver B's own claim (the clause with B in A's role, or as its verb), a new row by `docs/meta/solver.md`'s steps, its class by what it derives; the matcher's member step (`claimMemberLists`, `src/interpret/steps.ts`) reads only list terms.
- 2026-12-16 (`rulings-predication-questions`, phase 2): the solver does not use the answer to a check-back. After `zalazun vowurol.` and `yel yaol.`, another speaker's `yaol.` is `left unused edge:polar`: the polar link points at the check-back's own reading, which has no claim, so `talkOf` (`src/interpret/translate-links.ts`) finds nothing answerable, and the answerer never takes on *Alazun walks*. `polar-inventory.md#check-backs` says the check-back asks the listener for that answer, so the answer's verdict should reach the claim the check-back asks about (row 34 of the translation table).

**State at the refill:**

- Item 35: `zazozon vowurol thahum blalazun.` gives `left t:0.0 noRow overlay:clause_hinge:th`. `because` (`src/interpret/translate-conditions.ts` line 42) takes a `bl-` noun through `nounCondition` (line 359), which returns undefined for a named term (line 361: `t.named`), and otherwise falls to `condition`. Row 59 takes a name through `namedObstacle` (`src/interpret/translate-although.ts` line 28, called at line 43). Row 21's table line is on `src/grammar/dependents/hinges.ts` line 23, row 59's on line 55. The page sentence is `because-and-iff.md#choosing-a-hinge` (line 150): *A name right after the hinge is a named event or place (a storm, a city), so `thahum blalazun` never means the person Alazun.*
- Item 39: after `zazozon zalazun zal hewem vowurol.`, `? zazozon hewem blalazun vowurol.` is `unknown`; `zazozon zalazun zal gewem vowurol.` gives `left t:0.0 unused shared:distribute`. `Translator.asOne` (`src/interpret/translate.ts` line 1244) returns at line 1246 for a claim with a verb, and its likeness branch (line 1259) takes only `overlay:likeness:g`. Row 28's table line is on `src/grammar/joins/structure.ts` line 247.
- Item 40: `? zahelan vowurol.` after `zazozon abam zahelan vowurol.` and `? zazozon vazuvol.` after `zazozon vowurol abam vazuvol.` are both `unknown`, with nothing left (the same-role detail is used, and no row writes B's claim). The reader marks it in `sameRoleKey` and `sameRoleMember` (`src/interpret/read.ts` lines 404 and 414); its rows are in `src/grammar/relations/same-role.ts` (lines 12, 33, 44). `claimMemberLists` is in `src/interpret/steps.ts`.
- Item 43: `azozon: zalazun vowurol.` / `ahelan: yel yaol.` / `azozon: yaol.` gives `left t:2.0 unused edge:polar` (and `left t:1.0 noRow edge:force` for the check-back itself). `talkOf` (`src/interpret/translate-links.ts` line 140) takes the polar link's target at line 157 and makes it an answer only when `answerable(to)` (line 161); the check-back reading has no claim. `talkRules` (line 177) writes row 34's rules (line 189). Row 34's table line is on `src/grammar/questions/polar.ts` line 124.

**The change.** Each row by `docs/meta/solver.md#adding-a-row`, with `npm run engine-diff -- --save` before the first edit. All four are autonomous by that section: each repeats an existing row's pattern for another key or term (row 59's named term, row 28's ordered pairs, a plain claim head, row 34's verdict) and adds no predicate to `RESERVED` and no inference. If `npm run sweep -- --diff` moves another fixture's golden for any of them, that row is reverted and goes to `src/grammar/agent-rulings.tsv` as the section's tripwire says, rather than being forced through.

1. Item 35: move `namedObstacle` from `src/interpret/translate-although.ts` (line 28) into `src/interpret/translate-conditions.ts` beside `nounCondition` (line 359), exported, with `npm run move-decl` (`translate-although.ts` already imports `nounCondition` from there, so the move adds no import cycle); `translate-although.ts` imports it back. In `because` (line 42), after `const noun = nounCondition(tr, frame)` (line 48), take `namedObstacle(frame)` as the condition when `noun` is undefined, written as row 59 writes its named obstacle (read `although` from line 35 for the term it builds), so `cause(C, O)` has the named event as `C`. Add the case to row 21's fixture and beside the `thahum blerulal` cases of `src/interpret/audit.test.ts` (line 167), and drop the `overlay:clause_hinge:th` case from `src/interpret/accounting.test.ts` if it is listed there.
2. Item 39: in `Translator.asOne` (`src/interpret/translate.ts` line 1244), let a claim with a verb through when its only shared detail is `distribute` and is `overlay:likeness:g` (the SHARED `/ɡ/` word), or a claim detail with key `overlay:likeness:h`, `overlay:exchange:h` or `overlay:proxy:h` and `values.role` `distribute`: for each ordered pair A ≠ B, the claim with A in `/z/`, the verb kept, and the detail hosting B (the claim `zazozon gewem blalazun vowurol.` or `zazozon hewem blalazun vowurol.` reads), as the no-verb branch (line 1259) builds its pairs. Keep the existing no-verb shape unchanged. Extend row 28's `keys` on `src/grammar/joins/structure.ts` line 247 with the new keys, and add both sentences of item 39 to the row's fixture with their questions.
3. Item 40: a row of its own in a new `src/interpret/translate-same-role.ts`, by the section's *Module* step: `sameRoleOf(reading)` finds a claim detail with key `lexReading:sameRole` or `overlay:likeness:cite`, `values.role` `member` and a role letter in `values.part`; `sameRoleRow(tr, …)` writes B's own claim as a plain claim head beside A's (`holds(T_B) :- on(Id).`): B in A's role for a noun, B as the verb for a verb. Dispatch it in `Translator.reading()` (`src/interpret/translate.ts` line 552), mark the detail with `tr.use(…)`, give it the next free table number on the `src/grammar/relations/same-role.ts` row that reads `lexReading:sameRole` (line 12), and write `src/interpret/translate-same-role.test.ts` with both cases of item 40 and their questions.
4. Item 43: in `talkOf` (`src/interpret/translate-links.ts` line 140), after `to` is found (line 157), when `to` is a check-back (no verb, roles or predicate in its claim, and an `edge:polar` link of its own whose target reads), take that target as `to`, so the verdict reaches the claim the check-back asks about and `talkRules` (line 177) writes row 34's rule for it unchanged. `polar-inventory.md#check-backs` states the meaning. Add the three-turn case to row 34's fixture with `? zalazun vowurol.` answered `yes` for the answerer.

**Files:** `src/interpret/translate-conditions.ts`, `src/interpret/translate-although.ts`, `src/interpret/translate.ts`, new `src/interpret/translate-same-role.ts` and its test, `src/interpret/translate-links.ts`, `src/interpret/accounting.test.ts`, `src/interpret/solve-fns.ts` (only if a new `solve` names a function), the rows' fixtures under `src/interpret/fixtures/`, `src/grammar/dependents/hinges.ts`, `src/grammar/joins/structure.ts`, `src/grammar/relations/same-role.ts`, `src/grammar/questions/polar.ts` (fixture or table line only), and the generated translation table in `docs/meta/solver.md` if the table is regenerated.

## Part 2: Reader: short replies and turn pointers

**Items:**

- 2026-12-15 (`rulings-roles-intention`, session build): the reader reads a `y` turn pointer (`zazozon vowurol. zahelan dwuyer vayebel.`, `role-parts.md#content-of-the-event`) as a plain thing of the turn's head word, not as the remark that turn made; give it a term for the turn in `pronoun()` of `src/interpret/read-terms.ts`.
- 2026-12-16 (`rulings-predication-questions`, phase 3): a short reply that fills a hooked `bl-` blank keeps the blank's detail beside its own. `node scripts/reading.mjs 'yel el blar zahelan vowurol. el blagayul.'` gives the reply both `detail place hookJob:extraNoun el of blagayul` and `detail place hookJob:extraNoun el of blank blar`: `merge` (`src/interpret/read-reply.ts`) drops a base detail only when the blank is among the detail's own `words`, and a hook detail holds the hook word, with the blank as its term. `fill-ask-jobs.md#short-replies` says a word that fills a blank replaces the blank.
- 2026-12-16 (`rulings-predication-questions`, phase 3): a short reply rebuilt on a sentence with a quote orders its frame over the carried quote frame, which the same sentence said whole does not. `zalazun d[zazozon vozuyel] varuyol. hal.` gives `order lexReading:restrictor > unit:writingSpan (rule)`, and `zalazun d[zazozon vozuyel] varuyol. hal zalazun d[zazozon vozuyel] varuyol.` gives no such pair (`covers` in `merge`, `src/interpret/read-reply.ts`, orders every reply frame over every carried frame), so the two are no `same` pair of `reading.shortReply` (`src/grammar/fill-ask.ts`).

**State at the refill:**

- Item 21: `node scripts/reading.mjs 'zazozon vowurol. zahelan dwuyer vayebel.'` gives `claim verb vayebel | z zahelan (named) | d pronoun dwuyer -> vowurol`: the antecedent is a plain term of the turn's head word. `pronoun` (`src/interpret/read-terms.ts` line 23) builds the antecedent at line 28 (`here.ctx.terms.get(at) ?? … ?? thing(at)`). `role-parts.md#content-of-the-event` (line 282): `y` is *the turn that said it (question, command, remark)*, `dwuyer` *that remark*. The `clause` term (`{ kind: "clause"; reading }`, `src/interpret/types.ts` line 251) already holds a whole reading.
- Item 44: `node scripts/reading.mjs 'yel el blar zahelan vowurol. el blagayul.'` gives the reply both `detail place hookJob:extraNoun el of blagayul` and `detail place hookJob:extraNoun el of blank blar`. `merge` (`src/interpret/read-reply.ts` line 154) keeps a base detail unless the blank is among its own `words` (line 183: `!blank(d.words)`); a hook detail's word is the hook, with the blank as its hosted term.
- Item 45: `zalazun d[zazozon vozuyel] varuyol. hal.` gives `order lexReading:restrictor > unit:writingSpan (rule)`; the whole sentence gives no such pair; `sameReadings` on the two is `different`, field `order`. `merge` builds `covers` at line 185 over every carried frame, the quote's hosted `unit:writingSpan` frame too. `reading.shortReply` is `src/grammar/fill-ask.ts` line 32, its `same` pairs at line 78.

**The change.**

1. Item 21: in `pronoun` (`src/interpret/read-terms.ts` line 23), when the bind is a pointer whose part is `y` (`bind.part === "y"`), make the antecedent a `clause` term holding the reading of the turn the pointer names (the reading whose head word is `bind.antecedent`), not `thing(at)`. A `clause` term is the one shape that already stands for a whole reading, so the solver and the realizer read it as they read a `darl` clause; this is why it is picked over a new term kind. Add a case to `src/interpret/read.test.ts`, and an `interpreter.md` sentence if the page on terms lists what a pointer's antecedent is. Run the realizer on the sentence (`npm run -s realize -- view 'zazozon vowurol. zahelan dwuyer vayebel.'`) and keep its trip `ok` or log the gap it now shows.
2. Item 44: in `merge` (`src/interpret/read-reply.ts` line 183), also drop a base detail whose hosted term is a blank of `blanks` (its head word among them), so a reply's hook filler replaces the blank's hook detail as `fill-ask-jobs.md#short-replies` says (*a word that fills a blank replaces the blank*). Add the item's sentence to `src/interpret/read-reply.test.ts`.
3. Item 45: in `merge` (line 185), build `covers` only over carried frames that are not hosted in a term (`!under.hosted`): a frame that belongs to a noun, as a quote's `unit:writingSpan` does, takes no order from the reply's frames, as the whole sentence gives it none. Add the item's two sentences as a `same` pair of `reading.shortReply` (`src/grammar/fill-ask.ts` line 78) and confirm the section's stamp.

**Files:** `src/interpret/read-terms.ts`, `src/interpret/read-reply.ts`, `src/interpret/read.test.ts`, `src/interpret/read-reply.test.ts`, `src/grammar/fill-ask.ts`, and the generated grammar-row blocks of the pages whose rows change.

## Part 3: Round trip: equal readings and the realizer

**Items:**

- 2026-12-16 (`rulings-predication-questions`, phase 3): a citation answer and the same answer with its letter do not read alike, though `fill-ask-jobs.md#short-replies` says one answers as well as the other. `yel zar vowurol. azozon.` and `yel zar vowurol. zazozon.` fail as a `same` pair of `link.answer` (`src/grammar/questions/core.ts`), and so do `yel bar zazozon vezuyol. alazun.` and `… balazun.`; `node scripts/reading.mjs` prints the same claim and link for both, so the difference is in what equal readings compare of the term (its citation value).
- 2026-12-16 (`rulings-predication-questions`, phase 1): the realizer drops the collective `-x` of a predicate `gorelx` with no list. `zagayulx gorelx bluvayal.` realizes as `gorel` (`npm run round-trip`: `trip: different slot:newMember`, path `claim.predicate.0.details.0.values.plural`); `relationWord` (`src/realize/details-likeness.ts`) writes the `-x` only for the list form `zalazun zazozon zal gorelx blagayulx.` that `collectives.md#adjectives-g` shows. No page example uses the predicate form.

**State at the refill:**

- Item 46: `sameReadings` gives `different` for `yel zar vowurol. azozon.` / `yel zar vowurol. zazozon.` and for `yel bar zazozon vezuyol. alazun.` / `… balazun.`, field `claim` and `links` of sentence 1. The canonical forms differ only in the term's `values.citation: "bare"` and the answer link's `form` (`citation` against `sameRole`). The link's form is written at `src/interpret/equal.ts` line 436, the term's values by `Canon.term` (line 453) and `termBody` (line 463). `link.answer` is `src/grammar/questions/core.ts` line 85, with no `same` pairs (its `differ` at line 102). The page: `fill-ask-jobs.md#short-replies`, *`yel zar vowurol. zazozon.` answers as well as `yel zar vowurol. azozon.`*
- Item 48: `npm run -s realize -- view 'zagayulx gorelx bluvayal.'` realizes `zagayulx gorel bluvayal.`, `trip: different slot:newMember (path 0.claim.predicate.0.details.0.values.plural)`; the list form `zalazun zazozon zal gorelx blagayulx.` trips `ok`. The predicate path is `identityWord` (`src/realize/terms.ts` line 634), which writes `g-${gloss}` with no `-x` (line 641); `relationWord` (`src/realize/details-likeness.ts` line 24), which the item names, writes the `-x` (line 33) but is the list form's path.

**The change.**

1. Item 46: in `src/interpret/equal.ts`, leave out of the canonical form what only says how an answer was written: the `citation` value of a term (`termBody`, line 463) and the answer link's `form` (line 436), keeping `blanks`. Cite the page sentence above in the comment, as `interpreter.md#equal-readings` asks of an `equal.ts` rule. Add both pairs as `same` pairs of `link.answer` (`src/grammar/questions/core.ts` line 85) and a case to `src/interpret/equal.test.ts`.
2. Item 48: in `identityWord` (`src/realize/terms.ts` line 634), write `g-${gloss}-x` when `detail.values["plural"]` is set, as `relationWord` does at line 33. Picked over `relationWord`, since the trip shows the predicate goes through `identityWord`. Add the sentence beside `zagayul welazem gorel blazozon.` in `src/realize/residue-clause-lateral.test.ts` (line 32, *writes each text as itself*).

**Files:** `src/interpret/equal.ts`, `src/interpret/equal.test.ts`, `src/grammar/questions/core.ts`, `src/realize/terms.ts`, `src/realize/residue-clause-lateral.test.ts`, and the generated grammar-row blocks of the pages whose rows change.

## Part 4: Parser messages and word-shape hits

**Items:**

- 2026-12-15 (`rulings-clause`, phase 1): the `nameInstanceSlot` message (`src/grammar/endings.ts`, about line 27) names the pronoun root but never a `gl-` word, so `glazozoln` gets no hint of its fault; add the `gl-` word to the message (output text: check the tests that read it).
- 2026-12-15 (`rulings-clause`, phase 1): `ovemem` (an `-m` word on a root with no published abstract) gets the shape hit `reserved.hookCompound.threeLetterRoot`, whose advice (*a three-letter root takes the free hook as its own word*) misleads for a missing abstract; narrow that row's `wordShape` (`src/grammar/hooks/joined.ts`, `src/parse/word-shape-rows.ts`) so it skips an `-m` ending on a five-letter root.
- 2026-12-15 (`rulings-roles-intention`, session build): a `y` turn pointer with no earlier turn (`zahelan dwuyer vayebel.` alone) is rejected as `pointerUnbound`, whose message (`src/grammar/pronouns/pointers.ts`, about line 225) says it needs *an earlier predicate with that role filled*; a `y` pointer needs an earlier turn, so give the message a turn case.

**State at the refill:**

- Item 12: `node scripts/parse.mjs --rejections 'glazozoln.'` gives `ERROR [nameInstanceSlot] glazozoln: -ln (span ^@) is one thing a name applies to: … never on /ɡ/ /v/ /h/ /w/ /th/, and never on a pronoun root`. The message is `src/grammar/endings.ts` line 25; the row's comment (lines 15-19) and its cite (line 29) already name the `gl-` word, and `glazozoln` is a reject witness (line 32).
- Item 13: `node scripts/parse.mjs 'ovemem.'` gives `not in the lexicon: ovemem — reserved shape reserved.hookCompound.threeLetterRoot (closed): … Instead: A three-letter root takes the free hook as its own word`. `oveme` (*face*) is a published root with no abstract. The row is `src/grammar/hooks/joined.ts` line 16, laid only over a lexicon miss (`wordShapeMiss`, line 46; the only row with it). `wordShapeHit` (`src/parse/word-shape-rows.ts` line 82) takes `{ miss: true }` from its two callers, `src/parse/unknown-words.ts` line 54 and `glossFor` in `src/parse/inspect.ts` line 251, and the row's letters cannot tell `oveme` + `m` from a three-letter root + `m` + `em`.
- Item 20: `node scripts/parse.mjs --rejections 'zahelan dwuyer vayebel.'` gives `ERROR [pointerUnbound] dwuyer: a role pointer needs an earlier predicate with that role filled (a: with someone else in it; u: with that role unsaid)`. The message is `src/grammar/pronouns/pointers.ts` line 225.

**The change.**

1. Item 12: add the `gl-` word to the `nameInstanceSlot` message (`src/grammar/endings.ts` line 25): *…, and never on a pronoun root or a `gl-` word (`glolowon zaloln`)*. Update every test that quotes the message (`grep -rln 'never on a pronoun root' src scripts`).
2. Item 13: in both callers (`src/parse/unknown-words.ts` line 54, `src/parse/inspect.ts` line 251), pass `miss: true` only when the word is not an `-m` word whose stem is a five-letter published root (`word.ending === "m"` and the stem in the lexicon's roots). Picked over a new field on the row: the shape cannot see the lexicon, while `miss` is already the callers' lexicon verdict, so the row's data and the `wordShape` type stay as they are. Say so in `wordShapeHit`'s comment (line 78). `ovemem` then gets the plain *not in the lexicon* line; `analul` and `vanalul` keep the hit (check both). Add the case to `src/parse/word-shape-rows.test.ts` or `src/parse/inspect.test.ts`.
3. Item 20: give the `pointerUnbound` message (`src/grammar/pronouns/pointers.ts` line 225) a turn case: *a role pointer needs an earlier predicate with that role filled, and a `y` pointer an earlier turn (a: …; u: …)*. Update the tests that quote it.

**Files:** `src/grammar/endings.ts`, `src/grammar/pronouns/pointers.ts`, `src/parse/unknown-words.ts`, `src/parse/inspect.ts`, `src/parse/word-shape-rows.ts` (comment), their tests, and the generated grammar-row blocks of the pages whose rows change.

## Part 5: Tests: view access

**Items:**

- 2026-12-15 (`lean-tests-trim-engine`, phase 1, leaf C5): `src/interpret/view-audit.test.ts` (its fixture cases) and `src/interpret/view.test.ts` (*view: access*) check mostly the same access cases (two speakers, three speakers, a group call, witnesses); keep the one whose failures the other does not also report.

**State at the refill:** `src/interpret/view.test.ts`'s `describe("view: access")` (line 32) holds six `it`s: own call by name word (33), carried call and two speakers (40), `calledAs` (49), three speakers (55), group call (66), heard and saw (74). `src/interpret/view-audit.test.ts` (line 60, *view audit: dialogue access*) runs the cases of `src/interpret/fixtures/view-cases.txt`, which hold *call: two calls*, *carried call*, *two speakers, no call*, *three speakers, no call*, *group call* and *witnesses*.

**The change.** Keep the audit: it checks each party's answers, which an access fault breaks too, so its failures include the unit's. In `src/interpret/view.test.ts`, remove each `it` of *view: access* whose every assertion a fixture case also reports (lines 40, 55, 66, 74 by their titles), after checking each assertion against its fixture case; keep `calledAs` (line 49, which the audit never calls) and any assertion no case covers (the narrator's `said` over `saw` at line 84, unless *witnesses* holds it), moving such an assertion into the fixture case instead when it fits there.

**Files:** `src/interpret/view.test.ts`, `src/interpret/fixtures/view-cases.txt` (only for a moved assertion).

## Definition of Done

- Part 1: `npm run engine-diff -- --save` before the first edit
- Part 1: `npm test -- src/interpret/translate.test.ts`
- Part 1: `npm test -- src/interpret/translate-same-role.test.ts`
- Part 1: `npm test -- src/interpret/translate-although.test.ts`
- Part 1: `npm test -- src/interpret/audit.test.ts`
- Part 1: `npm test -- src/interpret/accounting.test.ts`
- Part 1: `npm run sweep -- --diff` (only the four rows' own `noRow`/`unused` cleared, no other golden moved)
- Part 1: `npm run engine-diff -- --diff` (only the four cases change)
- Part 1: `npm run grammar-rows -- --check`
- Part 2: `npm run engine-diff -- --save` before the first edit
- Part 2: `npm test -- src/interpret/read.test.ts`
- Part 2: `npm test -- src/interpret/read-reply.test.ts`
- Part 2: `npm run grammar-rows -- --check`
- Part 2: `npm run engine-diff -- --diff` (only these readings change)
- Part 2: `npm run round-trip -- --check`
- Part 3: `npm test -- src/interpret/equal.test.ts`
- Part 3: `npm test -- src/realize/residue-clause-lateral.test.ts`
- Part 3: `npm run -s realize -- view 'zagayulx gorelx bluvayal.'` (trip `ok`)
- Part 3: `npm run grammar-rows -- --check`
- Part 3: `npm run round-trip -- --check`
- Part 4: `node scripts/parse.mjs --rejections 'glazozoln.' 'ovemem.' 'analul.' 'zahelan dwuyer vayebel.'`
- Part 4: `npm test -- src/parse/word-shape-rows.test.ts`
- Part 4: `npm test -- src/parse/inspect.test.ts`
- Part 4: `npm run grammar-rows -- --check`
- Part 5: `npm test -- src/interpret/view.test.ts`
- Part 5: `npm test -- src/interpret/view-audit.test.ts`
- `npm run verify -- --changed`
