---
band: beginner
checkpoint:
  path: 6
  status: exists
  setting: a guard post
  introduces: >-
    One-word *who / that / which* as an adjective; **`darl` last**; adverbial subordinators (`thahum` / `thezem` / `hezem` /
    `herom` / `harum` / `habam` / `halam` / `thovam` **`blarl`**; *despite* = **`thezem`** + `/b/` noun)
  notes: >-
    Do not use nested **`blarl`**, letter **-r** mechanism. Recycle speech-moves **`yel`/`yol`/`yul`** and `/x/`
    linkers
movedFrom:
  - from: /dependents.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #which-noun: 7 grammar row cites (src/grammar/)
- #dependent-clauses: 7 construction homes, 1 rejection, 3 interpreter classes, 2 boundary cells, 35 grammar row cites (src/grammar/)
- #hinges: 2 rejections, 9 overlay rows, 6 interpreter classes, 1 frame key, 13 pair-table rules, 38 grammar row cites (src/grammar/)
- #time-hinges: 12 grammar row cites (src/grammar/)
- #so-that: 1 rejection, 10 grammar row cites (src/grammar/)
- #beginner-pick-one: 1 grammar row cite (src/grammar/)
- #beginner-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- dependents.md
-->

# Dependents

How a next sentence can fill a role (subject, object, and so on) in the sentence before it, and what to do with English *who / that / which*.


You already write one clause, where each word's first letter says its role ([role letters](clause.md#role-letters)), and you start a new speech move with [`/y/`](speech-moves.md#turn-y). This page attaches another sentence.

### Which person or thing (*who / that / which*)
<a id="which-noun"></a>
<!-- Agent summary: English relative clause (*the guard who sits*): Ageben has no *who / that / which* word. One-word description = `/ɡ/` adjective right after the noun, no second sentence (`bagayul gonumul` = an angry guard; English *a guard who is angry* is the same adjective). A description that is a clause needs a sentence of its own; saying which one with a clause (*the guard who sits*) is taught later, once the next sentence can pick the noun up (pronouns#resume-r, not linked). Near miss: *tells Alazun that a dog runs* → what is told, not a description of a noun = dependent clause. -->

English can describe a noun with a whole clause that starts with *who*, *that*, or *which* (*the guard who sits*). Ageben has no such word.

A description that is one word is an [adjective](clause.md#adjectives-ɡ), a `/ɡ/` word right after its noun:

> `zazozon vezuyol bagayul gonumul.`
>
> z-Azozon | v-tell | [b-guard | g-angry]
>
> "Azozon talks to an angry guard."

English *a guard who is angry* says the same thing, so it's this adjective too.

You need a second sentence only when the description is a clause. A later lesson shows how to say which guard with a clause.

**Compare with:** English *that* has a second job. In *Azozon tells Alazun **that** a dog runs*, the part after *that* is what Azozon tells, and it doesn't describe the dog. That's a dependent clause (next section).

### Dependent clauses {#dependent-clauses}
<!-- Agent summary: a whole sentence fills one role in another = dependent clause; a stand-in holds its place in the main sentence. `darl` (`d`{data-form=form.roleLetter.object} + `a`{data-form=parser.STAND_IN_CONSTRUCTIONS.that} + `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked}) = *that …* as direct object; `derl` (vowel `e`{data-form=parser.STAND_IN_CONSTRUCTIONS.whether}) = *whether …*, a yes or no left open; English *if* is `derl` when *whether* fits in its place with the same meaning. Stand-in ends its sentence because the sentence it stands for comes right after it (the next full sentence is its content); a `/ɡ/` word right after it still describes it, as after any noun; the words before it go in any order, and the person told is plain `/b/` before it. Inner sentence: no `/y/`; where English drops who does its verb (*wants to walk*), write the name again as its `/z/`; with no `/z/` word it says nothing about who does it, like any sentence (no-subject.md#no-subject). Outer sentence stays a statement → period, also after `derl`. Main sentence's act word and `/th/` stance words are about the main claim only (`thevemem zazozon vezuyol balazun darl …` = you doubt the telling). Near misses: *the dog that runs* = a description of the dog (#which-noun), never `darl` on a noun; *because …* = hinge + stand-in. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #dependent-clauses | rows a9e1c5957240 | prose 4eb9a0c3ac61 | confirmed by agent 2026-12-22, prose unchanged
rows: 8 (src/grammar/dependents/stand-ins.ts)
form a / e | set parser.STAND_IN_CONSTRUCTIONS
row token.standIn | word | allowed
  slot: -rl|rm
  reads: link | key lexReading:standIn
  prefer: slot standInClause | realizer standInWords
  also cites: dependents.md#dependent-clauses
  accept: zazozon vezuyol balazun darl zodozel veruvol.
  teach: zazozon vezuyol balazun darl zodozel veruvol.
row word.reading.standIn | word | allowed
  slot: -rl|rm
  reads: link | key lexReading:standIn
  prefer: realizer standInLeaf
  also cites: dependents.md#dependent-clauses, dependents.md#dependent-clauses, sentence-linkers.md#past-a-period, sentence-linkers.md#past-a-period, sentence-linkers.md#past-a-period
  accept: zazozon vezuyol balazun darl zodozel veruvol.
  teach: zazozon vezuyol balazun darl zodozel veruvol. ; zazozon vayebel derl zalazun vowurol. ; zazozon vayebel darl gamahum zalazun vowurol. ; zual gogozel vezuvel thahum blarl. zogozer guzemel.
row word.ending.standInLocked | word | allowed
  slot: -rl
  reads: link | key ending:standInLocked
  also cites: dependents.md#dependent-clauses
  accept: zazozon vezuyol balazun darl zodozel veruvol.
  teach: zazozon vezuyol balazun darl zodozel veruvol.
row standIn.that | word | allowed
  slot: root and {parser.STAND_IN_CONSTRUCTIONS}
  reads: link | key lexReading:standIn
  also cites: dependents.md#dependent-clauses, dependents.md#dependent-clauses
  accept: zazozon vezuyol balazun darl zodozel veruvol.
  teach: zazozon vezuyol balazun darl zodozel veruvol. ; zazozon vayebel darl zalazun vowurol.
row standIn.whether | word | allowed
  slot: root orExactlyOne {parser.STAND_IN_CONSTRUCTIONS}
  reads: link | key lexReading:standIn
  also cites: dependents.md#dependent-clauses, dependents.md#beginner-pick-one, dependents.md#dependent-clauses
  accept: zazozon vayebel derl zalazun vowurol.
  teach: zazozon vayebel derl zalazun vowurol. ; zalazun vayebel derl zazozon veruvol.
row sentence.npPackage.Odo | placement | allowed
  template: [clause] standIn:-rl|rm|rn
  reads: structure | key slot:dependent
  also cites: dependents.md#dependent-clauses, dependents.md#dependent-clauses, dependents.md#dependent-clauses, dependents.md#dependent-clauses, dependents.md#dependent-clauses, dependents.md#dependent-clauses, dependents.md#dependent-clauses, dependents.md#dependent-clauses, stand-in-roles.md#speech-act-verbs, stand-in-roles.md#sentence-as-subject, stand-in-roles.md#sentence-as-subject, nested-dependents.md#nested-dependents, nested-dependents.md#nested-dependents, stand-in-roles.md#sentence-as-subject, stand-in-roles.md#speech-act-verbs, stand-in-roles.md#sentence-as-subject, stand-in-roles.md#sentence-as-subject, nested-dependents.md#nested-dependents, nested-dependents.md#nested-dependents
  accept: zazozon vezuyol balazun darl zodozel veruvol.
  teach: zazozon vezuyol balazun darl zodozel veruvol. ; zazozon balazun vezuyol darl zodozel veruvol. ; zazozon vayebel derl zalazun vowurol. ; thevemem zazozon vezuyol balazun darl zodozel veruvol. ; zazozon vezuyol darl zalazun vayebel darl zahelan vehohel. ; zazozon vezuyol balazun darl zalazun vehohel. ; gamahum zarl zazozon vowurol. ; gagugom zarl zalazun vehohel. ; zarl gamahum zazozon vowurol.
  reject: zazozon vayebel dodozel darl zodozel veruvol. (joinlessRun)
row sentence.hUnitRule.Odo | placement | allowed
  template: [word] host:h|th standIn:(b -rl|rm)
  reads: structure | key slot:dependent
  also cites: dependents.md#hinges, dependents.md#hinges, nested-dependents.md#nested-dependents, nested-dependents.md#nested-dependents, nested-dependents.md#nested-dependents, nested-dependents.md#nested-dependents, nested-dependents.md#nested-dependents, nested-dependents.md#nested-dependents
  accept: zazozon vowurol thahum blarl zalazun veruvol.
  teach: zazozon vozuyel herom blarl zalazun vowurol. ; zazozon guzemel thahum blarl zalazun vowurol thahum blarl zahelan vezuvel. ; zazozon guzemel thahum blarl zalazun vowurol xal zahelan vezuvel.
  reject: zazozon guzemel thahum blarl zalazun vowurol thahum zahelan vezuvel. (joinlessRun)
row standInHost | predicate | allowed | rejects standInHost
  slot: h|th ; -rl|rm
  predicate: enforceHostedStandIn (kept as code)
  also cites: dependents.md#hinges, dependents.md#hinges, dependents.md#beginner-fix-it, more-occasions.md#occasions-vs-a-dependent-when, dependents.md#hinges, more-occasions.md#occasions-vs-a-dependent-when, more-occasions.md#occasions-vs-a-dependent-when
  accept: zazozon vowurol thahum blarl zalazun veruvol.
  teach: zazozon vozuyel thahum blarl zalazun vowurol. ; zalazun vebumol thezem blarl zagayul veruvol. ; zahelan vozuyel thohem blarl zazozon vowurol.
  reject: zazozon vowurol thahum darl zalazun veruvol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #dependent-clauses | rows ec4e94c9b880 | prose 4eb9a0c3ac61 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/dependents/stand-in-vowels.ts)
form o / u | set parser.STAND_IN_CONSTRUCTIONS
row standIn.to | word | allowed
  slot: z|d|b root rankMore {parser.STAND_IN_CONSTRUCTIONS} -rl|rm
  reads: link | key lexReading:standIn
  also cites: stand-in-vowels.md#stand-in, stand-in-vowels.md#stand-in, stand-in-vowels.md#stand-in, stand-in-vowels.md#stand-in, stand-in-vowels.md#stand-in, stand-in-vowels.md#stand-in, cause.md#make, cause.md#make
  accept: zazozon vezuyol balazun dorl vehohel.
  teach: zazozon vezuyol balazun dorl vehohel. ; zazozon vezuyol balazun dorm vehohel. ; zazozon valom dorl zazozon vehohel. ; zazozon valom dorl vehohel. ; zazozon vezuyol balazun dorl vezuyol.
row standIn.lest | word | allowed
  slot: z|d|b root not {parser.STAND_IN_CONSTRUCTIONS} -rl|rm
  reads: link | key lexReading:standIn
  also cites: stand-in-vowels.md#stand-in
  accept: zazozon vezuyol balazun durl vehohel.
  teach: zazozon vezuyol balazun durl vehohel. ; zuwen vowurol thovam blurl zuwen vehohel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #dependent-clauses | rows 710e1d79be6a | prose 4eb9a0c3ac61 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/fill-ask.ts)
form e | set parser.STAND_IN_CONSTRUCTIONS
row standIn.whether.blank | word | allowed
  slot: root orExactlyOne {parser.STAND_IN_CONSTRUCTIONS}
  reads: link | key lexReading:standIn
  solve: fn reportedQuestion
  also cites: fill-ask-roles.md#blank-in-dependent, fill-ask-roles.md#blank-in-dependent, fill-ask-roles.md#blank-in-dependent, questions.md#embedded-whether, questions.md#embedded-whether, fill-ask-roles.md#blank-in-dependent, fill-ask-roles.md#blank-in-dependent, fill-ask-roles.md#blank-in-dependent, fill-ask-roles.md#blank-in-dependent, fill-ask-roles.md#blank-in-dependent, questions.md#embedded-whether
  accept: zazozon vanam derl zar vowurol.
  teach: zazozon vanam derl zar vowurol. ; yel zawan vanam derl zar vowurol. ; yel zar vanam derl zar vowurol. ; zazozon vayebel derl zalazun vowurol. ; zazozon vanam derl zer vowurol. ; zalazun vanam derl dogozelx grar zazozon vayebel.
-->

Sometimes a whole sentence fills one role in another sentence. In *Azozon tells Alazun **that the dog runs***, the part after *that* is what Azozon tells (the direct object), and that inner sentence is a **dependent clause**. In the main sentence, a **stand-in** holds its place: here **`darl`**, the direct-object letter `d`{data-form=form.roleLetter.object}, then `a`{data-form=parser.STAND_IN_CONSTRUCTIONS.that}, then `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked}. A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for.

> `zazozon vezuyol balazun darl zodozel veruvol.`
>
> z-Azozon | v-tell | b-Alazun | d-that-clause | z-dog | v-run
>
> "Azozon tells Alazun that the dog runs."

Alazun is the person told, a plain `/b/` word in the main sentence, so `balazun` comes before `darl`. The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing.

Here `gamahum` *challenging* comes right after `darl`, so it describes what Azozon sees, the fact that Alazun walks:

> `zazozon vayebel darl gamahum zalazun vowurol.`
>
> z-Azozon | v-see | [d-that-clause | g-challenge] | z-Alazun | v-walk
>
> "Azozon sees that Alazun walks, which is challenging."

You write the inner sentence like any other, with two things to watch. Don't open it with `/y/`, because it isn't a new turn, and the stand-in's vowel already says what kind of content it is (`a`{data-form=parser.STAND_IN_CONSTRUCTIONS.that} for *that …*). And where English drops the person who does its verb (*wants to walk*), write the name again as a `/z/` word. Like any sentence, an inner sentence with no `/z/` word [says nothing about who does it](no-subject.md#no-subject).

For English *whether*, change the stand-in's vowel to `e`{data-form=parser.STAND_IN_CONSTRUCTIONS.whether}: **`derl`**. Watch the vowel in this pair:

> `zazozon vayebel darl zalazun vowurol.`
>
> z-Azozon | v-see | d-that-clause | z-Alazun | v-walk
>
> "Azozon sees that Alazun walks."

> `zazozon vayebel derl zalazun vowurol.`
>
> z-Azozon | v-see | d-whether-clause | z-Alazun | v-walk
>
> "Azozon sees whether Alazun walks."

After `derl` the inner sentence is question-like, because it leaves a yes or no open. The outer sentence is still a statement, so the whole stretch ends with a period.

English sometimes says *if* for *whether* (*Azozon sees if Alazun walks*). If *whether* fits in its place with the same meaning, use `derl`.

The inner sentence only fills a role. The main sentence's act word (the word that names a statement, question, or command) and your stance words in it are about the main claim, not about the inner sentence. Put `thevemem` *I doubt* in front, and what you doubt is the telling:

> `thevemem zazozon vezuyol balazun darl zodozel veruvol.`
>
> th-doubt | z-Azozon | v-tell | b-Alazun | d-that-clause | z-dog | v-run
>
> "I doubt Azozon tells Alazun that the dog runs." (you doubt the telling; you say nothing about the dog)

**Compare with:** in *the dog that runs*, *that* says which dog, so it [describes the dog](#which-noun), and `darl` never goes on the noun. *Because Alazun walks* gives a reason and fills no role, so its stand-in needs a hinge word in front of it (next section).

### Because, although (hinges) {#hinges}
<!-- Agent summary: *because*, *although*, time links = a pair kept together: hinge word (names the link, ends `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: abstract sense of its root) + stand-in `blarl`; pair last in the main sentence for the same reason as `darl` (the sentence `blarl` stands for comes right after it; cites #dependent-clauses). `blarl` = the hinge's hosted `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} extra noun (hinge = relation word; a clause completes it). Hinge letter: `/th/` = speaker's stance (`thahum` because = why the claim holds; `thovam` so that = speaker's aim; `thezem` although = speaker's expectation that the obstacle would normally have stopped the event); `/h/` = describes the event (`herom` while, `harum` until, `huvahum` by the time, `habam` before, `halam` after). Hinge orders at the place of the sentence it links → pair counts as last → an earlier whole-claim word covers it (`thevemem … thahum blarl …` = the doubt covers the *because*). *Despite* + noun = `thezem` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun in place of `blarl` (`thezem blalazun`); obstacle taken as fact, no second word. *Whereas* = `hezem blarl`: two facts side by side, no expectation, always with a sentence. Sentence after `blarl` needs a noun or a verb; a stance word alone does not fill it; give it a claim with a verb (`zalazun vehohel thahum blarl thevemem zazozon vowurol.`). *However* / *therefore* start a new sentence after a finished claim ≠ *although*. Root's ordinary word unchanged (`zezel` = a zebra). *Despite* + noun (`thezem blalazun`): the noun = the obstacle, an act or a thing; a time measure (an offset from now) or a date there = not a sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hinges | rows 5164792fe66e | prose 447c69b6616e | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/dependents/stand-ins.ts)
row dependentStanceOnly | predicate | open | rejects dependentStanceOnly
  slot: b -rl|rm ; th|h
  predicate: enforceDependentContent (kept as code)
  note: The sentence after a stand-in needs a noun or a verb, except a lone sake word: a lone stance there adds nothing (`thezem blarl hwavul` says what `uom hwuvul` says).
  advice: Give the dependent a claim with a verb (`zalazun vehohel thahum blarl thevemem zazozon vowurol.`).
  also cites: dependents.md#hinges
  accept: zalazun vehohel thahum blarl thevemem zazozon vowurol.
  teach: zalazun vehohel thahum blarl thevemem zazozon vowurol.
  reject: zazozon vowurol thezem blarl hwavul.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hinges | rows c655e7e76a27 | prose 447c69b6616e | confirmed by agent 2026-12-23, prose unchanged
rows: 15 (src/grammar/dependents/hinges.ts)
form thahum = because | job because | set overlay.clauseHinge
form thezem = although | job although | set overlay.clauseHinge
form thovam = so-that | job soThat | set overlay.clauseHinge
form hezem = whereas | job although | set overlay.clauseHinge
form herom / gerom = while | job while | set overlay.clauseHinge
form harum / garum = until | job until | set overlay.clauseHinge
form huvahum / guvahum = by | job by | set overlay.clauseHinge
form habam / gabam = before | job before | set overlay.clauseHinge
form halam / galam = after | job after | set overlay.clauseHinge
form eze
row overlay.because.stance | word | allowed
  slot: th root because {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  solve: fn nounCondition
  also cites: dependents.md#hinges, because-and-iff.md#choosing-a-hinge, fill-ask-jobs.md#why, dependents.md#hinges, dependents.md#hinges, dependents.md#hinges, because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge, word-reach.md#earlier-covers-later, because-and-iff.md#choosing-a-hinge, fill-ask-jobs.md#why
  accept: zazozon vozuyel thahum blarl zalazun vowurol.
  teach: zazozon vozuyel thahum blarl zalazun vowurol. ; thevemem zazozon vozuyel thahum blarl zalazun vowurol. ; zalazun vehohel thahum blarl thevemem zazozon vowurol. ; zazozon vowurol thahum blarl zalazun vezuvel. ; yel thahum blar zazozon vowurol. ; zazozon vowurol thahum blarl zalazun vezuyol. ; zazozon vowurol thahum blarl zalazun thomam vezuvel. ; zalazun vezuvel. thahum blarth thomam zazozon vowurol. ; zazozon vowurol thomam thahum blerulal.
row overlay.although.stance | word | allowed
  slot: th root although {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  solve: fn although
  also cites: dependents.md#hinges, dependents.md#hinges, because-and-iff.md#unless-and-even-if, contrary-to.md#contrary-to-holder, contrary-to.md#contrary-to-holder, contrary-to.md#contrary-to-holder, contrary-to.md#contrary-to-holder, because-and-iff.md#unless-and-even-if, because-and-iff.md#unless-and-even-if
  accept: zazozon vozuyel thezem blarl zalazun vowurol.
  teach: zazozon vozuyel thezem blarl zalazun vowurol. ; zazozon vowurol thezem blalazun. ; zazozon vowurol thezem blarl zalazun vezuvel. ; zazozon vowurol thomam thezem blerulal. ; thomam zazozon vowurol thezem blerulal.
row overlay.soThat.stance | word | allowed
  slot: th root soThat {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  solve: fn soResult
  also cites: dependents.md#so-that, fill-ask-jobs.md#why, fill-ask-jobs.md#why, dependents.md#so-that, dependents.md#so-that, dependents.md#so-that, dependents.md#so-that, fill-ask-jobs.md#why
  accept: zuwen vowurol thovam blarl zalazun vehohel.
  teach: zuwen vowurol thovam blarl zalazun vehohel. ; zuwen vowurol thovam blarl zuwen vehohel. ; zazozon vowurol thovam blarl zalazun vehohel. ; thovam blarl ; yel thovam blar zawan vowurol. ; yel thovam blar zazozon vowurol.
row overlay.although.adverb | word | allowed
  slot: h root although {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:adverb
  solve: fn soResult
  also cites: dependents.md#hinges
  accept: zalazun vehohel hezem blarl zagayul veruvol.
  teach: zalazun vehohel hezem blarl zagayul veruvol.
row overlay.while.adverb | word | allowed
  slot: h root while {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:while
  solve: fn duringRules
  also cites: dependents.md#time-hinges, dependents.md#hinges, dependents.md#time-hinges
  accept: zazozon vozuyel herom blarl zalazun vowurol.
  teach: zazozon vozuyel herom blarl zalazun vowurol. ; zazozon vowurol herom blozulul.
row overlay.until.adverb | word | allowed
  slot: h root until {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:until
  also cites: dependents.md#time-hinges, dependents.md#time-hinges
  accept: zazozon vowurol harum blozulul.
  teach: zazozon vowurol harum blozulul. ; harum blarl
row overlay.by.adverb | word | allowed
  slot: h root by {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:by
  also cites: dependents.md#time-hinges, dependents.md#time-hinges
  accept: zazozon vowurol huvahum blozulul.
  teach: zazozon vowurol huvahum blozulul. ; huvahum blarl
row overlay.before.adverb | word | allowed
  slot: h root before {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:before
  also cites: dependents.md#time-hinges
  accept: zazozon vehohel habam blozulul.
  teach: zazozon vehohel habam blozulul. ; habam blarl
row overlay.after.adverb | word | allowed
  slot: h root after {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:after
  also cites: dependents.md#time-hinges, dependents.md#time-hinges, more-occasions.md#occasions-vs-a-dependent-when, more-occasions.md#occasions-vs-a-dependent-when
  accept: zazozon vehohel halam blozulul.
  teach: zazozon vehohel halam blozulul. ; zazozon vowurol halam blarl zalazun vehohel. ; zazozon vowurol wadurom halam blarl zalazun vehohel. ; halam blarl
row overlay.while.adjective | word | allowed
  slot: g root while {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:while
  also cites: more-hinges.md#time-hinge-on-noun, more-hinges.md#time-hinge-on-noun
  accept: zalazun dowurol gerom blozulul vayebel.
  teach: zalazun dowurol gerom blozulul vayebel.
row overlay.until.adjective | word | allowed
  slot: g root until {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:until
  also cites: more-hinges.md#time-hinge-on-noun
  accept: zalazun dowurol garum blozulul vayebel.
  teach: zalazun dowurol garum blozulul vayebel.
row overlay.by.adjective | word | allowed
  slot: g root by {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:by
  also cites: more-hinges.md#time-hinge-on-noun
  accept: zalazun dowurol guvahum blozulul vayebel.
  teach: zalazun dowurol guvahum blozulul vayebel.
row overlay.before.adjective | word | allowed
  slot: g root before {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:before
  also cites: more-hinges.md#time-hinge-on-noun
  accept: zalazun dowurol gabam blozulul vayebel.
  teach: zalazun dowurol gabam blozulul vayebel.
row overlay.after.adjective | word | allowed
  slot: g root after {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:after
  prefer: slot afterHost
  also cites: more-hinges.md#time-hinge-on-noun, more-hinges.md#time-hinge-on-noun
  accept: zalazun dowurol galam blozulul vayebel.
  teach: zalazun dowurol galam blozulul vayebel.
row retiredDespiteHinge | partner | closed | rejects retiredDespiteHinge
  slot: h root eze -m
  partner: after * [forbidden, adjacent, except h root eze -m + standIn, except h root eze -m + family number]
  decision: D-76
  advice: *Despite* + a noun is `thezem` + a `bl-` noun (`zazozon vowurol thezem blalazun.`); `hezem blarl` is *whereas*.
  also cites: dependents.md#hinges
  accept: zazozon vowurol hezem blarl zalazun veruvol.
  teach: zazozon vowurol thezem blalazun.
  reject: zazozon vowurol hezem blalazun.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](clause.md#which-covers-which) · Order: [the earlier covers the later](clause.md#which-covers-which) · [Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

Words like *because* and *although* attach a dependent clause as a reason, a contrast, or a time. Ageben uses two words for this, kept together: a **hinge** word that names the link, then the stand-in **`blarl`**. The pair goes last in the main sentence for the same reason [`darl` does](#dependent-clauses): the sentence `blarl` stands for comes right after it.

> `zazozon vozuyel thahum blarl zalazun vowurol.`
>
> z-Azozon | v-sing | [th-because | bl-that-clause] | z-Alazun | v-walk
>
> "Azozon sings because Alazun walks."

Why `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}? A hinge is a relation word, like `hewem` *like*: it needs a second piece to complete it, and that piece is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} [extra noun](clause.md#extra-nouns) right after it. In `hewem blazozon` *like Azozon*, the piece is a person. For a hinge it's a whole clause, so the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is a stand-in.

The hinge's first letter says what kind of link it is. *Because* is your [stance](clause.md#stance-th) on why the claim holds, *so that* is your own aim for the event, and *although* is your expectation that the other event would normally have stopped this one, so they take `/th/`, the letter for how you stand toward a claim. *While*, *until*, *by the time*, *before*, and *after* describe the event itself, so they're adverbs on `/h/`.

Change the hinge and you change the link between the same two sentences:

> `zazozon vozuyel thezem blarl zalazun vowurol.`
>
> z-Azozon | v-sing | [th-although | bl-that-clause] | z-Alazun | v-walk
>
> "Azozon sings although Alazun walks."

> `zazozon vozuyel herom blarl zalazun vowurol.`
>
> z-Azozon | v-sing | [h-while | bl-that-clause] | z-Alazun | v-walk
>
> "Azozon sings while Alazun walks."

Here are all eight: the three `/th/` hinges first, then the five `/h/` hinges, which all say when.

<!-- table-source: overlay@dependents.md#hinges column=Ageben -->
<!-- cheat-sheet: linking-clauses -->
| Ageben | English | Same root as | Cue |
|--------|---------|--------------|-----|
| **`thahum blarl`** | *because* | `ahul` *wall* | 🧱: the cause is what the result sits on |
| **`thovam blarl`** | *so that* / *in order to* | `oval` *goal* | 🥅: you act so the shot counts |
| **`thezem blarl`** | *although* / *even though* | `ezel` *zebra* | 🦓: two stripes, still one animal |
| **`herom blarl`** | *while* (at the same time) | `erol` *gemini* | ♊: two things at once |
| **`harum blarl`** | *until* | `arul` *timer* | ⏲️: stop when it rings |
| **`huvahum blarl`** | *by the time* | `uvahul` *finish-line* | 🏁: done by the time you reach the flag |
| **`habam blarl`** | *before* | `abal` *backpack* | 🎒: packed first |
| **`halam blarl`** | *after* | `alal` *sand* | ⌛: the sand has already run through |

A hinge uses the abstract sense of its root, not the everyday object, so it ends in `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. The everyday word is unchanged: ordinary `zezel` is still *a zebra*.

A hinge takes its place in the order from the sentence it links, and that sentence comes right after `blarl`, so the pair counts as last and any other word about the whole claim comes before it. By the usual [order](clause.md#which-covers-which), an earlier word about the whole claim covers a later one, so that word covers the pair:

> `thevemem zazozon vozuyel thahum blarl zalazun vowurol.`
>
> th-doubt | z-Azozon | v-sing | [th-because | bl-that-clause] | z-Alazun | v-walk
>
> "I doubt that Azozon sings because Alazun walks." (your doubt covers the *because* as well as the singing)

English *despite* takes a noun instead of a clause (*despite Alazun*). Use the same `thezem` hinge and put that noun in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word where `blarl` would go.

> `zazozon vowurol thezem blalazun.`
>
> z-Azozon | v-walk | [th-although | bl-Alazun]
>
> "Azozon walks despite Alazun."

As with *although*, the obstacle is taken as fact, and you add no second word for it. The noun is the obstacle, an act or a thing, so a time measure such as *three hours ago*, or a date, isn't a sentence there.

**Compare with:** *whereas* sets two facts side by side and expects nothing either way. It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it. Here is one sentence with each letter:

> `zalazun vehohel hezem blarl zagayul veruvol.`
>
> z-Alazun | v-sit | [h-whereas | bl-that-clause] | z-guard | v-run
>
> "Alazun sits, whereas a guard runs."

> `zalazun vehohel thezem blarl zagayul veruvol.`
>
> z-Alazun | v-sit | [th-although | bl-that-clause] | z-guard | v-run
>
> "Alazun sits although a guard runs."

The sentence after `blarl` has to name an event or a thing, so it needs a noun or a verb. A stance word by itself doesn't fill it: `thahum blarl` followed by `thevemem` and nothing else isn't a sentence. Give the doubt a claim with a verb to be about:

> `zalazun vehohel thahum blarl thevemem zazozon vowurol.`
>
> z-Alazun | v-sit | [th-because | bl-that-clause] | th-doubt | z-Azozon | v-walk
>
> "Alazun sits because I doubt Azozon walks."

**Compare with:** *however* and *therefore* start a new sentence after a finished claim, so they aren't *although*. A hinge attaches a clause to the sentence it's in.

### Times (*while*, *before*, *after*, *until*, *by*) {#time-hinges}
<!-- Agent summary: time hinges take a noun like *despite*: event or period in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `herom` during, `habam` before, `halam` after, `harum` until, `huvahum` by (`halam blozulul` = after the thunderstorm) → no second sentence needed. `harum` = the event lasts up to the endpoint; `huvahum` = the event is done at the endpoint or sooner. *As soon as* / *once* = `wadurom` (haste, `/w/`) in front of `halam`: `wadurom halam blarl`, the gap as short as it can be. *Since* meaning *because* = `thahum blarl`. Verbs have no past or future form; these hinges place the event in time relative to the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun or the next sentence. -->

English *during*, *before*, *after*, and *until* can take a noun instead of a clause (*after the thunderstorm*). The time hinges take a noun the same way as *despite*: put the event or period in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `herom` *during*, `habam` *before*, `halam` *after*, or `harum` *until*. You can then place an event in time without writing a second sentence.

> `zazozon vowurol herom blozulul.`
>
> z-Azozon | v-walk | [h-while | bl-storm]
>
> "Azozon walks during the thunderstorm."

Change only the hinge to say whether the sitting comes before the storm or after it:

> `zazozon vehohel habam blozulul.`
>
> z-Azozon | v-sit | [h-before | bl-storm]
>
> "Azozon sits before the thunderstorm."

> `zazozon vehohel halam blozulul.`
>
> z-Azozon | v-sit | [h-after | bl-storm]
>
> "Azozon sits after the thunderstorm."

<a id="by-deadline"></a>

*Until* and *by* both name an endpoint. `harum` *until* says this event lasts up to the endpoint. `huvahum` *by* says this event is done at the endpoint or sooner. (cue: same root as `uvahul` *finish line*: done by the time you reach the flag)

> `zazozon vowurol harum blozulul.`
>
> z-Azozon | v-walk | [h-until | bl-storm]
>
> "Azozon walks until the thunderstorm." (the walking lasts up to the storm)

> `zazozon vowurol huvahum blozulul.`
>
> z-Azozon | v-walk | [h-by | bl-storm]
>
> "Azozon walks by the time of the thunderstorm." (done no later than that)

<a id="as-soon-as"></a>

For *as soon as* / *once*, keep `halam` *after* and put the haste word **`wadurom`** in front of it. It's a `/w/` word, which adds detail to the word right after it, so `halam` and `blarl` stay side by side. With it, the gap between the two events is as short as it can be:

> `zazozon vowurol halam blarl zalazun vehohel.`
>
> z-Azozon | v-walk | [h-after | bl-that-clause] | z-Alazun | v-sit
>
> "Azozon walks after Alazun sits."

> `zazozon vowurol wadurom halam blarl zalazun vehohel.`
>
> z-Azozon | v-walk | [[w-haste | h-after] | bl-that-clause] | z-Alazun | v-sit
>
> "Azozon walks as soon as Alazun sits."

English *since* is sometimes a time word and sometimes means *because*. When it means *because*, it's `thahum blarl`. The time sense has a word of its own, which comes later, with the hooks.

Ageben verbs have no past or future form. *Before*, *after*, *while*, and *until* place this event in time relative to the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun or, with `blarl`, to the next sentence.

### So that (*in order to*) {#so-that}
<!-- Agent summary: *so that* = hinge `thovam` + `blarl`, same pair shape as *because*; the outcome goes in the sentence after `blarl`. Unlike `thahum`, it does not claim the outcome happened. *In order to*: English drops who does the inner verb; the inner `/z/` still names them (`zuwen vowurol thovam blarl zuwen vehohel.` = I walk in order to sit). `/th/` stance → the aim is the speaker's: with another subject it is the speaker's aim for their act (`zazozon vowurol thovam blarl zalazun vehohel.` = Azozon walks, and my aim is for Alazun to sit), never *Azozon wants* / *intends*. Ordinary `zoval` = a goal (the net). A time measure (an offset from now) or a date after `thovam` = not a sentence; to say when the outcome comes → a time hinge inside the sentence after `blarl` (#time-hinges). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #so-that | rows 12db3ca9d892 | prose 59796c607685 | confirmed by agent 2026-12-22, prose changed
rows: 2 (src/grammar/dependents/hinges.ts)
form ova
row retiredPurposeHinge | word | closed | rejects retiredPurposeHinge
  slot: h root ova -m
  decision: D-64
  advice: Purpose is the `/th/` hinge `thovam` (`zazozon vowurol thovam blarl zalazun vehohel.`).
  accept: zazozon vowurol thovam blarl zalazun vehohel.
  teach: zazozon vowurol thovam blarl zalazun vehohel.
  reject: zazozon vowurol hovam blarl zalazun vehohel.
row reserved.sameRolePurpose | word | closed | rejects citationInClause
  note: A letterless same-role `ovam`: the letter of a `/th/` relation says whose aim it is, so a form without it drops the meaning
  decision: D-64
  advice: Purpose is `thovam` (`zazozon vowurol thovam blarl zalazun vehohel.`).
  reject: zazozon ovam vowurol. (citationInClause)
-->

<a id="event-purpose"></a>

English *so that* names the outcome an event aims at (*I walk so that Alazun sits*). Use the hinge `thovam` with `blarl`, the same pair shape as *because*, and put the outcome in the sentence after `blarl`. (cue: same root as `oval` *goal*: you act so the shot counts)

<!-- Exception to house-cast: the aim this hinge names is the speaker's, so I is the point. -->

> `zuwen vowurol thovam blarl zalazun vehohel.`
>
> z-speaker | v-walk | [th-so-that | bl-that-clause] | z-Alazun | v-sit
>
> "I walk so that Alazun sits."

Unlike *because*, this doesn't claim the outcome happened. With `thahum` in the same place, you state Alazun's sitting as fact, as the reason you walk:

> `zuwen vowurol thahum blarl zalazun vehohel.`
>
> z-speaker | v-walk | [th-because | bl-that-clause] | z-Alazun | v-sit
>
> "I walk because Alazun sits."

English *in order to* drops the person who sits. Ageben still names them in the inner `/z/`:

> `zuwen vowurol thovam blarl zuwen vehohel.`
>
> z-speaker | v-walk | [th-so-that | bl-that-clause] | z-speaker | v-sit
>
> "I walk in order to sit."

The outcome is an event, so a time measure such as *three hours later*, or a date, isn't a sentence after `thovam`. To say when the outcome should come, put a [time hinge](#time-hinges) inside the sentence after `blarl`.

Whose aim is it? An aim is in someone's mind, so the hinge is your stance, like *because*: the aim it names is yours, the speaker's. With someone else as the subject, it's your aim for their act, the way a coach has an aim for a player's practice.

> `zazozon vowurol thovam blarl zalazun vehohel.`
>
> z-Azozon | v-walk | [th-so-that | bl-that-clause] | z-Alazun | v-sit
>
> "Azozon walks, and my aim is for Alazun to sit."

It says nothing about what Azozon is aiming at, so never read it as *Azozon wants* or *Azozon intends*.

Ordinary `zoval` is still *a goal* (the net).

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a guard post

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *guard* | `agayul` | 💂 |
| *see* | `vayebel` | 👁️ from *eye* |
| *tell* | `vezuyol` | 💬 from *speech* |
| *scream* | `vozumul` | 😱 |
| *peek* | `vebumol` | 🫣 |
| *that-clause* | `darl` | **a** ≈ add: the content that follows |
| *whether-clause* | `derl` | **e** ≈ choice: pick yes or no |
| *because* | `thahum` | 🧱 from *wall*: the cause is what the result sits on |
| *although* | `thezem` | 🦓 from *zebra*: two stripes, still one animal |
| *so-that* | `thovam` | 🥅 from *goal*: you act so the shot counts |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *sit* | `vehohel` |
| *run* | `veruvol` |
| *haste* | `hadurom` |
| *angry* | `onumul` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon tells Alazun that Ahelan peeks.*

::: details Show answer
`zazozon vezuyol balazun darl zahelan vebumol.`

z-Azozon | v-tell | b-Alazun | d-that-clause | z-Ahelan | v-peek

**Also correct:** `zazozon balazun vezuyol darl zahelan vebumol.`
:::

**2.** *Alazun runs because a guard sees Ahelan.*

::: details Show answer
`zalazun veruvol thahum blarl zagayul dahelan vayebel.`

z-Alazun | v-run | [th-because | bl-that-clause] | z-guard | d-Ahelan | v-see

**Also correct:** `zalazun veruvol thahum blarl dahelan zagayul vayebel.`
:::

**3.** *Azozon sits despite a guard.*

::: details Show answer
`zazozon vehohel thezem blagayul.`

z-Azozon | v-sit | [th-although | bl-guard]
:::

**4.** *A guard sees whether Alazun peeks.*

::: details Show answer
`zagayul vayebel derl zalazun vebumol.`

z-guard | v-see | d-whether-clause | z-Alazun | v-peek
:::

**5.** *Ahelan sees a guard who is angry.*

::: details Show answer
`zahelan dagayul gonumul vayebel.`

z-Ahelan | [d-guard | g-angry] | v-see
:::

**6.** *Alazun screams, and my aim is for a guard to run.*

::: details Show answer
`zalazun vozumul thovam blarl zagayul veruvol.`

z-Alazun | v-scream | [th-so-that | bl-that-clause] | z-guard | v-run
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zalazun vehohel thezem blarl zagayul vozumul.`

::: details Show answer
z-Alazun | v-sit | [th-although | bl-that-clause] | z-guard | v-scream

*Alazun sits although a guard screams.*
:::

**2.** `zahelan vayebel derl zagayul vehohel.`

::: details Show answer
z-Ahelan | v-see | d-whether-clause | z-guard | v-sit

*Ahelan sees whether the guard sits.*
:::

**3.** `zalazun vebumol. zagayul dalazun vayebel.`

::: details Show answer
z-Alazun | v-peek . z-guard | d-Alazun | v-see

*The guard sees Alazun, who peeks.*
:::

**4.** `zahelan vezuyol bagayul darl zazozon gonumul vehohel.`

::: details Show answer
z-Ahelan | v-tell | b-guard | d-that-clause | [z-Azozon | g-angry] | v-sit

*Ahelan tells the guard that an angry Azozon sits.*
:::

**5.** `zagayul veruvol wadurom halam blarl zalazun vozumul.`

::: details Show answer
z-guard | v-run | [[w-haste | h-after] | bl-that-clause] | z-Alazun | v-scream

*A guard runs as soon as Alazun screams.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Alazun sees whether Azozon runs.* `zalazun vayebel darl zazozon veruvol.` or `zalazun vayebel derl zazozon veruvol.`

::: details Show answer
`zalazun vayebel derl zazozon veruvol.`

z-Alazun | v-see | d-whether-clause | z-Azozon | v-run

*Whether* leaves a yes-or-no open, so the stand-in takes **`e`{data-form=parser.STAND_IN_CONSTRUCTIONS.whether}**; `darl` would be *sees that Azozon runs*.
:::

#### Fix it {#beginner-fix-it}

**1.** *Alazun peeks despite a guard.* <!-- lint: error -->`zalazun vebumol thezem barl zagayul.`

::: details Show answer
`zalazun vebumol thezem blagayul.`

z-Alazun | v-peek | [th-although | bl-guard]

*Despite* takes a noun: put the guard in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after **`thezem`**. A hinge's stand-in is `blarl`, never plain `barl`, and with `blarl`, `zagayul` becomes a whole sentence of its own.

`zalazun vebumol thezem blarl zagayul veruvol.`

z-Alazun | v-peek | [th-although | bl-that-clause] | z-guard | v-run

*Alazun peeks although a guard runs.*
:::

**2.** *Azozon tells Alazun that a guard runs.* <!-- lint: error -->`zazozon balazun darl vezuyol zagayul veruvol.`

::: details Show answer
`zazozon vezuyol balazun darl zagayul veruvol.`

z-Azozon | v-tell | b-Alazun | d-that-clause | z-guard | v-run

**`darl`** goes last in the main sentence, after the verb, so the sentence it stands for starts right after it.
:::
