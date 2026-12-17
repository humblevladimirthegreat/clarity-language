# Engine gap classes: one fix for each class of gap

**Status:** READY, 2026-12-17. Written at the user's request from a review of `docs/backlog/follow-ups.md` on 2026-12-17. The review found that most of its engine items, and several items in open follow-up stories, are instances of a few causes. No open decisions.

**Related:** [solver.md](../../meta/solver.md) ([adding a row](../../meta/solver.md#adding-a-row), [worlds](../../meta/solver.md#may-and-or-worlds)), [interpreter.md](../../meta/interpreter.md) ([equal readings](../../meta/interpreter.md#equal-readings), [discourse slots](../../meta/interpreter.md#discourse-slots)), [realizer.md](../../meta/realizer.md) ([variants](../../meta/realizer.md#variants)), [grammar-tables.md](../../meta/grammar-tables.md); code [solve-questions.ts](../../../src/interpret/solve-questions.ts), [translate.ts](../../../src/interpret/translate.ts), [equal.ts](../../../src/interpret/equal.ts), [standing.ts](../../../src/interpret/standing.ts), [read-reply.ts](../../../src/interpret/read-reply.ts), [accounting-walk.ts](../../../src/interpret/accounting-walk.ts), [resolve.ts](../../../src/parse/resolve.ts), [mark-context.ts](../../../src/parse/mark-context.ts), [src/realize/](../../../src/realize/), [variants.ts](../../../src/round-trip/variants.ts), [check.test.ts](../../../src/grammar/check.test.ts).

**Depends on:** none as a whole epic. Each story's `after` names the open stories that edit its files first: `grammar-follow-ups-2026-12-16` and `rulings-realizer-variants-claims-frames`.

**Design authority:** One form is newly accepted: a span (`bl@<…>`, `bl[…]`) as a later item of a hosted list or of a hook's landmark list, where a plain `bl-` noun already stands ([row checks](#row-checks)). No form is newly rejected; a rejection that carries no id today gains one. A reading changes only where an engine differs from what a cited grammar section already says. The solver's answers, standing, short replies and the realizer's coverage are brought into line with the pages, and no page's reading changes. A grammar page changes only to show an example the realizer can now write (`contrary-to.md#channel-zone`).

## Problem

Past the parser, each subsystem handles a construction one shape at a time. So every shape the reader gains opens a gap in another subsystem, which a later story finds by chance and files as a follow-up. On 2026-12-17, about 25 of the 38 engine items in `docs/backlog/follow-ups.md` and in the open follow-up stories came from these causes:

- **Questions.** The solver answers a question by matching the question's claim against stored claims shape by shape, apart from the translator that statements go through. A statement row gives its own question nothing.
- **Equivalent spellings.** Spellings the pages call the same are merged only where equal readings compare them, so the solver and standing each handle one spelling.
- **Further members.** Reader details that name a further member of a role (`member`, `distribute`) become claims in one shape only.
- **Clause logic.** Denial and joins between clauses are written as one row per shape, and they don't nest.
- **Short replies.** A short reply's reading is spliced together from the question's reading rather than read as the full sentence, so each splice has its own exceptions.
- **Carry.** The parser and the solver decide what carries past a period apart from the carry rows.
- **Nested content.** The realizer can write a nested clause or a quote only in the rules that are passed a writer for it.
- **Rows and parser.** The grammar rows and the parser drift apart in ways no check reads.

No check looks for these classes either. The variant corpus changes one letter slot at a time, so it never tries a construction as a question, denied, embedded, or as a later list item.

## Goals

1. Each cause is fixed once, at the place every shape passes through. A construction the reader gains is then answered, merged, expanded, composed, carried and realized with no row of its own in each subsystem.
2. Two finders run each construction in the contexts where these classes show: the sweep counts statements that don't answer their own question, and context variants try each example as a question, denied, embedded and as a later list item.
3. The general change fixes each follow-up item its cause produced, and each item's reproduction becomes a test.

## Non-goals

- New readings or forms beyond those **Design authority:** names.
- The follow-up items that share no cause with others: the follow-ups refill takes them.
- The other items of `engine-follow-ups-2026-12-16`. On 2026-12-17 that story was trimmed: its two solver rows for a further member (the same-role member and the `/h/` distribute) and its two short-reply splices moved here, as instances of [member claims](#member-claims) and [short replies](#short-replies). Its other items (row 21 with a name, the check-back answer, the `y` turn pointer, citation answers in equal readings, the collective `-x`, three parser messages, a duplicated test) share no cause with these and stay there.

## Design

### Finders {#finders}

**Self-answer accounting.** `npm run sweep` (`scripts/sweep.ts`, `scripts/lib/sweep.ts`, `walkAccounting` in `src/interpret/accounting-walk.ts`) gains a count per key of the doc examples whose statement doesn't answer its own question:

- after the statement, its yes/no question should answer *yes*;
- after the statement's denial, by the form `joins.md#negation-u` teaches, the question should answer *no*.

Each failure counts under the reading's first key, and `--texts KEY` lists them. Only examples the translator takes whole are tried. The solver stories prove themselves by `npm run sweep -- --diff` on these counts.

**Context variants.** The variant corpus (`src/round-trip/variants.ts`) gains context changes beside its slot changes. Each statement example is tried four ways:

- as a yes/no question;
- denied;
- as the sentence after a speech-act verb (`stand-in-roles.md#speech-act-verbs`);
- with a `bl-` item moved to a later place in its list.

A context variant that parses joins the variant round trip and its ratchet, as a slot variant does. One that is rejected is listed with its rejection id in a report for triage, and counts in no ratchet. A rejection with no id is a failure of its own.

### Questions as goals {#question-goals}

**Today.** `prepare` (`solve-questions.ts`, line 82) answers *beyond* for any question frame outside a fixed list (`wrapping` and `conditional`, around line 101). `hits` (line 165) answers by fitting the question's claim to the source claim of each held atom (`fitsQuestion`). It has special cases for a denied item (`positive`, line 154), a sequence (`sequenceOf`, line 247), a denied list (`deniedList`, line 299), a conditional and an existence claim.

**Design.**
- The same `Translator` that turns a statement into atoms turns the question's claim into a **goal**: the atoms the statement would assert, with their wraps.
- The answer is *yes* when the model holds the goal, *no* when it holds the goal's denial or clashes with it, and *unknown* otherwise.
- A question frame that has a statement row is asked inside the term that row writes, so the fixed list goes. A frame with no statement row is still *beyond*, through the same `left` entry the statement gets.
- The match switches (`widen`, `defaults`, `closed`) keep their meaning as the comparison of goal atoms with held atoms. Fill-ask blanks stay as `blanks` are today.
- The special cases go once their statement rows give the same answers. The tests of rows 4, 9, 21, 50 and R4e-4 stay.

### Member claims {#member-claims}

**Today.** The reader marks a same-role word's B as a second member of A's role: a claim detail with key `lexReading:sameRole` or `overlay:likeness:cite`, `values.role` `member`, and the role's letter in `values.part`. It marks an `/h/` likeness, exchange or proxy, and the SHARED `/ɡ/` word, as `distribute`. The solver writes the ordered pairs only for a list with no verb (row 28, `Translator.asOne`, `translate.ts`, line 1090), and the matcher's member step (`claimMemberLists`, `src/interpret/steps.ts`) reads only list terms.

**Design.**
- Before translation, a `member` detail adds a **derived claim**: the clause with B in the role `values.part` names, or as the verb.
- A `distribute` detail adds one derived claim for each ordered pair of members.
- A derived claim is translated like any claim, under the same frames. Its atoms name the detail as their source, so the solver's *because* traces them.
- Row 28 becomes the verbless case of the same step.
- The step is a row of the translation table, added by `solver.md#adding-a-row` as a review-later row.

### Composed clause logic {#clause-composition}

**Today.** These clause-level shapes are written one row each, and the rest have none:
- joins between clauses (row 62), a sequence (row 50) and a whole-list denial (row 4) each have a row;
- a speech-act verb's sentence is `cl(T)` from its claim alone (row 64), so its denial is lost;
- a denial, an *or* group or a `xun` list as an item of another join is `noRow clauseJoin`.

**Design.**
- The translator writes a clause's term recursively. A clause is its claim's atoms under its own polarity. A join, a denial or a sequence of clauses is a term over its members' terms, whatever those are.
- Row 64's `cl(T)` holds the sentence's own term, polarity included.
- *Or* keeps the worlds encoding of `solver.md#may-and-or-worlds`. Nesting adds no predicate; where one turns out to be needed, the owner adds it as a review-later row.
- With [questions as goals](#question-goals), each composed clause is asked as its statement is said.

### Normalized readings {#normal-readings}

**Today.** `Canon` (`equal.ts`, line 230) merges spellings the pages call the same, but only while comparing:
- the closed *iff* hinges become the plain hinge (`IFF_CLOSED`, line 227);
- *can* on a verbless claim's one quality becomes the verb with the vowel (`qualityCan`);
- `oda` on `/w/` becomes the ability vowel built into the adjective, and the same holds for a role word's ability vowel.

The solver (`Translator.namedAdjectives`, `Translator.detail`, `src/interpret/translate-ability.ts`) and standing (`STANDING`, `predicateFrames`, `standing.ts`) never see these merges, so each handles one spelling.

**Design.**
- One pass, `normalize`, rewrites a `Reading` into its normal form. Each rewrite cites the grammar sentence `Canon` cites for it today.
- The solver, standing and equal read normal readings. The realizer and the round trip keep the reading as written; the round trip still compares through equal, which normalizes.
- A merge that turns one form into another moves out of `Canon` into the pass. A merge that only ignores order (the two ends of an even range, unordered pairs, multisets) stays in `Canon`.
- A new equivalence is then stated once and holds in every tool. The closed *iff* hinge as a `/ɡ/` predicate is the first one added this way.

### Short replies as full sentences {#short-replies}

**Today.** `rebuildReplies` (`read-reply.ts`, line 540) builds a reply's reading by splicing parts of the question's reading (`merge`, line 159; `swap`, 116; `placeW`, 434; `denyPredicate`, 361), and each splice has its own exceptions. The `same` pairs of row `reading.shortReply` (`src/grammar/fill-ask.ts`) already state the target: a reply reads as the full sentence said whole.

**Design.**
- The reply is rebuilt as a sentence: the question's sentence with the reply's words in the blank's place. A polar reply or a lone `vul` goes on the claim it answers.
- The persons swap between speakers, as `recordPeople` swaps them today. The reply's own frames (its act, its tone marks) are kept.
- The reader reads the rebuilt sentence, and the result is the reply's reading. The rebuild works on the parse or on the reading, whichever the spike shows holds the pairs.
- An act frame belongs to the sentence, never to one member of a clause join: neither a question's act carried into a reply's member nor an act word written before a join (`yal vehohel xan vowurol.`) is read into the join's first member.
- Phase 1 tries the rebuild on the `reading.shortReply` witnesses and on the cited items. The owner keeps it for each reply kind where it gives the full sentence's reading, and keeps the splice for any kind it can't rebuild, naming each such kind in `interpreter.md`. That choice is a review-later decision.

### Carry from the rows {#carry-consumers}

**Today.** The rows state what carries past a period and where it stops: the family rows' `carries`, and the written discourse slot table of `src/parse/discourse-slots.ts`. This design builds over that written table; `trait-tables-carry-slots`, after it, derives the table from carry classes and moves the slot-end function onto the derived one. Two consumers decide this apart from the rows:
- the parser's `enterMove` (`resolve.ts`, line 431) clears `asOf` at the goodbye sentence (line 449), though the `asOfResume` slot's goodbye cell says the goodbye sentence still reads it;
- the solver's `carriedChannelOf` (`src/interpret/translate-steps.ts`) takes a carried channel only on a sentence with no frame.

**Design.**
- The parser ends each slot at the event its cell names, through one function over the slot table, for the as-of pairs as for the landmarks (`landmarksLeaving`).
- The solver takes a carried frame wherever the reader's reading holds one.
- A test holds the solver's use to the reader: a frame the reader carried is used or named in `left`, never dropped as `unused carry:*`.

### Writers for nested content {#realizer-writers}

**Today.**
- `ClauseWriter` (`src/realize/frames-stance.ts`, line 184) is an optional argument, passed to some frame realizers (`stanceWordGloss`, `sourceOf`, `placeStanceWords`) and not to others: `zoneGloss` (`details.ts`, line 224) runs with none.
- A cite as a `bl-` word's body has no rule, though an opaque span there does.
- A speech-act verb that holds its sentence (`holdsSentence`, `claim.ts`, about line 315) assumes statement order, though the body positions already come from the order tables (`VERB_FIRST_ORDER`, `body-order.ts`, line 75).

**Design.**
- The frame slots and the claim writer carry one set of writers: a clause, a cite span and an opaque span. Any rule can then write any hosted content, and a rule that can't is a gap under its own key, not a missing argument.
- A verb that holds its sentence places it at the body position the order tables give it (`standInClause`), in every act's order.

### Row checks {#row-checks}

**Today.** The row check holds each reject witness to its row's rejection (`src/grammar/check.test.ts`), but holds an accept witness to nothing about its row's slots. The drift this lets through:
- seven `numeric.body.*` rows state slots in fields the parser reads otherwise;
- a slot meant for number words alone can lack `family` (`handDepth`, the `reading.*Scale` rows);
- a restrictor row's slots leave out `/w/`, so the parser throws a `SentenceParseError` with no rejection id;
- six list loops of the parser take the token `B` and miss `WritingSpanB`.

**Design.**
- Every accept witness of an allowed row holds a word that one of the row's slots picks out. A follow-up asked for this check on `numeric.body.*` alone; it runs on every row.
- A word row whose form also stands as a numeric prefix names its twin row in `src/grammar/numeric-prefixes.ts`, and a check holds the pair to the same slots (the twin `number.reserved.negativeLabelSpecial` lacked).
- A slot whose row runs at a site of one family states that family.
- Every rejection the parser raises on a form built from slot values (role letters, endings, the restrictor and join series in each slot position) carries a rejection id.
- One predicate names a `bl-` word token (`B`, `OdoB`, `WritingSpanB`, as `mark-context.ts` line 422 groups them), and every list loop uses it. A span is then any item of a hosted list or a landmark list, and a plain span after a hosted item is read as a plain `bl-` noun there is read.

### Shared fixes in the tooling {#small-merges}

Several tooling items share one fix:
- **Flaky test.** The verify test that two items name runs on the clock, so its time suffix needs pinning.
- **Dependency and move leftovers.** `verify-records-and-move-decl-fixes` left two: aliases in `page-readers`, and an aliased re-export in `move-decl`.
- **Closed-words rows.** The address-set pronouns and the point-back hooks lack rows in `data/closed-words.csv`.
- **Dead code.** A leftover handoff, `Partner.grounds`, the `Say` placeholder, and the duplicated `contraryToStance`.

## Open decisions

None.
