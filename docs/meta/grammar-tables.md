# Grammar tables

**Status:** rows for the hooks, joins, knowing, residue, endings, clause, speech, dependents, compounds, pronouns, plurality, predication, questions, fill-ask, spans, causation, sakes, restrictors, numbers, comparatives, relations, roles, intention, feelings and topic families, the word-reach and level-review verdicts, and three files of the pilot (hinges, numeric prefixes, every-program rules). The registry of construction and rejection ids is derived from the rows (`src/grammar/registry.ts`), and the parser's word rules are rows; `src/parse/constructions.ts` and `data/word-slots.csv` are gone. The reader's classification keys and the key of each construction id, and the solver's translation table, are stated on the rows and printed by `npm run class-row` and `npm run solve-rows`; no table by hand holds them. The parser runs rows at its word sites, at the sited and unit positions, in two partner scopes (`clause`, `mainClause`) and the counted scopes ([positions and scopes](#positions)), on its bindings, on a failed parse and on the act word; the scope stage, the reader and the solver read some rows, and the solver's functions take their rule texts and head terms from the rows; the rest are checked and rendered, not run. Every family's rules are rows. A rule still in code is registered: each `predicate` in `src/interpret/predicate-fns.ts` ([functions that stay](#functions-that-stay)), each solver function in `SOLVE_FNS`. What is left by hand is the idea `grammar-tables-leftovers.md`.  
**Design authority:** the grammar pages under `docs/grammar/`. A row records what the engines do today, and where a page and an engine differ, the row follows the engine until the difference is ruled on.

The grammar tables are typed rows under `src/grammar/` that state, for one family of forms, what the parser accepts and rejects, how words combine, and what a combination means. Each row cites the page sentence it rests on and carries example sentences the build runs, so a page cannot reword a rule away and an engine cannot drift from its rows without a failure. This note owns what a row holds, the families that have rows, statuses, cites and verdicts, positions and scopes, the tools, and how a change to a family with rows is made. How each engine works stays in its own note: [interpreter](interpreter.md), [solver](solver.md), [realizer](realizer.md).

## What a row holds
<a id="rows"></a>

A grammar file holds literals only: `export const grammar = { … } satisfies GrammarFile;`, with no function, no call and no computed value. The type is `GrammarFile` in `src/grammar/types.ts`, and every file is listed in `GRAMMAR_FILES` (`src/grammar/index.ts`). Where no field can state a rule, the row names a function by id (a parser predicate, a solver translator), and the code stays with its engine ([functions that stay](#functions-that-stay)). A rule no field holds is reported as a missing field, never worked around with code in the file.

| Part of `GrammarFile` | What its rows state |
|---|---|
| `wordRules` | What one word may carry: the part-of-speech letters and endings a feature goes on, with the rejection id for the rest |
| `constructions` | How words combine: id, shape (`word`, `partner`, `placement`, `reach`, `predicate`), slots, partner, reach, positions, the reading (`reads`), how two readings compare, the form the realizer writes (`prefer`), status, cite and witnesses |
| `families` | What a frame family does: how it wraps what is under it, which families it composes with, its forms, its boundary cells |
| `pairExceptions`, `frameRefs` | A pair of frames that does not compose by the wraps, with its own solver templates; how a frame is named in a pair |
| `everyProgram` | The solver rules that belong to no construction (`every-program.ts`) |
| `memberEnglish` | English for the parser-set members the rows name |
| `unruledMessages` | The message and anchor of a rejection id the parser raises that no row carries yet |
| `prose` | The [verdicts](#verdicts) on the file's pages |

- **Sets.** A slot names a set from `src/grammar/sets.generated.ts`: `closed.<kind>` (closed words), `overlay.<kind>` (overlay rows) and `parser.<EXPORT_NAME>` (an exported parser inventory). A set, member or job the inventories lack fails `tsc`.
- **Set rows.** One row over a set, with a `memberId` template such as `overlay.{member}.g`, stands for one row per member. `expandRows` (`src/grammar/expand.ts`) writes them out for the check and the loaders.
- **Witnesses** (the example sentences that prove a row): `accept`, `reject`, and the pairs `same` and `differ`, which must read alike or differently. A plain reject must fail with the row's `rejection`, else with its `id` when that is a rejection id, else with any error. In a set row's pair, `{other}` stands for each member after the row's own.
- **Slot and partner fields.** Besides letters, endings, sets and roots, a slot may name a kind it is not (`notKind`, over `WORD_KINDS`: `{ notKind: ["hook", "linker"] }` is any word but a hook or a linker) and a hooked join's seam by its hook's ending (`lx`, `mx`, `rx`; a bare `x` is the holder seam). A partner may pass over its `skip` letters on one side only (`skipSide`), and list the host and partner pairs the rule does not hold for (`except`, as `ul` + `barl`). A `word` row with a `rejection`, slots and no predicate says which way its slots read (`slotsList`: `allowed`, the slots name what the word may be; `rejected`, the words the row rejects). The types and their comments are in `src/grammar/types.ts`.
  - The slot readers are in `src/parse/slot-match.ts`: `slotMatches` reads a word, `unitMatches` a unit ([positions](#positions)), and `checkSlot` refuses a field the parser cannot read. `roots` lists closed roots, one of which is the word's root as `slotRoot` reads it (a hook's vowels, a join's series, a one-root content word's root); `root` beside `roots` is a check finding. `bracket` lists the brackets (`[`, `(`, `<`) a writing span may open with.
  - An x-family word's parts: `stanceVowel` (a count of its stance vowels, 0 to 2, or a list of vowels it is one of), `horizon` (it has one or not), `leftRoots` and `rightRoots` (**any** root on that side is listed), and `bl` (a hosted `bl-` word, `notBl`'s twin). A word with no x family matches none of the first four.
  - From the word or what the parser knows of it: `reading` (its reading is one of these), `answer` (a say word's answer), `overlayKind` (its overlay row's kind), `holderKind` (a holder's host overlay row kind, read from the classify tables, so a site that passes no tables throws), `family` (its family's kind), and `notSet`, `set`'s twin: the part `SET_PARTS` reads is no member.
  - From a pronoun's binding, which the site passes to the reader (else the x family, else a say word's part): `pointerVowel`, `part`, and `tagVowels` (a tag pronoun's 1 or 2 vowels). The row's own `bind` (`{ kind, state? }`, `kind` of `BIND_KINDS`, `state` of `BIND_STATES`: `rebind`, `expired`, `nameHeld`, `pairMixed` on a tag, `ownSlot` on a pointer, `unbound`) says which binding raises its rejection; it goes on a `reach` or `predicate` row with a `rejection` and no `predicate`. `enforceBindRow` and `readBindRow` (`src/parse/enforce-bind-rows.ts`) read it, and `enforceBindings` and `enforcePointer` call them.
  - A partner's `amount` (a slot) finds the partner in a hosted `/b/`'s amount when the `/b/` is no number, as `offsetSign` reads the first number of the two; an `except` pair takes it too. `grounds` says the stand-in after an offset is there or not. The site hands both over as `Placed.amount` and `Placed.grounds`, and `enforceAfterRow` and `partnerHolds` read them.
  - `landmark` picks out a lateral with a landmark (an `x` word whose family has one: `gewuhothel`), and `plural` a word that carries the plural `-x` (`true`: `zwalx`) or does not (`false`); the ending before the `-x` is `endings`' to name.
  - `body` picks out a number by its spoken body (`NumberBody`: `markers`, `digits`, `tails`, `notTails`, `groups`, `groupCount`, `decimal`, `percent`, `percentPoints`, `value`, `plain`, `special`, `sign`). Every field given must hold, and each fails on a word that is no number, so `body: {}` is any number; [how the parser reads each field](#number-body) is under positions. `checkBody` (`src/grammar/check.ts`) fails a bound with neither `min` nor `max` or with `min` above `max`, an empty `notTails` or one that shares a tail with `tails`, and a `value` beside `plain: false`.
  - The parser reads a slot's `set` (and `notSet`) only where `SET_PARTS` (`src/parse/slot-match.ts`) says which part of the word the members spell: a hook form, a join's series (and ending), as for `parser.JOIN_SERIES`, `parser.KIND_SERIES` and `parser.RANK_SERIES`, a `/y/` act word's spelling (`parser.DIRECTIVE_ACTS`), a one-root content word's root and ending (`parser.LINKER_ENGLISH`), or an overlay's sense form, as for `overlay.clauseHinge`, `overlay.likeness`, `overlay.want` and the channel sets `parser.MEMORY_CHANNELS` and `parser.LIVE_CHANNELS` (`evum` in `thevum`). A run row whose slot names another set is a build error that names the row.
  - A partner's `whenEnding` and `unlessEnding` are not read: a run row with either is a build error, and a row that needs an ending names it in its host slot (the as-of rows).
- **Registry fields.** The registry of construction and rejection ids is derived from these fields by `src/grammar/registry.ts` (`CONSTRUCTIONS`, `constructionRegistry(overlays)`, `REJECTIONS`). `ConstructionError` takes its message and anchor from `REJECTIONS`; the reading prompt ([translating to English](procedures/read-ageben.md#translating)), the lints, the game and the scripts read the rest.
  - A construction row with a `summary` makes the construction id `id`, with an optional `reader` (the row's note in the reading prompt) and `taughtAt`. Its anchor is `taughtAt`, else where the row sits: its first cite, else its `site`, else its decision's anchor.
  - A set row's `memberEntries` gives each member the same three (`summary`, `taughtAt`, `reader`), keyed by member, for the member row id the set row writes out. A member's anchor is its `taughtAt`, else where the set row sits.
  - A row with a `message`, a construction row or a word rule, owns the rejection id `rejection`, else `id`. Its anchor is `messageAt`, else where the row sits.
  - An `overlay.*` row carries a `reader` and no `summary`: `constructionRegistry(overlays)` builds the overlay's entry from its inventory row and adds the reader of the row whose id is the overlay id.
  - A summary, a message or a reader note is output (`ConstructionError`'s text, the reading prompt), so it moves between rows character for character.
- **Unruled messages.** A file's `unruledMessages` (`UnruledMessage`: `id`, `message`, `messageAt`) holds the entry of a rejection id the parser raises and no row carries, read after the file's rows; today `pointerOtherState` and `pointerOtherExtent`, in `src/grammar/roles/parts.ts`. When a ruling gives the id a row, the row takes the message and the entry goes.
- **What the registry check fails** (`checkRegistryFields`, `src/grammar/check.ts`): two sources of one id (two rows with a `message` for one rejection id, or two rows, or a row and a member entry, with a `summary` for one construction id); a `reader` or `taughtAt` with no `summary`, but an overlay row's `reader`; a `summary` on an overlay row; a `messageAt` with no `message`; a `memberEntries` key that is no member of the row's set; a `taughtAt` or `messageAt` that names no section; an entry with no anchor; and an `unruledMessages` id a row carries.
- **Class fields.** The reader's classification keys, with each key's class, anchor and note, and the key each construction id maps to, are stated on the rows ([classification table](interpreter.md#classification-table), [construction ids](interpreter.md#construction-ids)). No table by hand holds them.
  - A construction row's `reads.classKey` names the key its reading gives, with its class in `reads.class`. `reads.classAnchor` gives the key's anchor where it is not the row's first cite, taken as written (`page.md#id`, or a page alone), and `reads.classNote` gives its note, on one row per key.
  - A row that states no `reads.classKey` names the key its id maps to in `idKey`; on a set row it is a template with `{member}`, filled for each member row as `memberId` is.
  - A frame key is a form of its family row (`forms`: key, reach, anchor and a form's `note`); an empty anchor is no cite.
  - Who reads them: `rowClasses`, `rowIdKeys` and `classNotes` (`src/interpret/read-rows.ts`) fill `CLASSES` and `constructionKey` (`src/interpret/classes.ts`), and `frameKeyRows` and `frameKeyNotes` (`src/parse/scope-rows.ts`) fill `FRAME_KEYS` and the form notes. A key no row states is an error at load, and two different notes for one key throw.
  - What the check fails (`checkClassFields`, on the rows as written, a set row once): an `idKey` beside a `reads.classKey`; a `{member}` in an `idKey` on a row with no `eachMember`; a `classAnchor` or `classNote` with no `reads.classKey`; a second note for one key, across files, rows and forms; a `classAnchor` that names no page, no such page, or no such section.
- **Solve fields.** A row's `solve` is one entry or a list of them; a row that gives several rows of the [translation table](solver.md#translation-table) lists their entries in number order. An entry is a template (`takes`, `rules`, with `noRule` for an entry that writes no rule of its own and `withdraws` for a retraction) or a function by name (`{ fn }`, with an optional `takes`). A `fn` entry also carries the texts its function writes, so the function keeps only the guard and what it computes: `rules` (each a rule template, keyed by an optional `when` when the function picks one by a key it computes, as row 34 by the verdict's sign and row 15 by `hual`, `hal`, `hualMark`, `halMark`, `huam` or `hualMay`; a rule with no `when` holds for every key) and `heads` (`{ term, over, body? }`, a head term over `one`, `pair`, `orderedPair`, `each` or `verb`). `RuleKind` has `always`, `never` and `via` for them.
  - The reader of a `fn` entry's texts is `src/interpret/translate-rows.ts`: `rowRules` and `filledRules` fill a row's rules (`fillRule` one at a time, when each takes its own wrap and sign), `filledHeads` and `fillHead` its heads, and `wrapHolder` the notional holder from its family's `wrap.term`. The filler fills the program's placeholders (`Id`, `K`, `X`, `k`, `Channel`, `Prior`, `Next`, `E1`, `E2` and the rest), expands `…k`, applies the view, intention or say wrap with the sign inside it, and takes the caller's leading body before the template's literals. `Translator.body`, `open`, `hinge`, `wrapOf`, `talkRules` and `thenRules` call it.
  - The solver reads the first entry with rules or a function (`firstSolve`; `solvesOf` gives the whole list, both in `src/grammar/expand.ts`). The renderer writes one `solve:` line per entry.
  - A `fn` is a key of `SOLVE_FNS` (`src/interpret/solve-fns.ts`), which ties each name to the function that writes the row, so renaming or removing one fails `tsc`. Nothing calls a function through the table: the translator calls its code directly. `solve-fns.test.ts` fails a `fn` that is no key.
  - An entry's `table` line (`TranslationRow`: `row`, `title`, `keys`, `anchors`, `program`) makes it one row of the translation table, its number and its four other cells, character for character; an every-program rule takes one too. The rows are the table's only copy, and `npm run solve-rows` prints it.
  - What the check fails (`checkTableRows`, on the rows as written, a set row once): a number that is not a whole number from 1, and one number on two entries, but two every-program rules whose four cells are the same. `solve-fns.test.ts` fails a gap in the numbers from 1 up. `checkSolve` fails a placeholder a `fn` entry's rule or head cannot fill (`badPlaceholders`, as for a template) and an `over` not in the list.
- **Realizer fields.** A construction row's `prefer` (`Preference`) states the form the realizer writes where several forms mean the same, one [canonical choice](realizer.md#canonical-choices). The realizer reads it when it writes the part (`preferOf`, [`src/realize/rows.ts`](../../src/realize/rows.ts); [realizer code](realizer.md#code)). A row sets the fields its choice needs:
  - `preferSlot`: the one place the form goes, a body position (`BODY_POSITIONS`) or an opening position (`OPENING_POSITIONS`) of `src/realize/body-order.ts`, or a place beside its host (`HOST_SLOTS` in `types.ts`: `beforeHost`, `afterHost`, `onSeam`, `afterFirstPhrase`).
  - `implied`: a member left out when it is implied: `carried` (a member a carried frame holds is not written again), `statementAct` (`force.a`), `speaker` (the say row).
  - `preferSpelling`: the marked spelling among those that share a job (`vuzuvem` on `reading.existence`).
  - `realize`: the realizer function that decides a choice with a condition, a rewrite or a label, a key of `REALIZE_FNS` ([functions that stay](#functions-that-stay)).
  - `gap` (`RealizerGap`): the realizer does not write the construction yet: `kind`, a `GapKind` (`noRule`, `missingValue`, `noSpell`, `noParse`), and `why`, one sentence. The witness check skips the row.
  - `checkPrefer` (`src/grammar/check.ts`) fails a `preferSlot` in none of the three lists, a gap `kind` that is no `GapKind`, and a `why` that is not one sentence. `npm run round-trip -- --prefer` checks each row's preferred form against its accept witnesses ([the witness check](realizer.md#code)).
- **The `(named)` mark.** A row's `reads.named: false` says its `-n` / `-ln` ending marks no name, so the reader gives the word no `(named)` mark: a join relation's `-n` is its adjective or adverb ending (`token.joinRelationG`, `token.joinRelationH`, `overlay.joinRelation.g`, `overlay.joinRelation.h`). The field goes on a row with a slot that may end in `-n` or `-ln`, and the check fails it elsewhere. The reader takes it by classification key (`unnamedKeys` and `namesNothing`, `src/interpret/read-rows.ts`) and fails when two rows of one key disagree. The list verb's unnamed `-n` stays code: no row states it.
- **Row fields the parser reads at a site.** `bind` (above), `onFailure` (a failed parse's tokens) and `whenAct` (the act word), with a `count`'s `when` and its scopes, are under [positions and scopes](#positions).

### Functions that stay
<a id="functions-that-stay"></a>

A row's `predicate` names a function that stays code. `PREDICATE_FNS` (`src/interpret/predicate-fns.ts`) ties each name to its function, a reason and one line on why, so renaming or removing one fails `tsc`, and `predicate-fns.test.ts` fails a `predicate` that is no key and a key no row gives. Nothing calls a function through the table: the engines call their code directly, the parser's word, side and unit predicates through `PREDICATES`, `SIDE_PREDICATES` and `UNITS_PREDICATES` (`src/parse/enforce-rows.ts`). The 58 names stay for one of four reasons:

| Reason | Why it stays | Functions |
|---|---|---|
| `classifier` | It picks one of several outcomes by first match, and no field holds the order | `classifySharedRole`, `hookJob`, `stackKind` |
| `reader` | It writes a reading (a term, a frame, a link, a class key), not a rejection | `addFeelingHost`, `buildHeadTerm`, `covaryingScales`, `greetingHead`, `hostedTerm`, `markMentions`, `newMemberHead`, `orderPair`, `turnWord` |
| `resolve` | It is a rule of the resolve stage, over the bindings, answers and turns the resolver works out | `fillAnswers`, `isQuestionForce`, `resolveVisitor`, `verblessKind` |
| `field` | It waits on a field no row has yet; its entry's `why` names the field | the other 42, among them `diagnoseParseError` (an `onFailure` pattern with a skip), `enforceUnpicked` (a `gl` slot), `isBarStance` and `isZoneStance` (a slot over overlay kinds, answers, readings, horizons and a holder's host), `structureVisitor` (a `joinShared` scope) and `wReplyHost` (a count over the sentence before) |

Five rows name no `predicate`, yet their code is still the rule: `spanSlot.aside` and `spanSlot.cite` (`allowed`) are run by no site and only checked and rendered; `retiredDespiteHinge` is still run by `enforceRetiredHUnit`, since its `except` stand-in takes only the forward stand-ins; `reserved.sameRoleExtraNoun` and `reserved.sameRoleExtraNoun.b` are still run by `enforceSameRoleWord`, since their slot's `kind: "hook"` does not pick a same-role content word.

A row's `prefer.realize` names a realizer function the same way: `REALIZE_FNS` ([`src/realize/realize-fns.ts`](../../src/realize/realize-fns.ts)) ties each name to its function by import, with a reason (`label`, `condition` or `rewrite`) and a `why`, and `realize-fns.test.ts` fails a `realize` that is no key and a key no row names. The realizer calls its code directly ([realizer code](realizer.md#code)).

The solver's functions with no template are on [the solver](solver.md#translation-table).

## Families with rows
<a id="families"></a>

A family is a folder under `src/grammar/`, its files named by rule group, or one file; its name is the folder's or the file's (`familyOf`, `src/grammar/render-reserved.ts`). A family's rules go in one file until it passes the [file size limit](code-layout.md), and then in a folder. Each file judges the pages in its `prose.judged`.

| Family | Files | Judged pages |
|---|---|---|
| hooks | `hooks/discourse.ts`, `core.ts`, `in-clause.ts`, `joined.ts` | discourse-hooks, hooks, extra-noun-hooks, here-there, in-clause-hooks, abstract-landmarks, ranges, hook-compounds, hooked-joins |
| joins | `joins/relations.ts`, `lists.ts`, `clauses.ts`, `structure.ts`, `universals.ts`, `verbs.ts`, `list-verbs.ts` | join-relations, joins, clause-sequence, list-structure, rank-joins, set-joins, universals-domains, join-limits, named-phrases, verb-and-stance-joins, list-verbs |
| knowing | `knowing/holder.ts`, `say.ts`, `may.ts`, `core.ts`, `channels.ts`, `moods.ts` | knowing, evidentiality, holder, dated-channel, universality, usually-vs-must, permission-consent |
| residue | `residue/core.ts`, `contrary.ts`, `phase.ts` | residue-and-former, notional, contrary-to, mirative, already-still-yet |
| endings | `endings.ts` | word-endings, proper-names, place-name-roots |
| clause | `clause/core.ts`, `modifiers.ts` | clause, no-subject, left-bound-adjectives, very-and-slightly, longer-chains |
| speech | `speech/turns.ts`, `more-turns.ts`, `tone.ts`, `frames.ts` | speech-moves, firm-soft, more-turn-words, speech-manner, tone-marks |
| dependents | `dependents/stand-ins.ts`, `hinges.ts`, `linkers.ts`, `stand-in-vowels.ts` | dependents, nested-dependents, more-hinges, sentence-linkers, stand-in-vowels, stand-in-roles |
| compounds | `compounds.ts` | root-tails, compounds, compound-families, conversation-length, tail-suffixes |
| pronouns | `pronouns/resume.ts`, `pointers.ts`, `tags.ts` | pronouns, resume-sense, tag-pronouns |
| plurality | `plurality.ts` | plurality, collectives |
| predication | `predication/core.ts`, `reach.ts` | predication, label-reach, label-seams |
| questions | `questions/core.ts`, `polar.ts` | questions, polar-inventory |
| fill-ask | `fill-ask.ts` | fill-ask-roles, fill-ask-jobs |
| spans | `spans/core.ts`, `words.ts`, `islands.ts` | spans, span-nesting, spans-as-words, quote-contents, scope-islands |
| causation | `causation/core.ts`, `because.ts` | causation, cause, because-and-iff, fault |
| sakes | `sakes/core.ts`, `stances.ts`, `bars.ts` | sakes, ought-for-a-sake, for-a-sake, bars |
| restrictors | `restrictors/core.ts`, `occasions.ts` | restrictors, more-occasions |
| numbers | `numbers/core.ts`, `roles.ts`, `exponents.ts`, `special-values.ts`, `markers.ts`, `measures.ts` | numbers, digit-strings, number-markers, number-roles, stacked-markers, digitless-exponents, special-values, measures-and-percent, initials, open-ranges, generations |
| comparatives | `comparatives/core.ts`, `arity.ts` | comparatives, comparative-arity, vague-amounts, stance-bars |
| relations | `relations/core.ts`, `of-and-locative.ts`, `as-of.ts`, `same-role.ts` | relations, social-ties, exactly-like, of-relations, locative-relations, as-of, same-role-words |
| roles | `roles/core.ts`, `parts.ts` | roles, viewpoint, role-parts |
| intention | `intention/core.ts`, `ability.ts` | intention, try, want-and-decide, can-and-cant |
| feelings | `feelings/core.ts`, `more.ts` | how-you-feel, thanks-and-sorry, feelings |
| topic | `topic.ts` | topic |
| word-reach | `word-reach.ts` | word-reach |
| reviews | `reviews.ts` | review, review-intermediate, review-advanced |
| hinge | `hinge.ts` | none |
| numeric-prefixes | `numeric-prefixes.ts` | numeric-derivation, more-numeric-prefixes |
| every-program | `every-program.ts` | none (cited on [what stands](solver.md#what-stands) and the solver's rules) |

A family row may exist only to carry a frame key's form, with no rule of its own: `bar` (`sakes/bars.ts`), and `quote` (`unit:writingSpan`) and `unknown` (`lexReading:unknown`) in `spans/core.ts`.

A row cited only on a meta page, such as the solver's, has no block on a grammar page; the check reads its cite on the meta page.

## Statuses
<a id="statuses"></a>

Every construction row, word rule and exception has a `status`:

| Status | Row | Needs |
|---|---|---|
| `allowed` | Something accepted, with a real reading | A cite |
| `unruled` | Something accepted with no real reading: a bare gloss, no job, or an `unsettled` reading | A cite |
| `open` | A rejection with no reading yet | A `note` saying what is missing |
| `closed` | A rejection ruled out | A `decision`: a D-id or an anchor on [design decisions](design-decisions.md) |

A cited `allowed` row (or a cited word rule) that enforces a rejection states a taught rule, so its rejection is **ruled**: `--statuses` counts it apart from the rejections with no status, and it gets no entry on the unassigned page, since it is not a spelling waiting for a reading.

Two rejection ids have no status: `pointerOtherState` and `pointerOtherExtent`, raised in `enforcePointer` with no row, wait on item 9 of `grammar-tables-roles-intention-rulings.md`.

A row with status `open` or `closed` is a **reservation row**. It needs a rejected witness, or `noSpelling` when the rule rejects a shape and has no form to write down. `noWord` stands in place of `rejection` when the word grammar gives no word for the spelling and so raises no rejection id. `advice` is one sentence on what to write instead, and `site` (`page.md#id`) places a row that has a note and no cite.

A `noWord` row states the shape of the words it rejects in `wordShape`, a template of scope `word`. Its positions read one part each: `spell`, one of its spellings; `root`, a `V(CV)+` root; `body`, a number stem that meets the [number body](#number-body); a slot, one of its `letters`; or `rest`, any letters.

Since such a row raises no rejection id, a second pass finds it. After a word fails the word grammar, passes it and misses the lexicon, or stands in a sentence whose error has no rejection id, `wordShapeHit` (`src/parse/word-shape-rows.ts`) lays each row's shape over the word and reports the first row that matches: its id, status, note or decision, and advice. The error keeps its class and message and gains the hit as its `shape`. The pass runs only after a failure, so a word that parses pays nothing. A row with `wordShapeMiss: true` has its shape laid only over a word that parses and misses the lexicon, since its letters also spell words that parse with another reading; its `shape:` line reads `[word, lexicon miss]`.

`grammar-rows -- --check` holds each shape to its row: some word of each plain-string reject matches the row's own shape, and none matches another row's. It also fails a `noWord` row that has a plain-string reject and no shape, unless some other row's shape matches every word of its rejects that fails, so the pass reports that row instead: `numeric.stem` has no shape, and its reject `zragemxal` reports `numeric.oneVowelStem`. `src/grammar/word-shapes.test.ts` holds that no shape matches a word on the grammar pages that parses. `checkWitnesses` still fails a `noWord` row whose reject parses.

The reservation rows are the generated entries of [unassigned and reserved forms](unassigned-reserved.md): each family's rows render as a block under the page's section that `PLACEMENT` (`src/grammar/render-reserved.ts`) names for the family and the row's first cite. A row no key places fails the tool, so a new reservation row on a new cite needs its `PLACEMENT` key.

## Cites and verdicts
<a id="verdicts"></a>

A cite is `{ anchor: "page.md#id", quote }`. The quote must stand in the anchor's section, compared with whitespace, `*` and `_` removed, so the check fails when a page loses the sentence. A row may have several cites; the first is where the row sits, and its generated block goes beside the agent summary of that section.

Every sentence with an absolute (*always*, *never*, *only*, *every*, *no*) on a judged page has a verdict:

- **backed:** a row's cite quotes the sentence. Nothing else is recorded.
- **noise:** an entry in the file's `prose.noise`, with the anchor, the quote and one clause on why the sentence states no rule.
- **pending:** an entry in `prose.pending`: the engine accepts what the sentence rules out, or no field can state the rule yet.

A missing row is not a verdict: write the row, and the sentence is backed. A noise or pending quote is checked like a cite, so a reworded sentence loses its verdict and fails until someone judges it again. A reject witness counts against a sentence only when the parser rejects it with every word in the lexicon; one the engine accepts gets the label `accepted`.

## Positions and scopes
<a id="positions"></a>

A position is a site in the parse tree where a rule runs, the same for the parser and the hook-job pass. `POSITIONS` (`types.ts`, which gives each site) holds 16: `turn`, `sentenceStart`, `leftEdge`, `afterJoin`, `afterLinker`, `afterTopic`, `clauseStart`, `beforeVerb`, `afterVerb`, `beforeJoin`, `clauseEnd`, `listFirst`, `listLast`, `afterListJoin`, `hosted`, and the default `anywhere`. A position says nothing of a hook's job; a slot's `job` does. Where the realizer writes a form is another list: a row's `prefer.preferSlot` names a position of the realizer's clause order (`BODY_POSITIONS`, `OPENING_POSITIONS` in `src/realize/body-order.ts`) or a place beside the host (`HOST_SLOTS`), not a site where a rule runs ([what a row holds](#rows)).

- `at` names the positions a `placement` or `partner` row runs at; the check refuses it on other shapes. `notAt` excepts positions from an `anywhere` row, `atOnly` adds a run length or a condition at one position (`when`, an adjacent partner test on the word before, which the parser reads at a sited position), and `count` bounds how many of a slot a scope holds (`perLetter`, `perRole`, `distinctRoles`), with `when` a slot that some unit of the scope must match for the count to apply. At a unit position, where the site hands over a unit and the units after it, `when` and a partner may also test a later unit.
- A slot's `unit` names the kinds of unit it picks out (`UNIT_KINDS`: `{ unit: ["predicate"] }` is a `/ɡ/` predicate, not a `/ɡ/` join); a word handed over with no unit never matches it.
- A slot's `hosts` says whether a `/ɡ/` predicate or an `/h/` word hosts a `/b/` (`true`) or hosts none (`false`); it goes with a `unit` that names one of them.
- `atOnly`'s `skip` names slots: at a unit position the row passes over the units they pick out (a resume hook after the verb) and runs on the first unit after them.
- A scope is what a partner or a count reads, from `SCOPES`: `unitList`, `clause`, `mainClause`, `listPart`, `island`, `sentence`, `talk`.

The parser reads them through one dispatcher in `src/parse/enforce-rows.ts` (`enforceAt`, `enforceScope`). Live today: a row with a `rejection` whose `at` names one of `SITED_POSITIONS` (`leftEdge`, `afterJoin`, `afterLinker`, `beforeVerb`, `beforeJoin`, `clauseEnd`, and the unit positions of `UNIT_POSITIONS`: `afterVerb`, `clauseStart`, `listFirst`, `listLast`, `afterListJoin`, `sentenceStart`), a partner whose scope is in `SITED_SCOPES` (`clause`, `mainClause`), and a `count` whose scope is in `COUNTED_SCOPES` (`island`, `listPart`, `unitList`, `sentence`, `clause`). The count reader reads the count's slot through `unitMatches`, every key (`perRole` by the unit's role, `perLetter` by its own word's letter) and `when`. The opening hooks after a join or a linker are placed by the `at` and `atOnly` of `sentence.hookUnit.Hook`. A row with no `at` is not run by position, since there is no `anywhere` site yet; the parser does not read `notAt`. A live row with a field the parser cannot read fails every parse with an error naming the row.

Not every sited position or counted scope has a site that calls it yet:

- The unit positions are called by `enforceVerbPredicate` (`afterVerb`), `enforceLeadingPredicate` (`clauseStart`), `enforceLeadingFence` (`listFirst`), `enforceShared` (`afterListJoin`, once per shared item, in text order) and `enforceResult` (`sentenceStart`, the body's linker as the placed word and its clause units as `later`). No site calls `listLast` yet.
- A row at a unit position that names a `predicate` is not placed there: its site's code runs it. The test *does not run a row at a unit position that still names a predicate* (`src/parse/enforce-rows.test.ts`) counts them.
- Only the island has a count site: `enforceCount`, called once per island by `enforceIsland`, after the binder test `islandHasBinder`, a units predicate in `UNITS_PREDICATES`. A count over another scope is read by no site, and the count reader passes over a row that names a `predicate` (`verbSharedOwn`, `joinlessRun`, `respectivePartner` over `unitList`).

Besides the dispatcher, a site that has found a word runs the rows about it by id (`src/parse/enforce-rows.ts`):

- `enforceWordRow` runs a `word` row on one word: its predicate, or its slots as `slotsList` says. The number sites run their rows this way, in the order the code raised them: at a `/th/` number `number.reserved.stanceFromEnd`, `number.reserved.stanceMinus`, `handDepth` and `handDepth.digitless`; at a `/w/` number `number.reserved.degreeRank`, then `number.reserved.degreeCount`; at a free number `number.reserved.fromEndSpecial`, whose slot names no letter and so also holds the `/x/` words of `number.reserved.discourseFromEnd`. The plural sites run `joinPlural`, `tagPlural`, `reserved.pointerSharePlural` (the pointer is the site's to find), `pluralInterjection`, `numberPlural` (behind its plural-number gate), `genericPlural`, and `reserved.pluralOnPos` right before `pluralOnPos`. `enforceWord` also runs the span rows (`ySpanType`, `reserved.spanSlot`, `reserved.spanSlotTopicAside`), the retired roots (`retiredDeonticRoot`, `retiredPurposeHinge`), and inside their family gates the sake, scope and role rows (`sakeStackedVowel`, `emotionTail`, `labelReachArrow`, `reserved.labelReachStem`, `roleCompoundStem`); `enforceForcePair` runs `turnSeriesCall` on each call.
- `enforceAfterRow` runs a `partner` row whose partner is the word right after the host: adjacent, after, required or forbidden, with no `at`, no `scope`, no count, no ending condition, no skipped letters and no agreement, and with `except` read. The site hands over the word and the word after it (`Placed.after`). The as-of sites run `landmarkLateralBound`, `asOfResumeBound` and `asOfIntroduceBound` this way, and the likeness site `likenessIntroduceModel`. A hosted site also hands over the `/b/`'s amount and grounds: the channel sites run `channelOffsetSign`, `.live` and `.plan`, and the hosting sites `intentionHost`, `asOfOffset` and `standInHostUndo`. `enforceLooseIdentity` runs `reserved.looseIdentityNoLabel`, and `enforceUnpicked` runs `unpickedContent` after `unpickedEnding`.
- `enforcePlacementRow` runs a `placement` row on a unit a site hands over: `enforceUnitList` runs `genitiveHost` on each hook.
- `enforceBindRow` runs a row's `bind` on a pronoun's binding ([what a row holds](#rows)): `enforceBindings` and `enforcePointer` run the tag, pointer, resume, topic and number-resume rows this way, each where its code raised.
- `enforceMainClause` is the `mainClause` site, called once per body in `src/parse/enforce.ts`. It runs the rows whose partner reads `mainClause` (`handDepthChannel`, `handDepthChannel.live`) over the body's top-level `/h/` unit words, so a clause-join member and a dependent sentence are not read.

Three kinds of row are read outside a parse tree's sites:

- **A failed parse's rows.** A row's `onFailure` (`FailurePattern`) matches the tokens where a parse failed: `at`, the failed token's names in `tokens.ts`; `before`, the tokens before it, a list of `{ tokens?, not?, many? }` with the last nearest the failed token; or `depth` alone (`below` or `open`), which replays the brace scan, so the first fault decides whatever the rows' order. It goes on a row with a `rejection` and no `predicate`. `failureRow` and `readFailureRows` (`src/parse/enforce-failure.ts`) return the first row that matches, in the order given, with the tokens it matched, and the caller words the detail. `diagnoseParseError` raises `islandStrayClose` and `islandUnclosed` where the brace scan was, `slotlessHost` and `checkBackBody` after `sameRoleSides`, and `wNoHost`, `reserved.wOnActOrPolar` and `turnMidSentence` last; the rest of its rules stay code.
- **The act word's rows.** A row's `whenAct` (`ActCondition`) tests the act word, the outer of two stacked act words or the only one: `act` (a slot it matches; no act word never matches), `notAct` (a slot it does not match), `inner` (a slot the inner of two stacked act words matches) and `agree` (`word`, the same act word twice; `series`, the same join series). Its slots read the act word through `slotMatches`, so `root` and `roots` are its join series. `actMatches`, `actRow` and `readActRow` (`src/parse/enforce-act.ts`) say whether the condition holds, and the site raises or reads in its own order. `stackKind` reads `sentence.leftEdge.ForceEcho`, `.ForceAnswer` and `.ForceQuiz` this way, first match wins, and gives `stack` by code for the rest.
- **A `noWord` row's `wordShape`.** The failed-word pass, `wordShapeHit` (`src/parse/word-shape-rows.ts`), lays the row's shape over a word that failed; [statuses](#statuses) says how the pass runs.

A row that needs a field no slot holds stays a `predicate` row, its function in the [registry](#functions-that-stay): among them `barKind` and `reserved.barKind` (`isBarStance`, for the `/h/` ability arm), `sentence.hookUnit.zone` (`isZoneStance`, which `enforceZone` reads through `rowPredicate`), `number.reserved.shortGroup`, `reserved.pluralStance` and `sentence.leftEdge.ForceStack`. `pluralOnPos`'s topic-compound arm stays code at its site.

### Number bodies
<a id="number-body"></a>

A slot's `body` is read by `bodyMatches` (`src/parse/number-body.ts`), which `slotMatches` calls. Every field fails on a word that is no number; a numeric prefix's number stem is read as the number's body (`bodyStem`), so a `body` slot also picks out a numeric-prefix word by its stem.

| Field | Read as |
|---|---|
| `markers` | The marker spelled: `ro` for `#`, `rua` for `+-`, `rue` for `#_` |
| `digits` | The groups' digits (the point not counted) plus digits folded into a hyperbole's tail (`th#3e` has 1, `g+1.1e` has 2); exponent digits, codes, `0e` and `1e` count none |
| `tails` | The digitless tail spelled as speech: `e` is `wa`, `e-` `wu`, `0e` `mowa`, `1e-` `bawu`; folded digits drop (`3e` is `wa`), and exponent digits follow as syllables (`e3` is `wage`). `[]` is no tail |
| `notTails` | The tail is none of these; a body with no tail passes |
| `groups` | Two or more digit groups |
| `groupCount` | The number of digit groups is within `min` to `max` |
| `decimal`, `percent`, `percentPoints` | Some group has a point, `yo`, or `yu` |
| `value` | The plain body's value is within `min` to `max`; a body that is not plain never matches |
| `plain` | The body is (or is not) one group of digits alone |
| `special` | The body is (or is not) a special value: no digit group, and a digitless tail |
| `sign` | The body is signed with one of these (`+`, `-`) and is not zero, as `offsetSign` reads it (`bodySign`) |
| `exponent` | The body has an exponent with its own digits, a group's (`+1e3`) or a digitless tail's (`+e-1`, `+0e-1`), and some exponent meets every field given (`{}` is any): `sign`, the exponent's own (`+` for `wa`, `-` for `wu`); `value`, its digits' value without the sign (`e-10` is 10); `digits`, how many digit syllables it has. A bare `wa` or `wu` has none |
| `digit` | The value of the body's one group of whole digits, before or after an exponent (`3` in `+3e0`, `0` in `+0e-1`, `12` in `#12e`), within `min` to `max`. Where `value` reads plain bodies only, it reads a body with an exponent too; a body with no digits, a point, a percent, a code or two or more groups never matches |

A numeric-prefix template reads `groups`, `decimal`, `percent` and `percentPoints` as allowed, where a rejection row's slot and a `wordShape`'s `body` read them as had: `numeric.reserved.rankDecimalPercent`'s shape names `decimal` and `percent` to match a body that has a point or a percent.

## Tools
<a id="tools"></a>

| Command | What it does |
|---|---|
| `npm run grammar-rows -- --check [FILE…]` | Runs every row's witnesses, pairs, cites and solver placeholders (or only the files named, by path such as `hooks/discourse.ts` or by a page their rows cite) |
| `npm run grammar-rows -- --page PAGE.md` | Coverage, for the page's file name with `.md` and no folder, such as `speech-moves.md`: each construction id, rejection id, class row and pair row anchored on the page, and whether a row names it. A family row's `textCites` name its text-order pairs: each `with` family, or with no `with` every family outside `except` |
| `npm run grammar-rows -- --lint [FILE…]` | Checks that the files hold literals only |
| `npm run grammar-rows -- --statuses` | Counts the rejection ids no row gives a status, apart from the ruled ones; the list goes to `tmp/logs/grammar-rows-statuses.txt` |
| `npm run grammar-rows -- --rulings` | Checks the agent rulings ledger, `src/grammar/agent-rulings.tsv` ([audited epics](procedures/conducting.md#audited-runs)): fails on a malformed line or a target that is no row id and no `page.md#id`. Counts the unreviewed rulings by rule and mark; the list, in the audit's reading order, goes to `tmp/logs/grammar-rows-rulings.txt` |
| `npm run grammar-rows -- --prose [PAGE…]` | Each sentence with an absolute and its verdict; with no page, the judged pages. Fails on a judged page's sentence with no verdict, or a noise or pending quote the page no longer holds |
| `npm run grammar-rows -- --render [PAGE…] [--write]` | Each section's generated block beside its agent summary; fails when a block is stale, and writes them with `--write` |
| `npm run unassigned-rows -- --render`, `--write`, `--check` | The generated entries of the unassigned page: to a log, onto the page, or a check that fails when they are stale |
| `npm run unassigned-rows -- --taken FORM` | The reservation rows whose reject witnesses spell FORM (a word or a sentence) |
| `npm run grammar-sets -- --write` | Writes `src/grammar/sets.generated.ts` from the inventories, and `src/grammar/ids.generated.ts` (the type `RejectionId` and the list `REJECTION_IDS`, in code-point order) from the registry's `REJECTIONS`; without `--write`, fails when either is stale |
| `npm run class-row -- KEY… [--ids]` | Each classification key's line, `src/grammar/FILE:LINE  key  class  anchor  note`: the file and line are the row's `classKey:` or the family form's `key:` that states it, and `classes.ts` for a key by hand. A type or a partial key (`joinSeries`, `overlay:clause_hinge`) lists every key under it. `--ids` follows each key with the construction ids `constructionKey` maps to it, or `ids: (none)` |
| `npm run solve-rows [-- N…]` | The [translation table](solver.md#translation-table) from the rows' `table` lines: with no number, one line per row in number order (`number \| title \| owner (file) \| solve`); with numbers, those rows whole, the program cell included |
| `npm run engine-diff -- --save`, `--save --reuse`, `--diff [--save] [--only parse,sub,read,solve,realize] [--jobs N]` | Records what the parser, reader and solver give for the doc examples and their substituted sentences, and (`realize`) the text the realizer writes for each text of the round-trip and variant corpora (`realized <spelling> = <gloss>`, `gap <kind> <key>` or `error <line>`), then compares a later run; `--diff` exits 1 on any difference. `--jobs N` splits the substitutions and the solver over N processes (6 by default, 2 while a phase's units run); `--save --reuse` keeps a record made on HEAD with a clean tree when the tree is still clean; `--diff --save` saves the run after a zero diff. Inside a unit worktree `--diff` refuses a record not made on the worktree's fork commit; elsewhere it ends with a line naming the record's commit and how far behind HEAD it is |
| `npm run -s rejection-of -- '<sentence>' …` | One line per sentence: the value `engine-diff` records for it (`reject <id>`, an error's class name, or `accept <gloss>`), a tab, then the sentence. For a failed word that a reservation row's `wordShape` matches ([statuses](#statuses)), the class name is followed by the row's id, as `WordParseError numeric.reserved.onesBand`; `engine-diff` still records the class name alone. `node scripts/parse.mjs` prints a failed parse's message, with the row a shape matches after it, but not its rejection id; this prints the id. Give a whole batch in one call |

The build's `grammar rows` job runs `--rulings --check --render --prose`, so a judged page's sentence with no verdict fails the build, and its `unassigned rows` job runs `--check`. The scoped `npm run verify -- --changed` runs the same three, and counts a stale block as expected when the change touches `src/grammar/` or an inventory CSV and not the page.

## Changing a family with rows
<a id="changing"></a>

For a family in the table above, a change to what the parser accepts, rejects or how a form reads is a row change, with its regenerated views in the same change:

1. Change the row: its fields, its status, its witnesses, and the cite to the page sentence that teaches the rule. The grammar-page edit lands with it, and so does the engine change when the rule is not yet read from the row.
2. Run `npm run grammar-rows -- --check FILE`, then `npm run engine-diff -- --diff` against a record saved before the change. A difference you did not mean is a bug; one you meant is the change.
3. Regenerate the views: `npm run grammar-rows -- --render --write` for the page blocks, and `npm run unassigned-rows -- --write` when a reservation row changed.

A new construction states its classification key on its row, in the same change ([class fields](#rows)). The row whose reading gives the key names it in `reads.classKey`, with `reads.class`; a row that states no class row names the key its id maps to in `idKey`. Add `reads.classAnchor` where the key's anchor is not the row's first cite, and `reads.classNote` on one row per key; a new frame key is a form of its family row. `npm run class-row -- --ids KEY` then prints the key's row and its ids.

A rejected spelling's entry on the unassigned page is its reservation row. Assigning a reading removes the row or makes it `allowed` with its cite; closing one gives it `closed` and a `decision`; reopening one gives it `open` and a `note`. Each is followed by `npm run unassigned-rows -- --write`.

## A migration batch
<a id="batch-template"></a>

A **batch** moves one or two families onto rows, and its engines onto reading them, with no output changed. The planner of the `grammar-tables` run queue ([queues.md](procedures/queues.md)) writes each batch's plan from this section, the story's part, and the epic `grammar-tables-later-batches.md`, which holds the decisions every batch keeps and the lists of what earlier batches left. The first batch in this shape, the knowing and residue frames (11 pages, 42 teaching H3s), ran in 5 phases and 18 units, about 13M weighted tokens and 96 minutes.

### What a batch changes
<a id="batch-scope"></a>

- **Design authority *none*.** No form is newly accepted or rejected, no reading changes, and no sentence on a grammar page is edited. Every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged. Pages gain only generated row blocks, and `unassigned-reserved.md` gains generated entries in place of hand-written ones.
- **Audited.** The plan's **Decisions:** line is *audited* ([audited runs](procedures/conducting.md#audited-runs)). The one ruling a batch makes is a status for a rejection id or an unassigned spelling with no hand entry: `open`, or `closed` only where a [design decision](design-decisions.md) already closes it, with its line in `src/grammar/agent-rulings.tsv`.
- **Differences are logged, never settled.** Every difference between a page and an engine goes in a run-state file with its reproduction line. At the end, the batch writes them into an idea of their own, `<batch>-rulings.md`, which a later plan rules on, as `knowing-frames-rulings.md` does for the first batch.
- **Out of a batch:** the word grammar (`word.peggy`; a word it rejects already finds its reservation row by the row's `wordShape`, [statuses](#statuses)), and any rule a batch's rows find wrong. A row's `prefer` states what the realizer writes today, so `engine-diff`'s `realize` kind stays at 0 too.

### Phases
<a id="batch-phases"></a>

Plan at about 2.5 phases per five pages, and cut where [phases](procedures/planning.md#phases) says. Each unit writes what later phases need to `docs/plans/run-state/<plan>/<unit-id>.md`, and is briefed from its item text and the worklist it names, never from another unit's report or diff.

1. **Survey** (the first phase). One read-only unit for every three to five pages writes a worklist: per page and H3, each id `npm run grammar-rows -- --page PAGE.md` (the file name with `.md` and no folder, such as `speech-moves.md`) names by no row (constructions, rejection ids, class rows, pairs); the entries of `unassigned-reserved.md` the pages place; the engine split, which parser, scope-stage, reader and solver functions hold each rule, by file; the fields no row can state yet; and 5 to 10 probe samples, with output, for each row unit to copy. The plan's Findings table gives the measured counts per page before the surveys run.
2. **Rows** (one or two phases). One unit per family file or folder, carrying out the [family items](#batch-items). A new family folder, the parser sets the rows need in `sets.generated.ts` (from the inventories, with `npm run grammar-sets -- --write`) and the `PLACEMENT` keys are the conductor's, before the units launch.
3. **Engines** (one or two phases, after the rows they read). Per family, up to three units: the parser reads the rows (`enforce-rows.ts` and its dispatcher; a named predicate keeps its code, registered under the row's id); the scope stage and the reader fill their tables from rows (`FROM_ROWS` in `PROFILES`, `FRAME_KEYS`, `CLASSES`, `PAIR_ROWS`); the solver reads each row's `solve` (`translate-rows.ts`, `translate-pairs.ts`). Each deletes the hand-written code its rows replace. A unit whose worklist names no rule for its engine is left out of the plan.
4. **The end** (the last phase's conductor work). [Families with rows](#families) and the Status line of this note; the batch's numbers (rows written and expanded per family, differences per teaching H3, predicates kept, fields missing, each unit's tokens from `npm run token-report -- --agent <ID>`); the rulings idea; the costs and *Fields* lists into the epic's lists of what batches left; `TODO.md`. A fresh `style-editor` is not needed, since no grammar prose changes.

**Fields.** A row unit never adds a field to `src/grammar/types.ts`. A rule no field holds stays a named predicate or a `prose.pending` entry and is reported under *Fields*. The fields the epic has already decided (which way a word row's slots read, the position *between two clauses*, the reader for `count`) are added by the first batch whose family needs them, in a unit of their own in the survey phase: the type, the check, the dispatcher that reads it, and its test, so the row units can use it.

**A row unit the Fields report settled.** When the previous phase's field-unit report lists every row of a row unit as unstatable under **Fields**, the conductor does not launch that unit: it leaves the id out of `unit-worktree add` and launches no worker, and the brief `brief --phase` writes for it goes unused. It writes the unit's run-state file, `docs/plans/run-state/<plan>/<unit-id>.md`, with a `## Settled` section that lists the unit's rows and names the field unit's run-state file and report it relied on, so step 4 still carries those rows into the *Fields* lists; it marks the unit *dropped* on the plan's Status line beside the finished units, so a resumed phase does not launch it; and its phase report names the dropped unit on its **Units:** line. Only the whole unit drops: when any of its rows is still statable, the unit runs as planned, its brief unchanged. Only a field unit's report of the phase before counts, never a survey, the conductor's own probe, or a guess.

### Family items
<a id="batch-items"></a>

Every row unit carries these out for its pages, from its worklist:

1. A row for each construction id, rejection id, class row and pair row the worklist lists, as the engines read it today, with its cite and witnesses. A slot rule states `at`.
2. Each unassigned entry the worklist lists becomes a reservation row, with its status, its note or decision, its `advice`, and its example spellings as reject witnesses; the hand entry is deleted.
3. Every rejection id anchored on the pages is named by a row that gives it a status (`npm run grammar-rows -- --statuses`). A status the conductor settled comes in the brief with its ledger line.
4. Each absolute on the pages is judged once (`npm run grammar-rows -- --prose PAGE…`): *backed*, a row written for a *missing row*, or a `prose.noise` or `prose.pending` entry. Then the page goes in the file's `prose.judged`.
5. Every difference between a page and an engine is logged in the unit's run-state file, under the H3 that teaches it, with a reproduction line and what printed.

Check: `npm run grammar-rows -- --check FILE` and `--lint` at 0, and `--page PAGE` names every id.

### Rules for every unit
<a id="batch-digest"></a>

The plan's rule digest carries these, beside what [running with subagents](procedures/conducting.md#running-with-subagents) gives every digest:

- The rows state what the engines do today. Where a page and an engine differ, the row follows the engine and the unit logs the difference.
- A row unit never edits an engine, and an engine unit never edits a row. A row that gives another result than the code stops that rule, and the unit reports it. Nobody changes or deletes a witness so that a check passes.
- Grammar files hold literals only ([what a row holds](#rows)). Never pick a status the brief does not give; report the id.
- Build and check one item before reading for the next. Each row unit's notes carry probe output for each engine site its rows must match, so the unit does not survey the engine code first.
- Engine units: `npm run engine-diff -- --save --reuse` before the first engine item; after the work, `npm run verify -- --changed`, `npm run engine-diff -- --diff`, `npm run sweep -- --diff` and `npm run round-trip -- --check`, each in the foreground.
- Units: agent `worker`, `model: opus`, effort `high`.
- *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts` (but for a field unit), `src/grammar/render-reserved.ts`, every `*.generated.ts`, `src/grammar/registry.ts`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `.claude/`, `docs/meta/`, and every page under `docs/grammar/`.

### Checks and commits
<a id="batch-checks"></a>

- **Unit:** `npm run verify -- --changed` in its worktree, plus the check its item names.
- **Phase**, after the merge and the regenerations (`grammar-rows -- --render --write`, `unassigned-rows -- --write`, each alone in a commit): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, `npm run engine-diff -- --diff --save` at 0, `npm run sweep -- --diff` unchanged, then one `npm test` and one full `npm run verify` against the phase's baseline. The last phase's full verify is the final check.
- **No style tail, recall check or checkpoint work**, since no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.
- **Commits:** one per unit after its scoped check; the conductor's files before the units in one; each tool's `--write` and each registry edit alone after the merge ([fence automated rewrites](procedures/conducting.md#fence-automated-rewrites)). Messages start `<plan> <unit-id>:`.

### Sizing
<a id="batch-sizing"></a>

From the first batch, per teaching H3: about 3.9 rows expanded and 0.7 differences. Per unit: a survey 42 to 58 API calls and 0.4M to 0.6M weighted tokens; a row unit 40 to 88 calls and 0.4M to 1.1M; an engine unit 5 to 47 calls and under 0.1M. From `grammar-tables-first-leftovers.md`, a batch with no survey: a field unit 33 to 52 calls and 0.3M to 0.5M; a row unit 20 to 49 calls and 0.1M to 0.4M; an engine unit 16 to 26 calls and 0.1M to 0.2M, when the conductor's notes carry the probe output for each site. From the word endings and clause batch (eight pages, 25 teaching H3s, few ids for their size): about 1.8 rows per H3 (46 rows, none expanded from a set) and 0.4 differences; a survey 47 to 62 calls and 0.5M to 0.6M; a row unit 44 to 60 calls and 0.5M to 0.7M, and one adding `textCites` 21 calls and 0.1M; an engine unit 8 to 30 calls and 0.1M to 0.2M, most of its sites staying code for a missing field. From the speech and dependents batch (eleven pages, 33 teaching H3s, four phases): about 3.1 rows per H3 (98 rows, 101 after one set row expands) and 0.5 differences; a row unit wrote 2 to 22 rows; an engine unit 19 to 35 calls and 0.1M to 0.2M, when the notes say which rules a row already states and paste the probe of each site. From the compounds, pronouns and plurality batch (ten pages, 32 teaching H3s, four phases): about 1.9 rows per H3 (61 rows, none expanded) and 0.4 differences; a survey 40 to 52 calls and 0.4M to 0.6M; a row unit 32 to 47 calls and 0.4M to 0.5M; an engine unit 18 to 35 calls and 0.1M to 0.4M, the word sites with a guard left in code for a missing field. From the predication, questions and fill-ask batch (seven pages, 28 teaching H3s, four phases): about 2.1 rows per H3 (58 rows, none expanded) and 0.5 differences; a survey 46 to 57 calls and 0.5M to 0.6M; a row unit 34 to 45 calls and 0.4M to 0.5M; an engine unit 18 to 20 calls and 0.1M, and an engine unit whose worklists put every rule of its sites under **Fields** (clause, sentence and turn sites, which `PREDICATES`' word predicates cannot hold) is left out. From the spans and causation batch (nine pages, 24 teaching H3s, four phases): about 2.1 rows per H3 (51 rows, none expanded) and 0.6 differences; a survey 40 to 53 calls and 0.5M; the count reader's field unit 35 calls and 0.3M; a row unit 27 to 48 calls and 0.2M to 0.5M; an engine unit 12 to 32 calls and 0.1M to 0.3M, when the notes paste each site's probe and say which rules a row already states. From the sakes and restrictors batch (six pages, 25 teaching H3s, three phases): about 2.5 rows per H3 (46 rows, 62 after two set rows expand) and 0.5 differences; a survey 55 to 57 calls and 0.6M; a row unit 23 to 37 calls and 0.2M to 0.4M; an engine unit 19 calls and 0.1M, when the notes paste each site's probe and the family rows already state every field of the profiles they replace. From the numbers batch (eleven pages, 37 teaching H3s, few ids for their size, three phases): about 1.4 rows per H3 (51 rows, none expanded) and 0.6 differences; a survey 46 to 53 calls and 0.5M to 0.6M; a row unit 22 to 32 calls and 0.2M to 0.4M; an engine unit 16 to 21 calls and 0.1M, when the notes paste each site's probe and say which rows state its rules. From the comparatives and relations batch (eleven pages, 32 teaching H3s, 51 of its 106 ids overlay ids, four phases): about 2.3 rows per H3 (72 rows, 89 after three set rows expand) and 0.3 differences; a survey 43 to 71 calls and 0.5M to 0.8M; a row unit 22 to 35 calls and 0.2M to 0.3M; a class-key unit 14 calls and 0.1M, when the notes paste the probe of each key's rows beside its hand entry, and the parser-site unit left out, every rule of its list-part, binding and pair sites needing a field. From the roles and intention batch (seven pages, 26 teaching H3s, three phases): about 2.2 rows per H3 (49 rows, 57 after four set rows expand) and 0.3 differences; a survey 42 to 59 calls and 0.5M to 0.7M; a row unit 21 to 37 calls and 0.2M to 0.4M; an engine unit 22 to 23 calls and 0.1M to 0.2M, when the notes paste each site's probe and say which rows state its rules, and the class-key unit carried out by the conductor. From the feelings and topic batch (five pages, 27 teaching H3s, few ids for their size, three phases): about 0.4 rows per H3 (11 rows, one expanded) and 0.1 differences; a survey 44 to 66 calls and 0.5M to 0.7M; a row unit 16 to 37 calls and 0.2M to 0.3M; an engine unit 18 to 19 calls and 0.1M, when the notes say which rows state each site's rules and paste the surveys' field maps. From the close, part one (`grammar-tables-close.md`: four pages judged, the registry and the slot table moved onto the rows, four phases): a survey 38 to 58 calls and 0.4M to 0.6M (one survey of the registry's consumers 101 calls in two workers and 0.9M); a field unit 20 to 44 calls and 0.2M to 0.5M; a row or verdict unit 10 to 23 calls and 0.1M to 0.2M; an engine unit 22 to 40 calls and 0.1M to 0.4M, when the notes carry the survey's edit groups and a script makes the edits across many files; a notes unit 34 calls and 0.3M. From the close, the tables (`grammar-tables-close-tables.md`: the classification, *Construction ids* and translation tables moved onto the rows, four rule shapes of the refactor restated, seven phases): a survey 42 to 43 calls and 0.6M (the survey of the four shapes 113 calls in three workers and 1.7M); a field unit 41 to 47 calls and 0.4M to 0.6M; a key-move unit 38 to 50 calls and 0.4M to 0.5M; a translation-row unit 14 to 26 calls and 0.1M to 0.2M; a page-cut unit 25 to 30 calls and 0.2M; a restating unit 14 to 26 calls and 0.1M to 0.2M, and 46 calls and 0.4M for the number body, whose slots had to be checked against the code form by form; an engine unit 17 to 43 calls and 0.1M to 0.4M, when the notes say which rows each site now runs and paste the probe of its sites; a notes unit 25 calls and 0.3M. From `grammar-tables-close-refactor.md` (the other ten rule shapes, the solver's functions and the migration's end, eleven phases, a field unit then its row units then its site units): a survey 25 to 40 calls and 0.3M to 0.6M; a field unit 44 to 61 calls and 0.5M to 0.8M, and 90 to 108 calls and 1.2M to 1.3M for one with six or more fields; a row unit 25 to 53 calls and 0.2M to 0.5M, 13 to 19 calls and 0.1M when it restates none, and 90 calls and 1.0M when each row had to be held to its code by a probe; a site unit 8 to 31 calls and 0.1M to 0.2M, and 45 to 56 calls and 0.4M to 0.6M when a switch needs a new reader or reverts on its tripwire; a rule-text unit 16 to 36 calls and 0.1M to 0.4M; a translator unit 20 to 36 calls and 0.1M to 0.4M; the registry of the functions that stay 47 calls and 0.5M; the notes 35 calls and 0.5M. A family the solver does not read yet finds most of its differences as solver gaps. The planner sizes the batch to its budget and hands what does not fit back as a carryover ticket, split at a family or a page boundary.

From `realizer-reads-rows.md`, the realizer's choices put on rows (`npm run token-report -- --agent <ID>`): a field or tool unit 14 to 52 calls and 0.1M to 0.5M; a row unit 37 to 94 calls and 0.4M to 1.0M, its continuation included; a site unit 29 to 45 calls and 0.3M to 0.5M; a notes unit 29 calls and 0.3M.
