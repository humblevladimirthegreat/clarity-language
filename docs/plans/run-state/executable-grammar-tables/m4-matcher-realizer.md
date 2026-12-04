# M4 survey: matcher and realizer

Surveyed at commit `bb72fba1` for the executable-grammar-tables pilot (plan: `executable-grammar-tables.md`). Read-only: no code or page changed. Two lists:

1. **Matcher rules**: each rule of [matching a claim](../../../../docs/meta/interpreter.md#matching-a-claim), [question filters](../../../../docs/meta/interpreter.md#question-filters) and [switches](../../../../docs/meta/interpreter.md#switches), with where [match.ts](../../../../src/interpret/match.ts) (or [ask.ts](../../../../src/interpret/ask.ts)) does it, and what it becomes in a row: a `compare` value, a `readsAs` pair, an engine mechanism (stays code, no row field), or a named function.
2. **Realizer canonical choices**: each row of [canonical choices](../../../../docs/meta/realizer.md#canonical-choices) as one Preference kind, with the field it would set.

**Pilot** marks entries touching `docs/grammar/intermediate/join-relations.md`, `discourse-hooks.md` or `holder.md`.

## Proposed closed lists

`compare` (how a reading part fits another in the matcher and the solver's `fits` facts):

| Value | Meaning | Where today |
|-------|---------|-------------|
| `byRoot` | same root (and `named`, and the `-ln` instance flag) | match.ts:251-258 |
| `byReferent` | the host's referent, when both sides resolve; first, before any other compare | match.ts:216-221 |
| `exactPayload` | literal payload equal (`samePayload`) | match.ts:271-272, value.ts:174 |
| `byValue` | number by value (`sameNumberWord`), written and spoken forms equal | match.ts:252-254, 273-276, value.ts:164 |
| `sameKind` | fits any term of its kind (turn person with no site, generic pronoun) | match.ts:259-270 |
| `bySpelling` | **new, not in the plan's list**: details compare by `key` plus the raw words (`sameDetailWords`), so two members of a set with one job still differ; a quote by its raw word | match.ts:110-116, 120-121, 292-293 |
| `bySite` | **new**: a turn person by the name its site gives it (`personText`) | match.ts:233-249 |

Every compare also takes the query's details as a subset of the target's (`detailsSubset`, match.ts:144-146): that is an engine mechanism, not a value.

`readsAs` (a pair of templates read as equal): the matcher has three today (ratio inverse, genitive on the clause, member of a `u` list); the `xun` → `xan … vul` pair lives in the reader and realizer, not the matcher (realizer row 128).

## 1. Matcher rules

| # | Rule (page) | Code | Becomes | Pilot |
|---|-------------|------|---------|-------|
| m1 | The question is read after the log's window, its pronouns bound through the resolver | src/interpret/log.ts:223 (`readQuestion`) | engine mechanism | |
| m2 | Verb by root | match.ts:385 → `termMatch` → match.ts:251-258 | `compare: byRoot` on the claim's verb | |
| m3 | Roles by letter, never word order; a role the query leaves out matches anything | match.ts:386-389 | engine mechanism (claim shape) | |
| m4 | Terms by the host's referent when both resolve | match.ts:216-221 | `compare: byReferent` (host-supplied) | |
| m5 | Otherwise by root, the query's details a subset of the target's | match.ts:222, 251-258, 144-146 | `compare: byRoot` + subset mechanism | |
| m6 | A pronoun matches through its antecedent | match.ts:213-214, src/interpret/steps.ts:20 (`throughAntecedent`) | engine mechanism | |
| m7 | A generic pronoun fits only a generic pronoun | match.ts:267-270 | `compare: sameKind` on the generic-pronoun row | |
| m8 | A literal by exact payload | match.ts:271-272, src/interpret/value.ts:174 | `compare: exactPayload` | |
| m9 | A number by its value | match.ts:252-254, 273-276, value.ts:164 | `compare: byValue` | |
| m10 | One of a name (`-ln`) fits only another `-ln` of its root | match.ts:255-257 | `compare: byRoot` with the ending part of the key (a field on the `-ln` row, e.g. `compareKeepsEnding: true`) | |
| m11 | A turn person fits whatever its site names it as; a name fits a turn person so named; no site → by kind | match.ts:233-249, 259-266 | `compare: bySite`, falling back to `sameKind` | |
| m12 | A blank binds to the target's term; `at` names the place | match.ts:210-213; src/interpret/host.ts:54 (`blankSites`) | engine mechanism | |
| m13 | A number blank in a measure detail binds a same-key, same-kind number detail at `<path>/number` | match.ts:121, 134-141 | named function `numberBlank` (or `compare: byValue` + kind check; needs a field for *same number kind*) | |
| m14 | A role missing from the outer claim is looked for in scope islands; the island goes on the path | match.ts:388, 406-422 | engine mechanism (`islandRole`) | |
| m15 | Detail compare: key and raw words; a plain adjective never fits a graded one | match.ts:110-131 | `compare: bySpelling` (details); graded rule a named function `graded` (match.ts:118) | join-relations: a join relation is a detail `relation lexReading:joinRelation gan of bluwedal` on its term, so it matches by spelling (`gan` ≠ `gon` whatever they mean) |
| m16 | A list's SHARED words fit as details; a number under one compared both ways | match.ts:154-157 | `compare: bySpelling` + named function `sharedMatch` (counts numbers) | |
| m17 | A rank or tie list fits only one with the same ending `-l`/`-m` | match.ts:190-193 | field: `compareKeepsEnding: true` on the rank/tie rows | |
| m18 | Lists: same series, same length, members in place | match.ts:277-289 | engine mechanism (list compare) | |
| m19 | A ratio fits its inverse (members swapped, factor negated) | match.ts:160-187 | `readsAs` pair: `[A B zoel S F]` ≡ `[B A zoel S -F]`; the solver writes one `ratio(S, A, B, V)` atom | |
| m20 | A genitive on the clause is matched as a detail of `/z/` when `/z/` is a noun and no `/d/`, `/b/` | match.ts:368-373, 376-377 | `readsAs` pair: clause-level `om` ≡ `om` on the `/z/` noun (condition: no `/d/`, `/b/`) | |
| m21 | A query term that is not a list matches one member of a target `u` list; the list's frames go on the path | match.ts:305-316, 223 | `readsAs` pair: `X` ≡ member of `u [X …]` with the denial on the path; not a switch | |
| m22 | A clause term by its claim, recursively | match.ts:290-291 | engine mechanism | |
| m23 | A quote by its raw word | match.ts:292-293 | `compare: bySpelling` | |
| m24 | Switch `widen`: a compound fits on its head | match.ts:320-331, steps.ts:29 | named function (switch) `compoundHeads` | |
| m25 | Switch `infer`, membership in one list or lists paired by *respectively* | match.ts:335-357, steps.ts:60, 80 | named function (switch) | |
| m26 | Switch `infer`, closed universal to instance | match.ts:358-364, steps.ts:90 | named function (switch) `universalInstance` | |
| m27 | Neither switch infers with a collective verb or under a list frame | match.ts:381, steps.ts:52 | condition inside the switch functions | |
| m28 | Question filters: ask force, `slot:newMember` binder, pass-through frames and MIRATIVE are not filters; every other family is | src/interpret/ask.ts:32-34, 46-48, 55-57, 63-66; src/interpret/host.ts:232 (`passThrough`) | family-row field, e.g. `filter: boolean` (with a `passThrough` row list) | discourse-hooks: a discourse hook is a `link` (`link discourse edge:hook "al"`), not a frame or claim detail, so the matcher ignores it: `al zalazun vowurol.` answers `yel zalazun vowurol.` |
| m29 | A filter passes on a path frame of the same family with equal `values` and a matching party | ask.ts:91-102 | engine mechanism; party through `match` as a one-role claim | |
| m30 | A denied or excluded frame passes an equal filter, standing on the path | match.ts:585-587 (`negated`), 549-566 (`standingOf`) | engine mechanism | |
| m31 | Holder filters compare the holder and its channel, never the ending; a say word's ending still counts | ask.ts:73-78 (`filterValues`) | family-row field: `filterDropsEnding: true` on the holder family and a `holderHost` stance | holder |
| m32 | A NOTIONAL filter is carried only by the supposition the question names | ask.ts:85-89 (`supposedBy`) | named function | |

Counts: `compare` 11 entries (byRoot 3, byReferent 1, exactPayload 1, byValue 1, sameKind 1, bySpelling 3, bySite 1); `readsAs` 3; engine mechanism 10; named function 8 (counting m13, m15's `graded`, m16, m24-m26, m32, and the switch conditions m27); family-row fields 2 (m28, m31); ending field 2 (m10, m17).

## 2. Realizer canonical choices

Kinds: **1** the default one of the slots a template allows (field on the row, e.g. `preferSlot`); **1c** the same at clause level (the body's default order, a clause-level row); **2** a member implied when absent (field, e.g. `implied`), which equal readings must find equal; **3** one spelling marked among those sharing a job (field, e.g. `preferSpelling`); **4** a choice with a condition, a named realizer function; **5** a rewrite, a named realizer function; **G** not a preference: how a reading part is labelled in the gloss (one form, no alternative), which belongs to the gloss/label tables, not to Preference. No row is a *when unsure* choice between meanings.

Per kind (a row with two kinds counts in both; 131 rows, lines 48-178 of realizer.md): **1**: 58, **1c**: 9, **2**: 7, **3**: 3, **4**: 9, **5**: 9, **G**: 43.

| Line | Choice | Key | Kind | Field / function | Pilot |
|------|--------|-----|------|------------------|-------|
| 48 | The roles in the default order: subject, direct object, verb, then a plain extra noun | `claim` | 1c | clause row `order: [z, d, v, b]` |  |
| 49 | Roles whose nouns bring in a new member keep the order their frames cover each other … | `slot:newMember` | 1c | covering order (earlier covers later) |  |
| 50 | Adverbs, number adverbs among them, right before the verb, or before the predicate … | `unit:h`, `lexReading:number` | 1 | `slot: beforeVerb` |  |
| 51 | The statement act `yal` left out when it is the turn's only act word | `edge:force` | 2 | `implied: statementAct` (only act word) |  |
| 52 | The body in the default order of its first act word: a question's verb second, a … | `edge:force` | 1c | per first act word |  |
| 53 | Calls and reactions first, then a discourse hook, then the act words in the reading's … | `edge:force`, `edge:vocative` … | 1c | edge order; discourse hook placed second | discourse-hooks |
| 54 | A tone mark that colors one word attached in front of that word, inside its unit's … | `edge:tone` | 1 | tone mark slot |  |
| 55 | A call's or a reaction's `gl-` and `/w/` words before its `/y/` word, its `/ɡ/` words … | `edge:vocative`, `edge:interjection` | 1 | turn-word slots |  |
| 56 | A role pointer on `-r` written as the resume of the one it names, and a chain of `-r` … | `anaphor:pointer` | 5 | `pronounLeaf`/`referent`, src/realize/terms-pronoun.ts:30,70 |  |
| 57 | A new one on `-l` written as the noun it copies, on the new member's ending | `slot:newMember` | 5 | `pronounLeaf`, src/realize/terms-pronoun.ts:70 |  |
| 58 | A list as its members in the order the reading gives them, then one join that closes … | `joinSeries:ua`, `slot:newMember` … | 1,G | member order; empty join as standalone |  |
| 59 | A range or in-clause hook right after the first phrase it joins, with its second … | `hookJob:span`, `hookJob:clause` | 1 |  |  |
| 60 | A same-role hook between two `/ɡ/` words right after the first: the predicate, or with … | `hookJob:clause` | 1 |  |  |
| 61 | A same-role hook on `-n` and the two phrases it joins as one name, the hook written as … | `hookJob:clause` | G | gloss of a name over a hook |  |
| 62 | A join on `-n` as a name over its whole fence, the join written as on `-l` inside it; … | `joinSeries:ua`, `claim` | G,5 | `zuan` + SHARED `/ɡ/` as the kind |  |
| 63 | A resume on `/h/` or `/w/` (a recast) written as `←` and its root's label; a resume on … | `unit:h`, `slot:w`, `slot:adj` | G | resume label |  |
| 64 | An extra-noun hook and its landmark after the verb, after any plain extra noun; of … | `hookJob:extraNoun` | 1 |  |  |
| 65 | A point-back hook after the verb, where an extra noun goes | `hookJob:resume` | 1 |  |  |
| 66 | A hosted relation, its `/h/` word and `bl-` landmark, right before the verb, with the … | `lexReading:joinRelation` … | 1 | hosted `lexReading:joinRelation` before the verb | join-relations |
| 67 | A contrary-to zone at the end of the clause | `hookJob:zone` | 1 |  |  |
| 68 | A number, a fraction among them, in its preferred writing: spelled out with one digit … | `lexReading:number` | 4 | `prefersNumberShorthand`, src/parse/morph-gloss-labels.ts:643 |  |
| 69 | A polar word after the act words and before the body, the body in the order of the … | `edge:polar` | 1c |  |  |
| 70 | A fill-ask's blank first in the body, with the word it completes | `edge:force` | 1 | fill-ask blank first |  |
| 71 | MAY or a channel right after the roles, before the verb; first in the body when it … | `overlay:may:th` … | 1 | `/th/` slot after roles |  |
| 72 | A channel's source or offset as its `bl-` word right after it; an unmeasured offset as … | `overlay:evidential:th` | 1,G | source as `bl-` after; offset label |  |
| 73 | A holder written on the seam of the channel, MAY, PLAN, WANT or DECISION word it sits … | `xFamily:holder` | 1 | holder on its host's seam; host after the roles | holder |
| 74 | PLAN, WANT, DECISION and ATTEMPT, and the hostless ability word `oda` on `/h/`, placed … | `overlay:plan:th`, `overlay:want:th … | 1 |  |  |
| 75 | An ability vowel built into the verb, written as the verb's own word | `xFamily:ability` | 3 | ability vowel in the verb, not `oda` |  |
| 76 | A phase, residue, former, notional or mirative word placed as MAY or a channel is, … | `overlay:phasal:h` … | 1 | includes a holder on a notional seam | holder |
| 77 | A frame a later statement carries from an earlier one is not written again: the … | `carry:notional`, `carry:channel` … | 2 | `implied: carried` (carry:notional/channel/holder) | holder |
| 78 | A stance list last in the body, after the verb and extra nouns, its join right after … | `joinSeries:u` | 1 |  |  |
| 79 | A standalone stance join last in the body, after the verb | `joinSeries:u:standalone` | 1 |  |  |
| 80 | A hinge and its condition as one `bl-` word after the outcome, after the extra nouns … | `overlay:clause_hinge:th` … | 1 |  |  |
| 81 | A restrictor right after its occasions, the run after the verb and the words that … | `lexReading:restrictor` … | 1 |  |  |
| 82 | An asked restrictor (the reader's `values.ask` on its frame) by its fill-ask gloss, … | `lexReading:restrictor` … | 1 | asked restrictor first, as a blank |  |
| 83 | A stand-in for a clause an extra noun hosts as its hook and the `-l` stand-in word, … | `lexReading:standIn` … | 1 |  |  |
| 84 | A time hinge and its time as one `bl-` word on the letter the reader keeps, after the … | `overlay:clause_hinge:*:while` … | 1 |  |  |
| 85 | A time hinge on a noun among its adjectives, after the noun | `overlay:clause_hinge:*:after` … | 1 |  |  |
| 86 | A sake word on `/th/` placed as MAY or a channel is, after the roles and before the … | `lexReading:sake`, `lexReading:sake:g` | 1 |  |  |
| 87 | A say word after the outcome, after the extra nouns and the hinges, before a zone, the … | `wordFamily:say` | 1,2 | `implied`: the speaker of a bare `v` on `-m` |  |
| 88 | A stance word on an ordinary root placed as MAY or a channel is, after the roles and … | `slot:th` | 1 |  |  |
| 89 | A frame whose own place is after another frame it covers goes first in the body: a say … | `wordFamily:say`, `hookJob:zone` … | 1c | covering order moves a frame first |  |
| 90 | Existence, and a count of what exists, with the verb `vuzuvem` | `claim` | 3 | existence with `vuzuvem`, not verbless |  |
| 91 | A phrase, a reading whose source has no end mark, with no end mark | `claim` | 4 | no end mark when the source had none (`phrase` option) |  |
| 92 | A short reply or a blank answer as the parts it said, without the roles, verb, … | `answer:answer`, `claim` … | 2 | short reply: carried parts implied |  |
| 93 | A lone `/w/` reply (a degree word or a restrictor on the adjective) with the adjective … | `slot:w`, `lexReading:restrictor:w` | 5 | lone `/w/` reply written with its adjective |  |
| 94 | A clause join as one bracket of its clauses with the join word between each two | `claim` | G | clause-join bracket |  |
| 95 | A sentence linker at the start of the body, after the `/y/` turn words and a fronted … | `unit:linker` | 1c | linker after `/y/` words and a fronted discourse hook | discourse-hooks |
| 96 | A reading whose gloss does not spell alone is spelled after the turn's earlier … | `claim`, `anaphor:*` | 4 | spell after earlier lines when the gloss does not spell alone (`spellGloss`, src/realize/realize.ts:93) |  |
| 97 | A likeness on `/h/` as `h-like` with its degree words before it and its landmark as a … | `overlay:likeness:h` | G |  |  |
| 98 | A relation overlay on `/ɡ/` as one of the term's adjectives, `g-GLOSS` with its … | `overlay:of_relation:g` … | G |  |  |
| 99 | A plain `/ɡ/` or `/h/` word that hosts a party with the party as a `bl-` word right … | `slot:adj`, `unit:h` | G,1 |  |  |
| 100 | A name on `/h/` as its own root on **-n**, as a thing's name is | `unit:h` | G |  |  |
| 101 | A hook on a term, and a genitive shared by a list's members, as the hook's label and … | `unit:hook`, `hookJob:genitive` | G | hook and genitive label |  |
| 102 | A restrictor on a hook as its `/w/` word right before the hook's label, in one unit | `hookJob:clause` | G |  |  |
| 103 | A number used as a degree word as the number's leaf on `/w/` right before the adjective | `slot:adj`, `lexReading:number` | G |  |  |
| 104 | A from-to pair of extra-noun hooks as one bracket | `hookJob:extraNoun` | G |  |  |
| 105 | A contrary-to zone with its stance words in order, a held one on its holder's seam | `hookJob:zone` | G | held stance on its holder's seam inside a zone | holder |
| 106 | A join on **-r** with no items as its own new-member frame | `term:list`, `slot:newMember` | 5 | empty `-r` join as its new-member frame |  |
| 107 | A greeting as the claim's bare named citation, with no word of its own | `reading:greeting` | G |  |  |
| 108 | A scope island right before the verb, as an adverb is, its `/h/` binders first, then … | `unit:island` | 1 |  |  |
| 109 | A cite in a role as the role letter and `[…]` around the quoted sentence, written as a … | `term:quote`, `unit:writingSpan` | G |  |  |
| 110 | A digitless number term on **-r** outside a question as `d-some-amount` | `term:number` | G |  |  |
| 111 | A count blank on a noun as `g-how-many` | `lexReading:number` | G |  |  |
| 112 | A number adverb hosting a unit (*per hour*) as `[h-divided-by-one \\| bl-hour]`, the … | `lexReading:number` | G |  |  |
| 113 | A topic word after any sentence linker and before the body | `unit:linker` | 1c |  |  |
| 114 | A topic word's leaf: an introduce on its noun's ending | `unit:linker` | G |  |  |
| 115 | A holder-seam bar from its `slot:bar` frame's gloss and party | `shared:scale`, `slot:bar` | G | holder-seam bar label | holder |
| 116 | A hook prefix on a listed hook compound labels its stem by the compound's row | `term:thing` | G |  |  |
| 117 | An unnamed source's join on **-r** keeps `bl-` | `overlay:evidential:th` | 3 | `bl-` kept on an unnamed source's `-r` join |  |
| 118 | A call or role thing on **-r** whose root is a house-cast root and that is not named … | `edge:vocative` | G |  |  |
| 119 | The act words of a clause join once, before the bracket; each member leaves out its … | `edge:force` | 2 | act words said once over a clause join |  |
| 120 | A clause in a verb list as one bracket of its claim, as a dependent clause | `claim` | G |  |  |
| 121 | A speech-act verb | `slot:dependent` | G |  |  |
| 122 | A range on a noun's count after the noun's phrase, at clause level, as it reads | `hookJob:span` | 1 |  |  |
| 123 | A list landmark's members each as a `bl-` word and its join as a `b-` word | `overlay:locative:h` | G |  |  |
| 124 | An extra-noun hook on **-n** with its plain label right after the verb, the three one name | `hookJob:extraNoun` | 1,G |  |  |
| 125 | A `/ɡl/` word before its noun | `slot:gl`, `unit:gCoord` | 1 |  |  |
| 126 | A join on **-r** in a fill-ask question as the member asked for, by series | `edge:force` | G |  |  |
| 127 | The speaker word's bare citation as a greeting, written bare | `reading:greeting` | G |  |  |
| 128 | The denial a sentence-initial `xun` says (its `joinSeries:u` frame with `values.from` … | `anaphor:content` / `unit:linker` | 4 | `linkerDenial`, src/realize/lists.ts:148 |  |
| 129 | A statement act with `values.endsCarry` = `yes` is written as plain `y-statement` | `edge:force` (`carry:channel`) | 4 | `actGloss`, src/realize/acts.ts:41 (endsCarry keeps `yal`) |  |
| 130 | An open stand-in link with an `unpicked` detail is written `[d-that-clause.open \\| … | `lexReading:standIn` | 1 | `standInWords`, src/realize/body-stand-in.ts:63 |  |
| 131 | A rank-join scale word is written by its scale label | `shared:scale`, `shared:equative` … | G | label only for marker `+`, else gap |  |
| 132 | A genitive on the noun to its left | `hookJob:genitive` (a term detail) | G |  |  |
| 133 | A number on `/th/` | `lexReading:number:th` | 1 |  |  |
| 134 | A number on **-r** on a noun in a statement | `lexReading:number` | G |  |  |
| 135 | A number blank in a role | `term:blank` | G |  |  |
| 136 | A number word as a linker | `unit:linker` | G |  |  |
| 137 | A number as the action | `claim` | G |  |  |
| 138 | A cite in the verb slot | `unit:writingSpan` | G |  |  |
| 139 | A literal term | `claim` | G |  |  |
| 140 | A loan word on `/h/` | `unit:writingSpan` | 1 | engine slot differs from the page; see Differences |  |
| 141 | The statement act `yal` kept when a `quote` frame stands in no order pair with it | `edge:force` | 4 | keep `yal` over an unpaired quote frame (`unpairedSpan`, not found in src/) |  |
| 142 | A plain cite of one word that spells as a name glossed as the name | `unit:writingSpan` | 4 | name vs quoted cite |  |
| 143 | An aside | `unit:writingSpan` | 1 |  |  |
| 144 | A resumed `/x/` word | `unit:linker` | 4 | `spellGloss`, src/realize/realize.ts:93 |  |
| 145 | A noun every joined verb shares (a `verbShared` link, `values.part`) written after the … | `reading:verbSharedNoun` | 1 |  |  |
| 146 | An asked adverb | `joinSeries:a` | 1 |  |  |
| 147 | A viewpoint lateral with a landmark written before the verb as a plain adverb | `unit:h` | 1 |  |  |
| 148 | A standalone stance join of any series | `joinSeries:S:standalone` | 1 |  |  |
| 149 | A `-rl` stand-in pronoun bound to no term in its own sentence (a hinge's or … | `lexReading:standIn` | 5 | unbound `-rl` as its stand-in word |  |
| 150 | A shared `/ɡ/` on `-x` after an `a` join (shared role `collective`) after the join, as … | `shared:collective` | 1 |  |  |
| 151 | A time hinge's `/w/` degree words right before the hinge word, one unit with it, the … | `lexReading:standIn` | 1 |  |  |
| 152 | A pinned resume with no earlier word of its sense | `term:pronoun` | 5 | pinned resume as root in sense |  |
| 153 | A clause member of a verb list with a `b` role in the statement order, the `b` role … | `claim` | 1 |  |  |
| 154 | A reasoned channel with grounds | `overlay:evidential:th` | 1 |  |  |
| 155 | An adverb whose degree word is the asked number | `unit:h` | 1 |  |  |
| 156 | A say word the view shows covering a frame on the verb (a `termOrder` entry over the … | `wordFamily:say` | 1c |  |  |
| 157 | A predicate whose degree word hosts the blank | `term:thing` | 1 |  |  |
| 158 | A forecast channel with grounds: its offset, then the grounds clause's stand-in word, … | [bl-later | 1 |  |  |
| 159 | A hinge word cited with no condition | `overlay:clause_hinge:th` | 1 |  |  |
| 160 | A scale word that hosts a difference | `shared:scale` | 1 |  |  |
| 161 | A join's binder handed on to a later clause-join member | `joinSeries:ua` | 2 | binder handed on: no word in the later member |  |
| 162 | A zero likelihood on `/th/` | `lexReading:number:th` | G |  |  |
| 163 | A topic word on `-r` resuming an earlier word by the label of the latest word with … | `unit:linker` | 5 | `-r` topic as latest label |  |
| 164 | A list verb (a `/v/` join on **-n**, `van`, `vaen`) written by its gloss, … | `slot:newMember` | G |  |  |
| 165 | A `/ɡ/` span after its noun among the noun's adjectives: an aside as `g-ASIDE[…]`, a … | `unit:writingSpan` | 1 |  |  |
| 166 | The mention marker right before its topic span, in the topic position | `body:topicMarker` | 1 |  |  |
| 167 | A statement act over a span left out | `edge:force` | 2 | `implied: statementAct` over a span |  |
| 168 | A loan verb as its span on `/v/` | `unit:writingSpan` | G |  |  |
| 169 | A predicate with its `bl-` word packaged with the noun as a plain `/ɡ/` predicate is: … | `claim` | 1 |  |  |
| 170 | A join relation on `/ɡ/` as its gloss, then its `bl-` word, as the predicate or after … | `claim` | 1,G | join relation on `/ɡ/`: gloss then `bl-` | join-relations |
| 171 | A name's later part on `/ɡ/` as the name, as a role's name is | `claim` | G |  |  |
| 172 | A role word on **-r** as the predicate | `slot:adj` | 5 | role word on `-r` as `←` built label |  |
| 173 | A noun with two relation words that each host a `bl-` word writes all but the last … | `overlay:*:g`, `slot:newMember` | 1 |  |  |
| 174 | A feeling's stimulus predicate with its `/w/` feeling words, and its `bl-` word if … | `overlay:stimulus:g` | 1 |  |  |
| 175 | An object every joined verb shares, read before the subject (no `verbShared` link), … | `slot:newMember` | 1 |  |  |
| 176 | A verb list's item ends at its verb: its recipient, extra nouns and their hooks come … | `claim` | 1 |  |  |
| 177 | A mention's cite whose words the view reads as their own text | `unit:writingSpan` | 4 | cite with `content` from readings, else payload |  |
| 178 | A claim-level adverb or hosted relation on a claim whose verb is a list, with a … | `body:detailsFront` | 1 |  |  |

## Notes for later units

- **Gloss rows (G)** are not Preference: each says how one reading part is labelled or bracketed, with no second form of the same meaning. They belong with the inventories' gloss/label columns (the plan moves the parser's gloss tables there), not with a `prefer` field.
- **Kind 2 rows** (51, 77, 87, 92, 119, 161, 167) each need the reader to find the shorter form equal ([equal readings](../../../../docs/meta/interpreter.md#equal-readings)); row 77 (`carry:holder`) is the holder pilot's.
- **Kind 4 functions found in code**: `prefersNumberShorthand` (src/parse/morph-gloss-labels.ts:643), `linkerDenial` (src/realize/lists.ts:148), `actGloss` (src/realize/acts.ts:41), `spellGloss` (src/realize/realize.ts:93), `standInWords` (src/realize/body-stand-in.ts:63); the statement-act omission is `isStatementAct` (src/realize/acts.ts:139, used at acts.ts:154 and claim.ts:267). Kind 5: `pronounLeaf` / `referent` (src/realize/terms-pronoun.ts:30, 70).
- **Row 141** names `unpairedSpan` (`acts.ts`): no symbol of that name exists under `src/` or `scripts/` at this commit.
- **Row 140** states that the engine writes `h<allegro>` after the verb where the doc writes it before: a known page-vs-engine difference the row itself records.
- **Holder filter (m31)**: a question with an unheld channel (`yel zalazun theyom vudurul.`) finds no match against `zalazun theyomazozon vudurul.`, since the target's host stance drops its ending and the query's keeps it; the page says nothing either way.
