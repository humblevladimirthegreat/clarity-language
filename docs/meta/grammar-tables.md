# Grammar tables

**Design authority:** the rows. A row states the rule, the grammar pages teach it, and the engines run it. Where the move onto rows found a page and an engine disagreeing, the row copied the engine; each such difference stays open until it is settled on its row ([settling a difference](#settling)).

The grammar tables are typed rows under `src/grammar/` that state, for one family of forms, what the parser accepts and rejects, how words combine, and what a combination means. Each row cites the page sentence it rests on and carries example sentences the build runs, so a page cannot reword a rule away and an engine cannot drift from its rows without a failure. How each engine works stays in its own note: [interpreter](interpreter.md), [solver](solver.md), [realizer](realizer.md).

## What a row holds
<a id="rows"></a>

A grammar file holds literals only (`GrammarFile`, `src/grammar/types.ts`), with no function, no call and no computed value, which `npm run grammar-rows -- --lint` checks. Where no field can state a rule, the row names a function by id and the code stays with its engine ([functions that stay](#functions-that-stay)); a rule no field holds is reported as a missing field, never worked around with code in the file.

- **Witnesses:** the example sentences that prove a row: `accept`, `reject`, and the pairs `same` and `differ`, which must read alike or differently.

A reject witness must fail with its row's rejection (`src/grammar/check.test.ts`).

The registry of construction and rejection ids is derived from the rows (`src/grammar/registry.ts`). A summary, a message or a reader note is output text (`ConstructionError`'s message, the reading prompt), so it moves between rows character for character. A rejection id the parser raises before any row carries it takes its entry from the file's `unruledMessages` until a ruling gives it a row.

The reader's classification keys live on the rows: a construction row names the key its reading gives in `reads.classKey`, else the key its id maps to in `idKey`, and a frame key is a form of its family row (`forms`). A frame key's anchor is that form's, the section where a learner first meets the frame, and a construction row's cite, which says where that row sits, never moves it. A key no row states fails, and so do two different notes for one key (`src/grammar/check.test.ts`).

- **Trait:** one of a family's scope traits, stated in its row's `traits` (`src/grammar/traits.ts`): the glossary's [seven traits](../grammar/beginner/clause.md#which-covers-which), each value taught in [how far a word reaches](../grammar/intermediate/word-reach.md); a member row states only the keys where it differs from its family.

A family row's traits derive its profile's `seat`, `order`, `remark`, `escapes.holder` and `asks`, a member's own `layer: ground` derives its cases (`deriveFamilyRow`, `src/grammar/traits.ts`; [pair table](interpreter.md#pair-table)), and `layer` and `carry` derive the row's `carries` and `inShortReply` ([discourse slots](interpreter.md#discourse-slots)). Each derived field's cite is written beside the traits (`orderCite`, `layerCite`, `ownerCite`, `caseCites`, `carryCite`), a row the rule does not fit states its override with its cite (`carrySlot`, `shortReply`), and the row blocks and section stamps read the derived fields. The field still written, a member's `escapes`, agrees with the traits (`src/grammar/traits.test.ts`), and where they disagree the fix is the trait.

- **Reach:** the one ordered scale `word` < `operand` < `span` < `clause` < `onward` < `sentence` < `talk` (`TRAIT_REACHES`, `src/grammar/traits.ts`), the values of `traits.reach`. A frame form's `reach` and a scope keep their own values, and each has its level on the scale ([positions and scopes](#positions)).
- **Depends on:** a construction row's `dependsOn` (`DependsOn`) names what its rule reads beyond the word and its neighbor: `none`, `antecedent`, `clause`, `fence` or `priorSentence`. It is no size, so it is no reach; its block line reads `depends on:`.

- **Word-kind traits:** what a closed word kind states once, on the rows as written, and `writeTraitRows` (`src/grammar/expand.ts`) writes out into the rows the engines read, each in its place:
  - `seats`, the role letters the kind fills, on its allowed `word` row: written as `slots: [{ letters }]` and `slotsList: "allowed"`. `endings` is the same for the endings it takes.
  - `complementOf`, on a reserved row, names its twin in the same file: the row takes the twin's rejection id. With no `slots` of its own it takes the letters the twin's `seats` and its other complements leave over (at most one complement leaves its slots out), or, where the twin lists no allowed letters, the twin's `slots` and `slotsList`.
  - `retired`, on a closed row: its rejection id (the row's id), `slots` and `message` come from its entry in `RETIRED_ROOTS` (`src/grammar/retired-roots.ts`), one list of every retired root, each with its own id and message; the row keeps its decision, advice, cite and witnesses.
  - The plural trait (yes, reserved, closed) is `pluralOnPos`'s `seats` and its complements. There is no host trait: no two host rows share a field.

  `GRAMMAR_FILES` (`src/grammar/index.ts`) holds the files with the traits written out, so a reader that does not expand sees the rows as before; `GRAMMAR_SOURCES` holds them as written. The row check (`checkTraitRows`, `src/grammar/check.ts`) holds a new word kind to its traits: an allowed list of letters or endings only is written as `seats` or `endings`, a reserved row that shares its rejection with such a row names it in `complementOf`, and a retired root is `closed`.

  These rows stay as written, since no trait writes them back field for field: `roleCompoundSlot` (three slots) and `hookedJoinSlot` (`notBl`); the twins in two files, which `expandRows` cannot join (`joinDetail`, `stackedJoinResume`, `sameRoleSides`, `reserved.sayPlural`); `reserved.spanSlot` and `reserved.spanSlotTopicAside`, which complement two rows by bracket; `number.reserved.degreeCount` and `number.reserved.degreeRank`; the ending rows `sakeEnding` (a rejected list), `unpickedEnding`, `reserved.identityEnding` and `reserved.sameRoleEnding`; the plural rows `word.plural.*`, `joinPlural`, `tagPlural`, `reserved.tagPairPlural`, `reserved.pointerSharePlural`, `genericPlural`, `numberPlural` and `pluralInterjection`; the host rows `holderHost`, `sayHost`, `wNoHost`, `standInHost`, `slotlessHost`, `asOfPerHost`, `reserved.blNoHost` and `intentionHost`; and the retired root `retiredDespiteHinge` (a partner row). A complement that keeps its own slots (`reserved.pointerSlot`, which leaves `/h/` to the say word, and the others) still names its twin.

- **Shared tables:** a rule that rows of several families share, stated once and named on each row, which stays in its own family's file; `writeTraitRows` writes them out first, in the same pass as the word-kind traits, and throws on a row that also states a field its trait writes:
  - `anaphor: { kind, side }`, with one table keyed by anaphor kind (`ANAPHORS`, `src/grammar/anaphors.ts`): each kind's bound `dependsOn` (`antecedent`, or none for a kind bound at the word, the pointer's and the group's) and its unbound behaviour (`open`, a reading with `dependsOn: "none"`, or `rejected`). A bound row, or an `open` unbound one, gets `reads.classKey: "anaphor:<kind>"` and the `dependsOn`; a `rejected` unbound row gets its id as its rejection and `bind: { kind, state: "unbound" }`.
  - `offset: true` on a `partner` (D-10's offset from now): its `amount` is written as its `slot`, so the offset is the number partner itself; on an `except` entry, its `amount` as its `partner`.
  - `sharedAfter: { series, root? }`, the shared item after a list join: written as a required adjacent `partner` before the word, from the series (and its one member where the row names it), and `at: ["afterListJoin"]`.
  - `members`, a folded group of rows that differ only in their member (the hand-written `overlay.<sense>.<letter>` rows): on a row with a `memberId` template and no `eachMember`, one row per key, in key order and in the row's place, the key as the root of the slot that names the set. A member states only its `summary`, `reader`, `taughtAt`, `cite`, `noTeaching` and witnesses; its lists follow the row's. Unlike an `eachMember` row, it names its members, so a group may be part of a set. `grammar-rows --mark-teaching` and `--add-verdicts` find a member's entry by its row id.

  The row check (`checkSharedRows`, `src/grammar/check.ts`) finds a row as written that one of these would write the same and that does not use it, and two or more rows next to each other that a `members` row would write. These stay as written, since no shared trait writes them back field for field: `resolve.tag.each` (a `fence` reach), `hookedJoinUnbound` (a rejection with no `bind`), the `dependsOn` of `pointerUnbound` and `tagUnbound`, which their kinds' other rows do not state; `standInHostUndo` (a stand-in partner, no number); and the overlay rows whose group is one row, whose other fields (`reads`, `solve`, `prefer`) differ from their neighbours', or whose group stands apart in its file, since a fold there would move rows and with them the section stamps (`overlay.avel.h`, the closed hinges of `because.ts`, the as-of and likeness pairs, `overlay.odam.h`, `overlay.odam.w` and `overlay.odam.v`, one sense at three letters).

`expandRows` (`src/grammar/expand.ts`) writes a row's word-kind traits out, then each set row out into its member rows. The golden `src/grammar/fixtures/expand-rows.jsonl` holds every expanded row with its file, one a line, and `src/grammar/expand-rows.test.ts` fails each row that differs from it, naming the fields, so a row that a trait or a table writes out must equal the row it replaces. After a change to a row that you mean, rewrite the golden with `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` and read its diff.

A row's `solve` entry is a template or a function by name (`{ fn }`), and a `fn` entry carries the rule texts and head terms its function writes, so the function keeps only the guard and what it computes. A `fn` is a key of `SOLVE_FNS` (`src/interpret/solve-fns.ts`), held as [functions that stay](#functions-that-stay) are. An entry's `table` line makes it one row of the translation table, and the rows are the table's only copy.

A construction row's `prefer` states the form the realizer writes where several forms mean the same, one [canonical choice](realizer.md#canonical-choices).

### Functions that stay
<a id="functions-that-stay"></a>

A rule that stays code is a key of `PREDICATE_FNS` (`src/interpret/predicate-fns.ts`), of `REALIZE_FNS` (`src/realize/realize-fns.ts`) for the realizer, or of `WORD_SHAPE_FNS` (`src/parse/word-shape-fns.ts`) for a word's shape ([the shape rows](#shape-rows)), with a reason and one line on why, so renaming or removing one fails `tsc`. Each test fails a row's name that is no key and a key no row names (`src/interpret/predicate-fns.test.ts`, `src/realize/realize-fns.test.ts`).

- **Reasons:** `classifier` picks an outcome by first match, `reader` writes a reading rather than a rejection, `resolve` is a rule of the resolve stage, and `field` waits on a field no row has yet.

### Teaching witnesses
<a id="teaching-witnesses"></a>

An accept witness is a plain string, a **plain witness** that no learner needs to see, or `{ text, teach: true }`, a **teaching witness** that the row says the page shows. The mark is a literal, so a grammar file stays literals only, and `retie-docs` respells the text as it does any string literal under `src/`. A set row's witness with `{member}` is filled in per member. The row check (`npm run grammar-rows -- --check`, in the build) fails a teaching witness that stands as an example in no section its row cites (`src/grammar/teaching.ts`), so an edited or deleted page example fails the row that names it. The check reads two places, with every HTML comment (generated blocks, agent summaries) taken out: an example block's Ageben text, as `exampleBlocks` (`src/lint/free-english.ts`) reads it, where the witness stands as a run bounded by the example's ends or by spaces, such as one sentence of a dialogue block; and an inline code span in the section's prose, which the witness fills whole, its final period aside. A row's generated block shows its teaching witnesses on a `teach:` line, separated by `;`, after the `accept:` line, which shows the first witness.

**The rule.** Every `allowed` construction row that quotes a sentence of a grammar page has a teaching witness in that sentence's section, so a learner sees the row at work where its rule is stated. A row meets it on a section that shows none with a reason in `noTeaching`, an object keyed by the quoted cite's anchor (`{ "clause.md#adjective-detail-w": "…" }`): the row states a rule with no sentence of its own, or the section comes before the forms a sentence of the row needs. A reason covers its one section, never the row's other cites. A set row's plain witness is copied to each member row, so one teaching witness on the set row meets the rule for all of them. The row check fails each quoted cite that meets neither, and a reason on a row that is not `allowed` or under an anchor no quoted cite of the row names; a cite on an editor note under `docs/meta/` is outside the rule. To meet it, reuse a section example whose parse uses the row before writing a new one; a new example obeys every rule a page example obeys ([marking Ageben](grammar-docs.md#marking-ageben)).

## Families with rows
<a id="families"></a>

A family is a folder under `src/grammar/`, its files named by rule group, or one file until it passes the [file size limit](code-layout.md); each file's `prose.judged` lists the pages whose prose it judges, and `summaries.judged` those whose agent summaries it judges. A family row may carry only a frame key's form, with no rule of its own. A row cited only on a meta page has no block on a grammar page, and the check reads its cite on the meta page.

## Statuses
<a id="statuses"></a>

Every construction row, word rule and exception has a `status`, and the check fails one that lacks what its status needs (`src/grammar/check.test.ts`):

- **`allowed`:** accepted with a real reading; needs a cite.
- **`unruled`:** accepted with no real reading (a bare gloss, no job, or an `unsettled` reading); needs a cite.
- **`open`:** a rejection with no reading yet; needs a `note` saying what is missing.
- **`closed`:** a rejection ruled out; needs a `decision`, a D-id or an anchor on [design decisions](design-decisions.md).

A cited `allowed` row that enforces a rejection states a taught rule, so its rejection counts as ruled.

- **Reservation row:** a row with status `open` or `closed`; it needs a reject witness, or `noSpelling` when it has no form to write down, and only it carries `advice` and `site`.

A `noWord` row raises no rejection id, so a second pass (`wordShapeHit`, `src/parse/word-shape-rows.ts`) lays its `wordShape` over the word only after a failure, and the error keeps its class and gains the hit as its `shape`. The rows check holds each shape to its own row's rejects, and no shape matches a word on the grammar pages that parses (`src/grammar/word-shapes.test.ts`). The reservation rows are the generated entries of [unassigned and reserved forms](unassigned-reserved.md) (`src/grammar/render-reserved.test.ts`).

### The shape terms
<a id="shape-terms"></a>

A word's shape is stated once, in the **shape terms** (`WordShape`, `src/grammar/types.ts`), the terms a `wordShape` is written in and the word grammar's shape rows will be. A shape is its parts in spelling order, laid over the whole word; the fields of the word's analysis, each read off parts by their names; and a priority where two shapes can match one string.

- **Parts.** An atom reads letters itself, and is one of: a `set` (a form table or a data set), all its members or only some `jobs` (or all but some `notJobs`); `letters`, one letter (`th` one) of the letters a set's members are spelled with, or of a glyph class (`digit`); a `glyph`, a spelling no set holds (a written marker, a bracket); another `shape` by name (a reservation row's id, a rule of the [shape rows](#shape-rows), or a rule that stays hand-written); a `root`; a number `body`; or `rest`. A list of spellings that spells members of one set names that set and those jobs, so a respelling moves the shape with the set; only a list no set spells is a glyph. The combinators are `seq`, `choice`, `optional`, `repeat` (with `min`, `max` and a `separator` part), the lookaheads `followedBy` and `notFollowedBy`, and `capture`, which keeps a part's text for the fields. The word's end is `{ notFollowedBy: { rest: true } }`.
- **Fields.** A field is keyed by its path in the word's analysis (`family.kind`), in the analysis's key order. It is a part's code or the job of the member it read, a constant (an empty list among them), a presence flag, a list from a repeat (or of one part), a part's letters as a list, a concatenation with a default, a value the member carries (its twin in another set, a value by job, or a value by the text a glyph part read), the first of several values with a default, or what a `shape` part's shape gives (`given`, the whole or one field). `inherit` takes over the fields of a `shape` part's shape, before the shape's own; a shape whose analysis is one value (a root's text) states `value` in place of fields. A field whose value is missing or `false` is dropped, by one rule for every shape.
- **Named functions.** A predicate after a part (a `check` part, which reads the spans of the parts read before it) or a field it computes (`fn`) is a key of `WORD_SHAPE_FNS` (`src/parse/word-shape-fns.ts`), held as the [functions that stay](#functions-that-stay) are.

The matcher (`src/parse/word-shape.ts`) backtracks over the whole word, so it answers which shapes a string has; it fills no field and reads no priority. The rows check (`src/grammar/check-word-shape.ts`) fails a shape whose set, job, shape name or function key does not exist, or whose fields name a part the shape does not.

### The shape rows
<a id="shape-rows"></a>

The word grammar's structural rules are stated as **shape rows** (`ShapeRow`, `src/grammar/shape-rows.ts`), one per alternative of a rule of `src/parse/word.peggy`, with the id `<rule>.<n>`: the rule's name and the row's place among its rows, from 1. A row's shape is in the shape terms, and a `shape` part that names a rule stands for any one of its rows. The rows mirror their alternatives part for part, so a generator can write the same grammar from them, the same messages included; two inline choices whose order matters are rules of their own (`PlainRoot`, `CitedCompound`), which is the same grammar. Nothing generates from the rows yet.

Two checks hold the rows to the hand-written grammar: the rows check (`src/grammar/check-shape-rows.ts`) fails two rows of one rule that can each be laid from the start of a string drawn from them (`src/parse/shape-draw.ts`, a random walk of a row's parts with a fixed seed) unless both state priorities that differ, and the shape-rows tests (`src/grammar/shape-rows.test.ts`, `shape-rows-corpus.test.ts`) parse each string drawn from a row with the row's rule and match each word the grammar reads, of up to 3 symbols, 4 letters or a grammar page's code spans, with a row of its family.

- **Priorities.** A PEG choice commits to the first alternative that matches, so where two rows of one rule can each be laid from the start of one string, each states its `priority`, the higher first, and the rows stand in that order. A priority ranks the rows of its own rule only.
- **The functions that stay.** A rule whose work no part states stays hand-written, held in `WORD_SHAPE_FNS` under the rule's own name, with its reason, the `ends` the matcher reads it by (the default grammar's rule, read in peggy's library mode) and `samples` of its text: the number body's three stems `WritingNumberStem`, `SpeechNumberStem` and `PoslessNumberStem`, a span's `BracketedPayload` and `ForeignPayload`, the `hookCompound` split and the hooked join's `GeneratedHookedJoinHook`. A predicate that reads a part's analysis (a stem's groups, a body's family) reads it from the default grammar's rule for that part, so `numericBodyOk`, `bodyPosOk` and `blBodyOk` take the template's arguments.
- **The frame.** The generator writes the start rules, the probes and the word's `raw`, the text of each word a top-level row gives, from no row.

## Cites and verdicts
<a id="verdicts"></a>

A cite is `{ anchor: "page.md#id", quote }`, and the quote must stand in the anchor's section, compared with whitespace, `*` and `_` removed, so the check fails when a page loses the sentence. A row's first cite is where the row sits, and its generated block goes beside that section's agent summary.

Every sentence with an absolute (*always*, *never*, *only*, *every*, *no*) on a judged page has a verdict:

- **backed:** a row's cite quotes the sentence.
- **noise:** an entry in the file's `prose.noise`, with the quote and one clause on why the sentence states no rule.
- **pending:** an entry in `prose.pending`: the engine accepts what the sentence rules out, or no field can state the rule yet.

A noise or pending quote is checked like a cite, so a reworded sentence loses its verdict and fails until someone judges it again.

**Agent summary sentences** get the same three verdicts. A summary is split into sentences at a sentence end outside code spans, so `→`, `≈` and a semicolon list split nothing. A row backs a summary sentence when one of its cites quotes it, by the comparison above, and only while the engine rejects each of the row's reject witnesses. A noise or pending entry goes in the file's `summaries.noise` or `summaries.pending`, and its quote must lie in the agent summary under its anchor's heading. The pages whose summaries a file judges are its `summaries.judged`, apart from `prose.judged`. On such a page a summary sentence with no verdict fails the build, and so does an entry whose quote the summary no longer holds, so a reworded summary sentence is judged again.

- `npm run grammar-rows -- --summaries [PAGE|BAND…]` reports each summary sentence with its verdict or none, counted per page and per band (every stage page with no name). It fails only on a judged page.
- `npm run grammar-rows -- --form-triggers [PAGE|BAND…]` is a report and never fails. It lists the prose sentences that hold a backticked form or letter and one of *before*, *after*, *must*, *cannot*, *instead*, *default*, and have no verdict. With no name it lists those on the pages whose summaries a file judges, and counts the other stage pages per band.

## Section stamps
<a id="stamps"></a>

Each generated row block on a grammar page carries one **stamp** line, right after its first line (`src/grammar/stamp.ts`):

`stamp: #ID | rows HASH | prose HASH | confirmed by WHO DATE, prose changed`

- **rows** is a hash of the rule-bearing content of every row, family and pair exception the block shows: every field but those that are only words about the row (cites and their quotes, notes, decisions, advice, the registry's lines; `WORDS_ONLY`), witnesses included. It reads a [teaching witness](#teaching-witnesses) as its text, so marking or unmarking a witness changes no stamp. It is taken from a canonical dump of the rows, never from the rendered block, so a change to the block's format changes no stamp.
- **prose** is a hash of the section's prose and agent summary when the stamp was written: the heading's lines up to the next heading, with every generated block and badge left out.
- **The rest** says how the stamp was written: `first stamp by WHO DATE`, or `confirmed by WHO DATE` with `prose changed` or `prose unchanged`, against the prose hash of the stamp it replaced. WHO is `agent` in a Claude Code session and `user` otherwise.

`npm run grammar-rows -- --render` fails a block whose rows no longer hash to its stamp, with or without `--write`, and shows what changed. `--render --write` keeps a stamp line as it finds it and rewrites the rest of the block. It gives a new block its first stamp, since the new block's rows quote the section already.

**Confirming.** `npm run grammar-rows -- --confirm PAGE#ID` prints the same comparison for each block of the section the id is in, then writes a new stamp on each. Run it after editing the section's prose and agent summary, or after reading them and finding them still right. The stamp forces that look; it does not judge the sentence. A confirm with no prose change is the case to audit, which `--bare-confirms` lists.

## Positions and scopes
<a id="positions"></a>

A position is a site in the parse tree where a rule runs, shared by the parser and the hook-job pass (`POSITIONS`, `src/grammar/types.ts`), and not a realizer slot. A live row with a field the parser cannot read fails every parse with an error naming the row (`src/parse/enforce-rows.test.ts`).

A scope is what a partner or a count reads (`SCOPES`, `src/grammar/types.ts`). Each scope has its level on the [reach](#rows) scale (`SCOPE_REACH_LEVELS`, `src/grammar/traits.ts`): `unitList` and `listPart` are `operand`, `island` is `span`, `clause` and `mainClause` are `clause`, `sentence` is `sentence` and `talk` is `talk`. A frame form's reach (`FrameReach`, `src/parse/scope.ts`) has its level the same way (`FRAME_REACH_LEVELS`): `adjective`, `noun` and `list` are `operand`, `word` is `word`, `nested` is `span` and `clause` is `clause`. Both keep their values, since the parser's sites, the reader, the realizer and `find.mjs` branch on them, and two pairs of scopes share a level, so no rename makes them one list.

## Inventories and form tables
<a id="inventories"></a>

An inventory is a set of closed spellings that a row may name (`Slot.set` and the like). Every inventory has one written source, and each member has a **job**: an English id in camelCase, unique in its set, none of whose camelCase words is the member's spelling (`addToEarlier` for `ar`). The reader, the solver and the realizer name a member by its job, so a respelling changes the source and nothing that reads it.

- **The data files.** `data/closed-words.csv` gives the `closed.<kind>` sets, and `data/lexicon-overlays.csv` the `overlay.<kind>` sets, whose members are sense forms; the `job` column gives each row's job, one job per sense form within its kind.
- **Form tables.** Every other set of spellings is a form table under `src/grammar/forms/`, one file per table, holding literals only (`FormTable`, `src/grammar/types.ts`), and the parser export of the same name reads it. A member gives its spelling (`form`) or names the member of another set that spells it (`same: "<set>.<job>"`, a table or a data set), less a part's spelling cut off its end (`drop`) or its start (`dropStart`), so a spelling two sets share is written once. A table named `parser.<EXPORT>` is the set of that name; one named `form.<part>` (the role letters, the digit syllables, the spoken number markers) is a part other tables and checks name, and no row names it.
- **Resolving.** `src/forms/tables.ts` lists the tables (`FORM_TABLES`) and turns members into spellings (`formsOf`, `formsByJob`, `formOf`), reading a data set's spellings from `src/grammar/data-forms.generated.ts`. The site bundles the parser, so neither uses a Node API.
- **Not inventories.** A `parser.*` set whose members are construction ids, kinds, English names or token names has no form table, and `grammar-sets` reads the parser export itself.

`npm run grammar-sets` fails a member of a spelling set with no job, a job on two members or one that holds its spelling, and a `parser.*` table whose spellings, in order, are not its parser export's.

### Naming a form by its job
<a id="by-id"></a>

Engine code (the parser, the reader and the solver, the realizer, the round trip) names a closed form by its set and job, never by its spelling, and reads the spelling from the inventory its tables carry (`tables.inventory`, or the parse's), with `formOfJob`, `jobOfFormIn` and `membersByJob` (`src/forms/inventory.ts`): a list of spellings becomes a list of jobs, and a comparison with a spelling a comparison of jobs. A function that no inventory reaches takes the default one when it is called, never when its module is imported. A type of spellings is derived from the generated sets (`src/grammar/sets.generated.ts`) or from its form table, never written out.

`npm run lint:form-literals` (`scripts/lint-form-literals.ts`, the build's `lint form literals`) fails a string literal in those folders that equals a member of a spelling set, outside the inventories, generated files and tests. It checks members of three letters or more (`MIN_LENGTH`), since a shorter one also matches ordinary strings; below that the [forms drill](#forms-drill) is the check. A line that must spell a form (an IPA table, a message that quotes one) carries `// form: <reason>`, and a bare `// form:` is a finding. It reads no object key: a table keyed by spelling is found by reading. `--counts` prints the matches by member length, and `--min-length N` sets the shortest member checked.

### The code table
<a id="code-table"></a>

Some sets' words are read by their job's **code**: the job's spelling in the default inventory. The grammar rows, the reader and the solver name such a word by its code, so a trade that respells the word changes no reading. `CODE_TABLE` (`src/parse/code-table.ts`) holds every such set, one row each. It uses no Node API, since the site bundles its readers. A row holds:

- **`set`**: the set.
- **`part`**: the part of a word its members spell. That is a whole word (`word`), an overlay sense form (`sense`), a root and an ending (`rootEnding`), a series (`series`), an ending (`ending`), a series and an ending (`seriesEnding`), a hook's form (`hook`), or a word's role letter (`roleLetter`, the row of `form.roleLetter`). `CodePart` says which parts a member holds as written and which hold the ending as its code.
- **`after`**: the role letters its members sit after, where a grammar row places them. A test holds it to `placedAfter` (`src/forms/drill-sets.ts`).
- **`same`**: the set whose members' codes these members are, when they name that set's members. A code is read and spelled only through the rows of its part that have no `same`.
- **`plural`**: a `rootEnding` member may end in the plural `-x`, which is part of its code.
- **`slot: false`**: no slot reads the set on a word. A slot that names it reads its construction ids.

Everything else comes from the row. `readCode` (`src/parse/word-codes.ts`) reads a word part's code, and the classify shapes put that code on the word. `SET_PARTS` (`src/parse/slot-match.ts`) builds each row's slot reader from its part. `spellCode(set, code, inventory)` writes a code as an inventory spells it, wherever the realizer or the glosser writes the word, and `codeMember` gives the member that holds it. A word the realizer or the glosser builds for the word parser to read starts with its role letter written by `spellFront(front, inventory)`, from the code a morph gloss leaf names it by (`z`, `th`, `gl`, `bl`); the gloss itself keeps the code. So a set comes to be read by code by gaining a row: no other code is written for it. A shape the table cannot state stays code, and its doc comment names what the table lacks.

### The word grammar
<a id="word-grammar"></a>

`src/parse/word.peggy` has two kinds of rule. A rule or preamble table that lists spellings (`Pos`, `Ending`, `JoinSeries`, `StandInCoda`, `Onset`, the letter names, the digit syllables, the spoken markers, the hooks a hook compound ends in) is a **generated block**: it sits between `// generated: forms <Name>` and `// /generated`, and `npm run grammar-sets -- --write` writes it from the form tables, by its entry in `WORD_BLOCKS` (`src/parse/word-blocks.ts`). Its alternatives are its members' spellings, longest first, and each returns its job's code, the default spelling, so the actions and every engine after them read the same value under any inventory. A part no `parser.*` set holds has a `form.*` table of its own: the letters (`form.letter`), the letter names, the vowel series outside a join word (`form.vowelSeries`), the marks inside a word (`form.wordMark`: hosted `l`, the role marker `w`, the seams), the plural suffix and the spoken number's other syllables (`form.numberWord`).

The tables carry the word parser their inventory spells words with (`ClassifyTables.wordParser`), and every engine that parses a word under tables parses it with that one. An inventory whose blocks are the default's gets the generated parser, `src/generated/word-parser.js`. For any other, `wordParserFor(inventory)` (`src/parse/word-grammar.ts`) fills the blocks of the template in memory and compiles it with `peggy`, writing no file, once per process for each set of blocks, and `createClassifyTables` throws when such an inventory comes with no parser. `peggy` is a development dependency, so only tools and tests reach that module, never a [browser entry](code-layout.md#browser-entries); the forms drill builds its traded tables with it.

Every other rule is **structural**: it says how the parts combine, and names the generated rules, never a letter. The build's `lint form literals` reads the file as a grammar and fails a literal or class that holds a letter outside a block, unless its line carries `// form: <reason>` (the written exponent letter `e` of a numeral is the one such line), and fails a block that differs from what `grammar-sets` writes. A new spelling rule is a new entry in `WORD_BLOCKS` and an empty pair of markers, which `--write` fills; after it, `npm run generate:word` rebuilds the parser.

**The differential test.** A story that generates part of the grammar keeps the parser it found under another name and runs it beside the generated one with `diffWordGrammars(a, b)` (`src/parse/word-diff.ts`), which compiles both sources in memory and reports each string the two read differently from `start` or a `probe_` rule: a different analysis (as `JSON.stringify` writes it), one accepting where the other rejects, or a rejection with another offset, message or shown expected list (`shownExpected`, `src/parse/expected-list.ts`, what `inspectErrorFrom` shows). Its strings are every string of the word alphabet (the letters of `form.letter`, `th` one symbol, and every other character the grammars name) up to length 2, of the letters up to length 3, and those drawn from each alternative of each choice of either grammar by a seeded walk of its parts (`src/parse/grammar-walk.ts`), which ignores lookaheads and predicates. Those lengths and the 32 walks an alternative keep one comparison near 3 s; `word-diff.test.ts` shows that they see each order-dependent choice of the grammar reversed, including `(ClusterRoot / ContentRoot)`, which only long words tell apart.

## Tools
<a id="tools"></a>

- `npm run grammar-rows`: the rows' jobs, the [section stamps](#stamps)' included; `--help` lists its modes.
- `npm run grammar-rows -- --impact NAME…`: before a change, reports what a change to the rows NAME selects reaches (a construction id, an id prefix ending in `*`, or a grammar file): the rows, their teaching sections, the doc examples that use them by page and section with the `find.mjs` commands, the other rows whose witnesses use them, the links into their sections, the rejection rows near them, the regeneration steps that apply, and the engine tables. That last section gives, for each family in view (a family row, or the family a construction row reads), each derived cell it reaches: the profile fields its traits give, its `boundaryColumn` cells of the box table and its carried slot's row of the carry table. Each cell shows its cite from the cite map, and an override is marked as one. `wrap` and `composesWith` are marked *hand-written*. The section then lists the box and slot cells that cite a teaching section in view, and the rows in view that a word-kind or shared trait writes, with the fields it writes. It never fails; past about 30 lines it goes to `tmp/logs/grammar-rows-impact.txt`. It lists what today's rows reach; the pages and code a new construction, a new spelling or a spelling rule brings in are still the author's to list, and `--help` names what else it does not see.
  - `--trait KEY=VALUE` (one of the traits a row states: `reach`, `order`, `layer`, `owner`, `carry`, `doubling`) derives the tables again with that trait set on the family rows in view, and prints in place of the report each cell whose value moves, with the sentence its cite quotes, each override that would then disagree with the derivation (one the rule now gives, or one whose field the row no longer derives), and each pair row that changes. A field the change would derive with no cite on the row prints as a cite the change needs. It writes nothing. The box and carry tables read the traits of their own rows (the nested kinds' boxes, the columns' travelers, the slots' classes), so a family's trait moves their cells only through its carried slot. A value the trait does not take, or no family row in view, is refused.
- `npm run grammar-rows -- --mark-teaching [FILE…]`: marks as a [teaching witness](#teaching-witnesses) every plain accept witness that already stands as an example in a section its row cites, reading the rows as written, so it skips a `{member}` witness. It rewrites grammar files only: commit its output alone, then run `--render --write`.
- `npm run grammar-rows -- --teaching [PAGE|BAND…]`: reports each `allowed` construction row with a quoted cite whose section shows none of its teaching witnesses, per page, with a total and a count per band: the [rule](#teaching-witnesses)'s findings by page, which `--check` fails in the build.
- `npm run grammar-rows -- --adopt-examples [FILE…] [--from TSV]`: for each cite `--teaching` lists, makes the first section example of more than one word whose parse uses the row (its id or a member row's) a teaching witness of the row. With `--from`, it writes only the file's tab-separated lines: `ROW<TAB>EXAMPLE` adds a teaching witness, and `ROW<TAB>noTeaching<TAB>ANCHOR<TAB>REASON` a reason for one quoted cite; ROW is the written row's id, a set row's own and never a member's. It rewrites grammar files only: commit its output alone, then run `--render --write` and `--confirm` the sections it lists as stale.
- `npm run grammar-rows -- --add-verdicts [FILE…] --from TSV`: writes [verdicts](#verdicts) in bulk, one per line: `cite<TAB>ROW<TAB>ANCHOR<TAB>QUOTE` appends a cite to the row, `judge<TAB>PAGE[<TAB>FILE]` adds a page to a file's `summaries.judged` (by default the file whose `prose.judged` lists it), and `noise` or `pending` with `<TAB>ANCHOR<TAB>QUOTE<TAB>WHY` appends a summary entry to the file that judges the page. A cite, page or entry already written is left, so a rerun writes nothing twice, and with files named a line for any other file fails.
- `npm run unassigned-rows`: the generated entries of the unassigned page.
- `npm run grammar-exceptions`: the generated list of [grammar exceptions](grammar-exceptions.md), each exception a row states to its own rule.
- `npm run grammar-sets`: writes the data spellings by job (`src/grammar/data-forms.generated.ts`), then the set and id inventories (`src/grammar/sets.generated.ts`, `src/grammar/ids.generated.ts`), and fails when one is stale or a set breaks the [inventory](#inventories) rules.
- `npm run class-row`: prints a classification key's row.
- `npm run solve-rows`: prints the translation table from the rows.
- `npm run engine-diff`: records what the parser, reader, solver and realizer give for the doc examples and the round-trip corpora, and compares a later run.
- `npm run -s rejection-of`: prints, for each sentence, the value `engine-diff` records, with the matching reservation row's id after a failed word.
- `npm run forms -- --drill [SET…]`: the [forms drill](#forms-drill), one line per set; `--help` states its modes.

The build's `grammar rows` job runs the rulings, check, render and prose jobs, its `unassigned rows` job the unassigned check, and its `grammar exceptions` job the exceptions check, so a judged page's sentence or summary sentence with no verdict and a block whose stamp no longer matches its rows fail the build.

### The forms drill
<a id="forms-drill"></a>

`npm run forms -- --drill [SET…]` measures, for each set of `src/grammar/sets.generated.ts`, whether its spellings come from the rows alone. It builds an inventory in which each member takes the next member's spelling, respells every doc example and row witness that uses the set (`src/forms/respell.ts`, which parses each word and spells its parts), and runs the parser, the reader, the realizer and the solver on the respelled text under the traded inventory and on the original under the default. A set is **row-driven** when every value is the same up to the respelling, and every reject witness is still rejected with the same rejection; otherwise its line gives how many texts differ, with the first three and the engine that differs first. Every engine reads the traded inventory through its tables: a word of a set of the [code table](#code-table) is read as its job's code (its default spelling, the word as written kept beside it) and the realizer spells that code in the given inventory (`spellCode`), so those sets are row-driven. A `parser.*` set of the table is read by code too: the word parser gives each part it reads through a generated block as its code, and the set's row gives the code reader, the slot reader and the spelling the realizer writes. The role-letter sets are still written by their letters in the realizer, so their trades differ.

- **What a set is made of** is measured from the parse of every corpus word, not assumed: whole words, sense forms after a role letter, or the values of one slot of the parse (`series`, `ending`, `pos`, …), whichever holds the most members; a set no word spells (construction ids, kinds, English) has no trade. The line names each other set with a member spelled in the same place.
- **Placed after role letters** (`placedAfter`). A `parser.*` set that spells each member itself, and whose every row slot gives role letters and nothing else of the word (no endings, no root), is made of senses after those letters, wherever else its spellings sit (`parser.TIME_JOINS` after `h`, whose `al` is also a hook word). Its members are made of parts another trade moves (`hual` holds series `ua` and ending `l`), so a series or ending trade respells them as the respeller writes its words, and no traded word on those letters is spelled as one of them.
- **A construction group** (`hostSet`). A set the inventory does not hold (`parser.FORCE_CONSTRUCTIONS`, whose spelled members are `form.forceVowel`'s) is traded through the smallest inventory set that holds every traded spelling; a set none holds (construction ids, kinds) runs under the default tables.
- **A set that names another's members.** A `parser.*` member that names another set's member (`same`) is traded at the member that spells it, followed through every reference, with any part its `dropStart` or `drop` cuts kept, so every set that names that spelling moves with it, and an `overlay.*` set's moved senses move its overlay rows too. Such a set's senses are respelled after the role letters of the set it names: the overlay rows' letters, or the letter its members cut off (`parser.LINKER_ENGLISH`, the linkers less `x`).
- **Held back.** A member whose own set row gives its spelling a second job (`reads.toByMember`: the resume hooks also point at the sentence before) is left out of the trade, and the line names it and the row. So is a member whose spelling a form table cuts off the start of its members (`dropStart`), since the trade moves that spelling but not the closed words spelled with it: the joiner letter in each role-letter set, which `parser.LINKER_ENGLISH` cuts off the linkers; the line names the cutting tables. So is a composed ending, a member spelled as another member and more (`ln` is **-l** then `n`, `rl` **-r** then `l`), since it carries more than one job and a cycle through it would spell a one-letter ending as a composed one; the one-letter endings trade among themselves, and the line names the row that reads each composed one (`word.ending.ln`). So is a member written with no letter, a written number marker of `parser.SPAN_ENDPOINT_KIND` (`+`, `#-`, `_`): a written number names the same word as the spoken one, so an inventory holds no symbol, and the spoken markers trade among themselves; the line names the row of `src/grammar/numbers/markers.ts` that cites the shorthand.
- **Closed words on role letters.** A word's first letter is its role letter, closed words included, so a trade of role letters moves each closed word that starts with a traded letter (the linkers on `x`; the act, stance and polar words on `y`) to that letter's new spelling, the rest kept. The trade stays a bijection on first letters, so no spelling is new.
- **One hook word in every hook set.** A hook is one word whichever set lists it, and the sets that spell hooks themselves (`codeSets("hook")`: `closed.discourseHook`, `closed.pointBackHook`, `parser.HOOK_EXTRA_NOUN`, `parser.RANGE_MEMBER_CONSTRUCTIONS`) spell the same word apart (`ur` in the first two), so a trade of hooks moves each member of the other hook sets spelled as a traded hook to its new spelling too (`hookWordMoves`, `src/forms/drill.ts`).
- **The baseline.** `--drill --save` writes every set's result to `src/forms/drill-baseline.json`, and `--drill --compare` prints each set whose result moved since. The full report, with each first difference's texts, is `tmp/logs/forms-drill.log`.

## Changing a family with rows
<a id="changing"></a>

For a family with rows, a change to what the parser accepts, rejects or how a form reads is a row change, with its regenerated views in the same change:

1. Run `npm run grammar-rows -- --impact NAME…` on the rows to be changed, and take the pages, examples and regeneration steps it lists as the change's list, adding by hand what a new form brings in.
2. Change the row (its fields, status, witnesses and cite), with the grammar-page edit, and with the engine change when the rule is not yet read from the row.
3. Rewrite the doc examples the change breaks with `node scripts/find.mjs --from REV`, per [rewriting examples after a grammar change](procedures/read-ageben.md#rewrite-examples).
4. Run `npm run grammar-rows -- --check FILE`, then `npm run engine-diff -- --diff` against a record saved before the change: a difference you did not mean is a bug.
5. Regenerate the views: `npm run grammar-rows -- --render --write`, `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` for the [expanded rows' golden](#rows), and `npm run unassigned-rows -- --write` when a reservation row changed.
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
