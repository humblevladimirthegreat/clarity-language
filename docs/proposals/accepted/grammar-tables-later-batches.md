# Grammar tables: the later batches

**Status:** READY, 2026-12-04; an idea from 2026-12-03, made a proposal 2026-12-04 at the user's word. Split from the pilot `executable-grammar-tables.md` by user decision 2026-12-03: `grammar-tables-first-families.md` covers the new fields, the survey of positions and the first one or two rule families, and ends at a sitting; the families after them are planned from what those cost. The pilot's design and its decisions 1 to 7 stand for every batch. 2026-12-04: `grammar-tables-first-families.md` finished (the hooks and the joins in rows, the position field; [grammar tables](../../meta/grammar-tables.md) owns what shipped) and was deleted; what it left for a later batch, and its cost per family, are below. User decision 2026-12-04: the plan is an [audited run](../../meta/procedures/conducting.md#audited-runs); the user audits the grammar afterwards. 2026-12-04: `pilot-ruling-leftovers.md` and the first `numeric-prefix-bodies.md` finished and were deleted; the leftovers, the open questions and the counts below take their results. The first batch, the plan `grammar-tables-knowing-frames.md` (the knowing frames and the residue frames), finished 2026-12-04 and was deleted; its cost and missing fields are below, and its differences wait in `knowing-frames-rulings.md`. User decision 2026-12-04: the batches run one after another, not in parallel, through a run queue ([queues.md](../../meta/procedures/queues.md) owns the machinery, shipped 2026-12-04): a planner agent writes each batch's ready plan from the code as the last batch left it, sized to the 7-day window. User decisions 2026-12-04 for the queue of these batches: every migration batch runs before the ruling plans; the batch template the planner follows becomes a section of [grammar-tables.md](../../meta/grammar-tables.md). User decision 2026-12-04, the sitting: the recommendations of open questions 1, 2, 4, 5 and 6 are accepted, each under its question, and question 3 needs none, since the queue's planner sizes each batch to the window from its costs; 5 and 6 (the *between two clauses* position, the count field) were written at the sitting. User decision 2026-12-04, on the agent's recommendations: the batch template is [a migration batch](../../meta/grammar-tables.md#batch-template); the queue file is `docs/plans/queues/grammar-tables.json`, with the batches of [the queue](#the-queue) in that order and a planner trial on its first ticket; the window each run may fill is that run's `--ceiling`. No decision is open.
**Related:** [a migration batch](../../meta/grammar-tables.md#batch-template), `src/grammar/` (`types.ts`, the row files), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [parser-pipeline.md](../../meta/parser-pipeline.md#word-slots), `src/parse/constructions.ts`, `data/word-slots.csv`; the pilot `executable-grammar-tables.md` and its run-state folder; `grammar-tables-first-families.md`.
**Depends on:** none; `grammar-tables-first-families.md` and the first batch have landed.
**Order:** every batch runs before the plans that rule the batches' differences (`knowing-frames-rulings.md` and the rulings ideas the batches write), and before `grammar-tables-realizer.md`.
**Design authority:** *none*. No form is newly accepted or rejected and no reading changes; a batch adds rows and moves engine code onto them.
**Decisions:** *audited*

## Problem

After `grammar-tables-first-families.md`, the grammar is in two states: a few families live in `src/grammar/` rows that the engines read, and the rest live in parser constants, `constructions.ts`, `word-slots.csv`, the classification table and the translation table. Until every family moves, a language change is a table diff for some pages and a code change for others, and `unassigned-reserved.md` is half generated.

The whole migration cannot be sized now. The pilot found about 1.3 disagreements between page and engine per teaching H3, so about 450 across the stage pages, each a ruling for the user. One plan for all of it would guess at both the row count and the sittings.

## Goals

- Every family's rules in `src/grammar/` rows, with the parser, the scope stage, the reader and the solver reading them, and no output changed.
- Every page's absolutes judged, and every rejection id with a status or ruled.
- Every difference between a page and an engine found and logged for a ruling, Beginner pages first.

## Non-goals

- Ruling on the differences: each batch's go to a rulings idea, and their plans run after the batches.
- The word grammar (`word.peggy`, idea `word-grammar-from-rows.md`), so the phonology pages (`phonology.md`, `phonotactics.md`, `letter-names.md`, `singability.md`) are in no batch.
- The realizer's rows (idea `grammar-tables-realizer.md`).

## Design

One plan per batch, each a rule family or two (the file division of decision 6), written by the queue's planner from [a migration batch](../../meta/grammar-tables.md#batch-template) and its ticket's part. The hooks, the joins, the knowing frames and the residue frames are done. Each batch:

1. writes the family's rows, with witnesses and cites, and moves its unassigned entries into reservation rows;
2. switches the parser, the scope stage, the reader and the solver to read them, with `engine-diff` 0 and `sweep` unchanged;
3. judges each absolute on the family's pages once (*backed*, *missing row*, *noise*) and records the verdict;
4. logs every difference between page and engine for a sitting, and changes no behavior itself;
5. renders the blocks on the family's pages.

The last batch closes the migration: `word-slots.csv` and `constructions.ts` are gone, `interpreter.md` and `solver.md` lose their tables, every rejection id (161 on 2026-12-04, 117 of them with no row and no status: `npm run grammar-rows -- --statuses`) has a status or is ruled, every page is judged (the build already fails on a judged page's absolute with no verdict), and a refactor moves the named functions that recur into the tables.

**Left by the first families** (hooks and joins), each still in code or unnamed, with engine output unchanged:

- **Three joins rows give another result than the code**, so a row change comes first: `stackedJoinResume` (its slots list `/th/`, but the code accepts `yel thaer zazozon vowurol.`, the row's own accept witness); `clauseSingleItem` (its slot is the join, while `at: afterListJoin` names what follows it); `unpickedJoin` (its partner slot's `endings: ["m"]` would raise `unpickedJoin` where the code raises `unpickedEnding`).
- **Fields the joins engines need:** a predicate kind over a list or tree, for the 8 structural predicates kept (`enforceLeadingFence`, `enforceOnePerRole`, `enforceRespectively`, `enforceShared`, `enforceFenceTag`, `enforceBindings`, `doubledVerbSlot`, and `enforceKindSingular`, which `pilot-ruling-leftovers.md` added for `pluralKindReference`: it relates the subject, the verb and the predicate of one clause), after which `afterListJoin` and `listFirst` get sites; a `count` and a reach dispatcher (`joinlessRun`, `verbSharedOwn`, `tagBoundExpired`, `tagBoundRebind`); per-member `reads` on a set row (a `{member}` form for `classKey`), a cite anchor per member, a slot for plural `-x` with its either-or by letter (now on a list verb too, `vanx`, still a hand-written condition in `enforce-rows.ts`), a count of a list part's items, a position *between two clauses*, and a per-form short-reply drop for polarity. The matcher does not read `compare` yet: the six discourse-hook rows say `compare: "bySpelling"`, and `sameHooks` in `src/interpret/ask.ts` is the code that does it.
- **Keys whose row anchor differs from the hand entry's** (`unit:gCoord`, `lexReading:join`, `slot:adj`, `anaphor:tag`): a row's first cite takes the hand anchor, or the classification table takes the row's. Keys with no family row: the 9 `joinSeries:*:standalone` stance keys (no `stance` row), `joinSeries:ua`, `:uo`, `:u:kind`, `slot:newMember` and the pair `binder×binder` (no `binder` row; its `textCites` would name the pair).
- **Hooks rules left in code:** `rangeEndpointKind` (`enforceSpanEnds`; the row already has `skip: ["w"]`, so the move is one `enforceSidesRow("rangeEndpointKind", …)` call at the span site and deleting `enforceSpanEnds`); `stackedHookResume` (`enforceStackedHookR`: the code skips `/w/` only before the hook, and no field gives `skip` per side); `hookStandIn` (the `ul` + series-`a` exception has no field); `stackedPointBackBeforeVerb` (no `beforeVerb` site, no field for *the unit before is not a hook or linker*, and since `pilot-ruling-leftovers.md` the site must take the predicate for the verb in a clause with no verb); `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinClause` (`seam: "x"` means a holder to the parser, so they need their own seam spelling such as `"lx"` or a slot `kind`, and their partner sites `word`, `join`, `hUnit` are not built); the token-level `HookHosting` retype (no field); the three hooks class keys E7 kept for their anchors. `hookJob`'s first-match order stays a predicate, and `STACKED_R_EXEMPT_VOWELS` stays in `series.ts`.
- **Numeric reservations:** `seamNxRx`, `oneVowelStem`, `nesting` and `joinAfterSeam` of `numeric-prefixes.ts` need advice (the hand entries gave no replacement form).
- **Unprobed:** [interpreter.md](../../meta/interpreter.md) says the point-back hook carries its vowels as `series`, its `ending` and its landmark job's `gloss`; that matches `read-context.ts` but was not probed.

**Left by the first batch** (the knowing and residue frames): the fields its surveys and units found missing. Each rule they would state stays a named predicate, code, or a `prose.pending` entry until a batch adds the field; none holds back more than five rows.

- **A signed, nonzero number body**, and the amount of the time measure hosted in the `/b/` (offset against source): `channelOffsetSign` (3 rows: MEMORY, LIVE, PLAN), `hingeOffsetWarrant`, the offset reader row (5 in all, 9 if the channel subsets were not stated). Predicate `enforceOffsets`.
- **A partner or host slot that is any of several sets** (a directive act, a channel, PLAN; LIVE or MEMORY): `hingeOffsetWarrant`; `channelRankOffset` and `handDepthChannel` are two rows each instead of one.
- **A slot or set row over some members of a set** (`members` or `exceptMembers`, or a `{letter}` in `memberId`): `handDepthChannel`, `directiveChannel`; the 12 `/h/` and `/th/` phase words are 12 single rows written by hand instead of 2 set rows.
- **A holder's host exempt on a slot, and a scope for the clause of a directive act word:** `directiveMay`, `directiveChannel`, `directiveMirative` (predicate `enforceDirectiveRemarks`).
- **A number body's value** (`NumberBody.digits` counts syllables): `handDepth` (2 rows, predicate `enforceStanceNumber`).
- **A slot test for an ordinary content word** (the word's `reading` is `ordinary`): `unpickedContent` (predicate `enforceUnpicked`).
- **A reader value that moves another word's value** (`values.ending` to the unpicked value, `read-context.ts`): the reading part of `overlay.ohevem.w`.
- **A slot naming a list of closed roots**, tied to `CLOSED`: `retiredDeonticRoot` (predicate `enforceRetiredWord`) and `retiredChannelRoot`.
- **Slot fields for the say family's part and reach and for the group ending `-x`**, and a scope for a statement whose clause holds the speaker: `saySpeaker`, `sayHost`, `reserved.sayPlural`.
- **A hosted stand-in by its ending, with a reader key** (`blarl`): `stance.channel.grounds` names the reader function `hostedTerm`, as `slot.newMember` names `newMemberHead`.
- **A family-level pair exception in scope order** (two families that commute with no member condition): the scope side of `contrary×stance` and `contrary×intention`, kept as the `EXCEPTIONS` entries `contrary-stance` and `contrary-intention`; `hinge×occasion` and `force×force` have the same shape.
- **A slot condition for what may follow `uom`** (a channel, PLAN, DECISION or WANT overlay, a say word answering `u` or `o`, or an ordinary content root): `sentence.hookUnit.zone`, predicate `isZoneStance`.
- **A `solve` template for the knowing and zone rules:** `mayChoice`, the holder host, `ownChannel`, the `stance.channel` member in `pairFrame`, `zoneOk` and `readingFrames` stay solver code, and with them solver rows 53 to 59.
- **Pair coverage by a family row's own fields:** the grammar check's `namedIds` does not count a family row's `remark`, `escapes` or `holderSeam` as naming the pairs they derive, so 9 pairs are named by `noRow` pair exceptions instead. Nothing is held back.

### The queue

The batches, in the order of the queue file `docs/plans/queues/grammar-tables.json`: first what the first families left, then the families by where their first page falls in the learner's reading order (decision 1), two or three to a batch at about 5 to 11 pages, and last the close. Every stage page is in one batch, a done family, or the non-goals.

| Ticket | Families | Pages |
|---|---|---|
| `grammar-tables-first-leftovers` | what the first families left | the three joins rows that differ from the code, the hooks rules left in code, the keys whose row anchor differs, the `binder` family row, the numeric reservations' advice, and the field of decision 4 |
| `grammar-tables-clause` | word endings, clause | word-endings, proper-names, place-name-roots, clause, no-subject, left-bound-adjectives, very-and-slightly, longer-chains |
| `grammar-tables-speech-dependents` | speech moves, dependents | speech-moves, firm-soft, more-turn-words, speech-manner, tone-marks, dependents, sentence-linkers, more-hinges, stand-in-vowels, stand-in-roles, nested-dependents |
| `grammar-tables-compounds-pronouns` | compounds, pronouns, plurality | root-tails, compounds, compound-families, conversation-length, tail-suffixes, pronouns, resume-sense, tag-pronouns, plurality, collectives |
| `grammar-tables-predication-questions` | predication, questions, fill-ask roles | predication, label-seams, label-reach, questions, polar-inventory, fill-ask-roles, fill-ask-jobs |
| `grammar-tables-spans-causation` | spans, causation | spans, spans-as-words, quote-contents, scope-islands, span-nesting, causation, fault, because-and-iff, cause |
| `grammar-tables-sakes-restrictors` | sakes, restrictors | sakes, ought-for-a-sake, for-a-sake, bars, restrictors, more-occasions |
| `grammar-tables-numbers` | numbers | numbers, number-markers, number-roles, stacked-markers, digitless-exponents, special-values, measures-and-percent, digit-strings, initials, open-ranges, generations |
| `grammar-tables-comparatives-relations` | comparatives, relations | comparatives, comparative-arity, vague-amounts, stance-bars, relations, social-ties, of-relations, exactly-like, locative-relations, as-of, same-role-words |
| `grammar-tables-roles-intention` | roles, intention | roles, viewpoint, role-parts, intention, can-and-cant, try, want-and-decide |
| `grammar-tables-feelings-topic` | feelings, topic | feelings, how-you-feel, thanks-and-sorry, permission-consent, topic |
| `grammar-tables-close` | the close | word-reach judged, and the last batch's work in [design](#design) |

The fill-ask roles ride with the questions, though their first page comes later, since both are asking. A field of decisions 5 and 6 is added by the first family batch that needs it ([a migration batch](../../meta/grammar-tables.md#batch-phases)).

## Decided

1. **Order of the families.** Options: (a) by how much code a family removes (joins and hooks first, since their sets already live in inventories); (b) in the learner's reading order, so the Beginner pages are checked first; (c) by how many unassigned entries a family holds. **Recommendation: (medium)** (b) once the knowing frames are done: a wrong rule on a Beginner page reaches every learner, and the 450 differences are found where they matter most.
   - **Decided 2026-12-04 (user): (b).** The knowing and residue frames are done, so the remaining families go in the learner's reading order of their pages.
2. **Where a batch's rulings land.** Options: (a) in the batch, after its sitting, as the pilot did in P5d; (b) in a proposal of their own, as `pilot-ruling-leftovers.md` did. **Recommendation: (high)** (b): a batch then keeps its one check, that no output changed. `pilot-ruling-leftovers.md` ran that way in seven phases and one day (2026-12-04), and it stopped once, after phase 1, for the user to confirm ten drafted solver rows and settle seven decisions; inside a batch that stop would have held the rows and the engine work, which needed no ruling. In an audited run the orchestrator settles most of those decisions, so the stop is shorter, not gone.
   - **Decided 2026-12-04 (user): (b).** Each batch's rulings go to a proposal of their own.
3. **How large a batch is.** The first families' cost (2026-12-03): the hooks, 70 rows written (84 expanded) over 9 pages, about 350 API calls and 4.5M weighted tokens for rows and engines; the joins, 129 rows written (147 expanded) over 11 pages, about 5.4M (six row units of 7 to 11 minutes each, the survey, and the parser and reader units). The pilot expected 5 of its 8 rulings to be a table diff alone; carried out in `pilot-ruling-leftovers.md`, one parser ruling came close (the hook that ends its clause: `clauseEnd` added to a row's `at`, plus one line to site the position), and the others each needed parser code beside the row (a new predicate, a change in `hookJob`, in `verb-items.ts`, in a condition of `enforce-rows.ts`). Its nine solver rows (51 to 59) were all code: about 550 lines over 23 files of `src/interpret/`, two of them new modules. So a ruling's size is planned as a row plus a predicate or a field, and a solver row as code. 28 differences between page and engine turned up (hooks 9 over 6 H3s, joins 19 over 12). Two families per batch matched one plan of eight phases.

   The first batch (the knowing and residue frames, 11 pages, 42 teaching H3s) ran in 5 phases and 18 units: 4 surveys, 7 row units, 6 engine units and the tables note. It wrote 162 rows expanded (knowing 111 over 6 files, residue 51 over 3), against the 110 to 150 expected, which took the grammar to 23 files and 486 rows. The row and engine units logged 28 differences over 15 H3s, which merge with the surveys' into 29 items, against the 55 to 65 expected: about 0.7 per teaching H3, half the pilot's 1.3. 16 of the 29 are solver gaps, sentences the parser accepts and the solver has no row for, and the other 13 are a page sentence, an error message or an anchor the engines do not follow; a family the solver does not read yet finds its differences there, and the ruling proposal builds them as code. Agent spend: the four surveys 42 to 58 API calls and 0.4M to 0.6M weighted tokens each (2.0M together); the seven row units 40 to 88 calls and 0.4M to 1.1M each (4.4M together; RS2 and KN1 took two workers each); the six engine units 5 to 47 calls and 20k to 89k subagent tokens each, none over 6.1 minutes, since E3 and E6 moved no solver rule and the parser units moved 6 rules and kept 10 predicates.
4. **Which way a word row's slots read.** The hooks word rows name what the word may be, the joins rows the words they reject, and the call site picks `enforceWordRow` or `enforceWordRejects`. Options: (a) a field on the row that says which; (b) keep the choice at the call site. **Recommendation: (medium)** (a): the row then states its whole rule (E9's recommendation).
   - **Decided 2026-12-04 (user): (a).**
5. **The position *between two clauses*.** `sentence.clause.midJoin` (an `/x/` join between two clauses) has no `at`: `afterJoin` and `beforeJoin` name the clauses on either side of a join, not the join between them, and the clause sequence and the sentence linkers may need the same site. Options: (a) a new position `betweenClauses` in `POSITIONS`, the clause join word with the clause before and the clause after as its sides, sited once in `enforceAt` for every family; (b) a `beforeJoin` row on the clause before and an `afterJoin` row on the clause after, tied by a partner; (c) leave it a predicate. **Recommendation: (medium)** (a): the position list stays the one place a rule's site is named, and each later family that needs the site uses it instead of building its own.
   - **Decided 2026-12-04 (user): (a).**
6. **The count field.** `Count` (`types.ts`) exists, but the parser does not read `count`, and the joins rules `joinlessRun`, `verbSharedOwn`, `tagBoundExpired` and `tagBoundRebind`, and the count of a list part's items, wait on it. Options: (a) read the existing `count` through the dispatcher in `enforce-rows.ts` (beside `enforceScope`), count a list part's items with `scope: "listPart"`, and let the reach rules share that dispatcher; the first batch whose family needs it builds the reader; (b) a field of its own for each rule shape. **Recommendation: (medium)** (a): it adds no new shape, and the `Count` type was written for these rules.
   - **Decided 2026-12-04 (user): (a).**

## Open decisions

None.

## Not yet

The realizer's rows are the idea `grammar-tables-realizer.md`; the word grammar read from rows is `word-grammar-from-rows.md`.
