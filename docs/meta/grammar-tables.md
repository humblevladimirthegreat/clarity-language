# Grammar tables

**Design authority:** the rows. A row states the rule, the grammar pages teach it, and the engines run it. Where the move onto rows found a page and an engine disagreeing, the row copied the engine; each such difference stays open until it is settled on its row ([settling a difference](#settling)).

The grammar tables are typed rows under `src/grammar/` that state, for one family of forms, what the parser accepts and rejects, how words combine, and what a combination means. Each row cites the page sentence it rests on and carries example sentences the build runs, so a page cannot reword a rule away and an engine cannot drift from its rows without a failure. How each engine works stays in its own note: [interpreter](interpreter.md), [solver](solver.md), [realizer](realizer.md). The spelling sets a row names, and how the engines read them by job, are [form tables](form-tables.md); the rows the word grammar is written from are [shape rows](shape-rows.md); the check that every spelling comes from the rows is [the forms drill](forms-drill.md).

## What a row holds
<a id="rows"></a>

A grammar file holds literals only (`GrammarFile`, `src/grammar/types.ts`), with no function, no call and no computed value, which `npm run grammar-rows -- --lint` checks. Where no field can state a rule, the row names a function by id and the code stays with its engine ([functions that stay](#functions-that-stay)); a rule no field holds is reported as a missing field, never worked around with code in the file.

- **Witnesses:** the example sentences that prove a row: `accept`, `reject`, and the pairs `same` and `differ`, which must read alike or differently.
- **Truth:** `truth`, when sentences of the row are true in a small world, written from the page sentence each quotes. No engine reads it: it is what the solver's answers are held to ([the truth check](truth-check.md#truth-check)). `noTruth` says why a line the row's `solve` gives of the translation table has none.
- **Agent text:** the sentences of its sections' agent summaries that the row owns, on pages whose summaries are written from the rows: `agentText` ([owned summary text](#owned-text)).
- **Reader note:** `reader`, a string or `{ prompt, says }`. The string, or `prompt`, is what the translation prompt shows in gloss notation, where a careful reader still misreads the construction. `says` holds the summary sentences that give what the form means, and that prompt leaves them out.
- **Advice on a choice:** `choose`, for a writer who has several accepted forms to pick from: `{ anchor, picks, unsure }`, where each pick is a `form` with the job that picks it (`when`), and `unsure` is what to write when in doubt. `prefer` is another thing, the form the realizer writes.
- **Templates:** an `agentText` entry `{ anchor, template }` has its sentence written from the row's own fields (`src/grammar/summary-templates.ts`), and one with `says` keeps the text a person wrote. A row chooses per section by which of the two it holds. Each template is named for the field it reads, and the check fails an entry on a row that lacks that field, or whose field states a condition the template has no words for:

| Template | Reads | Writes |
|----------|-------|--------|
| `hosted` | `hosted`, `slots` | what may go in `/b/` right after the word, and what may not |
| `endings` | `endings`, or a `slotsList` of endings alone | the endings the word takes, or never takes |
| `letters` | `seats`, or a `slotsList` of role letters alone | the role letters it goes under, or never goes under |
| `members` | the words its `slots` name, with their English | each word with its English |
| `slots` | a `slotsList` of what is refused | the words there are none of, or that never take `-x` |
| `partner` | `slots`, `partner`, `at` | what the word needs, refuses or may have beside it, or in the same scope |
| `at` | `slots`, `at`, `notAt` | where the word may stand, or never stands |
| `count` | `count` | how many of a kind one scope holds |
| `reach` | `reads.family`, `reads.classKey`, the family row's `traits` | how far the word reaches, and how it orders with the others that reach as far |

  A rejection row's `advice` is rendered by its home, `near ROW`. A template reads no `summary`, `message` or other string written by hand. It never guesses what a field leaves out: it needs a word for each slot field, and refuses a row whose rule a `predicate` runs or whose slots leave out which word they are of. A word with no English fails the render, not the check. The check can't tell whether a sentence says the rule its section teaches, so read the sentence a template writes (`--homes`) before you put it in a section.
- **Homes of summary text:** a summary sentence that gives a reading, a choice between accepted forms or a near miss is rendered from the data that holds it, in place of `agentText`: the [table of homes](#owned-text) says which field each kind comes from.
- **Sound rows:** `sounds` (`src/grammar/sounds.ts`) holds the rules of sound and singing, one to a row, and backs the agent summaries of the pages that teach them ([phonology](../grammar/beginner/phonology.md), [phonotactics](../grammar/intermediate/phonotactics.md), [letter names](../grammar/intermediate/letter-names.md), [voicing](../grammar/advanced/singability.md)). No engine reads them, since the parser reads written forms, so a sound row has no witnesses and no status. Its fields are `id`, what the rule is `of` (`SOUND_KINDS`), the case it holds in (`when`), the `rule`, what it gives `each` form, what follows from it (`so`), `examples`, and its `cite`, checked as any row's is. A section's summary states the row only when the row cites that section, and a row no summary states fails the check. `src/grammar/sounds.test.ts` holds the letters and their IPA to the code that spells and voices them.

A reject witness must fail with its row's rejection (`src/grammar/check.test.ts`).

### Ids, reading keys and solver entries
<a id="row-keys"></a>

The registry of construction and rejection ids is derived from the rows (`src/grammar/registry.ts`). A summary, a message or a reader note is output text (`ConstructionError`'s message, the reading prompt), so it moves between rows character for character. A rejection id the parser raises before any row carries it takes its entry from the file's `unruledMessages` until a ruling gives it a row.

The reader's classification keys live on the rows: a construction row names the key its reading gives in `reads.classKey`, else the key its id maps to in `idKey`, and a frame key is a form of its family row (`forms`). A frame key's anchor is that form's, the section where a learner first meets the frame, and a construction row's cite, which says where that row sits, never moves it. A key no row states fails, and so do two different notes for one key (`src/grammar/check.test.ts`).

A row's `solve` entry is a template or a function by name (`{ fn }`), and a `fn` entry carries the rule texts and head terms its function writes, so the function keeps only the guard and what it computes. A `fn` is a key of `SOLVE_FNS` (`src/interpret/solve-fns.ts`), held as [functions that stay](#functions-that-stay) are. An entry's `table` line makes it one row of the translation table, and the rows are the table's only copy.

A construction row's `prefer` states the form the realizer writes where several forms mean the same, one [canonical choice](realizer.md#canonical-choices).

### A family's traits
<a id="family-traits"></a>

- **Trait:** one of a family's scope traits, stated in its row's `traits` (`src/grammar/traits.ts`): the glossary's [seven traits](../grammar/beginner/clause.md#which-covers-which), each value taught in [how far a word reaches](../grammar/intermediate/word-reach.md); a member row states only the keys where it differs from its family.

A family row's traits derive its profile's `seat`, `order`, `remark`, `escapes.holder` and `asks`, a member's own `layer: ground` derives its cases and its own `layer: claim` in a family of remarks its place under the act word (`deriveFamilyRow`, `src/grammar/traits.ts`; [pair table](interpreter.md#pair-table)), and `layer` and `carry` derive the row's `carries` and `inShortReply` ([discourse slots](interpreter.md#discourse-slots)). Each derived field's cite is written beside the traits (`orderCite`, `layerCite`, `ownerCite`, `caseCites`, `carryCite`), a row the rule does not fit states its override with its cite (`carrySlot`, `shortReply`), and the row blocks and section stamps read the derived fields. The field still written, a member's `escapes`, agrees with the traits (`src/grammar/traits.test.ts`), and where they disagree the fix is the trait.

- **Reach:** the one ordered scale `word` < `operand` < `span` < `clause` < `onward` < `sentence` < `talk` (`TRAIT_REACHES`, `src/grammar/traits.ts`), the values of `traits.reach`. A frame form's `reach` and a scope keep their own values, and each has its level on the scale ([positions and scopes](#positions)).
- **Its `/b/`:** a `/th/` or `/h/` word's `hosted`, and that of a landmark lateral on `/ɡ/`, lists the jobs it has for a `/b/` right after it (`HOSTED_JOBS`), `[]` for none, or a list by kind of word (`when`). Every `/th/` or `/h/` overlay row states it, which the row check holds; an attitude, a number word and an ordinary `/h/` word have it from `sentence.hUnitRule.H`, a holder and a say word from their family's row. The one row `hostedJob` refuses a `/b/` of a kind no job takes, by the table in `src/grammar/hosted-kinds.ts`, and its message names the word's jobs.
- **Depends on:** a construction row's `dependsOn` (`DependsOn`) names what its rule reads beyond the word and its neighbor: `none`, `antecedent`, `clause`, `fence` or `priorSentence`. It is no size, so it is no reach; its block line reads `depends on:`.

### Word-kind traits
<a id="written-traits"></a>

- **Word-kind traits:** what a closed word kind states once, on the rows as written, and `writeTraitRows` (`src/grammar/expand.ts`) writes out into the rows the engines read, each in its place:
  - `seats`, the role letters the kind fills, on its allowed `word` row: written as `slots: [{ letters }]` and `slotsList: "allowed"`. `endings` is the same for the endings it takes.
  - `complementOf`, on a reserved row, names its twin in the same file: the row takes the twin's rejection id. With no `slots` of its own it takes the letters the twin's `seats` and its other complements leave over (at most one complement leaves its slots out), or, where the twin lists no allowed letters, the twin's `slots` and `slotsList`.
  - `retired`, on a closed row: its rejection id (the row's id), `slots` and `message` come from its entry in `RETIRED_ROOTS` (`src/grammar/retired-roots.ts`), one list of every retired root, each with its own id and message; the row keeps its decision, advice, cite and witnesses.
  - The plural trait (yes, reserved, closed) is `pluralOnPos`'s `seats` and its complements. There is no host trait: no two host rows share a field.

  `GRAMMAR_FILES` (`src/grammar/index.ts`) holds the files with the traits written out, so a reader that does not expand sees the rows as before; `GRAMMAR_SOURCES` holds them as written. The row check (`checkTraitRows`, `src/grammar/check.ts`) holds a new word kind to its traits: an allowed list of letters or endings only is written as `seats` or `endings`, a reserved row that shares its rejection with such a row names it in `complementOf`, and a retired root is `closed`.

  These rows stay as written, since no trait writes them back field for field: `roleCompoundSlot` (three slots) and `hookedJoinSlot` (`notBl`); the twins in two files, which `expandRows` cannot join (`joinDetail`, `stackedJoinResume`, `sameRoleSides`, `reserved.sayPlural`); `reserved.spanSlot` and `reserved.spanSlotTopicAside`, which complement two rows by bracket; `number.reserved.degreeCount` and `number.reserved.degreeRank`; the ending rows `sakeEnding` (a rejected list), `unpickedEnding`, `reserved.identityEnding` and `reserved.sameRoleEnding`; the plural rows `word.plural.*`, `joinPlural`, `tagPlural`, `reserved.tagPairPlural`, `reserved.pointerSharePlural`, `genericPlural`, `numberPlural` and `pluralInterjection`; the host rows `holderHost`, `sayHost`, `wNoHost`, `standInHost`, `slotlessHost`, `asOfPerHost`, `reserved.blNoHost` and `hostedJob`; and the retired root `retiredDespiteHinge` (a partner row). A complement that keeps its own slots (`reserved.pointerSlot`, which leaves `/h/` to the say word, and the others) still names its twin.

### Shared tables
<a id="shared-tables"></a>

- **Shared tables:** a rule that rows of several families share, stated once and named on each row, which stays in its own family's file; `writeTraitRows` writes them out first, in the same pass as the word-kind traits, and throws on a row that also states a field its trait writes:
  - `anaphor: { kind, side }`, with one table keyed by anaphor kind (`ANAPHORS`, `src/grammar/anaphors.ts`): each kind's bound `dependsOn` (`antecedent`, or none for a kind bound at the word, the pointer's and the group's) and its unbound behaviour (`open`, a reading with `dependsOn: "none"`, or `rejected`). A bound row, or an `open` unbound one, gets `reads.classKey: "anaphor:<kind>"` and the `dependsOn`; a `rejected` unbound row gets its id as its rejection and `bind: { kind, state: "unbound" }`.
  - `offset: true` on a `partner` (D-10's offset from now): its `amount` is written as its `slot`, so the offset is the number partner itself.
  - `sharedAfter: { series, root? }`, the shared item after a list join: written as a required adjacent `partner` before the word, from the series (and its one member where the row names it), and `at: ["afterListJoin"]`.
  - `members`, a folded group of rows that differ only in their member (the hand-written `overlay.<sense>.<letter>` rows): on a row with a `memberId` template and no `eachMember`, one row per key, in key order and in the row's place, the key as the root of the slot that names the set. A member states only its `summary`, `reader`, `taughtAt`, `cite`, `noTeaching` and witnesses; its lists follow the row's. Unlike an `eachMember` row, it names its members, so a group may be part of a set. `grammar-rows --mark-teaching` and `--add-verdicts` find a member's entry by its row id.

  The row check (`checkSharedRows`, `src/grammar/check.ts`) finds a row as written that one of these would write the same and that does not use it, and two or more rows next to each other that a `members` row would write. These stay as written, since no shared trait writes them back field for field: `resolve.tag.each` (a `fence` reach), `hookedJoinUnbound` (a rejection with no `bind`), the `dependsOn` of `pointerUnbound` and `tagUnbound`, which their kinds' other rows do not state; `standInHostUndo` (a stand-in partner, no number); and the overlay rows whose group is one row, whose other fields (`reads`, `solve`, `prefer`) differ from their neighbours', or whose group stands apart in its file, since a fold there would move rows and with them the section stamps (`overlay.alreadyLasting.adverb`, the closed hinges of `because.ts`, the as-of and likeness pairs, `overlay.ability.adverb`, `overlay.ability.nextDescriber` and `overlay.ability.verb`, one sense at three letters).

`expandRows` (`src/grammar/expand.ts`) writes a row's word-kind traits out, then each set row out into its member rows. The golden `src/grammar/fixtures/expand-rows.jsonl` holds every expanded row with its file, one a line, and `src/grammar/expand-rows.test.ts` fails each row that differs from it, naming the fields, so a row that a trait or a table writes out must equal the row it replaces. After a change to a row that you mean, rewrite the golden with `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` and read its diff.

### Functions that stay
<a id="functions-that-stay"></a>

A rule that stays code is a key of `PREDICATE_FNS` (`src/interpret/predicate-fns.ts`), of `REALIZE_FNS` (`src/realize/realize-fns.ts`) for the realizer, or of `WORD_SHAPE_FNS` (`src/forms/word-shape-fns.ts`) for a word's shape ([the shape rows](shape-rows.md#shape-rows)), with a reason and one line on why, so renaming or removing one fails `tsc`. A key of `WORD_SHAPE_FNS` is a check on a shape, a field it computes, a rewrite of its analysis (the number stems' folds), or a rule that stays hand-written. Each test fails a row's name that is no key and a key no row names (`src/interpret/predicate-fns.test.ts`, `src/realize/realize-fns.test.ts`).

- **Reasons:** `classifier` picks an outcome by first match, `reader` writes a reading rather than a rejection, `resolve` is a rule of the resolve stage, and `field` waits on a field no row has yet.

### Teaching witnesses
<a id="teaching-witnesses"></a>

An accept witness is a plain string, a **plain witness** that no learner needs to see, or `{ text, teach: true }`, a **teaching witness** that the row says the page shows. The mark is a literal, so a grammar file stays literals only, and `retie-docs` respells the text as it does any string literal under `src/`. A set row's witness with `{member}` is filled in per member. The row check (`npm run grammar-rows -- --check`, in the build) fails a teaching witness that stands as an example in no section its row cites (`src/grammar/teaching.ts`), so an edited or deleted page example fails the row that names it. The check reads two places, with every HTML comment (generated blocks, agent summaries) taken out: an example block's Ageben text, as `exampleBlocks` (`src/lint/free-english.ts`) reads it, where the witness stands as a run bounded by the example's ends or by spaces, such as one sentence of a dialogue block; and an inline code span in the section's prose, which the witness fills whole, its final period aside. A row's generated block shows its teaching witnesses on a `teach:` line, separated by `;`, after the `accept:` line, which shows the first witness.

**The rule.** Every `allowed` construction row that quotes a sentence of a grammar page has a teaching witness in that sentence's section, so a learner sees the row at work where its rule is stated. A row meets it on a section that shows none with a reason in `noTeaching`, an object keyed by the quoted cite's anchor (`{ "clause.md#adjective-detail-w": "…" }`): the row states a rule with no sentence of its own, or the section comes before the forms a sentence of the row needs. A reason covers its one section, never the row's other cites. A set row's plain witness is copied to each member row, so one teaching witness on the set row meets the rule for all of them. The row check fails each quoted cite that meets neither, and a reason on a row that is not `allowed` or under an anchor no quoted cite of the row names; a cite on an editor note under `docs/meta/` is outside the rule. To meet it, reuse a section example whose parse uses the row before writing a new one; a new example obeys every rule a page example obeys ([marking Ageben](grammar-docs.md#marking-ageben)).

## Families with rows
<a id="families"></a>

A family is a folder under `src/grammar/`, its files named by rule group, or one file until it passes the [file size limit](code-layout.md); each file's `prose.judged` lists the pages whose prose it judges, and `summaries.order` orders the [summary sentences](#owned-text) of the pages it orders. A family row may carry only a frame key's form, with no rule of its own. A row cited only on a meta page has no block on a grammar page, and the check reads its cite on the meta page.

## Statuses
<a id="statuses"></a>

Every construction row, word rule and exception has a `status`, and the check fails one that lacks what its status needs (`src/grammar/check.test.ts`):

- **`allowed`:** accepted with a real reading; needs a cite.
- **`unruled`:** accepted with no real reading (a bare gloss, no job, or an `unsettled` reading); needs a cite.
- **`open`:** a rejection with no reading yet; needs a `note` saying what is missing.
- **`closed`:** a rejection ruled out; needs a `decision`, a D-id or an anchor on [design decisions](design-decisions.md).

A cited `allowed` row that enforces a rejection states a taught rule, so its rejection counts as ruled.

- **Reservation row:** a row with status `open` or `closed`; it needs a reject witness, or `noSpelling` when it has no form to write down, and only it carries `advice` and `site`.

A `noWord` row raises no rejection id, so a second pass (`wordShapeHit`, `src/forms/word-shape-rows.ts`) lays its `wordShape` over the word only after a failure, and the error keeps its class and gains the hit as its `shape`. The rows check holds each shape to its own row's rejects, and no shape matches a word on the grammar pages that parses (`src/grammar/word-shapes.test.ts`). The reservation rows are the generated entries of [unassigned and reserved forms](unassigned-reserved.md) (`src/grammar/render-reserved.test.ts`).

## Cites and verdicts
<a id="verdicts"></a>

A cite is `{ anchor: "page.md#id", quote }`, and the quote must stand in the anchor's section, compared with whitespace, `*` and `_` removed, so the check fails when a page loses the sentence. A row's first cite is where the row sits, and its generated block goes beside that section's agent summary.

**What a row quotes.** A row quotes what a learner reads, and quotes it whole, so an exception that a sentence gains is in the quote or fails the check:

- **the sentence that states the rule,** or several that follow each other. Rows that each rest on one clause of a sentence all quote the same one;
- **a list item,** with its mark or without. One sentence of a longer item will do;
- **a table row,** all its cells, with its outer bars or without, where no sentence states the rule.

The check fails a part of any of these and prints the whole to quote (`src/grammar/cites.ts`). The row then says as much as its quote: what the quote adds (*unless*, *only*, *back to the last fence*) is a field, a witness or an exception of a row, or the difference is [settled](#settling). An example line is no quote. Where the section shows the rule in none of the three, the cite is **bare**: `{ anchor, noQuote: "<reason>" }`. The check fails a row's cite with no quote and no reason, and a reason beside a quote. No cite quotes an agent summary, which only agents read: the check fails a quote that only a summary holds, on any page.

Every sentence with an absolute (*always*, *never*, *only*, *every*, *no*) on a judged page has a verdict:

- **backed:** a row's cite quotes the sentence.
- **noise:** an entry in the file's `prose.noise`, with the quote and one clause on why the sentence states no rule.
- **pending:** an entry in `prose.pending`: the engine accepts what the sentence rules out, or no field can state the rule yet.

A noise or pending quote is checked like a cite, so a reworded sentence loses its verdict and fails until someone judges it again.

- `npm run grammar-rows -- --form-triggers [PAGE|BAND…]` is a report and never fails. It lists the prose sentences that hold a backticked form or letter and one of *before*, *after*, *must*, *cannot*, *instead*, *default*, and have no verdict, counted per band. With no name it lists those of every stage page.

### Owned summary text
<a id="owned-text"></a>

Every stage page has its agent summaries written from the grammar files, and nobody edits a summary line on one. The pages with no rows, such as the recipe pages, keep summaries written by hand ([agent summaries](grammar-docs.md#agent-summaries)). Each sentence has one owner (`src/grammar/summary-text.ts`):

- **A row** (a construction row, a member of a `members` group, a word rule, a family row or a pair exception) owns a sentence in its `agentText`: `{ anchor, says }`, where `says` is the sentence as the page prints it, with each fragment's `{data-form=…}` tag. A second sentence of one owner in one section gives both a `name`. Where the row's fields cannot state a part of the sentence yet, `pending` says why.
- **A row whose fields say it** names a template in place of `says`: `{ anchor, template }` ([templates](#rows)). The order list names it as it names the row's own text.
- **A row that shares the sentence** names its owner instead: `{ anchor, saidBy }`.
- **A sentence no row states** is owned by the file, in its `summaries.texts`: `{ anchor, says, kind, why }`. The kind is `pending` for a rule no field can state yet, and `noise` for a sentence that states no rule of form, with what it is `about` (`NOISE_KINDS`, `src/grammar/claim-types.ts`).
- **A data home** gives a sentence in place of owned text (`src/grammar/summary-homes.ts`), and the order list names it by the home:

| Sentence | Home | Name in the order list |
|----------|------|------------------------|
| what a form means | the row's reader note, `reader.says` | `reader ROW` |
| which accepted form to choose | the row's `choose` | `choose ROW` |
| a near miss | the `advice` of the rejection row that rules the confusion out | `near ROW` |
| a rule of sound or singing | the [sound row](#rows) | `sound ROW` |
| a root's shape: its tail, its size vowel, a tail suffix, a place name | a template over the tail and place-name rules `convert-word` reads (`src/grammar/root-text.ts`), its examples held to the lexicon's `kind` and `shape` columns by a test | `root NAME` |

A sentence that a home is to replace names it in `home` (or `drop`, for one that only points elsewhere) and still renders until the user has reviewed the two side by side. Then the entry goes and the order list names the home; a sentence the user keeps loses its `home` and stays owned text. A row's own sentence waits the same way for the template or the near miss its `home` names, or for a list of them where it says the rule of two rows.

One file orders all the sections of a page, in its `summaries.order`: `{ anchor, order }`. A sentence is named there, and in a `saidBy`, by its owner (a row's id, `family F`, `pair OVER/UNDER`, `noise` or `pending`), then `#NAME` when it has a name, then ` (FILE)` when another file holds it. One list names every sentence of a section, whichever files own them, and the check fails one that leaves a sentence out.

- `npm run grammar-rows -- --render --write` writes the lines. Without `--write` it fails a line that differs from its render and shows the sentences that differ.
- `npm run grammar-rows -- --summaries [PAGE|BAND…]` counts, per page and per band, the sentences from a template, from row text, from noise-kind text, from pending-kind text and from each data home, and lists each with its owner. It counts the rules only owned text states, and its list opens with them, by row, each with the field it lacks (its `pending`, or a pending text's `why`). It never fails.
- `npm run grammar-rows -- --own-summaries [PAGE|BAND…]` is the coverage report: each summary sentence at a base commit beside the one the page has now. It never fails.
- `npm run grammar-rows -- --homes [PAGE|BAND…]` is what that review reads: each owned sentence whose `home` waits beside what the home gives, with the forms only the owned text holds. The report goes to `tmp/out/summary-homes.md`. It never fails.

### Exceptions
<a id="exceptions"></a>

A sentence that states an exception to a rule is quoted by the row that holds the excepted case, and that cite names the rule in `exceptionTo`: `{ anchor, quote, exceptionTo: "word.reading.join" }`. The rule is a row's id or `family F`, or `page.md#id`, the section that teaches it, where no row states it. Any cite of a row can carry it, so the exception has the witnesses and the [teaching witness](#teaching-witnesses) its row needs, and a page that rewords the exception away fails the row's quote. The row check fails an `exceptionTo` with no quote, one that names its own row, and one that names no row, family or section.

An exception that another field states needs no `exceptionTo`: a word rule's `exceptions`, a partner's `unlessEnding` or `except`, a template item's `except`, a scope order other than text order, a pair exception, or a fixed phrase of the join grid (`idiom`, whose `cite` is the sentence that teaches it). `npm run grammar-exceptions -- --write` lists them all, by kind, on [grammar exceptions](grammar-exceptions.md).

## Section stamps
<a id="stamps"></a>

Each generated row block on a grammar page carries one **stamp** line, right after its first line (`src/grammar/stamp.ts`):

`stamp: #ID | rows HASH | prose HASH | confirmed by WHO DATE, prose changed`

- **rows** is a hash of the rule-bearing content of every row, family and pair exception the block shows: every field but those that are only words about the row (cites and their quotes, notes, decisions, advice, the registry's lines; `WORDS_ONLY`), witnesses included. It reads a [teaching witness](#teaching-witnesses) as its text, so marking or unmarking a witness changes no stamp. It is taken from a canonical dump of the rows, never from the rendered block, so a change to the block's format changes no stamp.
- **prose** is a hash of the section's prose and agent summary when the stamp was written: the heading's lines up to the next heading, with every generated block and badge left out.
- **On a stage page** the summary is [row content](#owned-text). *rows* takes in the sentences the block's rows own, their fragment tags left out, and *prose* leaves the summary line out.
- **The rest** says how the stamp was written: `first stamp by WHO DATE`, or `confirmed by WHO DATE` with `prose changed` or `prose unchanged`, against the prose hash of the stamp it replaced. WHO is `agent` in a Claude Code session and `user` otherwise.

`npm run grammar-rows -- --render` fails a block whose rows no longer hash to its stamp, with or without `--write`, and shows what changed. `--render --write` keeps a stamp line as it finds it and rewrites the rest of the block. It gives a new block its first stamp, since the new block's rows quote the section already.

**Confirming.** `npm run grammar-rows -- --confirm PAGE#ID` prints the same comparison for each block of the section the id is in, then writes a new stamp on each. Run it after editing the section's prose and agent summary, or after reading them and finding them still right. The stamp forces that look; it does not judge the sentence. A confirm with no prose change is the case to audit, which `--bare-confirms` lists.

## Positions and scopes
<a id="positions"></a>

A position is a site in the parse tree where a rule runs, shared by the parser and the hook-job pass (`POSITIONS`, `src/grammar/types.ts`), and not a realizer slot. A live row with a field the parser cannot read fails every parse with an error naming the row (`src/parse/enforce-rows.test.ts`).

A scope is what a partner or a count reads (`SCOPES`, `src/grammar/types.ts`). Each scope has its level on the [reach](#rows) scale (`SCOPE_REACH_LEVELS`, `src/grammar/traits.ts`): `unitList` and `listPart` are `operand`, `island` is `span`, `clause` is `clause`, `sentence` is `sentence` and `talk` is `talk`. A frame form's reach (`FrameReach`, `src/parse/scope.ts`) has its level the same way (`FRAME_REACH_LEVELS`): `adjective`, `noun` and `list` are `operand`, `word` is `word`, `nested` is `span` and `clause` is `clause`. Both keep their values, since the parser's sites, the reader, the realizer and `find.mjs` branch on them, and two scopes share a level, so no rename makes them one list.

## Claims
<a id="claims"></a>

A row's witness proves one example. A **claim** proves the sentence around it: `claims`, beside `prose` in a grammar file, says as typed data what a page's sentence says of the grammar, and the build tries it on every word the sentence speaks of. A claim is literals only (`Claim`, `src/grammar/claim-types.ts`), and sits in the file whose rows cite its section. Each quotes its sentence, and a sentence may have several claims.

| Kind | Holds when |
|------|------------|
| `works` | the parser accepts the frame with every fill |
| `refused` | the parser refuses the frame with every fill, each time with the rejection `by` names, or for [a word that is none](#claims-no-word) |
| `worksIn`, `soWorksIn` | every fill the first frame accepts, the second accepts; a fill the first refuses is left out, since the sentence says nothing of it |
| `given`, `follows` | the solver says `follows` follows from `given` with every fill |
| `given`, `notFollows`, `answer`, `yesFrom` | with every fill, the solver gives `answer` to `notFollows` after `given`, and *yes* to it after `yesFrom` ([what does not follow](#claims-not-follow)) |
| `untestable` | never run: the reason says what about the sentence no parser or solver can check ([when](#claims-untestable)) |

A frame is Ageben text with one gap, `…`, which may stand inside a word: `x… zalazun vezuyol.` with words that have no letter of their own as its fill puts each under one role letter, so two frames compare a word under two. A gap that stands twice in a claim's texts takes the same word each time. One that names an ending by its job, `…-resume`, takes that word on that ending (`zowal`, then `zowar`), and a plural `-x` stays, so a claim can say that every root on one ending means the same as on another: `… vowurol. …-resume vehohel.` gives `… vehohel.`. The gap then holds one word.

**What keeps a claim honest.** A claim that says less than its sentence would pass unseen, so a claim fails when:

- its quote is not one or more whole sentences of the section, so an exception added to the sentence breaks it (a claim quotes no table row)
- a fill finds no word to try
- its sentence names a [form](#claims-forms) that no frame holds and no word tried is, over all the claims of the sentence, or a part of a word with no form tag
- its sentence says *any*, *every*, *all*, *each*, *no* or *other* of a [group](#claims-groups), and no claim of the sentence has a fill of that group
- something narrows its fill that neither the sentence nor a rule says ([words left out](#claims-left-out))
- nobody has [compared](#claims-stamps) it with its sentence as the two stand

When a draft fails, first ask whether a reader of the sentence would try the words that break it. If they would, the claim is false, and [the sentence or the parser](#settling) is what changes, whatever rule refuses them.

**`pending`.** A false claim whose fix is wording changes the sentence, and any row message that says the same. One whose fix would change what the parser accepts or how a form reads keeps its claim, with `pending` and the reason, until the user rules which side changes ([settling a difference](#settling)). When only some words of a group break a claim, a second claim beside the pending one guards those that hold. A pending claim that comes true fails until its mark is taken off.

### The forms a sentence names
<a id="claims-forms"></a>

A form in backticks is read as what it is (`src/forms/named-forms.ts`), and a word holds it when the parser reads it there, not when the letters stand somewhere in it:

| The page writes | It is | A word holds it when |
|-----------------|-------|----------------------|
| `-r`, `x`, `bl-` with a form tag | the member the tag names, or several in a row | a part of the word in that member's place is spelled so: `h` as the adverb letter by `hual`, not by `zahelan` |
| `/h/` | the role letter it writes, with no tag | the word stands under that letter |
| `+25%`, `w#2` | a written number, in any role or in the one it writes | its number is the same, spoken or written |
| `w#N`, `±0eK`, `_NxROOT` | a pattern: a capital is any digits, `±` either sign, `xROOT` any root after a numeric prefix | the pattern with the word's own digits is its number |
| `zowar`, `azozo` | a word, or a word's root or citation | it is that word, or has that root |

A word the word grammar has no shape for has no parts, so it holds a role letter at its front, an ending at its end, and any other part between.

A form that a sentence names only to leave it out (*with no `/z/` word*) needs a claim that tries it too, which shows the case the condition sets aside.

**The tags come from the page.** A claim's quote holds the form tags of its sentence, since `npm run claims` reads no page. Write a quote without them, then run `npm run grammar-rows -- --tag-claims`, which copies them from the page. `--check` fails on a quote whose tags are not the page's.

### A word that is none
<a id="claims-no-word"></a>

Some refusals are of one word and have no rejection id. A `refused` claim then names what is wrong with the word:

| `by` | The word |
|------|----------|
| `"noWord"` | the word grammar has no such shape: `zlazozon`, `zwuz` |
| `"notInDictionary"` | the shape is a word's, and the dictionary lacks the word: `zovemem` |

The word at fault is the same one of the frame with every fill, and may hold the gap (`zl… vowurol.`). A typing error is refused the same way, so a claim fails when any other word of the text is none, when the text parses, and when a rejection id refuses it, which the claim must then name. A refusal of a sentence whose words are all words is no such case, even when it has no id. To claim that the dictionary lacks one word of a root, claim beside it that it has another (`works`), since a root it lacks is refused too.

### What does not follow
<a id="claims-not-follow"></a>

A sentence may say what a form leaves open (*says nothing about who does it*) or what it rules out (*is not never*). For *Azozon wishes for sitting, whoever sits*:

| Field | Holds | Here |
|-------|-------|------|
| `given` | what is said | `zazozon valom dorl ….` |
| `notFollows` | what does not follow from it | `zazozon valom dorl zazozon ….` |
| `answer` | `"unknown"` when it is left open, `"no"` when it is ruled out | `"unknown"` |
| `yesFrom` | a text that it does follow from | `zazozon valom dorl zazozon ….` |

- **`yesFrom` shows that the solver can read the question.** A question it can't read also gets no *yes*, so without this text a claim could hold for the wrong reason. Most often it is the question itself, said as a statement.
- **No other answer passes:** not *beyond*, not a refusal, not the other of the two answers. An *unknown* fails too when the solver left out part of what `given` says, since that part might have said more. The act word of a question or a command is no such part, since the sentence claims nothing; where two act words stand together it is.
- **Ask what a reader might wrongly take from the sentence.** A wish is no act, so `zazozon ….` never follows from one, and asking it would show nothing about who sits. Asking whether Azozon wishes for *his own* sitting does.
- **`widen: true`** asks the solver with its `widen` switch on, in any claim with `given`: a compound, or a numeric prefix that keeps the kind, is then also the kind its last root names (`dolamaxezuyol` is `dezuyol`). A claim that holds without it fails, and the printed reading says that the switch is on.
- `unanswered` leaves out a word that the solver can't answer for, and never one whose answer goes against the sentence. A *no* to what the sentence says follows goes against it, unless the slot has `says: "no"`: the sentence does not speak of that word, and `why` says so (`huvur` is *no longer, for now*, and no resume).
- The gap may stand in `notFollows` alone, as when `zeyen vowurol.` leaves open whether anyone named walks.

### Word groups
<a id="claims-groups"></a>

`src/grammar/word-groups.ts` lists the groups that sentences speak of: nouns, verbs, content words, channels, sake words and the rest. Each has the phrases the pages call it by after *any* or *every* (`noun`), the places its words stand in, and the slot that picks them out. A fill names a group, and with `as` its place when it has several (`{ group: "noun", as: "subject" }`), so *any noun* is tried on the same nouns wherever it stands. The place is no limit: it is the letter the frame needs. A fill may also be two or more picks in a row.

- **A phrase that no group has fails** until you add it to a group's `phrases`, or, when it names no group of words, its noun to `NO_GROUP_NOUNS` (*any time*). A phrase that names none though its noun may goes in `NO_GROUP` (*no hinge*). A phrase that two groups have takes a fill of either.
- **A group holds only words that some sentence takes.** A word that breaks a rule on its own, whatever its place (`enforceWord`, `src/parse/enforce-word.ts`), is in no group, so no claim has to leave it out. `except` takes out the rest. Roots left out or taken for how their letters read are named by the jobs of those letters (`feelingTail`), never by a list, so a respelled form changes which they are.
- **A slot in place of a group** stands for one word, which is part of the frame, such as `om blazozon` as the one hook tried beside each noun. A slot that finds two words fails.

### Words left out
<a id="claims-left-out"></a>

A claim that covers less than its group says why, in one of three ways:

- **The sentence says it.** A limit is a slot in the fill's `only`, and `said` quotes the words of the sentence that make it: `only: [{ said: "on `-n`", endings: ["named"] }]`. A limit that leaves only forms the sentence names in backticks needs no `said`. One that leaves no word out fails.
- **A rule says it.** `leftOut` lists the rejection id of the rule, and every word the parser refuses for that id is left out. A word refused for any other reason breaks the claim, and an id that refuses no word fails. The words that the first of two frames refuses are listed the same way in `firstLeavesOut`.
- **The solver can't answer.** In a claim with `given`, `unanswered` is a list of slots, each with its reason (`why`), for words that the parser takes and the solver does not say *yes* for.

### Rule sentences and claimed pages
<a id="claimed-pages"></a>

A **rule sentence** is a prose sentence of a stage page that names a form, that a row quotes, and that speaks of a whole group with *any*, *every*, *all*, *always*, *never*, *no*, *only*, *none* or *each*. `npm run grammar-rows -- --claims` lists each one, beside the sentences that say one thing works like another (`claimSentences`, `src/lint/claim-sentences.ts`). One marked `NO CLAIM` stands with the rows that quote it: what each takes, and what it refuses by which rejection id, which a `refused` claim can start from. A sentence with a [`noise` verdict](#verdicts) states no rule and needs no claim.

A page whose rule sentences all have one or the other is **claimed**: a grammar file lists it in `claimedPages`, beside its `claims`. `--check` then fails on a rule sentence of that page with neither, and prints what `--claims` prints for it.

### Reading and comparing a claim
<a id="claims-reading"></a>

`npm run grammar-rows -- --claims [PAGE]` prints each claim in plain English under its sentence (`src/grammar/claim-reading.ts`), written from the claim alone, with the words each rule leaves out, an example of each, and how many words it tries. A solver's claim is read by the parser alone there.

**Before a reader compares them**, the writer reads its claims back against each sentence, and asks:

- Does each *any*, *every*, *only* or *no* try every letter, ending and member it speaks of?
- Does a claim show what *only*, *one of* or *in place of* rules out, as well as what follows?
- Does each clause left, a reason or an aside too, have a claim or an [`untestable`](#claims-untestable) line?

#### Stamps
<a id="claims-stamps"></a>

`data/claim-stamps.csv` has a line for each claimed sentence and each group: who compared it and when, and a hash of the sentence and its claims, or of the group's phrases, places and slots. `npm run grammar-rows -- --check` fails on one that has changed since. The words tried are in no hash, so a new root changes none, and a changed group is compared once and not in every claim.

**Who compares.** A reader that did not write the claim: a subagent with a fresh context, given the files that `npm run grammar-rows -- --claims --brief DIR [PAGE#ID|group:ID]…` writes and nothing else. They hold what nobody has confirmed as it stands, or the part of it that the names after `--claims` narrow it to. Before you start the reader, add to `groups.md` what each phrase under *Phrases with no section* means, and what a group leaves out where the file says *not known*. The reader's brief forbids `src/`, other scratch files and a search of the pages. It answers *the same*, *the claim says less*, *the claim says more* or *they say different things*, with the words that differ. Fix the claim or the wording, and settle every difference with a probe of what the group picks and leaves out; then give all that changed to a reader again, and stamp each with `npm run grammar-rows -- --confirm-claims PAGE#ID|group:ID`.

**Two rounds, then stop.** The first round compares every claim, and the second only what was changed after it. A third reader always finds one more kind of word under an *only* or a *never*, so there is no third round. After the second, sort what the reader found:

- **The claim is wrong:** it *says more* or *different things*, or the sentence is false. Settle it now, and have a reader compare that sentence alone.
- **The claim says less:** add the words at once when one more fill or frame does it. Otherwise leave the claim as it is, stamp it, and log what it leaves out as one [follow-up](../../.runner/node_modules/story-runner/docs/backlog.md#follow-ups) for the story, a line for each sentence.

### When a sentence is `untestable`
<a id="claims-untestable"></a>

Claim every part of a sentence that a tool can check, and give `untestable` only for a part left over, beside those claims. A part is left over when it says:

- whose a stance or a want is, or how settled it is, which no question of the solver asks
- how a word is said or printed, or who a sentence is said to
- advice: a default order, a memory aid, what is odd to say though it is a sentence

A word the parser refuses is never left over, though no rejection id names the refusal: [claim that the word is none](#claims-no-word).

Before you write that the solver cannot answer, ask it (`npm run -s reading -- probe`). Where it does not yet answer a question it should, claim what the parser answers (`works`, `worksIn`), name the gap in the reason, and log it as a [follow-up](../../.runner/node_modules/story-runner/docs/backlog.md#follow-ups).

### The words a claim tries
<a id="claims-words"></a>

The words come from the word lists and the form tables, never from a page (`src/grammar/claim-words.ts`): every member of the closed sets, number words of each marker, digit count and tail, some with an exponent of its own digits, a few words of each open-ended shape (a compound, a role compound, a lateral, a holder, a reach word, a word with an ability vowel, a feeling word), the dictionary's roots, and each root a fill names, after a number body as a numeric prefix too when the fill has a `body`; a fill with a `body` and no root tries the prefixes on a common root. A written span is no word of the lists, so a frame writes one, with the gap inside it or beside it (`zalazun d[…] varuyol.`). One word of each **kind** is tried: two words are of one kind when the parser's reading of them differs only in the letters of a root that no row names, is no sake and stands in no frame or fill of the claim. A word that breaks a rule on its own, such as a [retired root](#rows) in its old role, is no word, and a hooked join (`zaxar`) is tried only for a slot that names its seam or its hook's vowels, since it stands for a place an earlier phrase names. A frame that writes `-x` right after its gap (`…x`) is tried only on words with no `-x` of their own. So a new root needs no edit to a claim. A fill of several slots tries every row of words up to 2,000, and past that each word of a slot beside three words of every other.

- **`npm run claims`**, the build's `claims` job, tries every claim the parser answers. It reads no page. It keeps each claim's last pass in `tmp/cache/claims.json`, keyed by the claim, the kinds it tried and what the parser is built from, so a changed claim runs alone and a change to the parser runs every claim. When the dictionary, the roots the rows name and the word groups are also unchanged, a claim is passed over before its words are found.
- **`npm run claims -- --solver`**, the build's `claims for the solver` job, tries every claim the solver answers: what `given` says is one turn, asked back in the same turn, so that a *you* or *we* is the same people, and the claim holds when the solver answers *yes* to `follows`, or as [`notFollows`](#claims-not-follow) says. It keeps its passes the same way, in `tmp/cache/claims-solver.json`, and a changed dictionary row of a word a claim says runs that claim too. With no pass kept it takes 1 to 3 minutes, so `npm run verify -- --changed` leaves it out, and `--since`, which `npm run land` runs, takes it in. A sentence that says two orders or two words mean the same takes two claims, one each way.
- **Both share their passes** with every other checkout of the clone (`claims-passes/` in the common git directory, `scripts/lib/claims-store.ts`), so a worktree doesn't try again what another tried on the same parser or solver.
- **Both split the claims they have to try** into parts that run beside each other, each in a process of its own: one part for each 400 claims of the parser or 50 of the solver, up to the most the machine's memory allows (`SPLIT`, `scripts/lib/claims-shard.ts`). So more claims make more parts, and nobody keeps a list. The claims are dealt by how much they ask, and those that ask the solver of the same texts stay in one part, which reads each text once. The last line says how long each part took, and `--jobs N` sets their number for one run, with the same output.
- **`npm run claims -- --words FILL`** tries nothing: it prints the first words of each kind that a fill picks, from the fill as JSON (`'{"group":"plan"}'`).
- **`npm run claims -- --every-word`** tries every word of a sample of the claims and fails when two words of one kind get different answers. Run it after a change to the kinds; otherwise only [`npm run full-check`](full-check.md) does.

## Tools
<a id="tools"></a>

- `npm run grammar-rows`: the rows' jobs, the [section stamps](#stamps)' included; `--help` lists its modes.
- `npm run grammar-rows -- --impact NAME…`: before a change, reports what a change to the rows NAME selects reaches (a construction id, an id prefix ending in `*`, or a grammar file): the rows, their teaching sections, the doc examples that use them by page and section with the `find.mjs` commands, the other rows whose witnesses use them, the links into their sections, the rejection rows near them, the regeneration steps that apply, and the engine tables. That last section gives, for each family in view (a family row, or the family a construction row reads), each derived cell it reaches: the profile fields its traits give, its `boundaryColumn` cells of the box table and its carried slot's row of the carry table. Each cell shows its cite from the cite map, and an override is marked as one. `wrap` and `composesWith` are marked *hand-written*. The section then lists the box and slot cells that cite a teaching section in view, and the rows in view that a word-kind or shared trait writes, with the fields it writes. It never fails. It lists what today's rows reach; the pages and code a new construction, a new spelling or a spelling rule brings in are still the author's to list, and `--help` names what else it does not see.
  - `--trait KEY=VALUE` (one of the traits a row states: `reach`, `order`, `layer`, `owner`, `carry`, `doubling`) derives the tables again with that trait set on the family rows in view, and prints in place of the report each cell whose value moves, with the sentence its cite quotes, each override that would then disagree with the derivation (one the rule now gives, or one whose field the row no longer derives), and each pair row that changes. A field the change would derive with no cite on the row prints as a cite the change needs. The box and carry tables read the traits of their own rows (the nested kinds' boxes, the columns' travelers, the slots' classes), so a family's trait moves their cells only through its carried slot.
- `npm run grammar-rows -- --mark-teaching [FILE…]`: marks as a [teaching witness](#teaching-witnesses) every plain accept witness that already stands as an example in a section its row cites, reading the rows as written, so it skips a `{member}` witness. It rewrites grammar files only: commit its output alone, then run `--render --write`.
- `npm run grammar-rows -- --teaching [PAGE|BAND…]`: reports each `allowed` construction row with a quoted cite whose section shows none of its teaching witnesses: the [rule](#teaching-witnesses)'s findings by page, which `--check` fails in the build.
- `npm run grammar-rows -- --adopt-examples [FILE…] [--from TSV]`: for each cite `--teaching` lists, makes the first section example of more than one word whose parse uses the row (its id or a member row's) a teaching witness of the row. With `--from`, it writes only the file's tab-separated lines: `ROW<TAB>EXAMPLE` adds a teaching witness, and `ROW<TAB>noTeaching<TAB>ANCHOR<TAB>REASON` a reason for one quoted cite; ROW is the written row's id, a set row's own and never a member's. It rewrites grammar files only: commit its output alone, then run `--render --write` and `--confirm` the sections it lists as stale.
- `npm run grammar-rows -- --add-verdicts [FILE…] --from TSV`: writes [cites](#verdicts) in bulk, one per line: `cite<TAB>ROW<TAB>ANCHOR<TAB>QUOTE` appends a cite to the row. Where two rows of a file share an id, the cite goes to the one that already cites its anchor, and the run is refused when none or both do. A cite already written is left, so a rerun writes nothing twice, and with files named only those are read.
- `npm run grammar-rows -- --own-summaries [PAGE|BAND…] [--base REF]`: the coverage report of the agent summaries, never a failure: by section, each sentence at the base commit (by default the fork from `main`) beside the one the page has now, and each with no counterpart.
- `npm run grammar-rows -- --claims [PAGE|BAND|PAGE#ID…]`: lists the prose sentences that name a form and say one thing works like another (*the same way*, *like any*), and the [rule sentences](#claimed-pages), each with its [claims](#claims), or with none, the rows that quote it: a report, counted per band. The list of a page goes to a log, and that of a section named `PAGE#ID` is printed. `--check` fails on a claim that does not quote whole sentences, and on a rule sentence of a claimed page with no claim.
- `npm run unassigned-rows`: the generated entries of the unassigned page.
- `npm run grammar-exceptions`: the generated list of [grammar exceptions](grammar-exceptions.md), each exception a row states to its own rule.
- `npm run grammar-sets`: with `--write`, writes the data spellings by job (`src/grammar/data-forms.generated.ts`), then the sets the inventories hold (`src/grammar/sets.generated.ts`), which the rows expand against as they load, then what it reads from the rows and the parser (`src/grammar/ids.generated.ts` among it), each in a new process until nothing is stale; so a respelled data file settles in one command. Without `--write`, it fails when one is stale or a set breaks the [inventory](form-tables.md#inventories) rules.
- `npm run class-row`: prints a classification key's row.
- `npm run solve-rows`: prints the translation table from the rows.
- `npm run engine-diff`: records what the parser, reader, solver and realizer give for the doc examples and the round-trip corpora, and compares a later run.
- `npm run -s rejection-of`: prints, for each sentence, the value `engine-diff` records, with the matching reservation row's id after a failed word.
- `npm run forms -- --drill [SET…]`: the [forms drill](forms-drill.md#forms-drill), one line per set; `--help` states its modes.

The build's `grammar rows` job runs the rulings, check, render and prose jobs, its `unassigned rows` job the unassigned check, and its `grammar exceptions` job the exceptions check, so a judged page's sentence with no verdict, a stage page's summary that differs from its render and a block whose stamp no longer matches its rows fail the build.

## Changing a family with rows
<a id="changing"></a>

For a family with rows, a change to what the parser accepts, rejects or how a form reads is a row change, with its regenerated views in the same change:

1. Run `npm run grammar-rows -- --impact NAME…` on the rows to be changed, and take the pages, examples and regeneration steps it lists as the change's list, adding by hand what a new form brings in.
2. Change the row (its fields, status, witnesses and cite), with the grammar-page edit, and with the engine change when the rule is not yet read from the row.
3. Rewrite the doc examples the change breaks with `node scripts/find.mjs --from REV`, per [rewriting examples after a grammar change](procedures/read-ageben.md#rewrite-examples).
4. Run `npm run grammar-rows -- --check FILE`, then `npm run engine-diff -- --diff` against a record saved before the change: a difference you did not mean is a bug.
5. Regenerate the views: `npm run grammar-rows -- --render --write`, `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` for the [expanded rows' golden](#shared-tables), and `npm run unassigned-rows -- --write` when a reservation row changed.
6. Confirm each section whose stamp now fails: read its prose and agent summary against the comparison, edit what no longer says what the rows do, then run `npm run grammar-rows -- --confirm PAGE#ID` ([section stamps](#stamps)).

A new construction states its classification key on its row in the same change.

A new family row states its traits, and a new member row only the keys where it differs; `npm test -- src/grammar/traits.test.ts` checks them.

Assigning a reading to a rejected spelling removes its reservation row or makes it `allowed` with its cite, closing it gives it `closed` and a `decision`, and reopening it gives it `open` and a `note`; then run `npm run unassigned-rows -- --write`.

## Settling a difference
<a id="settling"></a>

A difference is a page sentence and an engine that disagree, kept as a `pending` verdict or as an item of a rulings idea. It is settled on its row: the row states the ruling, and the page and the engine change with it, in one change ([changing a family with rows](#changing)). These rules settle most differences; one they leave open goes to the user.

1. **A form rule the engine misses.** A page sentence rules out a spelling or a structure the parser accepts: the spelling becomes a `reject` witness of the row that cites the sentence, and the engine rejects it. Where the form is intuitive and reads naturally, the page changes instead, and the row is `allowed` with the form as an `accept` witness, since a second way to say something is no cost.
2. **A meaning rule the parser cannot see.** A sentence rules something out for what a word means (a person where a thing belongs), which no lexical class tells apart: the row stays `allowed` with an `accept` witness, and the page says what the form means or why it is odd, not that it is no word.
3. **A reserved spelling that parses.** A reservation row needs a reject witness, so a reserved spelling the parser reads becomes `allowed` with its reading and a cite, or `closed` with a `decision`, and then the engine rejects it. No status marks a spelling both accepted and reserved.
4. **A rejection under another row's id.** A true rejection raised by another row keeps that row's id: the witness goes on that row, and the section that teaches it becomes a further cite of the row. A new rejection id is added only when the message the learner reads would mislead.
5. **Two forms a page calls the same.** The row gets a `same` pair, and the reader changes until `grammar-rows --check` reads them alike. A construction is homed on the section that teaches it.
6. **A reading the page teaches and the engine leaves out.** The row states the reading in `reads` or `solve`, and the reader or solver gains it.
7. **The encoding of a new reading.** A `solve` entry for a form that a page calls the same as a form with a row reuses that row's encoding, and the row gets a `same` pair across the two forms: the `/ɡ/` ability quality is encoded as the verb's ability is, so *is able to sing* and *can sing* answer each other.
8. **One slot, one rule.** Two families that stand at one position, such as two word kinds between two phrases of one role, take the same trait value there. A member row differs only by stating the key and a cite for the section that says why; where two pages state two rules for one slot, the row takes one and the other page is reworded.
9. **A page's house form and `prefer`.** Where a page teaches one of several forms as the one to use and the row's `prefer` names another, `prefer` changes to the page's form. Where the page states no preference, `prefer` stays and the page gains a line naming it. Either way both forms stay `accept` witnesses.
10. **A form built from a row.** A spelling that a row's `forms` build, such as a lexicon compound with a hook in it, follows the row: an entry that disagrees is respelled to match (through the [lexicon procedure](procedures/lexicon.md)), keeping its sense.

A row that names a function ([functions that stay](#functions-that-stay)) is settled the same way: the witness lands on the row, and the function changes by hand.
