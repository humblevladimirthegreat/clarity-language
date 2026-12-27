# Solver

<!-- retie: skip -->

The solver answers questions that take more than one step over a log: *does this follow*, *could this be*, *what clashes*, *what to give up*, *why not*, *what stands*. It translates the log's [readings](interpreter.md#terms) to a Clingo program and runs it with `clingo-wasm`; `src/interpret/solve-clingo.ts` is the only file that imports `clingo-wasm`, and it caches solved calls, since Clingo gives one program the same answer every time and a job often asks the same program again. The one-step matcher and its switches are the [interpreter's](interpreter.md#matching), and the jobs are in [solver jobs](solver-jobs.md).

The grammar pages decide every reading, through the [classification table](interpreter.md#classification-table). A row copies what a grammar anchor and its classification row already say; it never decides a reading.

A solver fixture is `src/interpret/fixtures/solve-NAME.txt`: comment lines start `#`, and each entry is a `@ label` line, one Ageben line (a leading `Name: ` sets the speaker), and `= English`, with a blank line between entries. Every fixture reading has a row (`src/interpret/translate.test.ts`). The golden `solve-NAME.lp` beside a fixture is rewritten under `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts`; read the diff of a regenerated golden before keeping it. A case that is still left, with no row, is not a fixture: it goes in `src/interpret/accounting.test.ts`.

## Adding a row

A new row is decided like any other change, by its [decision class](procedures/decisions.md#decision-classes); the class comes from what the row derives:

- **Autonomous** (*following the grammar*): its grammar anchor and classification row state the meaning; it adds no predicate to `RESERVED` and no inference (an entailment, a clash or a `neg`) that an existing row lacks, as when it repeats an existing row's pattern for another key of the same class; and `npm run sweep -- --diff` shows only its own `noRow` cleared, with no other fixture's golden `.lp` changed. The agent writes it with its fixture, test and table line.
- **Review later:** the anchor states the meaning in prose, and the row adds a predicate or an inference. The agent writes it in a commit of its own with a line of the agent decisions ledger ([settling a decision](procedures/decisions.md#settling-a-decision)); in an [audited epic](procedures/decisions.md#audited-runs), a line in `src/grammar/agent-rulings.tsv` instead, its target the row's table number. The tripwire: if another row's golden or a job's answer moves, the row is reverted and becomes blocking.
- **Blocking:** no grammar page and no classification row states the meaning; or the row changes the generic rules, the [encoding](#encoding), the switches, or what `SOLVE_FNS` must do; or it changes what an existing row derives for a fixture already in the tree.

A construction left with no row is reported, and stays in `src/interpret/accounting.test.ts`.

Every row keeps to the Clingo 5 and 6 common ground: no conditional literals in rule bodies, no `_` inside `not`, no integer division or modulo (`src/interpret/translate.test.ts`). The translator never walks the parse tree, since fitting is `match()`'s and step conditions are `src/interpret/steps.ts`'s. If a reading lacks what a row needs, the fix is a classification table row.

A row touches these places:

- **Module.** A pair of functions: `xOf(reading)` finds the construction and returns undefined, a `Why`, or what the row needs; `xRow(tr, …)` takes the `Translator` and writes the rules. A larger row gets its own `translate-<name>.ts`.
- **Dispatch.** One call in `Translator.reading()` in `src/interpret/translate.ts`; a row inside one term goes in `term()`.
- **Parts.** Every part the row reads is marked with `tr.use(…)`, and a nested reading it writes is pushed onto `tr.visited`, so the unused-parts check counts it; a row that returns early runs that check itself. A list or a detail that the row writes by its own path, and not through `term()` or `detail()`, is marked with `tr.write(…)`, or it is reported [dropped](#dropped-parts).
- **Name.** A new predicate name joins `RESERVED` in `src/interpret/translate-helpers.ts`, so a root with that name is written through `act/N`.
- **Test.** `src/interpret/translate-<name>.test.ts`, then `npm run word-test`, which tries each word of the examples the row now takes ([the word test](#word-test)), and `npm run truth-check` ([the truth check](#truth-check)).
- **Table.** The row's `solve` and its `table` line, with the next free number of the [translation table](#translation-table), on the grammar row it reads; a function the `solve` names joins `SOLVE_FNS` in `src/interpret/solve-fns.ts`.
- **Truth.** A `truth` for that line on the same row, or a `noTruth` that says what about it is not true or false of a small world ([writing a `truth`](#truth-rules)). `npm run grammar-rows -- --check` counts the lines with neither.

## The word test
<a id="word-test"></a>

The word test (`src/interpret/word-test.ts`) finds the words the solver does not notice. It takes each word away from each example sentence the translator takes whole, and swaps each closed word for every other member of its set in the same role. A changed sentence that still parses and gives the same program fails, unless `Translation.left` reports the part left out. A sentence with a part reported [dropped](#dropped-parts) is still tried, for its other words. A new row's words are tried with no case written for them. A part in `Translation.notes` is not reported: the program drops it.

Two typed lists in `src/interpret/word-test-lists.ts` name what may go unnoticed, and an entry of either that covers nothing fails:

- **Harmless words** (`HARMLESS_WORDS`): a `Slot`, the change it covers (a removal, a swap or both), the word put in where only some swaps are harmless, and a reason that quotes whole sentences of a page. `npm test` holds each quote to its page. Name the narrowest slot the quote speaks of, since a wide one hides wrong answers.
- **Known wrong answers** (`KNOWN_WORDS`): a mark on a fault not yet fixed, asked before the harmless list. Take it off with the fix.

The build runs the word test as its `word test` job, since `npm run word-test` takes about a minute, too long for `npm test`. The job splits the sentences among four processes (`--jobs 4`), which print the same lines in about 70% of the time, since one process still parses the pages, and hold about 4.5 GB. So it starts once the `lint ageben` job has ended. The [build job cache](test-caches.md#build-job-cache) skips the job while its inputs are unchanged: the pages' example sentences, the parser, the grammar rows, the lexicon, the translator, and the two lists above. So an edit to a page's prose does not run it. `npm run verify -- --since` runs it when an input changed, and `npm run verify -- --changed` never does, so run it yourself after a change to a row or to the translator.

## The truth check
<a id="truth-check"></a>

The truth check (`src/truth-check/`, `npm run truth-check`) finds the wrong answers the solver gives without saying so. It works the right answer out another way, by counting small worlds, and compares. A **small world** has four people, the speaker among them, four acts, three times and two kinds of person. It says who does which act when and to whom, who is of a kind, and how much of one scale each person has. One of the times is the one a plain sentence is about, and one comes before it. A kind may have no member. A world also says how things may be otherwise: `may` is so in one of three ways, the world's own among them, and `if … then` holds in all three. All the worlds can be listed, so the right answer to a question is a count over the worlds where the statement is true:

| The question is | Right answer |
|---|---|
| true in all of them | `yes` |
| true in none | `no` |
| true in some | `unknown` |
| asked where there are none | `clash` |

A statement and its question name at most three people and three acts between them (`NAMED` in `src/truth-check/world.ts`), so one of each is always left unnamed: that is what tells *A and B walk* from *everyone walks*. The check says the sentence of each rule, then asks the sentences of all of them, about the members it named and one it did not. It imports nothing from the solver but the calls in `src/truth-check/ask.ts`, what follows and what clashes, and a test holds that.

### Writing a `truth`
<a id="truth-rules"></a>

A construction row holds its rules in `truth`: `says`, a pattern of one sentence or two; `truth`, when it is true, typed by `Truth` in `src/truth-check/truth.ts`; and `cite`, one or more whole sentences of the page that say so.

```ts
{ says: "{A} zal {P}.", truth: { all: [{ does: "P", who: "A" }, { every: "X", of: "people", but: ["A"], holds: { not: { does: "P", who: "X" } } }] }, cite: … }
```

- **Write it from the page.** Read the quoted section with `npm run -s outline -- --prose PAGE#ID`, which leaves out the generated block of its rows, and never the row's `solve`: a rule copied from the solver passes with the solver's mistake in it. When the page leaves the truth of a sentence open, the rule waits, and the question is a [difference to settle](grammar-tables.md#settling).
- **The gaps** are `{A}` and `{B}` for people, `{P}` and `{Q}` for acts, `{K}` and `{J}` for the kinds and `{T}` for a time. A gap may give its word another role and then another ending: `{K:z}` is the kind as who acts, `{K:z:r}` the same resumed, and `{A:}` the bare stem. The truth names each gap of its pattern. What a sentence mentions and takes back, or says nothing of, goes in `open`, and a member left out of a range in `but`. An act and how, when or where it is done go in `event`, since *not walking at the house* leaves open whether someone walks.
- **What its question asks.** Asked as a question, a sentence asks for all it claims, unless a page says otherwise: a remark such as *it turns out* stays yours, and a channel asks what the answer rests on. Then the rule has `asks`, the truth the question asks for, with the page sentence that says so.
- **What its question takes for granted.** Whoever asks *does a cat sit?* takes a cat to be there. The rule then has `granted`, a truth that holds in the worlds the answer is counted in, with the page sentence that says so. A statement that leaves no such world (*there is no cat*) takes it back, and the answer is counted without it.
- **Which line.** On a row whose `solve` gives several rows of the translation table, each rule names its own as `line`, and so does each reason.
- **A reason** (`noTruth`) says what about the line is not true or false of a small world: a feeling, a promise or politeness is not, and a question claims nothing. It is never that the rule is hard to write.
- **One pattern has one rule.** `npm run grammar-rows -- --check` fails on a second rule for a pattern, a quote that is no whole sentence, a gap only one side has, a pattern that does not parse, a truth that holds in every world or in none, and a line with neither a rule nor a reason.

### Named facts
<a id="truth-facts"></a>

A plan, a view or a reason is no act, but a world can hold it or not. Such a claim is a **named fact** (`src/truth-check/facts.ts`), about a person, a claim or both: `{ fact: "says", who: "A", claim: { does: "P", who: "B" } }`. Nothing follows from a named fact but itself, so a rule states apart whatever else the sentence claims, and leaves out what it does not claim. For *A says that B walks* the right answer to *B walks?* is then `unknown`, and an answer that drops the saying shows as a difference. Saying and knowing are acts of the person's too (`act`), so *just walks* shuts them out. Use a fact of the table where one says the same, since two rules are held against each other only through one name; a new one goes under the heading of its subsystem.

### Pairs of rules
<a id="truth-pairs"></a>

The check then builds every pair of rules (`src/truth-check/pairs.ts`) and asks about each person and act the pair names, and one of each it does not. The run asks only some of these questions, unless it is the full run ([when to run it](#truth-run)).

- **One after the other** is the two sentences, and both truths hold.
- **One inside the other** puts the inner rule's phrase in a gap of the outer one: the act phrase of `{A} …` in an act gap, or the person phrase of `… {P}.` in a person gap. The truth is the outer rule's, with the inner rule's wherever the outer one says that the person does the act.
- **What is left out** is counted: a sentence the parser refuses, by its rejection; a pair whose words would group another way, such as a list after another item; and one that a small world gives no truth, such as a kind said of a time.
- **Which word covers which** is settled by the rows: of two words in text order that reach the clause, the earlier covers the later. The other settled cases are in the code, each beside the page sentence that settles it. Where no page does, the sentence keeps both truths.
- **What carries over** a period is settled too. A view or an imagined scene covers the sentences after it, so the speaker claims nothing of them. A word that points back takes the people or the act a phrase names, and neither the ones it shuts out nor its denial.
- **A question of reach** is an answer that only one of a sentence's truths gives. The log lists it apart. It is the user's to settle, and it never fails the run.
- **A clash** is noticed when the solver reports it of the statement, or one question shows it. A clash reported of a statement that some world makes true is a difference.

A sentence two pairs build runs once. The world check of `src/truth-check/world.ts` looks for a world rather than listing them all, since a pair can speak of too many facts to list.

### Gaps and known wrong answers
<a id="truth-gaps"></a>

- **A gap** is an *unknown* where the count says more and the solver reports a part left out. That is honest, so it is listed in the run's log and never fails. With no part reported it is a difference, as any other wrong answer is.
- **A known wrong answer** has a mark in `src/truth-check/known.ts`: the rule whose sentence the solver gets wrong, whether said or asked, each way it answers wrong, and the shortest statement and question that show it. The mark covers that rule's wrong answers of those kinds and no others. When its line comes right, the check fails until the mark is taken off, and what the mark still covered shows as new.
- **The number of cases** on each way of answering wrong is how many questions of the full run it holds for, so a new wrong answer under an old mark shows. The full run fails when the number changes and prints the new one. A new rule changes it too, since every other rule's sentence is then asked about its own; when it rose for any other reason, find the new cases in the log before you raise it. A story that adds a rule leaves the numbers to the next full run.

### When to run it
<a id="truth-run"></a>

`npm test` asks one question after a sentence of each rule, and the line of each mark. The truth check is no build job. Run `npm run truth-check` in a story that changes the solver or a `truth`. It asks about 20,000 of the 586,000 questions (`src/truth-check/everyday.ts`), those that showed most faults of older solvers:

- **After one rule's sentence**, for each rule one question whose right answer is not *unknown*, and one in 14 of the rest.
- **After one rule inside another**, the last question whose right answer is *yes*, and one whose right answer is *no*.
- **After two sentences**, one question where they contradict each other, or where the answer follows from the two and from neither alone. Any other fault nearly always shows in one of the two rules alone.

Which question is drawn stays the same for one solver and changes with it.

**Never pass `--full` in a story that is not about running it.** The full run asks every question and checks the marks' numbers of cases. It takes most of an hour with the four processes, and it is the work of stories of its own: [`npm run full-check`](full-check.md) is the command that runs it. It finds what the shorter run mostly leaves out: a *yes* or a *no* where the right answer is *unknown*, and a claim made where a view or an imagined scene covers the second sentence.

**To ask less**, name what you are working on. While you write the rules of a few rows, `npm run truth-check -- --rows ID…` asks only the questions they are in, and no pairs. While you fix the answers after some pairs, `npm run truth-check -- --sentences FILE` asks only the pairs whose sentence the file lists, one a line, as the log spells them. Neither checks the marks.

**Answers are kept.** The check keeps the solver's answers in `tmp/cache/truth-check.json`, by the rule's sentence and what the solver is built from. So a changed rule asks its own questions alone, a changed `truth` asks none and is counted again, and a change to the solver asks them all again. Four processes split the work, unless `--jobs` says otherwise: about a minute and a half, and 4 GB. The answers after a pair are kept the same way, so a changed rule asks the pairs it is in.

## The laws
<a id="laws"></a>

The laws (`src/solver-laws/`, `npm run solver-laws`) say what holds of any answer, whatever the words mean, so they reach the feelings, promises and sakes that have no `truth`. The run takes every example statement the translator takes whole, and the rows' `same` and `differ` pairs. It asks each statement's own question, and whether each person it names, and one it does not, does each of its acts. Where a row's text says a root on both `-l` and `-m`, it also asks each sentence that resumes the root with the word on either ending, since a resume in a question picks its sense anew.

| Law | What holds | Which statements |
|-----|------------|------------------|
| `names` | Two people's names swapped everywhere swap nothing else in the answers. | Each that names someone: its first two names, or its one name and a new one. |
| `order` | Two statements give the same answers in either order. | Each with the next three that share a root with it. |
| `more` | A statement about someone and something new takes away no *yes* and no *no*. | Each with the next one that shares no root with it, said after it and before it. |
| `same` | A row's `same` pair answers every question alike. | Every pair where both texts claim something. |
| `differ` | A row's `differ` pair answers some question differently. | The same. |
| `clashes` | A clash does not depend on which side came first. | Each with its own denial. |

- **Pointing at nothing.** `order` and `more` leave out a statement with a word that resumes something outside it, and one beside which a plain sentence reads otherwise, such as an imagined scene. The two of an `order` pair must each read beside the other as they do alone.
- **A gap** is an *unknown* with a part reported left out that the other side does not report, or for `differ` any part reported. It is listed in the log and never fails.
- **An exception** (`LAW_EXCEPTIONS` in `src/solver-laws/lists.ts`) is a rule of the grammar that breaks a law: the rows, pairs or words it covers, a reason, and whole sentences of the page. `npm test` holds each quote to its page. Only `differ` has any, for pairs that differ in what no question asks, or only in their word order:
  - how you know a claim: the channel, how strong it is, and whose view a bare claim goes on giving;
  - what an ending says beside the claim: what you will do about a guess, and what an imagined scene is for;
  - what stays yours in a question: an attitude and whether it covers a new noun, a surprise, what the event goes against, and a met, unmet or motive sake word on the clause (a prescription is what the question asks, row 77);
  - how a sentence goes with the talk: a hook at its front, a point's number and its topic;
  - what no short question can name: which word a denial sits on, which dog is meant, whether a list pointed back to is taken as one group, the listener's part in a soft *we*, and the part of an act a pointer picks once the statement is said;
  - *from X to Y* before the verb or with a half on each side of it, which the page gives one meaning.
- **A known break** (`KNOWN_BREAKS`) is a wrong answer not yet fixed, with the story that fixes it and two statements that show it. It is asked before the exceptions. Take its mark off with the fix.
- **An entry of either list that covers nothing** fails the full run.

`npm test` gives each law a wrong answer and asks a few cases of each from the rows. The full run is no build job: run `npm run solver-laws -- --jobs 9` in a story that changes the solver, which takes about two and a half minutes. [`npm run full-check`](full-check.md) runs it too. While you fix some breaks, `--sentences FILE` asks only the cases whose statements the file lists, and `--law LAW` only one law's; neither checks for idle entries. The answers are kept in `tmp/cache/solver-laws.json` as the truth check keeps its own.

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
- **The middle of a scale writes no mark.** `-m` is what a speaker who is not sure uses, so a question on `-m` takes any of the three endings for a *yes*.
- **A word that takes something back is no mark.** *Sort of*, an error bound, *almost* and the mention marker change what is claimed, so they are in the term, and `hedgeOf` (`src/interpret/value.ts`) names them for `match()`. On a frame such a word has a row only right before *because* or *although*, where it holds back the link alone (`linkHedge`, [because](#because-fault-and-contrary-to)), and as *almost* before a restrictor. Anywhere else the reading is left out with the word as the reason (`heldBack`), and the [accounting guard](#dropped-parts) does the same when a row writes the frame and not the word.
- **A closed list no rule closes has a mark**, `closed(P)` at its place P: two lists paired by *respectively*, a hook's landmarks, a closed clause join. So has a stand-in that says its sentence is the whole content (`darl`, `darth`), which `darm` does not. A hinge's `blarl` writes none, since a sentence said by itself is whole too; its `blarm` writes `gist`, and a reading with it does not answer a question about the whole link. A question asks for it only where it follows. An open claim that is denied denies the closed one too, and what could be so could be all there is, so a *no* and `couldBe` pass it by.
- **What a join's ending or vowel adds** is a mark too: `phrase` for a fixed phrase on `-n`, `rest` for the free choice `ue` leaves outside its items, and `elsewhere` for *somewhere other than X*.
- **Whom an action taken again involves** is a mark: `zalazun vazozor` (*does the same with Azozon*) claims the action and writes `involving(E)`, so *does too* does not answer it, and it answers *does too*. A noun with no name goes by its kind there, since a question reads it afresh.
- **What a say goes against** is a mark, `contrary(D)`: *contrary to* and a noun before the say word is about the say (`contraryToSay`, `src/interpret/translate-cover.ts`), and after it, about the act, so there it stays in the act's term.
- **What a clause replaces** is a mark: `A xam el B` claims B and writes `replaced(A)`, so *A and B* does not answer it.
- **Whose now** is asked the other way round. An as-of pair writes `asof(H)`, the snapshot H, and one on `/h/` that nobody claims (`hunom`) writes `would(H)`. A reading with `would` answers only a question that has it, and one with `asof` answers such a question alone about a word that is measured from now, such as RESIDUE or WANT. The event itself stays claimed of a real snapshot.

## Encoding

- **One predicate.** A claim is `holds(T)` with every claim term inside it, and a classification is `holds(isa(X, K))`, so a step rule can name the kind as a variable; one `holds/1` keeps the rules one line each, and a predicate per root, which grounds faster, waits until a consumer needs the speed.
- **Denial is `holds(neg(T))`**, not `-holds(T)`: Clingo's strong negation forbids `holds(P), -holds(P)` in every world, so no `clash` atom could be derived.
- **Readings.** Every translated reading gets a fact `on(Id)` and every rule carries its `on(Id)`, so a job re-solves without a reading by swapping the fact for a choice.
- **A speaker is who their label names.** A turn's speaker whose label spells a name word (`ahelan`) is written as that name in a role is (`ahela`), so `ahelan: zuwen vowurol.` answers *does Ahelan walk?*, clashes with a later *Ahelan doesn't walk*, and a rule about *me* covers Ahelan. Any other label (`policy`, `a`, `Bea`) names no one and only keeps speakers apart, `sp("a")` (`speakerId`, `src/interpret/log.ts`).
- **A stretch of time is a detail of the claim.** *Always* and *never* on a hook write the marker `within(T, O)` and the claim T with the hook free on it (row 38), so *never during the storm* denies the storm alone, and *always at nine* does not clash with a plain denial, whose time it may not cover (`boundedAlways`, `src/interpret/translate-body.ts`). `xuon` (*before that*) puts the sentence it links to on its claim the same way (`beforeThat`, `src/interpret/translate-links.ts`), so a denial after it never clashes with what is so now.
- **A word is more than its root.** A word built with a label's reach, a role word's part and reach, a hook prefix or an anchor is a kind of its own (row 101, `src/interpret/built-kind.ts`): *an angry type*, *angry this time* and *angry* are three, and so are who fought, whom someone fought and the fight. `match()` says which of them says another (`builtFits`), so a denied reach leaves the others open.
- **A word is one sense of its root.** The ending "picks the sense as always" ([in the middle of an event](../grammar/beginner/predication.md#in-progress)), so a root `R` is `R` on `-l` and `R_m` on `-m`, and on `-r` what the resumed word's is (`sensedRoot`, `src/interpret/sense.ts`), whatever the word's role: *Azozon struggles*, `uvuvu_m(z(azozo))`, says nothing of *Azozon fights*, nor *toward a catastrophe*, `abowu_m`, of *toward a bomb*, and a closed list of one shuts out the other. `match()` tells the two apart too. A kind goes through `rootName` or `thingKind` (`src/interpret/translate-numeric.ts`), never `name(root)`, which is for a name.
- **A date is no clock time.** A label's digits are `cd("9")` and a date's `date("9")`, its zero-padding dropped (`numberValue`, `src/interpret/value.ts`).
- **One of a title is a new thing.** `d^@<iPhone>` is a first mention of the kind `bearer(lit("iPhone"))`, or that kind where nothing claims it, and never `lit("iPhone")`, the title itself (`titleInstance`, `src/interpret/translate.ts`). One of a name (`dazozoln`) is `bearer(azozo)` where nothing claims it.
- **One shared act is a claim of its own.** `-x` on the verb writes `joint` last in the term, `ozuye(z(azozo),joint)`. `match()` lets it say the plain act and never the other way round, so *Azozon doesn't sing jointly* leaves a solo open.
- **Some cats are more than a cat.** A question on `zogozelx` needs a claim of a group: `-x` on the same kind, or a count of more than one (`groups` of `match()`). A denial doesn't ask for it, since *no cats sit* leaves no cat sitting. A name's `-x` is the mark `with(P)` ([marks](#marks)).
- **Someone in a hook's bound** (`zexar blohahal`) is a term of its own with the bound as its `detail`, which `match()` compares; *nobody at the house* is reported dropped.
- **One cat for every dog.** A new noun before an *every* or *no* phrase is one thing for all its members: a first mention `nm(Id, P)` of its own, which the rule for each member names, and `one(K)` where a word before both (a say word, a holder) leaves it unclaimed. After the phrase it is its kind `K`, maybe another each time (`frontNouns`, `src/interpret/translate-cover.ts`). The first says the second (`Translation.oneOf`), never the other way round, and what is denied of the one cat says nothing of another (`TermSite.own`).
- **A question's new noun is there.** Its kind stays on as a witness, `isa(nm(Q, P), K)` with `Q` the question, so *does a cat sit?* is *yes* after *every cat sits* ([every kind](../grammar/intermediate/universals-domains.md#universals-domains-generics)). *Is there a cat?* is never answered by it. A *yes* held of that noun alone gives way to *no* where the talk leaves no such thing (`ofOwnNoun`, `src/interpret/solve-questions.ts`). It may be the one an exception leaves out, so after *every cat but this one* the answer is *unknown* (`leftOut`, `src/interpret/translate-body.ts`).
- **A closed list shuts out the rest.** A list on `-l` in a role, with every member named, denies the claim of each other named one, and one of verbs denies each other act of the log (`src/interpret/translate-closed.ts`). `else` and `elseact` stand for whoever and whatever the log does not name, so *everyone* and *nobody else* clash, and no answer lists them. A set of as many as a closed *and* or *and/or* list names is that list. A member that may be anyone (*a dog*) shuts nobody out, and the list keeps `only(T)` for a question that closes it too.
- **Someone left unnamed.** A join on `-r` puts `ls(Id, P)` in the place P (`src/interpret/translate-unnamed.ts`). It is nobody the log names, and whoever its list does name is not it, so *someone else walks* says nothing of them. *One of these* (`oneOf`, `src/interpret/steps.ts`) is an *or* list that needs one of its items at least.
- **Nobody and not just X.** A closed *and* with no items denies the claim of everyone. A denied list of one writes `neg(only(T))` and clashes only where X does it and everyone else is denied, so whether X does it stays open.
- **A hook between two phrases** makes one claim for each phrase (row 99, `src/interpret/translate-phrase-hooks.ts`): both stand after *including*, and *instead* denies the first. *Except* leaves the second open, so the hook stays on the claim and `match()` answers no question without it. Inside a term (a hinge, a say word, MAY, a denial) no row writes the hook, and it is reported dropped.
- **What follows a *no*.** The body after `yuol` says what holds instead, so *no, at night* claims the walk at night, and its *no* writes `corrected(T)` (row 34) in place of `neg(T)`: it answers *no* to T as it was asked and rules out nothing narrower. A short reply that adds only `/th/` words (*no, luckily*, *no, because of the rain*) is about the *no*, and the reader gives its claim denied (`underNo`, `src/interpret/read-reply.ts`). With *hopefully* or *I doubt*, which claim nothing, the denied claim goes under the feeling, `feels(Root, neg(T))`, so *no, hopefully* leaves the question open.
- **Whose *I* and *you*.** A person word is the person of the turn it was said in, also where a pronoun or a short reply of another turn reaches it (`home`, `src/interpret/translate.ts`). A turn that calls no one is for the other of two people talking, so its *you* is whoever answers it (`answeredTurns`), and a reply to a command that names no doer is about that *you*.
- **Listed times.** *Always but at O* and *never but at O* are `always(except(T, O))` and `never(except(T, O))` (row 15), T the claim without the times. A bare `always(T)` holds the first for a question, since it leaves out no time.
- **Provenance.** Each rule has a twin `fired(Id, C)` with the same body, and a `used(Id, C, Premise)` for each `holds` literal in its body, so *why* is a walk over the answer set from a conclusion back to the readings.
- **Size.** The jobs refuse a program text too large for `clingo-wasm`, whose fixed WebAssembly stack the text is copied onto (`src/interpret/solve.test.ts`).

The generic rules are in every program's text. Clingo gets it without those that can't fire (`liveProgram`, `src/interpret/live-rules.ts`): a rule needs each name in its premises to be written somewhere else, and most need a say word, a place or a holder. Reading and grounding them was most of what a small program cost.

`fits(Q, P)` is a fact computed before solving: `match(Q, P)` succeeds, so P says at least Q.

- A claim clashes with its own denial: `clash(P) :- holds(P), holds(neg(P)), not apart(P, P).`
- The denial of Q clashes with a claim that says at least Q: `clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P), not apart(Q, P).`
- With the `widen` switch, whatever is of a kind is of the kind that its last root names: `holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).`
- With the `closed` switch, a candidate that does not hold is denied: `holds(neg(P)) :- candidate(P), not holds(P), switch(closed).`

## Translation table

`T[X]` is a universal's template with its member as `X`: Clingo cannot substitute into a stored term, so the template is emitted per reading as a rule over `X`.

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

With MAY right before a *because* hinge, `holds(Out)` and `holds(Cond)` stay claimed; a gate `{ maybe(Id) } :- on(Id).` takes the link and its `fault` / `share` marker. The reader marks that MAY `values.reach: "link"`. MAY earlier in the clause covers the whole: the same gate takes the outcome, the condition, the link and the marker, and each but the marker is also claimed as `may(..)`. MAY before an *although* hinge follows the same two rules, with the marker `although(Cond, Out)` in the link's place and `values.reach: "expectation"` as its mark. A word that takes something back right before either hinge (`waburom thahum`) follows the first rule with `hedged(Name, L)` in place of `may(L)`, for the link and for its marker, `Name` from `hedgeOf`: *sort of because* is no *maybe*, so neither answers a question about the other.

### MAY and *or*: worlds

MAY and *or* make several worlds, so MAY alone never makes anything follow (`src/interpret/solve.test.ts`).

- **A hinge over MAY:** the term `if(c(Id), may(o(Id)))`, held plainly, then row 5's forward rule as a choice, and no backward rule; `c(Id)` is the hinge's condition and `o(Id)` its outcome.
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
