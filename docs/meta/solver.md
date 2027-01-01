# Solver

<!-- retie: skip -->

The solver answers questions that take more than one step over a log: *does this follow*, *could this be*, *what clashes*, *what to give up*, *why not*, *what stands*. It translates the log's [readings](interpreter.md#terms) to a Clingo program and runs it with `clingo-wasm`; `src/interpret/solve-clingo.ts` is the only file that imports `clingo-wasm`, and it caches solved calls, since Clingo gives one program the same answer every time and a job often asks the same program again. The one-step matcher and its switches are the [interpreter's](interpreter.md#matching), and the jobs are in [solver jobs](solver-jobs.md).

The grammar pages decide every reading, through the [classification table](interpreter.md#classification-table). A row copies what a grammar anchor and its classification row already say; it never decides a reading.

A solver fixture is `src/interpret/fixtures/solve-NAME.txt`: comment lines start `#`, and each entry is a `@ label` line, one Ageben line (a leading `Name: ` sets the speaker), and `= English`, with a blank line between entries. Every fixture reading has a row (`src/interpret/translate.test.ts`). The golden `solve-NAME.lp` beside a fixture is rewritten under `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts`; read the diff of a regenerated golden before keeping it. A case that is still left, with no row, is not a fixture: it goes in `src/interpret/accounting.test.ts`.

## Adding a row

A new row is decided like any other change, by its [decision class](../../.runner/node_modules/story-runner/docs/decisions.md#decision-classes); the class comes from what the row derives:

- **Autonomous** (*following the grammar*): its grammar anchor and classification row state the meaning; it adds no predicate to `RESERVED` and no inference (an entailment, a clash or a `neg`) that an existing row lacks, as when it repeats an existing row's pattern for another key of the same class; and `npm run sweep -- --diff` shows only its own `noRow` cleared, with no other fixture's golden `.lp` changed. The agent writes it with its fixture, test and table line.
- **Review later:** the anchor states the meaning in prose, and the row adds a predicate or an inference. The agent writes it in a commit of its own with a line of the agent decisions ledger ([settling a decision](../../.runner/node_modules/story-runner/docs/decisions.md#settling-a-decision)); in an [audited epic](../../.runner/node_modules/story-runner/docs/decisions.md#audited-runs), a line in `src/grammar/agent-rulings.tsv` instead, its target the row's table number. The tripwire: if another row's golden or a job's answer moves, the row is reverted and becomes blocking.
- **Blocking:** no grammar page and no classification row states the meaning; or the row changes the generic rules, the [encoding](#encoding), the switches, or what `SOLVE_FNS` must do; or it changes what an existing row derives for a fixture already in the tree.

A construction left with no row is reported, and stays in `src/interpret/accounting.test.ts`.

Every row keeps to the Clingo 5 and 6 common ground: no conditional literals in rule bodies, no `_` inside `not`, no integer division or modulo (`src/interpret/translate.test.ts`). The translator never walks the parse tree, since fitting is `match()`'s and step conditions are `src/interpret/steps.ts`'s. If a reading lacks what a row needs, the fix is a classification table row.

A row touches these places:

- **Module.** A pair of functions: `xOf(reading)` finds the construction and returns undefined, a `Why`, or what the row needs; `xRow(tr, …)` takes the `Translator` and writes the rules. A larger row gets its own `translate-<name>.ts`.
- **Dispatch.** One call in `Translator.reading()` in `src/interpret/translate.ts`; a row inside one term goes in `term()`.
- **Parts.** Every part the row reads is marked with `tr.use(…)`, and a nested reading it writes is pushed onto `tr.visited`, so the unused-parts check counts it; a row that returns early runs that check itself. A list or a detail that the row writes by its own path, and not through `term()` or `detail()`, is marked with `tr.write(…)`, or it is reported [dropped](#dropped-parts).
- **Name.** A new predicate name joins `RESERVED` in `src/interpret/translate-helpers.ts`, so a root with that name is written through `act/N`.
- **Test.** `src/interpret/translate-<name>.test.ts`, then `npm run word-test`, which tries each word of the examples the row now takes ([the word test](#word-test)), and `npm run truth-check` ([the truth check](truth-check.md#truth-check)).
- **Table.** The row's `solve` and its `table` line, with the next free number of the [translation table](#translation-table), on the grammar row it reads; a function the `solve` names joins `SOLVE_FNS` in `src/interpret/solve-fns.ts`.
- **Truth.** A `truth` for that line on the same row, or a `noTruth` that says what about it is not true or false of a small world ([writing a `truth`](truth-check.md#truth-rules)). `npm run grammar-rows -- --check` counts the lines with neither.

## The word test
<a id="word-test"></a>

The word test (`src/interpret/word-test.ts`) finds the words the solver does not notice. It takes each word away from each example sentence the translator takes whole, and swaps each closed word for every other member of its set in the same role. A changed sentence that still parses and gives the same program fails, unless `Translation.left` reports the part left out. A sentence with a part reported [dropped](#dropped-parts) is still tried, for its other words. A new row's words are tried with no case written for them. A part in `Translation.notes` is not reported: the program drops it.

Two typed lists in `src/interpret/word-test-lists.ts` name what may go unnoticed, and an entry of either that covers nothing fails:

- **Harmless words** (`HARMLESS_WORDS`): a `Slot`, the change it covers (a removal, a swap or both), the word put in where only some swaps are harmless, and a reason that quotes whole sentences of a page. `npm test` holds each quote to its page. Name the narrowest slot the quote speaks of, since a wide one hides wrong answers.
- **Known wrong answers** (`KNOWN_WORDS`): a mark on a fault not yet fixed, asked before the harmless list. Take it off with the fix.

The build runs the word test as its `word test` job, since `npm run word-test` takes about a minute, too long for `npm test`. The job splits the sentences among four processes (`--jobs 4`), which print the same lines in about 70% of the time, since one process still parses the pages, and hold about 4.5 GB. So it starts once the `lint ageben` job has ended. The [build job cache](test-caches.md#build-job-cache) skips the job while its inputs are unchanged: the pages' example sentences, the parser, the grammar rows, the lexicon, the translator, and the two lists above. So an edit to a page's prose does not run it. `npm run verify -- --since` runs it when an input changed, and `npm run verify -- --changed` never does, so run it yourself after a change to a row or to the translator.

Two other checks try the answers themselves, by counting small worlds and by laws that any answer keeps: [the truth check and the laws](truth-check.md).

## Dropped parts
<a id="dropped-parts"></a>

A reading can be in the program without one of its parts. `droppedParts` (`src/interpret/translate-dropped.ts`) looks for those once a row has written the reading, and `Translation.left` gets one line for each, of reason `dropped`. The reading stays, since what the program holds of it is right: `zalazun gaham blazahol vowurol.` answers whether Alazun walks. These parts are reported:

- a detail no row writes, such as a relation or a degree on a name's adjective, or a number that counts nothing;
- a list no row reads the members of: it answers the same sentence asked back, and nothing about a member;
- a join whose job the rows read as another's, such as `zom` read as `zol`;
- the whole claim, when its denied list has no items.

A word the claim is the same without (a degree word such as *very*, the unpicked marker) is not reported. To write a part that is reported, give it a row; the report then goes by itself.

## Marks
<a id="marks"></a>

Some words add to a claim and change nothing the claim's term holds: when the event was, how settled a want or a stage is, how the outcome comes about. Each writes a mark on its reading, `mark(Id, M) :- on(Id).` (row 100, `src/interpret/translate-marks.ts`). A question with the word asks for the mark too, so only a reading that carries it answers *yes* (`src/interpret/solve-marks.ts`); a question without the word is answered by the claim alone. To take in another such word, add its mark to `marksOf`: a mark needs no rule and no matcher change.

- **Two times never clash.** LIVE writes `present` and MEMORY `past`, and `apart(Q, P)` keeps the clash rules from setting a claim of one time against a denial of the other. A reading with no channel may be of either time, so it clashes with both, and it answers no question about one.
- **How you know is asked for.** Your own channel writes `by(C)`, what it hosts `source(S)` or `at(When)`, and so do PLAN, WANT and a dated stance, so *I hear* does not answer *is it deduced*, nor *tomorrow* *in three days*. A question with no channel is answered by the claim. A holder's seam word writes none: how you know their view is data (`via`).
- **The middle of a scale writes no mark.** `-m` is what a speaker who is not sure uses, so a question on `-m` takes any of the three endings for a *yes*, and one on `-l` or `-r` only its own. PLAN's `-m` says that the steps are worked out, so it has a mark too, `steps(plan)`.
- **A word that takes something back is no mark.** *Sort of*, an error bound, *almost* and the mention marker change what is claimed, so they are in the term, and `hedgeOf` (`src/interpret/value.ts`) names them for `match()`. On a frame such a word has a row only right before *because* or *although*, where it holds back the link alone (`linkHedge`, [because](#because-fault-and-contrary-to)), and as *almost* before a restrictor. Anywhere else the reading is left out with the word as the reason (`heldBack`), and the [accounting guard](#dropped-parts) does the same when a row writes the frame and not the word.
- **A closed list no rule closes has a mark**, `closed(P)` at its place P: two lists paired by *respectively*, a hook's landmarks, a closed clause join. So has a stand-in that says its sentence is the whole content (`darl`, `darth`), which `darm` does not. A hinge's `blarl` writes none, since a sentence said by itself is whole too; its `blarm` writes `gist`, and a reading with it does not answer a question about the whole link. A question asks for it only where it follows. An open claim that is denied denies the closed one too, and what could be so could be all there is, so a *no* and `couldBe` pass it by.
- **What a join's ending or vowel adds** is a mark too: `phrase` for a fixed phrase on `-n`, `rest` for the free choice `ue` leaves outside its items, and `elsewhere` for *somewhere other than X*.
- **Whom an action taken again involves** is a mark: `zalazun vazozor` (*does the same with Azozon*) claims the action and writes `involving(E)`, so *does too* does not answer it, and it answers *does too*. A noun with no name goes by its kind there, since a question reads it afresh.
- **What a say goes against** is a mark, `contrary(D)`: *contrary to* and a noun before the say word is about the say (`contraryToSay`, `src/interpret/translate-cover.ts`), and after it, about the act, so there it stays in the act's term.
- **A feeling word's tail** is a mark: the word says all that its sake word says, in that word's term, and `urge(F, U)`, `landmark(L)`, `strength(D)` and the grade of its last ending beside it (`src/interpret/translate-feeling.ts`), so the plain sake word does not answer it.
- **What a clause replaces** is a mark: `A xam el B` claims B and writes `replaced(A)`, so *A and B* does not answer it.
- **Whose now** is asked the other way round. An as-of pair writes `asof(H)`, the snapshot H, and one on `/h/` that nobody claims (`hunom`) writes `would(H)`. A reading with `would` answers only a question that has it, and one with `asof` answers such a question alone about a word that is measured from now, such as RESIDUE or WANT. The event itself stays claimed of a real snapshot. A claim with `hunom` and no other frame is held in a view of its own, `view(would(H), T)`, as an imagined scene is, so a plain denial does not clash with it and no rule takes it (`unclaimedNow`). *Possibly* (`hogugem`) is kept the same way, with the mark `possible` and the view `view(possible, T)`: it says that the claim may be so, so only a question that has the word takes it.

## Encoding

### How a program is written

- **One predicate.** A claim is `holds(T)` with every claim term inside it, and a classification is `holds(isa(X, K))`, so a step rule can name the kind as a variable; one `holds/1` keeps the rules one line each, and a predicate per root, which grounds faster, waits until a consumer needs the speed.
- **Denial is `holds(neg(T))`**, not `-holds(T)`: Clingo's strong negation forbids `holds(P), -holds(P)` in every world, so no `clash` atom could be derived.
- **Readings.** Every translated reading gets a fact `on(Id)` and every rule carries its `on(Id)`, so a job re-solves without a reading by swapping the fact for a choice.
- **Provenance.** Each rule has a twin `fired(Id, C)` with the same body, and a `used(Id, C, Premise)` for each `holds` literal in its body, so *why* is a walk over the answer set from a conclusion back to the readings.
- **Size.** The jobs refuse a program text too large for `clingo-wasm`, whose fixed WebAssembly stack the text is copied onto (`src/interpret/solve.test.ts`).

### Words, times and people

- **A speaker is who their label names.** A turn's speaker whose label spells a name word (`ahelan`) is written as that name in a role is (`ahela`), so `ahelan: zuwen vowurol.` answers *does Ahelan walk?*, clashes with a later *Ahelan doesn't walk*, and a rule about *me* covers Ahelan. Any other label (`policy`, `a`, `Bea`) names no one and only keeps speakers apart, `sp("a")` (`speakerId`, `src/interpret/log.ts`).
- **Whose *I* and *you*.** A person word is the person of the turn it was said in, also where a pronoun or a short reply of another turn reaches it (`home`, `src/interpret/translate.ts`). A turn that calls no one is for the other of two people talking, so its *you* is whoever answers it (`answeredTurns`), and a reply to a command that names no doer is about that *you*. A *should* that a reply carries from a question, with no `bl-` word, serves the asker's sake (`saidIn`, `src/interpret/translate-sake.ts`).
- **A word is more than its root.** A word built with a label's reach, a role word's part and reach, a hook prefix or an anchor is a kind of its own (row 101, `src/interpret/built-kind.ts`): *an angry type*, *angry this time* and *angry* are three, and so are who fought, whom someone fought and the fight. `match()` says which of them says another (`builtFits`), so a denied reach leaves the others open.
- **A word is one sense of its root.** The ending "picks the sense as always" ([in the middle of an event](../grammar/beginner/predication.md#in-progress)), so a root `R` is `R` on `-l` and `R_m` on `-m`, and on `-r` what the resumed word's is (`sensedRoot`, `src/interpret/sense.ts`). A word on `-r` with nothing before it to resume is `R_r`, one of the two and nobody said which, so it answers a question on neither. A verb fused with a hook has its left word's sense (`vezuyolul`, `vezuyomul`), not the hook's ending. All this holds whatever the word's role: *Azozon struggles*, `uvuvu_m(z(azozo))`, says nothing of *Azozon fights*, nor *toward a catastrophe*, `abowu_m`, of *toward a bomb*, and a closed list of one shuts out the other. `match()` tells the two apart too. A kind goes through `rootName` or `thingKind` (`src/interpret/translate-numeric.ts`), never `name(root)`, which is for a name.
- **A stretch of time is a detail of the claim.** *Always* and *never* on a hook write the marker `within(T, O)` and the claim T with the hook free on it (row 38), so *never during the storm* denies the storm alone. A clock time or a date beside *always* or *never* bounds it the same way (`boundMark`, `src/interpret/translate-body.ts`), and *always at nine* does not clash with a plain denial, whose time it may not cover (`boundedAlways`, `src/interpret/translate-period.ts`). `xuon` (*before that*) puts the sentence it links to on its claim the same way (`timeOf`, `src/interpret/translate-sequence.ts`), so a denial after it never clashes with what is so now.
- **A denied step has a time of its own.** *He sang, and then he didn't* tells both things. Where another step of the sequence claims the act a step denies (`xan`, `xun`, *next* or `xuon`, in one sentence or from one to the next), the denial takes the linking word as a detail (`deniedStepTime`, `src/interpret/translate-sequence.ts`), so *did he sing?* is *yes* and nothing clashes. With no such step the denial stays plain and answers *no*.
- **Listed times.** *Always but at O* and *never but at O* are `always(except(T, O))` and `never(except(T, O))` (row 15), T the claim without the times. A bare `always(T)` holds the first for a question, since it leaves out no time. *Never but at O* clashes with a plain *always*, and not with one said of O itself.
- **A date is no clock time.** A label's digits are `cd("9")` and a date's `date("9")`, its zero-padding dropped (`numberValue`, `src/interpret/value.ts`).

### Nouns and their kinds

- **One of a title is a new thing.** `d^@<iPhone>` is a first mention of the kind `bearer(lit("iPhone"))`, or that kind where nothing claims it, and never `called(lit("iPhone"))`, the title itself (`titleInstance`, `src/interpret/translate.ts`). A foreign word with no `@` is the bare `lit("iPhone")`, so a name and a word spelled alike are two things. One of a name (`dazozoln`) is `bearer(azozo)` where nothing claims it.
- **Some cats are more than a cat.** A question on `zogozelx` needs a claim of a group: `-x` on the same kind, or a count of more than one (`groups` of `match()`). A denial doesn't ask for it, since *no cats sit* leaves no cat sitting. A name's `-x` is the mark `with(R, P)`, R its role, and plural *you* the mark `addressed(R, P)` ([marks](#marks)).
- **A count of zero is no cat.** *Zero cats sit* and *absolutely no cats sit* (`gramol`, `gramowal`) are read as *no cat sits* before anything is written (`solverForm`, `src/interpret/solver-form.ts`). It is no rewrite of the [normal reading](interpreter.md#equal-readings), since the page sets *absolutely no* apart from *zero*, so only a log and its questions pass it to `normalize`: equal, and what [the truth check](truth-check.md) sets the solver's answers against, never rest on it. A count that may be zero (*at most five cats*) says that there is a cat only where the question asks the count too (`hedgeOf`, `src/interpret/value.ts`).
- **An island in a list is one of its items.** `solverForm` also reads an island that holds only a list (`vowurol { vehohel val } vam`) as that list, and an *and* list inside an *and* list as one list, which the outer join closes: *walks, and just sits* claims both and says nothing of running. *Just sits* inside an *or* list or a denial has no row.
- **Someone in a hook's bound** (`zexar blohahal`) is a term of its own with the bound as its `detail`, which `match()` compares; *nobody at the house* is reported dropped, and answers *nobody, as far as I know* (`zexam`) but not the other way round.
- **One cat for every dog.** A new noun before an *every* or *no* phrase is one thing for all its members: a first mention `nm(Id, P)` of its own, which the rule for each member names, and `one(K)` where a word before both (a say word, a holder) leaves it unclaimed. After the phrase it is its kind `K`, maybe another each time (`frontNouns`, `src/interpret/translate-cover.ts`). The first says the second (`Translation.oneOf`), never the other way round, and what is denied of the one cat says nothing of another (`TermSite.own`).
- **One dog that always walks.** Beside *always*, *never* or a say word both orders of a new noun have one term, so each has a mark, `tighter(R, W)` or `looser(R, W)`, R the noun's role and W the word (`orders`, `src/interpret/translate-marks.ts`). The looser reading does not answer a question on the tighter one (`fallsShort`). *One dog always walks* is tighter than *always, a dog walks*, and under *never* and a ban it is the other way round. A question with no noun there has neither mark. An *every* phrase and a new noun have two terms and need none.
- **A question's new noun is there.** Its kind stays on as a witness, `isa(nm(Q, P), K)` with `Q` the question, so *does a cat sit?* is *yes* after *every cat sits* ([every kind](../grammar/intermediate/universals-domains.md#universals-domains-generics)). *Is there a cat?* is never answered by it, nor by what a condition on such a thing makes of it (*rain if and only if cloud*; `unprompted`, `src/interpret/solve-questions.ts`). A *yes* held of that noun alone gives way to *no* where the talk leaves no such thing (`ofOwnNoun`, `src/interpret/solve-questions.ts`). It may be the one an exception leaves out, so after *every cat but this one* the answer is *unknown* (`leftOut`, `src/interpret/translate-body.ts`). A *we* may take that one in too, so *everyone but Azozon* says nothing of *us* (`leftOutOf`, `src/interpret/translate-links.ts`). A question that denies something of the noun keeps the witness too (`takenAsThere`, `src/interpret/translate-body.ts`), so after *there is no police officer*, *does a police officer not walk?* is *no*. Only *is there none?* does not.
- **One of a kind by another sentence.** After *Alazun is a police officer. Alazun walks*, *does a police officer walk?* is *yes*: the walk is held of someone for whom every fact the question's noun brings (kind, count, details) is held too (`isSuch`, `src/interpret/solve-own-nouns.ts`). A denial works no such way, since another officer may walk, and one officer is not *some officers*.
- **A topic is one thing.** An introduce (`xodozel`) is a new noun, a first mention where the first claim about `zalen` is, and a return (`xodozer`, `xazozor`) is the thing it goes back to (`topicNoun`, `src/interpret/read-topic-person.ts`). The adjectives right after the word (`xodozel gadamul zalen vezuvel.`) are that noun's (`topicDetails`, `src/interpret/read-terms.ts`): they stand on the topic's term, and on the word's link for a sentence that never names the topic. On a return they are left out as `dropped`. On any other resumed noun, or on a name, they are what it is said to be, also where the sentence denies its claim, and a question asks them beside its claim (`Translation.apart`).

### Lists, joins and replies

- **One shared act is a claim of its own.** `-x` on the verb writes `joint` last in the term, `ozuye(z(azozo),joint)`. `match()` lets it say the plain act and never the other way round, so *Azozon doesn't sing jointly* leaves a solo open. A closed verb list on `-x` denies only the shared act of each other verb, and *nothing together* (`valx`) denies it of the whole list, since each member may do it with someone else (`closedVerbs`, `src/interpret/translate-closed.ts`). An adjective on `-x` holds of the group as one unit, `isa(X, joint(K))` (`kind`, `src/interpret/translate.ts`), and neither `isa(X, joint(K))` nor `isa(X, K)` says the other: a heavy pile makes no box heavy, and no pile is light because no box is heavy.
- **A closed list shuts out the rest.** A list on `-l` in a role, with every member named, denies the claim of each other named one, and one of verbs denies each other act of the log (`src/interpret/translate-closed.ts`). `else` and `elseact` stand for whoever and whatever the log does not name, so *everyone* and *nobody else* clash, and no answer lists them. A set of as many as a closed *and* or *and/or* list names is that list. A member that may be anyone (*a dog*) shuts nobody out, and the list keeps `only(T)` for a question that closes it too.
- **Someone left unnamed.** A join on `-r` puts `ls(Id, P)` in the place P (`src/interpret/translate-unnamed.ts`). It is nobody the log names, and whoever its list does name is not it, so *someone else walks* says nothing of them, and *some others* (`zurx`) says that there is one other at least, though one other does not answer a question about some others. *One of these* (`oneOf`, `src/interpret/steps.ts`) is an *or* list that needs one of its items at least.
- **Chosen as one.** What `ven` chooses is one pick (`solePick`, `src/interpret/steps.ts`), so a list there keeps its members, and none of them has a claim of its own.
- **Nobody and not just X.** A closed *and* with no items denies the claim of everyone. A denied list of one writes `neg(only(T))` and clashes only where X does it and everyone else is denied, so whether X does it stays open.
- **A hook between two phrases** makes one claim for each phrase (row 99, `src/interpret/translate-phrase-hooks.ts`): both stand after *including*, and *instead* denies the first. A mark beside them says which A each B goes with, so *the family, including A, including B* does not say *A, including B*. *Except* leaves the second open, so the hook stays on the claim and `match()` answers no question without it. Inside a term (a hinge, a say word, MAY, a denial) no row writes the hook, and it is reported dropped.
- **What follows a *no*.** The body after `yuol` says what holds instead, so *no, at night* claims the walk at night, and its *no* writes `corrected(T)` (row 34) in place of `neg(T)`: it answers *no* to T as it was asked and rules out nothing narrower. A short reply that adds only `/th/` words (*no, luckily*, *no, because of the rain*) is about the *no*, and the reader gives its claim denied (`underNo`, `src/interpret/read-reply.ts`). With *hopefully* or *I doubt*, which claim nothing, the denied claim goes under the feeling, `feels(Root, neg(T))`, so *no, hopefully* leaves the question open. *Yes, maybe* and *no, maybe* do too: the reply's own claim, with its MAY or its likelihood, is the whole answer (`hedgedAnswer`).
- **A verdict after an empty question** answers the sentence that question is about (`askedAbout`, `translate-links.ts`): the one a check-back points to (`yel yaol.`), or the one before a question word with no body (`yel.`).
- **A verdict on a question with a stance word.** The asker's remarks (an attitude, a surprise, *contrary to*, a met or unmet sake) are no part of what is asked, so *yes* and *no* answer the claim without them (`askedOf`, `src/interpret/translate-answers.ts`). What the question does ask about, a *should*, MAY, a channel or a holder, a *yes* says again as a sentence of its own (`sayAgain`). A *no* to MAY or a channel denies the claim, a *no* to a *should* denies the *should*, and any other *no* is left out. Before a body the word says the same, and the body is a claim of its own, so *yes, he walks* after *should he walk?* claims both (`answerBeside`). It is left out where the answer writes a mark, such as a channel's, which the body does not have.
- **On the contrary.** `xugohul` takes back the statement before it, as *instead* does, and answers it with *no* (`blocked`, `src/interpret/translate-links.ts`). A claim about several or about everyone is only taken back, since it is blocked as a whole. After a denial it adds nothing.

### The generic rules

The generic rules are in every program's text. Clingo gets it without those that can't fire (`liveProgram`, `src/interpret/live-rules.ts`): a rule needs each name in its premises to be written somewhere else, and most need a say word, a place or a holder. Reading and grounding them was most of what a small program cost.

`fits(Q, P)` is a fact computed before solving: `match(Q, P)` succeeds, so P says at least Q.

- A claim clashes with its own denial: `clash(P) :- holds(P), holds(neg(P)), not apart(P, P).`
- The denial of Q clashes with a claim that says at least Q: `clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P), not apart(Q, P).`
- With the `widen` switch, whatever is of a kind is of the kind that its last root names: `holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).`
- With the `closed` switch, a candidate that does not hold is denied: `holds(neg(P)) :- candidate(P), not holds(P), switch(closed).`

## Translation table

`T[X]` is a universal's template with its member as `X`: Clingo cannot substitute into a stored term, so the template is emitted per reading as a rule over `X`.

**What holds a marker over some of the times.** The row that writes a marker with a wrapper inside it (`always(except(T, O))`, *always except when it rains*) states the marker that says at least as much, `heldBy: "always(T)"`, or `{ nothing: "<why>" }` where none does. A question that asks for the one is answered *yes* by a sentence that states the other (`narrowed`, `src/interpret/solve-questions.ts`), and a holder may have a holder of its own. This works only for what a question asks itself, not inside a condition. A row that says neither fails the build (`markerProblem`, `src/grammar/check.ts`). A marker that code writes with no row (`always(against(T, Z))`, `always(cause(C, O))`) is held only by itself.

**A hinge over two sets** (row 22: *A holds O if A carries O*, for every A and O) gets slots only for the pairs that a claim of the log names in the condition or the outcome (`everyHingeMembers`, `src/interpret/translate-hinge-members.ts`). Slots for every pair of individuals would grow with the square of the log. A condition over an *and* list (row 98) is met item by item, so a pair of tags there (*if A and O walk*) is met by one claim of each member, and a claim that names one member builds its pairs with every member of the other set.

The rows are the `solve` and `table` fields of the [grammar rows](grammar-tables.md), and `npm run solve-rows` prints them.

Membership and closed universal to instance always run in a solver job, since the pages state them as what the sentence says. `widen` stays a switch, named in the answer, since a compound's head is the lexicon's.

- **Ranks (row 17).** A rank one way and the other clash: `clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S, B, A)).`
- **Ties (row 24).** Only a closed tie clashes with a rank of its two members: `clash(tie(S, A, B, concrete)) :- holds(tie(S, A, B, concrete)), holds(more(S, A, B)).`
- **Places (row 32).** One member holds one place per scale, and a place below the top denies the top: `clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M.` and `holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).`

### Holders and say words

Code and rows name these items by number (*Holders row 4*, *say row 6*).

- **Row 1. A holder's view** is `holds(view(H, T))`, never `holds(T)`. One holder's views clash through the generic rules, wrapped: `clash(view(H, P)) :- holds(view(H, P)), holds(view(H, neg(P))), not apart(view(H, P), view(H, P)).` and its `fits` form; two holders differ in `H` and never clash, and a view never clashes with your claim (`src/interpret/solve.test.ts`).
- **Row 3. Who the holder is.** The reader gives the party (`Frame.party`), the term the word gets in a role, and the row switches on its kind.
- **Row 4. Inference inside one view.** The holder's own stated rules run inside the view, each term wrapped; your own rules and claims never reach a view.
- **Row 5. A say word** is `holds(say(Who, Part, Reach, Answer, Ending, T)) :- on(Id).` and no `holds(T)`: every say word is wrapped, consent too (`src/interpret/translate.test.ts`). The answers are `a` (permission), `o` (requirement), `u` (ban) and `e` (*their call*). Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`.
  - **Two say words in one clause** are each a say on the one act ([say reach](../grammar/intermediate/permission-consent.md#say-reach)): each writes its own `say` term over the same claim, the lines two turns would write, so they clash and rank as across turns, and the reader orders neither over the other. Only a plain say wrap on a statement takes a second one; beside a holder, MAY, a hinge, a universal, a restrictor or another wrap, or in a question, it is left `noRow`.
  - **A hinge over a say word:** rows 5 to 7 with the say term as the outcome and no conditional term. On a closed set the rules run per member, and on two sets per pair; a list beside them leaves the sentence out.
  - **A say word over a hinge, because, although, MAY or a contrary zone** is data, one `say` term over the whole. No part holds, no MAY choice, no hinge rule. *Although* is `although(C, O)` in it and *even if* `evenif(C, O)`: outside a say word only the claimed obstacle tells the two apart, and here nothing is claimed.
- **Row 6. Which say words clash.** Same `Who`, `Part`, `Reach`, `Ending` and a fitting act, with answers `open` (allow) and `close` (forbid), or `back` (require) and `close`: `clash(say(W, P, R, close, E, T)) :- holds(say(W, P, R, open, E, T)), holds(say(W, P, R, close, E, T)).`, the `back` line, and the `fits` forms.
- **Row 6. Which say word holds.** The `sayStands` job ranks the say words on a fitting act that do not clash, each keyed `s(I, Say)` by its reading and its term, so two say words of one clause rank as two. A later say with the opposite answer and the same `Who`, `Part`, `Reach`, `Ending` and act withdraws the earlier one, whichever is the ban, and so does the say repeated under `huvu-` (*no longer*, the phase word over the say word); say over phase, and `huvur` (*paused*), withdraw nothing.
- **Row 7. A requirement gives permission.** `holds(say(W, P, R, open, E, T)) :- holds(say(W, P, R, back, E, T)).` (`fired` id `requires`).
- **Row 8. A ban denies the matching permission.** `holds(neg(say(W, P, R, open, E, Q))) :- holds(say(W, P, R, close, E, T)), fits(T, Q).` and the plain form, `fired` id `bans`.
- **Row 9. An act against a stated say word.** `holds(against(T, say(W, P, R, close, E))) :- holds(T), holds(say(W, P, R, close, E, T)).` (`fired` id `against`): never a clash.

`requires`, `against`, `bans` and `widen` are the generic `fired` ids: each names a rule every program carries, not a reading.

### Because, fault and contrary-to

On an open *every* (`zuam`) the outcome of a *because* only could be, as it does with no reason (row 10), and the link and its marker hold of each member whose outcome does.

With MAY right before a *because* hinge, `holds(Out)` and `holds(Cond)` stay claimed; a gate `{ maybe(Id) } :- on(Id).` takes the link and its `fault` / `share` marker. The reader marks that MAY `values.reach: "link"`. MAY earlier in the clause covers the whole: the same gate takes the outcome, the condition, the link and the marker, and each but the marker is also claimed as `may(..)`. MAY before an *although* hinge follows the same two rules, with the marker `although(Cond, Out)` in the link's place and `values.reach: "expectation"` as its mark. A word that takes something back right before either hinge (`waburom thahum`) follows the first rule with `hedged(Name, L)` in place of `may(L)`, for the link and for its marker, `Name` from `hedgeOf`: *sort of because* is no *maybe*, so neither answers a question about the other.

### MAY and *or*: worlds

MAY and *or* make several worlds, so MAY alone never makes anything follow (`src/interpret/solve.test.ts`).

- **A hinge over MAY:** the term `if(c(Id), may(o(Id)))`, held plainly, then row 5's forward rule as a choice, and no backward rule; `c(Id)` is the hinge's condition and `o(Id)` its outcome.
- **Two hinges on the two cases of an open claim** (*if Alazun sings*, *unless Alazun sings*) add no world: `caseLines` (`src/interpret/translate-facts.ts`) claims what both give, with both conditionals as its premises, and the claim itself stays open.
- **_Only if_ over MAY:** `onlyif(c(Id), may(o(Id)))` and row 6's forward rule, plain, since without the condition the outcome is not even possible, and no backward rule.
- **MAY on a hinge's condition.** A stated T gives `may(T)` by a rule inside each hinge with a MAY condition, not by one generic rule, which would loop `may(may(..))`.
- **The *or* bounds** are clash atoms plus plain rules, not hard constraints, so a log that breaks a bound keeps a world with a `clash` atom.
- **Clash-free worlds first.** `follows` and `couldBe` add `:- clash(P).` and solve; if no world is left, they answer from every world, where the log's own clash shows as `both`.

## What stands

Arguments are the log's readings, and a nested reading (a hinge's clause, a quote) belongs to its reading. For each clash, the readings whose `fired` gives its two sides attack each other, both ways. A clash's premises are not attacked. An open universal never fires against a stated denial, so it neither attacks nor is attacked.

`stands` labels each translated reading `in`, `out` (attacked by a reading that is in) or `undec`; the semantics are `grounded` (the default), `stable` or `preferred`. `in` is skeptical (in every extension), and `credulous` is brave (in some). With every attack mutual, grounded is exactly the unattacked readings (`src/interpret/solve.test.ts`), so the semantics differ only once a one-way attack exists.

## CLI

`node scripts/reading.mjs` runs the jobs over a log file; its `--help` lists the commands.

`npm run sweep` is the translation accounting sweep, with the [self-answer counts](solver-jobs.md), `npm run sweep -- --save` writes its counts to `tmp/state/sweep-accounting.json`, and `npm run sweep -- --diff` compares the tree's counts with a base commit's (the fork from `main`, or `--base REF`), taken from the clone's shared store or computed once on a miss. A part key's classification row: [classification table](interpreter.md#classification-table).
