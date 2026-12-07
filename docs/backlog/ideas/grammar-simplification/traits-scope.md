# Traits for scope and reach in Ageben: taxonomy and stress test

Sources: `docs/grammar/intermediate/word-reach.md` (all tables), `src/parse/scope-profiles.ts` (family profiles, derived pair table, `EXCEPTIONS`), `src/parse/boundaries.ts` (box × traveler table), `src/parse/discourse-slots.ts` (carry slots × end events), `src/grammar/types.ts` (`FamilyRow`, `MemberRow`, `ConstructionRow`, `Partner`, `Reads`), family rows dumped from `GRAMMAR_FILES`, `interpreter.md` § Frame families / Boundaries / Discourse slots / Family profiles, `design-decisions.md` (D-44, Holders).

## 0. The main finding: the engine already runs on traits

The data side is further along than the learner side. There are three trait tables in the engine, each with rules that derive outcomes from a few properties:

| Engine table | Properties (closed values) | What it derives | Hand exceptions |
|---|---|---|---|
| Family profiles (`scope-profiles.ts`, from `FamilyRow`) | `seat` edge/body; `order` text/covers/commutes; `remark`; `escapes.holder`; `holderSeam`; `seamHost`; member `cases`, `claims` | all 158 pair rows: `text` 99, `call` 18, `edge` 12, `escape` 11, `covers` 11, `seam` 3, `exception` 4 | 4 (`hinge-occasion`, `contrary-stance`, `contrary-intention`, `stacked-acts`) + 3 channel member cases + 1 FORMER member case |
| Boundary table (`boundaries.ts`) | 7 nested kinds × 8 traveler columns, each cell passes (via copy/nesting/link/resolve/sentence) or blocks | what enters a box | every one of the 56 cells is written by hand |
| Discourse slots (`discourse-slots.ts`) | 9 slots × 5 end events, plus `kept` (speaker/shared), `quote`, `aside` | what carries past a period | every cell by hand |

So "traits" here means: (1) move the derivation idea from the pair table to the other two tables, (2) give the three tables one shared vocabulary, and (3) show that vocabulary to learners. The pair table already shows it works: 154 of 158 pairs come from 9 ordered rules over about 8 properties.

## 1. Proposed taxonomy

There are seven dimensions, each with a closed value list. Each value comes with the one rule it predicts, stated once. Reach and layer do most of the work. The other five are smaller.

### T1 Reach: what stretch the word is about (one lattice)

| Value | Rule it predicts | Holders |
|---|---|---|
| `word` | About the one word it is written on; it overrides a larger reach of its own kind on that word | attached tone mark |
| `operand` | About the word or run it attaches to (the next word, or the run right before it), never the clause; it does not take part in clause order | `uom` + its stance; a `/th/` join after stance words; a `u` list join (its list); `/w/` on the next adjective; a restrictor's occasion list; `bl-` after its host |
| `span` | About what its brackets or braces hold, nothing outside | island binder; tone mark before a bracket; quote |
| `clause` | About its own clause, and by nesting its islands and dependents (box rules decide which); never a sibling join clause | stance, channel, sake, feeling, intention, ability, phase, residue, notional, mirative, hinge, occasion, say, holder, standalone `/th/` join |
| `onward` | From its place to the period, into every later clause of a join and into each sentence a stand-in in that stretch points to; a newer word of the same kind ends it early | *every* phrase, *no*, new member, first-mention noun, bound tag, free-standing tone mark |
| `sentence` | Every clause of the body, from the turn's left edge | act word, call |
| `talk` | Past the period, as a slot that later words read (see T5) | carried frame, topic, `-rth`, `-r`, sentence before, blank, *you* |

The rule shared by `onward` and `talk`, that a newer value of the same kind ends the old one, also covers the free-standing tone mark ("up to the period or the next free-standing mark"). The rule that an attached mark overrides a free one is the `word` rule: the smaller reach wins for its word.

### T2 Order: two words that both reach a clause

| Value | Rule | Holders |
|---|---|---|
| `text` | The earlier covers the later; with only one such word, place changes nothing | default for every scope-taking word |
| `covers` | Covers everything it owns wherever it sits (word shape fixes it) | holder seam word |
| `free` | Commutes with every frame | call |
| `none` | Takes no part in order (not a frame) | ordinary *how/when/where* adverbs; names (they bring nobody in); `operand` words |

The order rules also need a short list of **fixed pairs**, where only one order makes sense: channel over hinge, occasion over hinge, FORMER over a restrictor. These are the true residue (§2).

### T3 Layer: how the word stands to the claim (the most predictive new dimension)

| Value | Rule (each line is one consequence of the value) | Holders |
|---|---|---|
| `act` | Makes the turn's act; covers every body word that is not a remark | act word (force), greeting |
| `remark` | Your comment on the claim: stays outside what is asked; covers the act; two remarks commute; inside the clause, text order | attitude, mirative, sake on the clause, `uom` + stance |
| `ground` | What backs or frames the whole claim: it starts a carried frame; in a question it asks about the listener's grounds or view; it commutes with remarks; it covers a hinge; it passes into claimed dependents (a hinge's `blarl`) | channel, holder (and its seam word), NOTIONAL |
| `claim` | Part of what is claimed: asked in a question, owned by a holder, sits under a carried frame, dropped by nothing | MAY, hinge, intention, ability, phase, residue, occasion, polarity, say, binder, bar |

Today's data hides this layer in scattered places. `remark` is a `FamilyRow` field. `ground` is spread over the channel's three member cases, the `carries` field (exactly channel, holder and NOTIONAL: a perfect match), `asks` (holder, NOTIONAL) and the evidentiality page's *backs the whole claim*.

### T4 Owner: whose the word is

| Value | Rule | Holders |
|---|---|---|
| `speaker` | Always yours, under a holder too | act word, call, pronouns, attitude, a feeling root on `/th/`, the seam word |
| `view` | Belongs to whoever's view the clause gives: yours by default, the holder's when a seam names one; a dependent with its own seam switches it for that sentence only | every other body word |

In data, `owner: speaker` is today's `escapes.holder` together with `seat: edge`.

### T5 Carry class: how a `talk` value lives

| Value | Read by | Ended by | Into quote / aside | Slots |
|---|---|---|---|---|
| `frame` | your later statements only (a question neither takes nor ends it) | new value, statement word, *by the way*, goodbye | no / no | carriedFrame, supposition |
| `thread` | either speaker | new value, *next*, *by the way*, goodbye | no / topic yes | topic, answer (the blank) |
| `pointer` | either speaker; the goodbye sentence still reads it | new value, goodbye | no / yes | standInBack (`-rth`), hookResume (`-r`), sentenceBefore |
| `address` | each speaker their own | a new call (`listener`) or nothing (`addressees`), goodbye | no / yes | listener, addressees |

The shared rules are stated once. A goodbye ends every class. A quote begins with nothing carried in. A statement word ends only `frame`.

### T6 Box kind: a trait of the box, not of the word

| Value | Rule | Boxes |
|---|---|---|
| `part` | Open inward to everything that reaches the clause around it; its inside never reaches out | island, verb-list item; a join clause for `sentence`/`onward`/`talk` travelers |
| `argument` | It fills a role: the outer `clause`-reach scope words (stance, MAY, act) stay out; `view` ownership, `onward` binders, tone and `talk` frames go in; its own words stay in | dependents after a stand-in or in a slot; `blarl` grounds |
| `speech` | A speech act of its own: nothing sentence-scoped crosses either way; `talk` crosses only into an aside of your own and only for shared slots | quote (another speaker: nothing crosses), aside (yours: pointers and *you* cross) |

### T7 Doubling: the same kind twice

| Value | Rule | Holders |
|---|---|---|
| `intensify` | Same word twice is stronger and commutes | act word (`yul yul`), tone mark (`??`) |
| `nest` | Two of the kind follow text order | stance, intention, binder |
| `free` | Two commute | call, remarks with each other |

I considered **negation** and **join behavior** as dimensions and dropped them. Both follow from reach: a `/th/` join negates its operand, which is the stance run before it (grounds denied), the verb (event denied), or nothing (standalone, so the whole claim at `clause` reach). A `u` list join denies its list. **Question behavior** is also not separate: it is T3 (act sets it, remark is kept out, ground is turned to the listener, claim is asked). **Host/position** goes into T1 too: `sentence` reach is exactly `seat: edge`.

## 2. Coverage test

### 2a. Frame families (`FrameFamily`, 21) and non-frame scoped things

| Family / thing | Reach | Order | Layer | Owner | Carry | Fit |
|---|---|---|---|---|---|---|
| force (act word) | sentence | text | act | speaker | sets `answer` (thread) | clean; `stacked-acts` exception is redundant (below) |
| call | sentence | free | act | speaker | address | clean |
| stance: MAY, deduction | clause (`/w/` form: operand) | text | claim | view | — | clean |
| stance: channel | clause | text + fixed over hinge | ground | view | frame | partial: commutes with attitude/mirative but text order with sake |
| holder | clause (+ dependents) | covers | ground | seam word speaker | frame | clean |
| notional | clause | text | ground | view | frame (supposition) | partial: ground predicts commute with remarks and over hinge; today text order |
| hinge | clause, content after `blarl` | text, ordered at its content's place | claim | view | — | clean with the "content place" reading (below) |
| intention | clause | text | claim (aim: claims nothing) | view | — | clean (`contrary-intention` exception goes with `operand`) |
| ability | clause / word / adjective | text | claim | view | — | clean |
| phase | clause / adjective | text | claim | view | — | clean |
| residue (RESIDUE, FORMER) | clause / adjective | text; FORMER fixed over occasion | claim | view | — | residual pair |
| mirative | clause | text | remark | view | — | clean |
| contrary (`uom`) | operand | none (rides its operand) | remark | view | — | clean with `operand`; today 2 exceptions |
| occasion | clause; list = operand-left | text; fixed over hinge | claim | view | — | residual pair |
| sake | clause / noun / adjective | text | remark (feeling: carry-exempt) | view | — | clean |
| attitude (incl. tone marks) | clause; tone: word / span / onward by host | text | remark | speaker | — | clean |
| polarity | operand (list, stance run) or clause (standalone) | text | claim | view | — | clean |
| say | clause | text | claim | view | — | clean |
| binder (*every*, new member) | onward; island binder: span | text | claim | view | — | clean |
| bar | operand (inside a comparison) | none | claim | view | — | clean |
| quote | span (box: speech) | none | — | its speaker | blocks all | clean |
| unknown | — | none | — | — | — | n/a |
| first-mention noun | onward | text (a name: none) | claim | view | — | clean |
| bound tag | onward (resolve) | — | claim | view | — | clean |
| topic | talk | — | — | shared | thread | clean |
| `-rth` stand-in | talk | — | — | shared | pointer | clean |
| `-r` hook | talk | — | — | shared | pointer | clean |
| linker, polar word, short reply | talk (sentence before) | — | — | shared | pointer | clean; "a short reply skips a clauseless sentence" is residual |
| island binder | span | text inside | claim | view | — | clean |

Of the 20 families that pair, 15 fit cleanly, 3 fit with a new value (`operand`, content place), and 2 leave a fixed pair. There are 2 partial fits where the layer predicts more than the grammar says (channel × sake, NOTIONAL × remarks/hinge).

### 2b. Every row of `word-reach.md`

| Table | Row | Verdict | What removes it |
|---|---|---|---|
| Reach sizes | one word / phrase / clause / rest of sentence / past the period (5) | **Predicted**: these rows *are* T1's values. The page omits the span-before-bracket and free-standing tone mark reaches, which `word` / `span` / `onward` already give | — |
| Own rule | 1. act word first, covers the rest | **Predicted** (sentence reach + text order) | — |
| | 2. two act words, the first covers | **Predicted** (text order; doubled = `intensify`) | data: drop `stacked-acts` |
| | 3. a call changes nothing claimed | **Predicted** (`order: free`) | — |
| | 4. a remark stays yours, outside what is asked | **Predicted** (`layer: remark`) | — |
| | 5. a stance after `uom` | **Residual** today (2 exceptions) | new value `reach: operand` |
| | 6. a channel is never under attitude, surprise or cause | **Residual** (3 member cases) | `layer: ground` predicts all three; a grammar change is needed for consistency with sake (§4) |
| | 7. the seam word covers its whole clause | **Predicted** (`order: covers`) | — |
| | 8. a *because*/*if* hinge keeps its clause last | **Residual** today (text anchors) | a new rule for order: "a frame whose content is a pointed sentence orders where that content sits" (after `blarl` → last; `blarth` → first). No grammar change needed |
| | 9. a `/th/` join after stance words works only on them | **Residual** today | `reach: operand` |
| | 10. FORMER covers a restrictor before it | **Residual** (true fixed pair) | grammar change option in §4, else stays |
| Boxes | join clause | **Predicted** (T1: `clause` stays, `sentence`/`onward`/`talk` enter) | — |
| | dependent | **Predicted** (`argument`); the sentence *a channel reaches the clause after a hinge's `blarl`* is predicted only by `layer: ground` | `ground` value |
| | island | **Predicted** (`part`; binder = `span`) | — |
| | quote | **Predicted** (`speech`, other speaker) | — |
| | aside | **Predicted** (`speech`, yours: pointers enter) | — |
| Owners | you / holder / the one asked | **Predicted** (T4 + T3) | — |
| Carried | frame, topic, latest content, landmark, sentence before, blank, *you* | **Predicted** (7/7 by T5 classes; "what counts as a new value" is each slot's own definition, not an exception) | — |

**Ratio: 25 of 30 table rows predicted today (83%).** With two new values (`operand`, content-place order) it is **28 of 30 (93%)**. The two true residuals are the channel's fixed pairs and FORMER over a restrictor. Of the page's prose rules (one word means place changes nothing; ordinary adverbs and names take no part; a question neither takes nor ends a frame; a statement word ends only the frame; a goodbye ends all; a quote starts empty; a short reply skips a clauseless sentence), all but the last are predicted.

Gaps the test surfaced (things the traits predict that the page or data does not say):

- **Occasion over hinge** (`hinge-occasion` exception) is a fixed pair the learner's own-rule table does not list.
- **`addressees`** (*you all*) is a ninth slot. It is missing from the "seven things" table, and `supposition` is folded into "frame" there.
- **Channel × sake** is text order, while channel × attitude and × mirative commute. The page's reason ("it backs the claim, is not part of it") predicts commute for sake too.
- **`inShortReply` almost follows layer**: act, ground and most remarks are dropped, and claim-layer words are carried. The three that break it are sake and contrary (remarks, carried) and hinge (claim, dropped). They may be justified, but no page says why.
- **A carried frame does not enter an aside**, though the aside is your own statement. The `frame` class rule ("your later statements") would predict it does. The current behaviour is cited (`spans.md#asides-th`), so it is a stated exception.
- **D-44** says "word order carries no meaning beyond the speech act's default order". That contradicts earlier-covers-later as written (D-44 means information focus). Its wording needs a scope carve-out.

## 3. Where traits would live

### 3a. Learner-facing

- **Badge line under each heading that teaches a scope-taking word**, in plain words, not codes. For example, under *Contrary to a stance*: `Reach: the word after it · Order: none · Yours, outside a question`. Agent summaries already carry a generated machine badge (`family residue | seat body | order text | forms …`, rendered by `src/grammar/render.ts:362`), so the learner badge would be a second rendering of the same rows: generated, never hand-written, so it cannot drift.
- **Glossary**: one definition section per value. `word-reach.md` already *is* the glossary in all but name (its five tables map onto T1, T2, T3/T4, T6, T5). Restructure it into one short section per dimension, each with its values.
- **Stage rule.** A badge links to a value's definition, and pages never link forward, so **define each value at the earliest stage that has a word with it.** Beginner `clause.md#which-covers-which` already defines reach `clause`, order `text` and `none` (names, adverbs). The act word gives `sentence` at beginner, `onward` comes with *every* in beginner joins, and the layer values `remark`/`ground` arrive with intermediate feelings and evidentiality. Then a badge's target is never later than the page by construction. This is a checkable invariant for `lint:forward-links`: *a value's anchor stage ≤ the stage of every page whose badge names it*. Until a value is defined, a page can show the badge text with no link. `word-reach.md` stays the intermediate synthesis that gathers them all.
- Cheat sheet `cheat-sheets/word-reach.md` becomes a generated 7-row dimension table plus the residual list.

### 3b. Data

Proposed `traits` on `FamilyRow` and `MemberRow` (member overrides family): `{ reach, order, layer, owner, carry?, doubling? }`, plus a `box` on the nested kinds.

| Existing field | With traits |
|---|---|
| `seat` | derived: `reach: sentence` ⇒ edge |
| `order` | same values, renamed `free` for commutes |
| `remark`, `asks`, member `escapes.carried` | derived from `layer` (`remark`; `ground`/`act` ask) |
| `escapes.holder` | derived: `owner: speaker` |
| `carries` | derived: `layer: ground` ⇒ carriedFrame (NOTIONAL ⇒ supposition, slot by member) |
| channel member `cases` (3) | derived from `ground` (remove the hand cases) |
| `inShortReply` | derivable from `layer` with 3 overrides (or fix them) |
| `forms[].reach` (`FrameReach`) | becomes T1 per form (`adjective`/`noun`/`word`/`list` ⇒ `operand` or `word`; `nested` ⇒ `span`) |
| `boundaryCells` / `BOUNDARIES` (56 cells) | derived from box kind × traveler's reach/layer/owner, with stated cells kept as cited overrides; derive-and-compare as the pair table does |
| `DISCOURSE_SLOTS` cells | derived from `carry` class; per-slot overrides (topic vs answer on aside and the goodbye sentence; addressees never ends) |
| `wrap`, `composesWith` | **keep.** The wrap kind (`view`, `say`, `mayChoice`, …) is solver semantics. Only `layer: ground` ⇒ `wrap: view` holds (holder, NOTIONAL). `composesWith` is an allow list the layer does not order |
| `at` (POSITIONS), `count`, `scope` (SCOPES) | keep: these are parser placement, not meaning. But `SCOPES` (`unitList`, `listPart`, `island`, `clause`, `mainClause`, `sentence`, `talk`) is nearly the T1 lattice: share the names |

**Unify the reach vocabularies.** Today four lists name sizes: learner "reach" (5 sizes), `FrameReach` (`clause|adjective|list|noun|word|nested`), `ConstructionRow.reach` (`Reach`: `none|antecedent|clause|fence|priorSentence`, a *dependency* range for a rule) and `SCOPES`. One ordered lattice `word < operand < span < clause < onward < sentence < talk`, with `Reach` renamed (e.g. `dependsOn`), removes the collision and gives the highlighter one scale.

**What tools gain.**
- *Syntax highlighting of scope and carry* (TODO.md:15). From the parse tree plus each word's traits, one generic routine draws: the reach span (underline to word/operand/span/clause/onward/sentence), the layer as colour (act / remark / ground / claim), box borders shaded by kind, and `talk` arcs from reader to setter. The engine already computes the needed facts (`clauseScopes`, the discourse links). Without traits the highlighter needs per-family code.
- *Interpreter/solver*: `derivePairRows` gets simpler (escape, remark and member-case rules become layer rules). Boundary and slot tables move from hand cells to derived cells, with a test that the derived table equals today's.
- *Lints*: a new family row must state its traits, so its pair rows, box crossings and carry are decided at once. Today a new family can silently fall to text order.

**Risks.** (1) Cites: every derived cell today cites a specific page sentence. A derived cell would cite the value's definition, so the page check must accept value anchors, or the specific cite stays as an override. (2) Over-derivation: a layer rule can quietly change a pair whose current order is a real decision (channel × occasion has a decided anchor, `usually-vs-must.md#general-claims`). The derive-and-compare test catches this only if overrides are explicit. (3) The solver's `wrap`/`composesWith` must not be derived. (4) The engine work is several units long, but per the project rules effort is not a cost.

## 4. Grammar changes that would make traits cleaner

| # | Change | Exception it removes | Distinction lost | Recommend |
|---|---|---|---|---|
| 1 | Treat `uom` + its stance as one operand frame: the captured stance is not a clause frame | `contrary-stance`, `contrary-intention`, own-rule row 5 | none (this is already the reading) | yes, high |
| 2 | State the `/th/` join after stance words, list joins and `/w/` on an adjective as `operand` reach | own-rule row 9; unifies the negation behaviours | none | yes, high (doc and data only) |
| 3 | State hinge order as "a frame whose content is a pointed sentence orders at that content's place" | own-rule row 8, two hinge text anchors | none | yes, high (restatement) |
| 4 | Drop the `stacked-acts` exception: the `repeat` member case plus a `text` anchor on force × force gives the same cases (only the anchor list differs) | 1 exception | none | yes, high (data only; check the derived-equals-written test for anchor order) |
| 5 | Channel commutes with sake as it does with attitude and mirative (`ground` commutes with every `remark`) | the odd one out in the channel's cases | *I hear it is for my sake* vs *for my sake, I hear*: whether the stake is part of the report | medium: the page's own reason predicts it. Check sake pages for a stated order |
| 6 | NOTIONAL as `ground`: commutes with remarks, covers a hinge | text order today | *if it rains, imagine…* vs *imagine: if it rains…*; the hinge inside or outside the imagined scene is a real difference | **no**: keep NOTIONAL × hinge as text order. That means ground's "covers hinge" is a channel-member value, not a layer rule. Low confidence on remarks |
| 7 | FORMER: let the occasion list hold only occasion words, so `helam hual …` is grammatical and FORMER follows text order; keep `hual … helam` as a second, fixed form | own-rule row 10 becomes ordinary text order for the new form | none if the old form keeps its reading (a second way is no cost); otherwise *always used to* vs *always, it used to be* | medium: removes the learner exception for the new form only |
| 8 | Align `inShortReply` with layer (sake, contrary dropped; hinge carried) or state the reason | 3 overrides | unknown: what a short reply keeps of a stake or a *because* | low: investigate first |
| 9 | Let a carried `frame` enter your own aside | 1 aside cell | the aside's independence from your evidence | low: the current cell is cited; leave as is |

The fixed pairs that would remain (channel over hinge, occasion over hinge, FORMER over restrictor) have one honest learner rule: **"when only one order makes sense, place doesn't matter."** The page should list the three pairs under that rule. Occasion over hinge is missing from the learner table today.

## Not covered

- I did not read the solver's `wrap`/`composesWith` semantics beyond the field dump, so the claim that `composesWith` is not derivable from layer rests on the lists alone.
- I did not check the boundary table cell by cell against the T6 rule. My estimate is that about 50 of 56 cells derive. The `grounds` row's `unstated` cells and the channel-into-grounds sentence are the uncertain ones.
- I did not read pages for the `inShortReply` anomalies or for channel × sake order.
