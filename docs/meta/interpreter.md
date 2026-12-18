# Interpreter

<!-- retie: skip -->

The interpreter turns a parse into **readings**, one per clause, so that tools can compare, show or check what a text says without walking the parse tree for meaning. The reader copies what the parse tree and the resolve stage already say; it never re-derives a reading. What a construction means is stated by the grammar pages under [`docs/grammar/`](../grammar/introduction.md) and by the grammar rows.

The parser side is in [parser pipeline](parser-pipeline.md), questions that take more than one step in [solver](solver.md), and the view the realizer reads in [realizer](realizer.md#meaning-view).

## Terms

| Term | Meaning |
|------|---------|
| **reading** | What one clause says: a claim, its frames, and pointers back into the parse tree |
| **claim** | The bare clause: verb, role-filled arguments, predicate, details |
| **frame** | A construction that changes the claim's truth, force or owner: a speech act, a negation, a say word, a stance, a holder, a condition |
| **frame family** | The kind of change a frame makes; `FrameFamily` (`src/parse/scope.ts`) lists the families |
| **party** | Whose a frame is (`Frame.party`): a holder, a sake's stake, the one called, who says a say word. It is the term the word gets in a role, so a consumer switches on term kinds and values only |
| **detail** | A construction that narrows the claim without changing it: place, time, manner, degree |
| **label** | A construction that is part of a word's own wording: an ending, a compound seam |
| **link** | A pointer from one reading to another: a pronoun, a tag, an answer filling a blank, a stand-in |
| **structure** | A key with no meaning of its own: punctuation, the slots that build the claim, and wrappers whose meaning is in the words inside |
| **log** | Readings in order, each with who said it |
| **host** | The tool that supplies the context a reading is run in |
| **whole-clause frame** | A frame whose word reaches the whole clause wherever it sits |
| **pair** | Two whole-clause frames on one clause |
| **stance list** | The stance words one `/th/` join closes, as one list (`Reading.stanceLists`), with the join's own frame in `inner` |
| **adjective reach** | The reach of a frame form on `/w/`: only the `/ɡ/` adjective right after it |

A term, frame, detail or link keeps in `values` what its word says beyond its root, so a consumer never tests a spelling. A built word keeps how it was built in `values.built`, since each way of building adds a meaning its stem does not hold.

- A stance list's join frame reaches the list and not the clause, so it is in no pair (`src/interpret/read.test.ts`).
- A frame with adjective reach nests under its adjective by [reader rule](#reader-rules) 2, so it is in no pair (`src/interpret/inspect-notes.test.ts`).

## Classification table

Every reader switches on a construction's **classification key**. A grammar row states a key's class, anchor and note; `CLASSES` (`src/interpret/classes.ts`) is filled from those rows, and a key that no row states is an error at load (`src/interpret/classes.test.ts`). Every construction id maps to one key, which the id's grammar row states as `reads.classKey`, else as `idKey`. The same test checks that `CLASSES` holds the key of every id.

`npm run class-row -- KEY` prints the grammar row a key comes from.

### Construction ids

Not every key has a construction id. A frame key that the scope stage gives from the word or the phrase itself, where no construction of the parser names the frame, has none, and neither has a link key that the reader gives from a resolve record. The readers switch on such a key as on any other. `npm run class-row -- --ids slot` lists each key of a type with its ids, a key with none included.

## Reader rules

1. **One reading per clause.** A body clause gives one reading, and a clause join gives one per member, held by a list term. A dependent, a hinge's clause, an island and a quote give nested readings in `content` (`src/interpret/read-clauses.test.ts`). A cite whose words fill no slot, so no sentence holds them (bare words with no role letter and asides, `d[onuren alazun]`, or words that are no Ageben, `d[odoze]`), gives none: its quote term keeps them in `fragment`, in order, each as its spelling or, for an aside among them, as the aside's letter and readings, and the cite is not unread; any other words the parser rejects leave the cite unread (`src/interpret/read-loud.test.ts`).
2. **Nesting comes only from the tree.** A frame sits inside another only where the parse tree nests them. A hinge or channel whose content is a `blarl` next sentence takes that reading through the grounds [link](#links), not by moving it (`src/parse/scope.test.ts`).
3. **Frame order.** The scope stage gives each clause-like unit a scope record of its whole-clause frames; the reader copies the record and itself places only a frame that reaches less than a clause. Each pair is one of four kinds by the [pair table](#pair-table): *commutes* (nothing recorded), *fixed by word shape* or *fixed by a rule* (in `order`, citing the section that fixes it), or *unsettled* (in `unordered`). No reader, consumer or host picks an order for an unsettled pair, since settling one is a grammar decision (`src/interpret/read.test.ts`, `src/interpret/equal.test.ts`).
4. **Not stated stays empty.** A missing source, holder or closure is absent from the reading, not defaulted. No test pins this rule.
5. **Pointers, not copies.** Every frame, detail and term keeps its `LexWord`s, so a consumer can show the text, the gloss and the position (`src/interpret/coverage.test.ts`).
6. **Pronouns keep both ends.** A pronoun term holds the resolver's `AnaphorBind` and, when bound, its antecedent's term; the reader binds none itself (`src/interpret/read.test.ts`, `src/interpret/log.test.ts`). A join word on `-r` that a hinge or a relation hosts (`thahum blar`, `hehugom blar`) is no pronoun: it reads as the unspecified member, the list with one unnamed part that it is in a role (`zar`, [joins.md](../grammar/beginner/joins.md#unspecified-member-r-phrase)), and only a content word on `-r` is a resume. A hosted phrase brings no new-member frame, on `-r` as on a noun (`thahum blodozel`). An as-of resume (`henar`) is no term in a role, so its detail hosts its pronoun term, whose antecedent is the snapshot of the pair it resumes, where the pair's own detail hosts its `/b/` (`src/interpret/read.test.ts`). A [share](../grammar/beginner/pronouns.md#share) holds no antecedent: it is the participant's part in the event, so its term holds whose part it is and the event's reading (`share`), and nothing that follows an antecedent reaches the person through it. The matcher fits a share only to a share of the same part of the same event (`src/interpret/match.test.ts`). A role pointer that names a part of what it is bound to, not the bound term itself, holds the value `names` `part`: a pointer whose part no word fills, which the resolver binds to the event's predicate (`zwuzur`, [whoever it was](../grammar/beginner/pronouns.md#whoever-it-was); `dwuher` after a clause with no manner word, [content of the event](../grammar/intermediate/role-parts.md#content-of-the-event)), and a `g` pointer, which is the state of the participant it is bound to. The event pointer `dwuver` names the event itself and holds no such value (`src/interpret/read.test.ts`). A `y` turn pointer (`dwuyer`, *that remark*, [content of the event](../grammar/intermediate/role-parts.md#content-of-the-event)) holds as its antecedent a `clause` term with the reading of the turn it names, filled once every reading is read (`src/interpret/read.test.ts`).
7. **Numbers stay stems.** A number word keeps its stem in the reading, with its value beside it in `values` for comparison (`src/interpret/read-values.test.ts`).
8. **No row is an unknown frame.** A construction with no key in `CLASSES` becomes an `unknown` frame and an `unread` entry (`src/interpret/read-clauses.test.ts`, `src/interpret/sweep.test.ts`).
9. **A short reply is read as its full sentence.** A verbless body that the parser reads as a short reply, or a lone verb that fills a verb blank, is read as the sentence it stands for: the reader rebuilds the clause of the sentence before on the parse tree, its own words put in, and reads that clause as it reads any clause (`replyReader`, `src/interpret/reply-clause.ts`). A statement act word leaves a lone `vul` a reply, written on its turn (`zahelan vowurol. yal vul.`) or on the turn's first sentence (`yal zahelan vowurol. vul.`), since "a reply that opens with any statement word still fills the blank" ([carry](../grammar/intermediate/word-reach.md#past-the-period)); the act stays the reply's own frame. A filler stands where its blank stood, in a dependent or a clause-join member too, and a hook's blank (`el blar`) goes with its hook; a reply of `om` + `bl-` alone goes to the one `om` + `bl-` that clause holds; a word with no blank to fill is put first in the clause, so it covers what the clause holds. The reply's reading has its own objects; `carriedOf` names the parts the sentence before said, which the realizer leaves out of the reply's spelling. A reply whose words the tree has no place for keeps the splice of the earlier reading (`rebuildReplies`, `src/interpret/read-reply.ts`), which copies a part the reply changes so the earlier reading stays as said: a lone `vul` after a claim with no verb, a `/w/` reply that grades a `/th/` word or a host with no `/w/` words in the tree, a citation after a range blank, a reply whose first word would join the earlier sentence's restrictor as its occasion, a reply with a dependent after a clause with one, and any reply after one the splice rebuilt (`src/interpret/read-reply.test.ts`, `src/interpret/solve-replies.test.ts`).

## Links

A carried frame appears on a later reading as a link to the reading that set it, not as a copied frame. A link whose word's meaning the solver acts on carries that word's `values`, as a frame does, so the solver tests no spelling.

## Discourse slots

Some state crosses a period: a later sentence reads what an earlier one set. `DISCOURSE_SLOTS` (`src/parse/discourse-slots.ts`) owns that state, one row per slot, and the code consults the table wherever it reads a slot. The parser's walk ends each slot it holds at the event the slot's cell names through one function, `endSlots` (`src/parse/resolve.ts`), which reads the table's `slotEnd`.

The table is derived. Each slot states its **carry class**, one of the glossary's [four carry values](../grammar/intermediate/word-reach.md#past-the-period) (`SLOTS`): *frame* (`carriedFrame`, `supposition`), *thread* (`topic`, `answer`), *pointer* (`resume`, `rolePointer`, `tag`, `standInBack`, `hookResume`, `asOfResume`, `sentenceBefore`) and *address* (`listener`, `addressees`). One rule, `carryRule`, gives every cell from the class:

- A new value ends every class. A written statement word ends only a *frame*, *next* only a *thread*, and *by the way* both.
- A goodbye ends every class. It ends a *frame* or an *address* at once, and every speaker's; it ends a *thread* or a *pointer* after the goodbye sentence, which still reads it.
- A *frame* or an *address* is kept per speaker; a *thread* or a *pointer* is shared.
- A quote starts with nothing carried. Only a *pointer* or an *address* reaches into your aside.

`SLOT_CITES` keeps the section that states each derived cell, and `SLOT_OVERRIDES` keeps each cell the rule does not give, with its own cite: a goodbye ends the topic, a whole-stem resume, a role pointer and a tag at the goodbye sentence itself; the topic reaches into an aside and the sentence before does not; a new call adds to who *you all* is instead of ending it; and the supposition is shared, by either speaker. The written table is the test's fixture, and the derived table must equal it cell for cell (`src/parse/discourse-slots.test.ts`).

A cell is stated, with the grammar section that states it, or **unstated**. An unstated cell keeps what the code does, which the cell names, until the grammar states it, since the table records the grammar and settles nothing itself. An unstated cell is always an override.

A family row's `carries` and `inShortReply` derive from its traits (`carriesOf`, `shortReplyOf`, `src/grammar/traits.ts`). `layer: ground` with `carry: frame` carries the family's frame in `carriedFrame`, on the family or on the members that state it (the channel in the stance family), cited by the row's `carryCite`; NOTIONAL's traits are the holder's, so its `supposition` slot is an override (`carrySlot`). A `claim` frame carries into a short reply and any other drops; a family the rule does not give states its own value with its cite (`shortReply`): the sake and contrary families carry, and the stance, hinge and bar families drop.

- A sentence after a goodbye reads neither the goodbye nor anything before it, while the goodbye sentence itself still reads the `-rth` stand-ins, hook `-r`, the as-of pairs, the sentence before and the question before it (`src/parse/discourse-slots.test.ts`).
- Nothing inside an aside sets a slot (`src/parse/discourse-slots.test.ts`).

## Boundaries

A nested reading sits behind a boundary. `BOUNDARIES` (`src/parse/boundaries.ts`) says what of the reading around it passes in, and the code consults the table wherever it decides what crosses. Each cell is **passes**, **blocks** or **unstated**, with the section that states it; an unstated cell keeps what the code does, which it names, until the grammar states it.

The table is derived from traits, as the pair table is:

- **Boxes.** Each nested kind is a box of the [glossary's](../grammar/intermediate/word-reach.md#boxes) three kinds (`BOXES`): a clause-join member and an island are `part` of the clause around them, each with the reach a traveler must pass (a member is a `clause`, an island a `span`); a dependent after a stand-in or in a slot, and the `blarl` grounds, are an `argument`; a quote (another speaker's) and an aside (yours) are `speech`.
- **Travelers.** Each column states the reach, layer, owner and carry class of what might pass (`TRAVELERS`): the outer frames reach the `clause` and, at the turn's edge, the `sentence`; the holder is `ground`, owned by the view; a carried frame is `talk`, class `frame`, and its start and end come from inside the box; a binder, a bound tag (by the resolve walk) and a tone mark reach `onward`.
- **The rule** (`boxRule`). Nothing inside a box reaches out. A `part` box lets in what reaches past it, an `onward` traveler by copy into a member's scope record and anything else by nesting. An `argument` box keeps out the outer clause's `clause` and `sentence` reach and lets in the holder's view and `onward` and `talk` travelers, by its own way (nesting, or the grounds link). A `speech` box lets no column in.
- **Cites and overrides.** Each derived cell keeps the section that states it in a cite map (`BOUNDARY_CITES`), so a page sentence stays tied to its cell. A cell the rule does not give, and every unstated cell, is an override with its cite in `BOUNDARY_OVERRIDES`: today the grounds row's five unstated cells.

A cell that passes says how:

| Way | How the outer frame reaches the nested reading |
|-----|------------------------------------------------|
| `copy` | The nested clause's scope record holds the outer frame, ordered against its own frames |
| `nesting` | The nested reading sits inside the outer one, so the frame covers it through the tree ([reader rule](#reader-rules) 2), and nothing is copied |
| `link` | Through a [link](#links), as the grounds link carries a `blarl` sentence into its frame |
| `resolve` | The resolve stage's walk keeps it open across the boundary, as a bound tag's reach |
| `sentence` | The nested reading is a sentence of its own, and the rule for sentences applies to it |

The derived table equals the table written by hand, kept as the test's fixture, cell for cell, and every stated cell holds in the code (`src/parse/boundaries.test.ts`). An aside is self-contained: it inherits nothing from the outer sentence, and nothing in it reaches out.

## Pair table

The pair table has one row per pair of families whose forms can both reach the whole clause. It is `PAIR_ROWS` (`src/parse/scope.ts`), derived from the family profiles and the family rows under `src/grammar/`. The derived rows equal a pinned list: each pair, its kind, its cases and their anchors in order (`src/parse/scope-profiles.test.ts`).

A profile's own fields come from its family row's traits (`deriveFamilyRow`, `src/grammar/traits.ts`): the seat from `reach` (`sentence` is the turn's edge), the order from `order` (`free` commutes), a remark from `layer: remark`, the escape from a holder from `owner: speaker` on a body word, and the question change (`asks`) from `layer: ground`. A member with a `layer: ground` of its own, the channel, backs the whole claim, so it commutes with each remark whose operand it is not and covers the hinge. Each derived field's anchor is the cite written beside the traits (`orderCite`, `layerCite`, `ownerCite`, a member's `caseCites`), and `src/grammar/check.ts` fails a cite that cites no derived field.

The engine's own decisions:

- **Text order is the default row.** A pair that no standing rule orders is fixed by a rule, the earlier frame covering the later, since the grammar gives that order to every such pair ([which covers which](../grammar/beginner/clause.md#which-covers-which)). A pair that a standing rule orders keeps a row of its own.
- **The act word.** It covers every body frame that does not escape `force` by tree nesting (reader rule 2), since it sits on the turn's left edge, outside the body. The code still derives these rows.
- **The seam word.** A holder's seam word covers every frame its holder owns, wherever either sits, since under a holder the rest of the clause is the holder's and the seam word stays the speaker's. So a row of `stance` or `notional` against a family the holder owns starts with a seam case, which holds only for the frame the seam sits on.
- **No pair.** A `polarity` list join (it denies only its items), a `bar` (inside its rank fence), a `quote` (a nested reading) and an `unknown` frame (an `unread` entry) are in no pair.
- **The other reading.** Where a row fixes one order, the other reading is said with another form and gets no row. A scope island cannot carry it, since an island holds one phrase and so cannot hold both a frame and the clause it frames.
- **Families.** `call` is a family apart from `force`, since a call commutes with every frame, the act word included. An `attitude` word is a frame and not a detail, since it stays the speaker's under a holder. `intention`, `ability` and `residue` are families, since each has whole-clause forms that change the claim.
- **A channel commutes with `contrary`.** `uom` and the word right after it are one frame, so a stance elsewhere in the clause takes no order against them.
- **A seam ability sits under every whole-clause frame.** The seam form reaches only its verb (reader rule 2).
- **An `/h/` word with a frame reading of its own is no occasion.** FORMER, RESIDUE and the as-of word end a restrictor's occasion run and keep their frames, since an occasion list holds occasion words alone. FORMER covers a restrictor in either text order.
- **One `polarity` form pairs.** A standalone `/th/` `u` join, with no stance words right before it, is a whole-clause frame. Any other `u` join denies its list alone, so it nests in its term and every whole-clause frame on the clause sits over it.
- **One tone mark pairs.** A free-standing mark at the start of the sentence is a whole-clause frame, and so is one after only the sentence's `/y/` turn words (an act word, a call), since it colors the same body words: `yal ? zazozon vowurol.` reads as `? zazozon vowurol.` ([tone marks](../grammar/intermediate/tone-marks.md#showing-your-tone)). A later mark is a tone on each word it colors, and two such marks commute.
- **A binder reaches later members.** A binder in one clause-join member is in the scope record of every later member, since it reaches to the end of its sentence. A hook's landmark binder after a frame word on the hook nests under that word and does not pair.

## The log

`Log` (`src/interpret/log.ts`) holds readings in order, each turn with its `speaker` and `at`. The same turns give the same log (`src/interpret/log.test.ts`). The log keeps as a reading of its own each utterance the parser splits off at a period: a call, *yes* / *no*, an interjection.

The log's readings, and a question's from `readQuestion`, are [normal readings](#equal-readings), so every tool that reads the log reads one spelling of a claim the pages give two. A log built with `asWritten` keeps them as written; the round trip's one-turn log (`readTurnParsed`, `src/round-trip/corpus.ts`) is one, since the realizer reads the spelling.

| Term | Meaning |
|------|---------|
| `addressees` | Who a turn is for: its own calls, else the speaker's last call since a goodbye, else the other of two speakers |
| turn persons | A turn's `speaker`, `listener` and `we` as opaque ids, from `turnPersons`. `ask` and the solver both take them from it, so both fit the same people |

- A call on the listener root (`yawanx`, [vocatives](../grammar/intermediate/collectives.md#vocatives-y)) names no one. Its party is a listener term, no *you* resolves to it, and it is no call of the turn's own, so the turn keeps the addressees it had (`src/interpret/read.test.ts`, `src/interpret/log.test.ts`).

## Matching

`ask` (`src/interpret/ask.ts`) returns every logged reading, nested ones included, whose claim fits the question's. Each match gives the blanks it binds, its **frame path** (the frames on the matched reading and on every reading that contains it), its unsettled pairs, and the switches it went through. `ask` walks no parse tree, does not decide that a framed claim holds (the [verdict](#the-host) does), and picks no order for an unsettled pair, which travels with the match.

- **A blank's `at`** names its place: `verb`, a role letter, `predicate.<i>`, or a detail path. `blankSites` (`src/interpret/host.ts`) lists the same ids, so a host keys held answers by them.
- **A filter** is a frame on the question that changes what is asked. It passes when the path carries a frame of the same family with equal `values`.
- **Switches.** `widen` and `infer` are off by default, and a host turns them on in `switches`. A match found through one names it in `Match.switches`, and the default verdict does not count it.
- **`widen`** matches a compound in the target on its head, the last root.
- **`infer`** matches a query term to one member of a target *and* list where the claim says who goes with what, and takes a closed *every K* to hold of each K. It infers nothing with a collective verb or under a list frame.

## Standing

`src/interpret/standing.ts` says what a frame path does to the bare claim at its end: its steps, whether an owner commits to the claim (`commitment`), and the default verdict's test (`plain`). A tool that asks whether a reading says its claim holds asks these and keeps no table of its own. Every standing row cites an existing section (`src/interpret/standing.test.ts`). It reads normal readings, so one row takes both spellings of a claim: `ability.verb` takes `oda` on `/w/` before a claim's one quality or role word, as it takes the vowel built in.

## Statement kinds

A **statement kind** (`StatementKind`) is what a reading is as a move, read from the reading's own frames alone. `statementKind` and the rows of `KIND_ROWS` (`src/interpret/kinds.ts`) own the kinds.

## In force

A later reading **withdraws** an earlier move when it is the opposite act, or the same move said again under *no longer*. `inForce` (`src/interpret/in-force.ts`) gives the readings its caller picks that no later reading withdraws, by the rows of `WITHDRAWALS`.

The `riders` option names frames and claim details that ride on a move without changing the act: a restrictor, a condition hinge, a time hinge. They are left out when a move is placed and when two acts are compared, so that an order and a grant end by the act alone.

## Action descriptions

A verb handler's behaviour is described in Ageben, so a tool can read what an act needs and does from readings. `readActions` (`src/interpret/actions.ts`) reads a description file into one `ActionRecord` per verb, by the convention rows of `ACTION_PARTS`; the pilot file is `src/interpret/fixtures/actions-wizard.txt`.

A part the grammar cannot say yet is left out of a description and not invented. A part the convention does not cover comes back in `gaps`, named and not guessed.

## The host

The contract is `Host<E>` in `src/interpret/host.ts`, where `E` is the host's entity; no consumer defines a second one. Every member is optional. Only `refer` is needed, and only for a command with roles, which is `beyond` without it. Every member but `verdict` answers at once.

`run` (`src/interpret/run.ts`) is the loop:

- **Order.** It dispatches a turn's readings one at a time, in order, awaiting each question's verdict before the next reading, so a turn's results do not depend on how long a verdict takes.
- **The log.** A turn is logged whole or not at all (`src/interpret/run.test.ts`).
- **Outcomes.** `parse`, `beyond`, `refused` and `ok` are distinct. *Unknown* on a yes / no question is `ok` with a *can't say* reply. A turn is `refused` when a step is refused and no backup catches it, and the steps already run stay done; every part the loop cannot read is found before anything runs, so a `beyond` turn runs nothing.
- **Pass-through.** A command runs only when every frame on it other than its force is on `PASS_THROUGH` (`src/interpret/host.ts`), since each row there cites the grammar section showing that its frame leaves what the command does unchanged. No host widens the list: it is a const and not a host member, and `accepts` only narrows.
- **Composing.** A command whose frames are on `PASS_THROUGH` or `COMPOSES`, and whose clause join is on `CLAUSE_JOINS`, runs as a tree of steps (`src/interpret/evaluate.ts`). Anything else on it keeps the turn `beyond`, with every part named, and a prohibition composes nothing. No host widens either list. The evaluator calls only `refer`, the yes / no question path and `handler`; it asks a condition exactly as a yes / no question is asked, and it walks no parse tree. A clause-join member's reading holds none of the turn's edge frames, which are on the sentence alone, so a step's `Action` holds the `sentence` it came from, and `refer` is given it: a host reads the act and the calls there, not on the member.
- **Standing orders.** A **standing order** is a command that waits and runs its body each time its trigger comes true (`src/interpret/standing-orders.ts`). An order fires when its trigger turns true and not while it holds, so a lasting state fires it once (`src/interpret/standing-orders.test.ts`).
- **The cap.** A turn has at most `MAX_FIRINGS` firings, a const no host changes. The cap is what guarantees that a turn ends, since an order that makes a new referent each time repeats nothing, and a depth limit does not bound the fan-out under *every*.

With no host `verdict`, the loop's `defaultVerdict` counts a match only when it is **plain**, as `plain(match)` says: [standing](#standing) gives its path no step, it has no unsettled pair, and it went through no switch.

- A fill question gives the plain matches' bound blanks, then the held answers that hold, else *unknown*.
- A yes / no question gives *no* for held state that does not hold with nothing else, *yes* for held state that holds or a plain match, else *unknown*.
- A framed match does not decide by default: counting one is a host's own verdict, which may read the match's standing through `commitment`.

## Writing a host

1. **Choose `E`**, the entity a role refers to. Give `refer` for any command with roles, and `referent` too when `E` is not a string or number, so `ask` can match by it.
2. **Give a `handler` per root** the host acts on, named by concrete sense and not by spelling. It gets the reading, the referred roles and `prohibition`, and returns effects or a `Refusal` with a reason the user sees.
3. **Give `told`** for what a statement does beyond being logged; a refusal keeps the turn out of the log.
4. **Give `holds`** for live state the log does not hold. Key a fill answer by its blank's `at`, from `blankSites`.
5. **Give a `verdict`** only to count framed matches. It picks no order for an unsettled pair.
6. **Give `accepts`** to refuse parts the host cannot act on yet; it cannot make a command run that the loop holds `beyond`.
7. **Set `window`** when the transcript grows long, and `switches` when a match may widen or infer.
8. **Walk no parse tree** for meaning. If a reading lacks what the host needs, the fix is a classification row on a grammar row ([classification table](#classification-table)), not a local walker.

The wizard's engine is a host: `createGameHost` in `src/game/host.ts`.

## Knowledge views

A **knowledge view** is what one party of a conversation has access to in the log, and the evidence that party would mark for each claim (`src/interpret/view.ts`). It changes no reading and no verdict: it selects turns from the whole log and adds evidence to them. A **party** is a log speaker key, which a call's party reaches through `ViewOptions.calledAs`, filled by a host.

Access is `said` (the turn's speaker), `addressed` (its addressees), `heard` (a bystander who overheard, from the host), `saw` (someone who saw what the turn reports, from the host or the text) or `told` (the receiver of a narrated telling, from the text).

`askView` runs `ask` over the whole log and keeps the matches whose turn is in the view, since the question is the asker's about the party and not the party's own. The verdict does not change. Each of these is pinned by `src/interpret/view.test.ts`:

- **Frames are not stripped.** A claim passed on keeps its REPORTED frame, with its source, in the receiver's view.
- **Stated belief stays apart.** What the text says someone believes is a claim in the log like any other; the view supplies it beside what that holder's view answers, and decides nothing.
- **No belief.** The view says who had access to a claim, not that they believe it, since what is not stated stays empty.
- **Pronouns keep the log's binding.** A match that resumes a term from a turn the party does not have stays, marked `unseen` with that turn, since the binding is the text's and the mark keeps the match from overstating what the party knows.
- **A telling counts when it is plain.** A telling gives access only when `plain(match)` holds for it, so a telling that is denied, hedged, held by someone, asked, commanded or conditional gives none.
- **No receiver, no `told`.** A telling with no receiver gives the teller's `said` alone, and a verb with no action entry gives no access.

`told` access comes from the text for a closed list of shapes alone. The view reads their verbs and receiving roles from `ViewOptions.actions`, the [action descriptions](#action-descriptions), and not from a list of roots: stories are mostly narrated, and a list with a grammar section behind each row keeps the view from guessing.

| Term | Meaning |
|------|---------|
| **telling verb** | An action record whose *gives* makes the receiver hear the doer |
| **seeing verb** | An action record whose *gives* makes the doer have seen the content |
| **content** | The role that the record's calls fill with a clause; a telling takes a quote there too |
| **entries** | The receiver's entry is `told`; the teller and a REPORTED source get `said`, and the seer `saw`. Each carries the one content reading |

`spellView` (`src/interpret/view-spell.ts`) spells a view match as an Ageben line under the party's own evidence, or declines with its reason. A channel it adds takes the ending for unsure strength, because the log does not say how strong the party's evidence is. A match whose entry carries a nested content reading declines as `nested`.

## Parse or reading

A tool that needs what a sentence says reads readings; a tool that needs how it is written reads the parse. Word order, spelling, brackets, construction ids and morph glosses are form. Roles, frames, what covers what, and what a pronoun or carried frame points to are meaning.

**No tool walks the parse tree or the resolve records for meaning.** When a reading lacks something a tool needs, the fix is a classification row on a grammar row ([classification table](#classification-table)) or a change to the reader, not a local walker.

### Equal readings

**An equivalence is stated in one place: the normal pass.** `normalize` (`src/interpret/normalize.ts`) rewrites each construction a reading holds into the one the pages say makes the same claim, each rewrite citing its grammar sentence, so a new equivalence written there holds at once in the solver, matching, standing and equal readings. They all read its output: the log's reads normalize each reading ([the log](#the-log)), and `translate()`, the solver's question paths and `sameReadings` normalize what they are given. The pass copies and never changes its input, and a normal reading passes through. The realizer and the round trip read the reading as written. Its rewrites, each pinned by `src/interpret/normalize.test.ts`:

- **Can on one adjective as the vowel built in:** `oda` on `/w/` before the plain word (`wodaxam guzemem`) is *can* built into the adjective or role word (`guzemexam`, `gwuzaruyoxam`), which takes "the same `x`, vowel, and ending" ([ability fallback](../grammar/beginner/can-and-cant.md#ability-fallback)): the detail is the plain adjective's, its one ability frame the built vowel's. Its words stay as written, so a tool that spells or compares the word reads its plain word (`plainWords`, `src/interpret/match.ts`).
- **Can on a claim's one quality as in the verb:** a verbless claim whose one predicate is a plain quality with *can* on it (`zazozon gozuyexal.`, `zazozon wodaxal gozuyel.`) is the verb with the vowel (`zazozon vozuyexal.`): "As a quality, the same word goes on `/ɡ/`" ([can](../grammar/beginner/can-and-cant.md#can-xa)). The plain words still differ (`zazozon gozuyel.`, `zazozon vozuyel.`), and a role word has no verb form. The realizer writes such a claim as the verb form, which the ability row prefers (`qualityCan`, `src/realize/meaning.ts`).
- **The closed *iff* hinges as `thewum`:** `thohel` and `thebel` "make the same claim as `thewum`" ([closed hinges](../grammar/intermediate/because-and-iff.md#closed-hinges)), on `/th/`, on a noun's `/ɡ/` word and as a `/ɡ/` predicate (`zerulal gohel blugalal.` is `zerulal gewum blugalal.`).
- **A closed `gal` after a row of adjectives** is the row's own adjectives: it "makes the same claim as the bare row" ([unspecified member](../grammar/beginner/joins.md#unspecified-member-r-phrase)).

`sameReadings` (`src/interpret/equal.ts`) says whether two texts say the same thing: `same`, `different` or `unsettled`. It compares canonical forms of their normal readings built on the realizer's [meaning view](realizer.md#meaning-view), so the comparison and the realizer share one definition of meaning, and two texts compare by what the view keeps and not by their spelling. Its canonical form turns no construction into another; it keeps only the comparisons that ignore order and those of form and reference below.

The rules, each pinned by `src/interpret/equal.test.ts`:

- **Form dropped:** no word, position, construction id or anchor is compared.
- **Numbers by value, not writing.** A numeric prefix's count compares by its value as a free count does, so the bodies `+3e3` and `+3,000` name "the same part count its plain digits give" ([part count with an exponent](../grammar/advanced/numeric-derivation.md#part-count-with-exponent)). A bare magnitude (`+e3`) and a zero count with an exponent (`+0e-1`, [measured as zero](../grammar/advanced/numeric-derivation.md#zero-exponent-derivation)) keep their writing, and a prefixed word still differs from one with another marker or root.
- **A join word by the values it is read with.**
- **Roles by letter,** not by text order.
- **Details and links as multisets;** opening hooks keep text order.
- **A pairing by its lists.**
- **A tie's names as a multiset.**
- **Range ends** as a multiset, for the series where either order names the same members.
- **Frames with their order:** frames as a multiset, each `order` entry as (over, under, kind).
- **First mentions commute:** an `order` entry between two new members that first-mention nouns bring in (a noun or an and-list of them) is left out, since moving them keeps the meaning (`zodozel dogozel vayebel.` and `dogozel zodozel vayebel.`, [direct object](../grammar/beginner/clause.md#direct-object-d)); a join that stands for its member (`zal godozel`, *no dog*), an *every* phrase or a stance word keeps its own entries with each. An unspecified member on `a`, *something* (`zar`, `blar`), counts as such a first mention, since "the join then stands for one member of its list that you aren't naming" ([unspecified member](../grammar/beginner/joins.md#unspecified-member-r-phrase)), so `al blar zodozel vezuvel.` and `zodozel vezuvel al blar.` are equal; `zer` *anything*, `zor` and `zur` keep their entries.
- **A carried frame** compares as one of the reading's own frames.
- **A carried act** compares as the act itself: the act a linker or topic carries to its sentence (the force frame's `carried`) is that sentence's own, since the new sentence "keeps that move's speech act" ([continue](../grammar/beginner/speech-moves.md#continue-x)), so `yal zodozel vowurol. xezem zogozel veruvol.` and `zodozel vowurol. xezem zogozel veruvol.` are equal.
- **Unsettled pairs:** an `unordered` pair in different text order gives `unsettled`.
- **The omitted act word:** a sentence with no `force` frame takes the statement act. This is a comparison rule; the reader still leaves the frame out (reader rule 4).
- **Pronouns by referent.** A pointer that names a part of what it is bound to (`names` `part`, reader rule 6) keeps that part in its referent, so the unsaid doer of an event, the one it happened to and the event are three referents: "`zwudur` is *whatever it happened to*, when no sentence said what" ([whoever it was](../grammar/beginner/pronouns.md#whoever-it-was)), and "`dwuher` is the event's own manner" ([content of the event](../grammar/intermediate/role-parts.md#content-of-the-event)). A new one on `-l` compares as the noun it copies, whatever its reach vowel: "so on `-l` the reach vowel changes nothing" ([reach](../grammar/intermediate/role-parts.md#reach)).
- **Unread constructions** by construction, key, reason and word.
- **Nested readings** recursively, in place.

## How to change it

- A new construction's grammar row states its classification key ([classification table](#classification-table)).
- `npm run sweep -- --diff` after an edit to the reader shows which readings moved since the fork from `main`, or since `--base REF` (`--base HEAD`: the uncommitted edits); it needs no save first.
- A new host follows [writing a host](#writing-a-host).
