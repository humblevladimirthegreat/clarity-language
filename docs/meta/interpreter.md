# Interpreter

<!-- retie: skip -->

The interpreter turns a parse into **readings**, one per clause, so that tools can compare, show or check what a text says without walking the parse tree for meaning. The reader copies what the parse tree and the resolve stage already say; it never re-derives a reading. What a construction means is stated by the grammar pages under [`docs/grammar/`](../grammar/introduction.md) and by the grammar rows.

The parser side is in [parser pipeline](parser-pipeline.md), questions that take more than one step in [solver](solver.md), the view the realizer reads in [realizer](realizer.md#meaning-view), and the host contract and knowledge views in [interpreter hosts](interpreter-hosts.md).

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

1. **One reading per clause.** A body clause gives one reading, and a clause join gives one per member, held by a list term. A dependent, a hinge's clause, an island and a quote give nested readings in `content` (`src/interpret/read-clauses.test.ts`). A cite whose words fill no slot (bare words with no role letter and asides, `d[onuren alazun]`, or words that are no Ageben, `d[odoze]`), gives none and is not unread: its quote term keeps them in `fragment`, in order, each as its spelling or, for an aside, as its letter and readings; any other words the parser rejects leave the cite unread (`src/interpret/read-loud.test.ts`).
2. **Frames nest only where the parse tree nests them.** A hinge or channel whose content is a `blarl` next sentence takes that reading through the grounds [link](#links), not by moving it (`src/parse/scope.test.ts`). So does a stand-in or a speech-act verb right before a period, through its `standIn` link (`restSentence`, `src/interpret/read-clauses.test.ts`).
3. **Frame order.** The scope stage gives each clause-like unit a scope record of its whole-clause frames; the reader copies it and itself places only a frame that reaches less than a clause. Each pair is one of four kinds by the [pair table](#pair-table): *commutes* (nothing recorded), *fixed by word shape* or *fixed by a rule* (in `order`, citing the section that fixes it), or *unsettled* (in `unordered`). No reader, consumer or host picks an order for an unsettled pair, since settling one is a grammar decision (`src/interpret/read.test.ts`, `src/interpret/equal.test.ts`).
4. **Not stated stays empty.** A missing source, holder or closure is absent, not defaulted. No test pins this rule. The one unsaid subject a page fills is an instruction's to the one told (`dorl vehohel`, [stand-in vowels](../grammar/intermediate/stand-in-vowels.md#stand-in)): `Claim.told` points to the outer sentence's `/b/` (`toldSubjects`, `src/interpret/read-told.ts`), beside the claim and not in its roles, since no word says it (`src/interpret/read-told.test.ts`).
5. **Pointers, not copies.** Every frame, detail and term keeps its `LexWord`s, so a consumer can show text, gloss and position (`src/interpret/coverage.test.ts`).
6. **Pronouns keep both ends.** A pronoun term holds the resolver's `AnaphorBind` and, when bound, its antecedent's term; the reader binds none itself (`src/interpret/log.test.ts`). A join word on `-r` that a hinge or a relation hosts (`thahum blar`) is no pronoun: it reads as the [unspecified member](../grammar/beginner/joins.md#unspecified-member-r-phrase) (`zar`), and only a content word on `-r` is a resume. A hosted phrase brings no new-member frame, on `-r` as on a noun (`thahum blodozel`). An as-of resume (`henar`) is no term in a role, so its detail hosts its pronoun term, whose antecedent is the snapshot of the pair it resumes, where the pair's own detail hosts its `/b/`. A [share](../grammar/beginner/pronouns.md#share), a pointer's or a [tag's](../grammar/intermediate/tag-pronouns.md#naming-with-a-tag), holds no antecedent, so nothing reaches the person through it: its term holds whose part it is and the event's reading (`share`). The matcher fits a share only to a share of the same part of the same event (`src/interpret/match.test.ts`): in a log one reading, which a question's pointer reaches too, and between two texts a claim that fits. A role pointer bound to a part of its term holds `names` `part`: a pointer whose part no word fills, which the resolver binds to the event's predicate (`zwuzur`, [whoever it was](../grammar/beginner/pronouns.md#whoever-it-was); `dwuher` after a clause with no manner word, [content of the event](../grammar/intermediate/role-parts.md#content-of-the-event)), and a `g` pointer, which is the state of the participant it is bound to. Such a pointer also holds its event's reading (`event`) and ends a chain of antecedents (`throughAntecedent` stops there), and the matcher fits it as it does a share (`eventPart`, `src/interpret/steps.ts`). The event pointer `dwuver` names the event, with no such value. A `y` turn pointer (`dwuyer`, *that remark*, same section) has as antecedent a `clause` term with the reading of the turn it names, filled once all are read (`src/interpret/read.test.ts`).
7. **Numbers stay stems,** each with its value beside it in `values` for comparison (`src/interpret/read-values.test.ts`).
8. **No row is an unknown frame.** A construction with no key in `CLASSES` becomes an `unknown` frame and an `unread` entry (`src/interpret/read-clauses.test.ts`, `src/interpret/sweep.test.ts`).
9. **A short reply is read as its full sentence.** For a verbless body the parser reads as a short reply, or a lone verb filling a verb blank, the reader rebuilds the sentence before's clause on the parse tree with the reply's words put in and reads that (`replyReader`, `src/interpret/reply-clause.ts`). A statement act word leaves a lone `vul` a reply, written on its turn (`zahelan vowurol. yal vul.`) or on the turn's first sentence (`yal zahelan vowurol. vul.`) ([carry](../grammar/intermediate/word-reach.md#past-the-period)); the act stays the reply's own frame. A filler stands where its blank stood, in a dependent or a clause-join member too, and a hook's blank (`el blar`) goes with its hook; a reply of `om` + `bl-` alone goes to the one `om` + `bl-` that clause holds; a word with no blank to fill is put first in the clause, so it covers what the clause holds. The reply's reading has its own objects; its record (`carriedOf`, `src/interpret/reply-record.ts`) names the parts the sentence before said, and keeps what the reply said: its reading as said, which the realizer writes, and each unit's words with the words they filled, replaced or were added to. A reply whose words the tree has no place for keeps the splice of the earlier reading (`rebuildReplies`, `src/interpret/read-reply.ts`), which writes the same record and copies a part the reply changes so the earlier reading stays as said: a lone `vul` after a claim with no verb, a `/w/` reply that grades a `/th/` word or a host with no `/w/` words in the tree, a citation after a range blank, a reply whose first word would join the earlier sentence's restrictor as its occasion, a reply with a dependent after a clause with one, and any reply after one the splice rebuilt or after one its own *no* turned over (`src/interpret/read-reply.test.ts`, `src/interpret/solve-replies.test.ts`). A reply of `/th/` words alone after its speaker's own *no* (`yuol tholezem.`, or `yuol.` and then `tholezem.`) is read denied, with a denial that has no join word, as `xun`'s has none (`underNo`, `src/interpret/read-reply.ts`); after a denied sentence it is read without the denial. Its frames cover the denial, which covers what the clause carries. `thelom` *not yet* stays about the sentence as it was, and so does such a reply where no one verb or predicate takes the denial: after a question with a blank, a clause join, or a denied list.
10. **A word that grades a frame word is a detail of that frame,** whichever frame it is: a `/w/` degree word or a `w(…)` aside right before a stance word, a hinge or a restrictor (`frameDetails`, `src/interpret/read-degree.test.ts`). A word that takes something back, such as `waburom` *sort of*, is kept the same way, so a caller that acts on a frame asks `hedgedFrames` (`src/interpret/value.ts`) first. The [solver](solver.md#marks) has a row for some of these; the other engines refuse the frame.

## Every word is accounted for
<a id="every-word"></a>

No word of an accepted text may vanish with nothing to show it. Three comparisons hold each step, from the text to the readings, on every text and not only on the doc examples. All three find a word by its shape (`wordsInTree`, `src/parse/tree-words.ts`), so a field a new construction adds needs no entry in a list.

- **The text and the tree.** `parseSentenceTokens` throws, naming the word, when the tree lacks a word token of a sentence the grammar accepted (`accountTokens`). The builder lost it, so the error is a bug to fix in `src/parse/sentence-build.ts` and never a rejection of the text (`src/parse/tree-words.test.ts`).
- **The tree and the shared walk.** `visitResult` (`src/parse/ast-walk.ts`) visits every word of the tree, so an engine built on the walk meets them all (`src/parse/tree-words.test.ts`, `src/interpret/sweep.test.ts`).
- **The tree and the readings.** `readParse` ends with `coverage` (`src/interpret/coverage.ts`) and gives each word with no place an `unread` entry on its sentence, with the reason `dropped`: no code of the reader met the word. A word placed twice gets one with the reason `doubled`: two parts of the reader each read it as theirs, so a consumer could count it twice. The other reasons name a state the reader knows it can't place. A consumer that refuses an unread reading refuses these too. The entry is no place for the word, so `coverage` still counts it as missing or doubled, and the ratchet over the doc examples (`src/interpret/coverage-ratchet.json`) stays at zero (`src/interpret/coverage.test.ts`).

To clear a `dropped` word, give it a place in the reader: a frame, a detail, a term or a link. Never exempt it. To clear a `doubled` one, find which of its two places the grammar gives it, and take out the other; the header of `coverage.ts` says which places count as one. When no grammar page says what the word means where it stands, that is a decision for the page first.

### Every part of a unit has a reader
<a id="every-part"></a>

The parser keeps what stands on a word as fields of its unit (`Hosted`, `AdjectivePackage`, `HUnit` and the others of `src/parse/types.ts`), and one unit stands in several places: an `/h/` word in the clause, after a join, as a bar. Each place reads its unit with `readParts` (`src/interpret/read-parts.ts`), whose table names every field of the type. A field added to a unit fails the type check in each place until that place names it, in one of three ways:

- **A reader of its own:** the function that turns the part into a detail, a frame, a term or a link.
- **`readBy("…")`:** other code of this place reads it, and the string says which. `coverage` still reports the part when nothing did.
- **`noMeaning(here)`:** no page gives the part a meaning there. Each of its words gets an `unread` entry of reason `noRow`, so a consumer refuses the sentence rather than answer another one.

## Links

A carried frame appears on a later reading as a link to the reading that set it, not as a copied frame. A link whose word's meaning the solver acts on carries that word's `values`, as a frame does, so the solver tests no spelling. A `/w/` word before a hook that is a link (`wal ar`) is a detail or a frame of the link (`gradeLink`, `src/interpret/read-units.ts`); no page says what the graded hook claims, so no row of the solver takes the word, and the reading is left out of the program (`linkGrades`, `src/interpret/translate-steps.ts`).

## Discourse slots

Some state crosses a period: a later sentence reads what an earlier one set. `DISCOURSE_SLOTS` (`src/parse/discourse-slots.ts`) owns that state, one row per slot, and the code consults the table wherever it reads a slot. The parser's walk ends each slot it holds at the event the slot's cell names through one function, `endSlots` (`src/parse/resolve.ts`), which reads the table's `slotEnd`.

The table is derived. Each slot states its **carry class**, one of the glossary's [four carry values](../grammar/intermediate/word-reach.md#past-the-period) (`SLOTS`): *frame* (`carriedFrame`, `supposition`), *thread* (`topic`, `answer`), *pointer* (`resume`, `rolePointer`, `tag`, `standInBack`, `hookResume`, `asOfResume`, `sentenceBefore`) and *address* (`listener`, `addressees`). One rule, `carryRule`, gives every cell from the class:

- A new value ends every class. A written statement word ends only a *frame*, *next* only a *thread*, and *by the way* both.
- A goodbye ends every class. It ends a *frame* or an *address* at once, and every speaker's; it ends a *thread* or a *pointer* after the goodbye sentence, which still reads it.
- A *frame* or an *address* is kept per speaker; a *thread* or a *pointer* is shared.
- A quote starts with nothing carried. Only a *pointer* or an *address* reaches into your aside.

`SLOT_CITES` keeps the section that states each derived cell, and `SLOT_OVERRIDES` keeps each cell the rule does not give, with its own cite: a goodbye ends the topic, a whole-stem resume, a role pointer and a tag at the goodbye sentence itself; the topic reaches into an aside and the sentence before does not; a new call adds to who *you all* is instead of ending it; and the supposition is shared, by either speaker. The written table is the test's fixture, and the derived table must equal it cell for cell (`src/parse/discourse-slots.test.ts`).

A cell is stated, with the grammar section that states it, or **unstated**. An unstated cell keeps what the code does, which the cell names, until the grammar states it, since the table records the grammar and settles nothing itself. An unstated cell is always an override.

A family row's `carries` and `inShortReply` derive from its traits (`carriesOf`, `shortReplyOf`, `src/grammar/traits.ts`). `layer: ground` with `carry: frame` carries the family's frame in `carriedFrame`, on the family or on the members that state it (the channel in the stance family), cited by the row's `carryCite`; NOTIONAL's traits are the holder's, so its `supposition` slot is an override (`carrySlot`). A `claim` frame carries into a short reply and any other drops; a family the rule does not give states its own value with its cite (`shortReply`): the sake and contrary families carry, and the stance, hinge and bar families drop. A member states `carriedUnder` with its cite where a reply carries its `/th/` word from one act, though the form drops: the prescription from a question, which asks about it (`askedShoulds`, `src/interpret/read-reply.ts`).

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

A profile's own fields come from its family row's traits (`deriveFamilyRow`, `src/grammar/traits.ts`): the seat from `reach` (`sentence` is the turn's edge), the order from `order` (`free` commutes), a remark from `layer: remark`, the escape from a holder from `owner: speaker` on a body word, and the question change (`asks`) from `layer: ground`. A member with a `layer: ground` of its own, the channel, backs the whole claim, so it commutes with each remark whose operand it is not and covers the hinge. A member with a `layer: claim` of its own in a family of remarks, the [prescription](../grammar/beginner/ought-for-a-sake.md#sake-force), is under the act word and keeps text order beside another remark (`claimCases`), except under the act its `remarkUnder` names, where `pairMember` gives the pair table no tag for it. A member that no key or overlay tells from its family states the words that are it, as a slot (`word`): the prescription, the feeling word, the attitudes about something still open. The scope stage tries the slot when it builds a frame and writes the member's tag on it (`wordMember`, `src/parse/scope-profiles.ts`), and every reader takes the member from the tag. In a reading the tag is `Frame.wordMember`, which nothing shows and no comparison reads, since the word's own values say it already. Each derived field's anchor is the cite written beside the traits (`orderCite`, `layerCite`, `ownerCite`, a member's `caseCites`), and `src/grammar/check.ts` fails a cite that cites no derived field.

The engine's own decisions:

- **Text order is the default row.** A pair that no standing rule orders is fixed by a rule, the earlier frame covering the later, since the grammar gives that order to every such pair ([which covers which](../grammar/beginner/clause.md#which-covers-which)). A pair that a standing rule orders keeps a row of its own.
- **The act word.** It covers every body frame that does not escape `force` by tree nesting (reader rule 2), since it sits on the turn's left edge, outside the body. The code still derives these rows.
- **The seam word.** A holder's seam word covers every frame its holder owns, wherever either sits, since under a holder the rest of the clause is the holder's and the seam word stays the speaker's. So a row of `stance` or `notional` against a family the holder owns starts with a seam case, which holds only for the frame the seam sits on.
- **No pair.** A `polarity` list join (it denies only its items), a `bar` (inside its rank fence), a `quote` (a nested reading) and an `unknown` frame (an `unread` entry) are in no pair.
- **The other reading.** Where a row fixes one order, the other reading is said with another form and gets no row. A scope island cannot carry it, since an island holds one phrase and so cannot hold both a frame and the clause it frames.
- **Families.** `call` is a family apart from `force`, since a call commutes with every frame, the act word included. An `attitude` word is a frame and not a detail, since it stays the speaker's under a holder. `intention`, `ability` and `residue` are families, since each has whole-clause forms that change the claim.
- **A channel commutes with `contrary`.** `uom` and the word right after it are one frame, so a stance elsewhere in the clause takes no order against them.
- **A seam ability sits under every whole-clause frame.** The seam form reaches only its verb (reader rule 2).
- **An `/h/` word with a frame reading of its own is no occasion.** FORMER, RESIDUE and the as-of word end a restrictor's occasion run and keep their frames, since an occasion list holds occasion words alone. FORMER covers a restrictor in either text order. A restrictor whose hook points back hosts the landmark pronoun of the latest time landmark.
- **One `polarity` form pairs.** A standalone `/th/` `u` join, with no stance words right before it, is a whole-clause frame. Any other `u` join denies its list alone, so it nests in its term and every whole-clause frame on the clause sits over it.
- **One tone mark pairs.** A free-standing mark at the start of the sentence is a whole-clause frame, and so is one after only the sentence's `/y/` turn words (an act word, a call), since it colors the same body words: `yal ? zazozon vowurol.` reads as `? zazozon vowurol.` ([tone marks](../grammar/intermediate/tone-marks.md#showing-your-tone)). A later mark is a tone on each word it colors, and two such marks commute.
- **A binder reaches later members.** A binder in one clause-join member is in the scope record of every later member, since it reaches to the end of its sentence. In a later member it does what it does in its own only where a word there points at one of its members; where none does, the clause stands as if the binder were not there (`ownStep`, `standing.ts`). A hook's landmark binder after a frame word on the hook nests under that word and does not pair.

## The log

`Log` (`src/interpret/log.ts`) holds readings in order, each turn with its `speaker` and `at`. The same turns give the same log (`src/interpret/log.test.ts`). The log keeps as a reading of its own each utterance the parser splits off at a period: a call, *yes* / *no*, an interjection.

The log's readings, and a question's from `readQuestion`, are [normal readings](#equal-readings), so every tool that reads the log reads one spelling of a claim the pages give two. A log built with `asWritten` keeps them as written; the round trip's one-turn log (`readTurnParsed`, `src/round-trip/corpus.ts`) is one, since the realizer reads the spelling.

| Term | Meaning |
|------|---------|
| `addressees` | Who a turn is for: its own calls, else the speaker's last call since a goodbye, else the other of two speakers |
| turn persons | A turn's `speaker`, `listener` and `we` as opaque ids, from `turnPersons`. `ask` and the solver both take them from it, so both fit the same people |

- A call on the listener root (`yawanx`, [vocatives](../grammar/intermediate/collectives.md#vocatives-y)) names no one. Its party is a listener term, no *you* resolves to it, and it is no call of the turn's own, so the turn keeps the addressees it had (`src/interpret/read.test.ts`, `src/interpret/log.test.ts`).
- A *you* that a short reply carries is whoever it was in the sentence that said it: its `listener` link resolves there (`src/interpret/read-reply.test.ts`).

## Matching

`ask` (`src/interpret/ask.ts`) returns every logged reading, nested ones included, whose claim fits the question's. Each match gives the blanks it binds, its **frame path** (the frames on the matched reading and on every reading that contains it), its unsettled pairs, and the switches it went through. `ask` walks no parse tree, does not decide that a framed claim holds (the [verdict](interpreter-hosts.md#the-host) does), and picks no order for an unsettled pair, which travels with the match.

- **A blank's `at`** names its place: `verb`, a role letter, `predicate.<i>`, or a detail path. `blankSites` (`src/interpret/host.ts`) lists the same ids, so a host keys held answers by them.
- **A blank's own words limit what it binds.** It binds a term whose details hold the blank's, compared as any query term's are: `yel zar gubulel vowurol.` (*which black one walks?*) fits `zodozel gubulel vowurol.` and not `zalazun vowurol.` In a question with no verb and no predicate, the blank's last adjective also fits the predicate of a claim with no verb, so `yel zar gubulel.` finds `zalazun gubulel.`, and `zahelan gubulel gul.` with its denial on the path. A list fits when its SHARED words or all its members hold the details. A plain count (`zar grazal`) and a rank blank's scale (`zor gugowul`) shape the question and are not compared (`shapesQuestion`), unless they are all it asks. One claim must say everything: a caller that joins claims, as the solver's fill job does, sets `joins`, and the match names what the claim leaves out in `Binding.unsaid`.
- **One shared act** (`-x` on the verb, [collectives](../grammar/intermediate/collectives.md#verbs-v)) fits only a claim that says so: *do they sing together?* is not answered by *they sing*. The other way round it fits. A noun's `-x` is compared only when a caller sets `groups`, as the solver does.
- **An exact form says its looser twin** (`src/interpret/looser.ts`): a hook on `-l` its `-m` (`el` *at* and `em` *near*), the hook of a range and a number the same way (*three* and *about three*), never the other way round. The bound of a hooked join follows it only where the join is no pick or ranking, and the solver writes the same for a bounded *everyone* (`looserSection`) and a noun's count (`looserCounts`).
- **Existence at a place** says what the claim with no verb says, so a query for *exists at the house* (`vuzuvem al blohahal`) asks no verb, and fits *is at the house* and *walks at the house* (`withoutPresence`, `src/interpret/match.ts`). *Exists* with no place keeps its verb.
- **A filter** is a frame on the question that changes what is asked. It passes when the path carries a frame of the same family with equal `values`.
- **Switches.** `widen`, `generalize` and `infer` are off by default, and a caller turns them on in `switches`. A match found through one names it in `Match.switches`, and the default verdict does not count it.
- **`widen`** matches a compound in the target on its head, the last root.
- **`generalize`** matches a compound in the query on its head, so a question about a textbook finds what is said of a book. That need not hold of a textbook, so use it to find [candidates](knowledge-store.md#candidates) and never to answer. One pair of terms never goes through both switches: a textbook does not find a dictionary.
- **`infer`** matches a query term to one member of a target *and* list where the claim says who goes with what, and takes a closed *every K* to hold of each K. It infers nothing with a collective verb or under a list frame. It also fits a number the query compares against a value to a stated value that meets it: a [ray](../grammar/advanced/open-ranges.md#rays) or a [range of numbers](../grammar/intermediate/ranges.md#number-ranges) on the query's number (*more than 5 meters*, *at most 5*, *3 to 5*) fits the target's exact `-l` number on the same unit or counted noun, of the same kind, when the value lies in it, each end and hook read as the solver's `inRange` reads them (`meetsRange`, `src/interpret/match.ts`). An *about* number, a [vague amount](../grammar/intermediate/vague-amounts.md#vague-amounts) and a digitless one state no value, so none of them fits, and a rank or a percent never meets a plain amount.

## Standing

`src/interpret/standing.ts` says what a frame path does to the bare claim at its end: its steps, whether an owner commits to the claim (`commitment`), and the default verdict's test (`plain`). A tool that asks whether a reading says its claim holds asks these and keeps no table of its own. Every standing row cites an existing section (`src/interpret/standing.test.ts`).

**The content of a telling** is the clause after a verb in `-rn` (`varn`, `vuorn`), after a stand-in in a role (`darl`, `zarl`), or past a period from either. The rows of `CONTENT` say whose it is and how it is put forward:

- **The speaker's own** only when `zuwen` makes the act and nothing holds the act back: claimed after `varn` and `vaorn`, denied after `vuorn`, and unclaimed after the other six verbs ([verbs that name a speech act](../grammar/advanced/stand-in-roles.md#speech-act-verbs)). Inside a quote, `zuwen` is the quoted person.
- **Whoever the verb in `-rn` reports**, as `told`: that party holds or denies it. With no subject, and after a noun in `-rn` (`darn`), the step names no one.
- **The content of someone's act** after any other verb or description, as `act`: the step names the subject and the verb. Whether the doer holds the content hangs on the verb (*sees*, *fears*), which no page states, so `commitment` answers for no `act` owner.

**A hinge's or a channel's clause past a period** (`thohem blarl. zodozel vodozel.`) stands as it would in the hinge's own sentence: supposed after *if*, claimed after *because* (`src/interpret/standing.test.ts`).

**A clause of a clause join** stands as the join says ([clause joins](../grammar/beginner/joins.md#clause-joins)), by the `join` rows of `CONTENT`: claimed in an *and*, a sequence or an order (`xal`, `xan`, `xaol`, `xuon`), `possible` in a choice (`xel`, `xen`, `xael`), `denied` after *neither* (`xul`), and `scoped` in a rank (`xol`, `xoel`, `xuol`). A group takes the outer join's step, then its own; a group that `xul` denies as a whole is `unsaid`, since *not both* does not say which clause fails.

**A quote's words** are `told` by no one named. The clause's subject said them only when its verb is one of saying (`vezuyol`, not `vayebel`), and the path standing reads does not say which verbs are; a host's action descriptions do ([knowledge views](interpreter-hosts.md#knowledge-views)).

**An act called for** is no claim that it happens: `calledFor` says whether a path calls for the act or against it. An *ought* sake on a command is the speaker's own remark ([whose stake](../grammar/intermediate/for-a-sake.md#whose-stake)), so the command still calls for its act. **A reply to a whole sentence** (`yaol`, `zuwen vuorn darth`) makes no claim of its own: `replyTo` gives the sentence and whether the reply holds it or says no to it, by the same rows of `CONTENT`. A soft or provisional *yes* (`yaom`, `yaor`) gives neither.

The telling's own steps come before its content's, so a telling that is only wanted, asked or supposed passes nothing on. A content that `vuorn` denies as a whole says nothing of its parts: *I deny that every cat walks* denies no one cat's walking.

It reads normal readings, so one row takes both spellings of a claim: `ability.verb` takes `oda` on `/w/` before a claim's one quality or role word, as it takes the vowel built in.

## Statement kinds

A **statement kind** (`StatementKind`) is what a reading is as a move, read from the reading's own frames alone. `statementKind` and the rows of `KIND_ROWS` (`src/interpret/kinds.ts`) own the kinds.

## In force

A later reading **withdraws** an earlier move when it is the opposite act, or the same move said again under *no longer*. `inForce` (`src/interpret/in-force.ts`) gives the readings its caller picks that no later reading withdraws, by the rows of `WITHDRAWALS`. A turn marked `plan` is a [stored plan](knowledge-store.md#types): it is never in force, and it withdraws nothing.

Of two act words, the first is the move. The second only says how it sounds, so whether it is there, and which one it is, changes nothing in what is withdrawn ([two act words](../grammar/intermediate/more-turn-words.md#stacked-acts)): `yul yal vohel dohel.` withdraws `yol vohel dohel.` A first word that asks or states (`yel yol`, `yal yul`) commands nothing, so such a turn withdraws nothing.

The `riders` option names frames and claim details that ride on a move without changing the act: a restrictor, a condition hinge, a time hinge. They are left out when a move is placed and when two acts are compared, so that an order and a grant end by the act alone.

A say word before an *if* is about the whole thought ([say words](../grammar/intermediate/permission-consent.md#say-words)), so there the condition counts as part of the act: only a later say with the same condition withdraws it.

## Action descriptions

A verb handler's behaviour is described in Ageben, so a tool can read what an act needs and does from readings. `readActions` (`src/interpret/actions.ts`) reads a description file into one `ActionRecord` per verb, by the convention rows of `ACTION_PARTS`. The wizard's verbs are described in `src/interpret/fixtures/actions-wizard.txt`, and each handler is tested against its record ([verb descriptions](wizard-game.md#descriptions)).

A record goes by the one verb of its calls, so a call with no verb is a gap. A yields line may have another verb, or none, with its blank in a role or in the place: *where is O?* (`yel zwol el blar.`) is what pointing at O tells. A tag on that line stands for the call's role with the same tag.

A **case** narrows a need or a result: an *if* on a need (*if O is hidden, A finds O only if A knows O*), or a further *if* on a result's act (*if A makes O, that makes O be in E, if A is in E*). It is one clause, or several joined by *and*, and the need or result holds it as `when`. A tag there that the act does not have stands for each thing that the case fits, which `waysOf` finds. A result's case is about how things are before the act.

A **`how` line** says one way to do the task: a result, as on a gives line, whose cause is the steps that bring it about. The record's `hows` holds each one's result and steps.

- **The steps** are one act, or acts joined as the [evaluator](interpreter-hosts.md#the-host) runs them (`shape`), a group in braces included. Each step has its verb and its roles, as a call has. `stepsOf` lists them in text order.
- **A step that is no act is refused**, by its number: a label, a place, *there is X*, a bare *not*, or a stance that no run of an act can have. A question or a statement with its act word never gets that far, since the parser takes no `/y/` word inside a clause.
- **Several `how` lines for one task** are other ways to do it. They keep the text's order, and none is ranked.
- **A task needs no call line** when it has only `how` lines, since its result names it.

A **`rule` line** says what follows from how things are, whatever act brought it about: a result whose cause is a state, or several joined by *and*, as in *if A holds O and A is in U, that makes O be in U*. So what covers several verbs is stated once, and not on each of them.

- **A description says what its act ends,** as well as what it brings about, and mostly by a rule. *If A holds O, that makes E not hold O* ends the old holding after any act that hands a thing on. A result may say it too (*if A sleeps, that makes A not sit*).
- **It runs from its cause to its result**, and not back.
- **Two tags of one rule stand for two things.**
- **Its label's name is no verb's.** A record with rules has nothing else, and the record's `rules` holds each one's result and the clauses of its cause (`when`). An application's rules are in its manifest's `rules`, and need no binding.

What a method may hold is on [its own page](ageben-plan.md#methods). A tag on any line is A, O, E or U.

A part the grammar cannot say yet is left out of a description and not invented. A part the convention does not cover comes back in `gaps`, named and not guessed.

## Parse or reading

A tool that needs what a sentence says reads readings; a tool that needs how it is written reads the parse. Word order, spelling, brackets, construction ids and morph glosses are form. Roles, frames, what covers what, and what a pronoun or carried frame points to are meaning.

**No tool walks the parse tree or the resolve records for meaning.** When a reading lacks something a tool needs, the fix is a classification row on a grammar row ([classification table](#classification-table)) or a change to the reader, not a local walker.

### Equal readings

**An equivalence is stated in one place: the normal pass.** `normalize` (`src/interpret/normalize.ts`) rewrites each construction a reading holds into the one the pages say makes the same claim, each rewrite citing its grammar sentence. The solver, matching, standing and equal readings all read its output: the log's reads normalize each reading ([the log](#the-log)), and `translate()`, the solver's question paths and `sameReadings` normalize what they are given. The pass copies and never changes its input, and a normal reading passes through. The realizer and the round trip read the reading as written. Its rewrites, each pinned by `src/interpret/normalize.test.ts`:

- **Can on one adjective as the vowel built in:** `oda` on `/w/` before the plain word (`wodaxam guzemem`) is *can* built into the adjective or role word (`guzemexam`, `gwuzaruyoxam`), which takes "the same `x`, vowel, and ending" ([ability fallback](../grammar/beginner/can-and-cant.md#ability-fallback)): the detail is the plain adjective's, its one ability frame the built vowel's. Its words stay as written, so a tool that spells or compares it reads the plain word (`plainWords`, `src/interpret/match.ts`).
- **Can on a claim's one quality as in the verb:** a verbless claim whose one predicate is a plain quality with *can* on it (`zazozon gozuyexal.`, `zazozon wodaxal gozuyel.`) is the verb with the vowel (`zazozon vozuyexal.`): "As a quality, the same word goes on `/ɡ/`" ([can](../grammar/beginner/can-and-cant.md#can-xa)). The plain words still differ (`zazozon gozuyel.`, `zazozon vozuyel.`), and a role word has no verb form. The realizer writes such a claim as the verb form, which the ability row prefers (`qualityCan`, `src/realize/meaning.ts`).
- **The closed *iff* hinges as `thewum`:** `thohel` and `thebel` "make the same claim as `thewum`" ([closed hinges](../grammar/intermediate/because-and-iff.md#closed-hinges)), on `/th/`, on a noun's `/ɡ/` word and as a `/ɡ/` predicate (`zerulal gohel blugalal.` is `zerulal gewum blugalal.`).
- **A closed `gal` after a row of adjectives** is the row's own adjectives: it "makes the same claim as the bare row" ([unspecified member](../grammar/beginner/joins.md#unspecified-member-r-phrase)).
- **The one told as an instruction's subject:** after `dorl` with the person told in the outer `/b/`, "you may leave out the inner `/z/`, and the one who is to do it is then the one told" ([stand-in vowels](../grammar/intermediate/stand-in-vowels.md#stand-in)), so `zazozon vezuyol balazun dorl vehohel.` is `zazozon vezuyol balazun dorl zalazur vehohel.` (`src/interpret/read-told.test.ts`).
- **A tag pair as the list of its two:** `zwaor` "says in one word what a list of `zwar` and `zwor` closed by `zam` says", and `zwaon` is both pseudonyms "together, as `zwaor` does" ([tag pairs](../grammar/intermediate/tag-pronouns.md#tag-pairs)). Each member keeps the pair's word, its own tag and the term that tag names, which the reader gives the pair as `antecedents`. `zwaorx` is the list with the associates on its last member. The part of a pair in an event (`dwaom`) is no list.
- **A sentence-initial `xan` or `xun` as `xevewom`:** a sentence that starts with `xan` "links back to the last one as `xevewom` does", and one with `xun` "also denies its own clause, as `vul` does" ([sentence linkers](../grammar/intermediate/sentence-linkers.md#sentence-linkers)), so `xun zalazun vowurol.` is `xevewom zalazun vowurol vul.` The link keeps its word. A command's link is `xan`'s, since `xan` and `xun` stop it with the command before and `xevewom` stops nothing, so `yol vehohel. xun vowurol.` is `yol vehohel. xan vowurol vul.` With no verb, `xun` denies the clause's `/ɡ/` word, as `gul` does.

#### The comparison

`sameReadings` (`src/interpret/equal.ts`) says whether two texts say the same thing: `same`, `different` or `unsettled`. It compares canonical forms of their normal readings built on the realizer's [meaning view](realizer.md#meaning-view), so the comparison and the realizer share one definition of meaning. Its canonical form turns no construction into another; it keeps only the comparisons that ignore order and those of form and reference below.

The rules, each pinned by `src/interpret/equal.test.ts`:

- **Form dropped:** no word, position, construction id or anchor is compared, nor a value that says only how a word was written, such as which side of its noun a `/ɡ/` span stands on ([spans before the noun](../grammar/intermediate/spans-as-words.md#gl-spans)). Each such value is a line of the table `FORM_ONLY` in `equal.ts`, with its page's cite, so a new one is a line there and never a strip of its own.
- **Numbers by value, not writing.** A numeric prefix's count compares by its value as a free count does, so the bodies `+3e3` and `+3,000` name "the same part count its plain digits give" ([part count with an exponent](../grammar/advanced/numeric-derivation.md#part-count-with-exponent)). A bare magnitude (`+e3`) and a zero count with an exponent (`+0e-1`, [measured as zero](../grammar/advanced/numeric-derivation.md#zero-exponent-derivation)) keep their writing, and a prefixed word still differs from one with another marker or root.
- **A join word by the values it is read with.**
- **Roles by letter,** not by text order.
- **Details and links as multisets;** opening hooks keep text order.
- **A pairing by its lists.**
- **A tie's names as a multiset.**
- **Range ends** as a multiset, for the series where either order names the same members.
- **Frames with their order:** frames as a multiset, each `order` entry as (over, under, kind).
- **First mentions commute:** an `order` entry between two new members that first-mention nouns bring in (a noun or an and-list of them) is left out (`zodozel dogozel vayebel.` and `dogozel zodozel vayebel.`, [direct object](../grammar/beginner/clause.md#direct-object-d)); a join that stands for its member (`zal godozel`, *no dog*), an *every* phrase or a stance word keeps its own entries with each. An unspecified member on `a`, *something* (`zar`, `blar`), counts as such a first mention, since "the join then stands for one member of its list that you aren't naming" ([unspecified member](../grammar/beginner/joins.md#unspecified-member-r-phrase)), so `al blar zodozel vezuvel.` and `zodozel vezuvel al blar.` are equal; `zer` *anything*, `zor` and `zur` keep their entries.
- **A carried frame** compares as one of the reading's own frames.
- **A carried act** (the force frame's `carried`, from a linker or topic) compares as the sentence's own act, since the new sentence "keeps that move's speech act" ([continue](../grammar/beginner/speech-moves.md#continue-x)), so `yal zodozel vowurol. xezem zogozel veruvol.` and `zodozel vowurol. xezem zogozel veruvol.` are equal.
- **Unsettled pairs:** an `unordered` pair in different text order gives `unsettled`.
- **The omitted act word:** a sentence with no `force` frame takes the statement act; the reader still leaves the frame out (reader rule 4).
- **Pronouns by referent.** A pointer bound to a part (`names` `part`, reader rule 6) keeps that part in its referent, so the unsaid doer of an event, the one it happened to and the event are three referents: "`zwudur` is *whatever it happened to*, when no sentence said what" ([whoever it was](../grammar/beginner/pronouns.md#whoever-it-was)), and "`dwuher` is the event's own manner" ([content of the event](../grammar/intermediate/role-parts.md#content-of-the-event)). A new one on `-l` compares as the noun it copies, whatever its reach vowel: "so on `-l` the reach vowel changes nothing" ([reach](../grammar/intermediate/role-parts.md#reach)).
- **Unread constructions** by construction, key, reason and word.
- **Nested readings** recursively, in place.

## How to change it

- A new construction's grammar row states its classification key ([classification table](#classification-table)).
- `npm run sweep -- --diff` after an edit to the reader shows which readings moved since the fork from `main`, or since `--base REF` (`--base HEAD`: the uncommitted edits); it needs no save first.
- A new host follows [writing a host](interpreter-hosts.md#writing-a-host).
