---
band: intermediate
checkpoint:
  path: 54
  status: exists
  setting: a dance class
  introduces: >-
    Stand-in vowels (`dorl` / `durl` / `derl`, **-rl** vs **-rm**); pointing back **-rth**
  notes: >-
    Linkers are Intermediate on `sentence-linkers.md`. Recycle Beginner **`darl`/`barl`**
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #stand-in: 4 construction homes, 4 rejections, 1 overlay row, 2 interpreter classes, 184 grammar row cites (src/grammar/)
- #stand-in-back: 6 construction homes, 1 rejection, 2 interpreter classes, 12 pair-table rules, 8 discourse slot cells, 120 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- stand-in-vowels.md
-->

# Stand-in vowels {#stand-in-vowels}

This page adds to what a stand-in word says. In the first section its vowel says what kind of content the next sentence is (a statement, an instruction, a question, or something to avoid), and its ending says how much that sentence covers. In the second section, a stand-in points back at content already said, like English *so* in *Azozon says so*.

### Stand-in vowels (`-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen}) {#stand-in}
<a id="clause-member"></a>
<!-- Agent summary: a stand-in's vowel = the kind of content the next sentence is, same four vowels as the act words: `a`{data-form=parser.JOIN_SERIES.and} statement (`darl` *that …*), `o`{data-form=parser.JOIN_SERIES.rankMore} instruction (`dorl` *to …*), `e`{data-form=parser.JOIN_SERIES.orExactlyOne} question (`derl` *whether …*), `u`{data-form=parser.JOIN_SERIES.not} something to avoid (`durl` *that not / lest …*). Ending = how much the next sentence covers, read by the ending traits (knowing.md#ending-traits): pinned `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} the whole content, open `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} maybe only the gist, or not the only thing: `darm`, `dorm`, `derm`, `durm`; unsure whether it is the whole content → `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} (knowing.md#when-unsure). A stand-in does not itself state, ask or command → the outer sentence stays a statement; it is not a join and never takes `/x/`: a stand-in fills a role (subject, object, or `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} after a hinge) and `/x/` marks no role, so `xarl` (and any `/x/` stand-in) has no reading (clause *and* = `xal` / `xan`; `zazozon vowurol xal zalazun vehohel.`). No `-x`{data-form=form.pluralMark.plural} on a stand-in (`darlx`): what a sentence says is not a group. One control rule: an instruction stand-in's dropped subject is the one told → the inner `/z/` may be left out, and the missing subject is the outer `/b/`, never the listener, never the outer `/z/` (`zazozon vezuyol balazun dorl vehohel.`). A stand-in is an instruction to the one told only when all three hold: it is `dorl` / `dorm`, or `durl` / `durm` telling someone *not to*; it fills the outer `/d/`; the outer sentence has one plain `/b/` (the person told). In every other case (after `darl` / `derl`, after any hinge, with no plain `/b/`) an inner sentence with no `/z/` says nothing about who does it, like any sentence (no-subject.md#no-subject): `zazozon vowurol thahum blarl dalazun vayebel.` = *because Alazun is seen*, `zazozon valom dorl vehohel.` = wishes for sitting, whoever sits. To say who, write the inner `/z/` (`zazozon valom dorl zazozon vehohel.` *wishes to sit*), also when the doer is someone other than the person told (resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} if the name would repeat). After a hinge: `blarl` (`blarm` for gist) for *because* / *if* / *although* / *so that*; two exceptions, both `blurl`: `thovam blurl` = *so that … not*, `thohem blurl` = *unless* (the next sentence is the condition that must not hold). The sentence after a stand-in runs to the end of the written sentence → a clause join inside it stays in the dependent; to join a clause to the main sentence, end the sentence and start the next one with the join; an `e`{data-form=parser.JOIN_SERIES.orExactlyOne} join can't start a sentence, so a set join reaches the main sentence by going first (`zahelan veruvol xel zazozon vayebel derl zalazun vowurol.`). Near misses: *Don't sit!* as the whole move = `yul`, not `durl`; exact words = a span; *tells that Alazun sits* `darl` ≠ *tells Alazun to sit* `dorl` ≠ *so that Azozon sits* `thovam blarl`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stand-in | rows 29571a67fcb9 | prose 9a719607bad9 | confirmed by agent 2027-01-01, prose changed
rows: 1 (src/grammar/dependents/stand-ins.ts)
row reserved.standInBackPlural | word | open
  shape: [word] PoS:z|d|b hosted:l? standIn:a|e|o|u ending:rth plural:x
  note: A stand-in takes no plural `-x`: it stands for what a sentence says, which is not a group.
  advice: Take out the `x`: `darth` for `darthx`.
  accept: zalazun vehohel. zazozon vezuyol darth.
  reject: zazozon vezuyol darthx.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stand-in | rows 68d4a25ce428 | prose 9a719607bad9 | confirmed by agent 2027-01-01, prose changed
rows: 7 (src/grammar/dependents/stand-in-vowels.ts)
form a / e / o / u | set parser.STAND_IN_CONSTRUCTIONS
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
form thohem / gohem = if | job if | set overlay.clauseHinge
form thohel / gohel = iff.enough | job iffEnough | set overlay.clauseHinge
form thewum / gewum = iff | job iff | set overlay.clauseHinge
form thahum / gahum = because | job because | set overlay.clauseHinge
form thahul = because.fault | job becauseFault | set overlay.clauseHinge
form thahur = because.share | job becauseShare | set overlay.clauseHinge
form thebem / gebem = only-if | job onlyIf | set overlay.clauseHinge
form thebel / gebel = iff.needed | job iffNeeded | set overlay.clauseHinge
form hezem = whereas | job although | set overlay.clauseHinge
form thezem / gezem = although | job although | set overlay.clauseHinge
form herom / gerom / citeerom = while | job while | set overlay.clauseHinge
form herol / gerol = while.only | job whileOnly | set overlay.clauseHinge
form harum / garum = until | job until | set overlay.clauseHinge
form huvahum / guvahum = by | job by | set overlay.clauseHinge
form habam / gabam / citeabam = before | job before | set overlay.clauseHinge
form halam / galam / citealam = after | job after | set overlay.clauseHinge
form thovam / govam = so-that | job soThat | set overlay.clauseHinge
form thoval / goval = so-that.only | job soThatOnly | set overlay.clauseHinge
form hahom = so-result | job soResult | set overlay.clauseHinge
form henam / genam / wenam / thenam = as-of.ledger | job asOfLedger | set overlay.clauseHinge
form henar / genar / wenar / thenar = as-of.ledger | job asOfLedgerResume | set overlay.clauseHinge
form hunom / gunom / wunom / thunom = as-of.bookmark | job asOfBookmark | set overlay.clauseHinge
form hunor / gunor / wunor / thunor = as-of.bookmark | job asOfBookmarkResume | set overlay.clauseHinge
form citeabal = before | job sameRoleBefore | set overlay.clauseHinge
form citealal = after | job sameRoleAfter | set overlay.clauseHinge
form citeerol = while | job whileOnly | set overlay.clauseHinge
form gohevem / wohevem = UNPICKED | job unpicked | set overlay.unpicked
row word.ending.standInOpen | word | allowed
  slot: z|d|b {parser.STAND_IN_CONSTRUCTIONS} -rm
  reads: link | key ending:standInOpen
  accept: zazozon vezuyol balazun dorm vehohel.
  teach: zazozon vezuyol balazun dorm vehohel.
row standInClause | word | closed | rejects standInClause
  slot: x {parser.STAND_IN_CONSTRUCTIONS} -rl|rm
  decision: D-82
  advice: For clause *and*, use the clause join `xal` or `xan` (`zazozon vowurol xal zalazun vehohel.`).
  accept: zazozon vowurol xal zalazun vehohel.
  teach: zazozon vowurol xal zalazun vehohel.
  reject: xarl
row reserved.standInSeries | word | open | rejects standInSeries
  slot: z|d|b|g|h|w|th|x {parser.JOIN_SERIES} !{parser.STAND_IN_CONSTRUCTIONS} -rl|rm ; z|d|b|g|h|w|th {parser.JOIN_SERIES} !{parser.STAND_IN_CONSTRUCTIONS} -rth
  note: Two vowels name a kind of content only on `-rn` (`daorn` *a confirmation*). With `-rl`, `-rm` or `-rth` the word could stand in for content of that kind, or be the join word with a stand-in's ending; neither is guessable.
  advice: For *that …*, use a stand-in with one vowel (`darl`, `blarl`), and to point back, one in `-rth` (`darth`); to name the kind of content, a word in `-rn` (`daorn`); to close a list, the join word on its own ending (`dael`).
  also cites: stand-in-vowels.md#stand-in-back
  accept: zazozon vezuyol balazun dorl vehohel.
  teach: zazozon vezuyol balazun dorl vehohel.
  reject: blaerl
row standInHostUndo | partner | allowed | rejects standInHostUndo
  slot: {overlay.clauseHinge}
  partner: after b standIn root not bl [forbidden, adjacent, except root soThat|soThatOnly {overlay.clauseHinge} + b standIn root not bl, except root if {overlay.clauseHinge} + b standIn root not bl]
  accept: zazozon vowurol thovam blurl zalazun vezuvel.
  teach: zazozon vowurol thohem blurl zalazun vezuvel. ; zuwen vowurol thovam blurl zuwen vehohel.
  reject: zazozon vowurol thahum blurl zalazun vezuvel.
row overlay.unpicked.adjective | word | allowed
  slot: g {overlay.unpicked}
  reads: detail:unpicked | key overlay:unpicked:adjective | attaches to the word
  prefer: slot afterHost
  accept: zazozon vezuyol darm gohevem zalazun vehohel.
  teach: zazozon vezuyol darm gohevem zalazun vehohel. ; zazozon vezuyol glohevem darm zalazun vehohel.
row sentence.hUnitRule.standInMark | placement | allowed
  template: [word] host:h|th standIn:(b -rm) marker:(g {overlay.unpicked})
  accept: zazozon vowurol thohem blarm gohevem zalazun vehohel.
  teach: zazozon vowurol thohem blarm gohevem zalazun vehohel.
  reject: zazozon vowurol thahum blarl gohevem zalazun vehohel. (unpickedEnding)
row unpickedStandIn | predicate | allowed | rejects unpickedStandIn
  slot: {overlay.unpicked} ; z|d|b {parser.STAND_IN_CONSTRUCTIONS}
  predicate: enforceUnpicked (kept as code)
  accept: zazozon vezuyol darm gohevem zalazun vehohel.
  teach: zazozon vezuyol darm gohevem zalazun vehohel. ; zazozon vezuyol glohevem darm zalazun vehohel.
  reject: zazozon vezuyol wohevem darm zalazun vehohel.
-->

In English a dependent clause can report a statement (*that …*), a question (*whether …*), an instruction (*to …*), or something to avoid (*not to …*). Beginner used `darl` / `barl` for *that …* and `derl` for *whether …*. A stand-in's vowel says which of these kinds the next sentence is, with the same four vowels as the [act words](/speech-moves#speech-act-beginner) `yal`, `yol`, `yel` and `yul`: `a`{data-form=parser.JOIN_SERIES.and} a statement, `o`{data-form=parser.JOIN_SERIES.rankMore} an instruction, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} a question, `u`{data-form=parser.JOIN_SERIES.not} something to avoid. With `o`{data-form=parser.JOIN_SERIES.rankMore} and `u`{data-form=parser.JOIN_SERIES.not}, a dependent clause can report an instruction (*tells Alazun to sit*) or a warning (*tells Alazun not to sit*).

Unlike a `/y/` act word, a stand-in does not itself state, ask, or command: it only lets that kind of content fill a role in the outer sentence. The ending says how much the next sentence covers, read by its [ending traits](/knowing#ending-traits): pinned `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} says it is the whole content, and open `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} says it may be only the gist, or not the only thing. If you're not sure the next sentence is the whole content, use `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} ([when unsure](/knowing#when-unsure)). To leave even that unclaimed, mark the `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} stand-in with the unpicked marker. On an `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} stand-in it is an adjective, `gohevem` right after it or `glohevem` right before it, never `wohevem`:

> `zazozon vezuyol darm gohevem zalazun vehohel.`
>
> z-Azozon | v-tell | [d-that-clause.open | g-UNPICKED] | z-Alazun | v-sit
>
> "Azozon says Alazun sits; I'm not saying whether that is all of it."

`zazozon vezuyol glohevem darm zalazun vehohel.` says the same. A hinge's stand-in takes the marker too, but only as `gohevem`, since its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word comes right after the hinge. `zazozon vowurol thohem blarm gohevem zalazun vehohel.` means *Azozon walks if Alazun sits; I'm not saying whether that is the whole condition.* Beside any other word, or beside a stand-in on `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked}, `gohevem` has no reading.

<!-- table-source: parser.STAND_IN_CONSTRUCTIONS column=Stand-in complete -->
<!-- cheat-sheet: linking-clauses -->
| Stand-in | Content type | `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} pinned | `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} open |
|----------|--------------|------------------|----------------|
| `a`{data-form=parser.JOIN_SERIES.and} add | statement-like (compare `yal`) | `darl` *that …* | `darm` *that …* (gist) |
| `o`{data-form=parser.JOIN_SERIES.rankMore} rank | instruction-like (compare `yol`) | `dorl` *to …* | `dorm` *to …* (open) |
| `e`{data-form=parser.JOIN_SERIES.orExactlyOne} choice | question-like (compare `yel`) | `derl` *whether …* | `derm` *whether …* (open) |
| `u`{data-form=parser.JOIN_SERIES.not} not | avoidance-like (compare `yul`) | `durl` *that not / lest …* | `durm` *lest …* (open) |

The `a`{data-form=parser.JOIN_SERIES.and} and `e`{data-form=parser.JOIN_SERIES.orExactlyOne} rows are the two kinds you know from Beginner. Here is *tell* with each of them, and only the stand-in's vowel differs:

> `zazozon vezuyol balazun darl zalazun vehohel.`
>
> z-Azozon | v-tell | b-Alazun | d-that-clause | z-Alazun | v-sit
>
> "Azozon tells Alazun that Alazun sits."

> `zazozon vezuyol balazun derl zalazun vehohel.`
>
> z-Azozon | v-tell | b-Alazun | d-whether-clause | z-Alazun | v-sit
>
> "Azozon tells Alazun whether Alazun sits."

With `o`{data-form=parser.JOIN_SERIES.rankMore}, what Azozon tells Alazun is an instruction, and the dependent clause can be one word shorter:

> `zazozon vezuyol balazun dorl vehohel.`
>
> z-Azozon | v-tell | b-Alazun | d-to-clause | v-sit
>
> "Azozon tells Alazun to sit."

No `/z/` word follows `dorl` here. When a stand-in gives the person told an instruction, you may leave out the inner `/z/`, and the one who is to do it is then the one told, never the listener and never the outer `/z/`. In `dorl vehohel`, the sitter is Alazun. A stand-in gives the person told an instruction only when all three of these hold:

1. The stand-in is `dorl` / `dorm`, or `durl` / `durm` telling someone *not to*.
2. It fills the outer sentence's `/d/` role.
3. The outer sentence has one plain `/b/`, the person told.

The outer sentence stays a statement: you're reporting Azozon's instruction and giving none yourself.

In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`. Here the reason is that Alazun is seen, whoever sees:

> `zazozon vowurol thahum blarl dalazun vayebel.`
>
> z-Azozon | v-walk | [th-because | bl-that-clause] | d-Alazun | v-see
>
> "Azozon walks because Alazun is seen."

In the same way, `zazozon valom dorl vehohel.` says that Azozon wishes for sitting, whoever sits. Here the outer sentence has no plain `/b/`, so you write the sitter:

> `zazozon valom dorl zazozon vehohel.`
>
> z-Azozon | v-wish | d-to-clause | z-Azozon | v-sit
>
> "Azozon wishes to sit."

When the doer is someone other than the person told, write them too, using resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} if the name would repeat. Here Alazun is told, and Ahelan is the one who is to sit:

> `zazozon vezuyol balazun dorl zahelan vehohel.`
>
> z-Azozon | v-tell | b-Alazun | d-to-clause | z-Ahelan | v-sit
>
> "Azozon tells Alazun that Ahelan is to sit."

The ending is a separate choice from the vowel. In *Azozon tells Alazun to sit* above, `dorl` says that sitting is the whole instruction. With `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen}, sitting may be only the gist of it, or not the only thing Azozon said:

> `zazozon vezuyol balazun dorm vehohel.`
>
> z-Azozon | v-tell | b-Alazun | d-to-clause.open | v-sit
>
> "Azozon tells Alazun to sit, and maybe more."

`darm`, `derm` and `durm` do the same for a statement, a question, and something to avoid. To quote someone's exact words instead, use a [span](/spans).

English *lest* / *not to* (keep this from happening) uses vowel `u`{data-form=parser.JOIN_SERIES.not}: `durl`. As with `dorl`, you may leave out the inner `/z/` when you tell someone *not to*, and the one told is the one who is not to do it.

> `zazozon vezuyol balazun durl vehohel.`
>
> z-Azozon | v-tell | b-Alazun | d-lest-clause | v-sit
>
> "Azozon tells Alazun not to sit."

*Don't sit!* as the whole move is still a [prohibition](/speech-moves#speech-act-beginner) (`yul`), not this stand-in. With `yul` you're the one forbidding:

> `yul vehohel.`
>
> y-prohibition | v-sit
>
> "Don't sit."

After a [hinge](/dependents#hinges), the word that names a link such as *because*, the stand-in is `blarl` (or **`blarm`** for gist): *because* / *if* / *although* / *so that* all use it. There are two exceptions, both with **`blurl`**: `thovam blurl` (*so that … not*) and `thohem blurl` (*unless*).

When *so that* aims at keeping an outcome from happening, keep `thovam` and change the stand-in after it to `blurl`. Watch the stand-in's vowel in this pair:

> `zuwen vowurol thovam blarl zuwen vehohel.`
>
> z-speaker | v-walk | [th-so-that | bl-that-clause] | z-speaker | v-sit
>
> "I walk so as to sit."

> `zuwen vowurol thovam blurl zuwen vehohel.`
>
> z-speaker | v-walk | [th-so-that | bl-lest-clause] | z-speaker | v-sit
>
> "I walk so as not to sit."

English *unless* is *if … not*: keep the *if* hinge `thohem` and use `blurl` after it in the same way. The sentence after `blurl` is the condition that must not hold:

> `zazozon vowurol thohem blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-if | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walks if Alazun sleeps."

> `zazozon vowurol thohem blurl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-if | bl-lest-clause] | z-Alazun | v-sleep
>
> "Azozon walks unless Alazun sleeps."

The sentence after a stand-in runs to the end of the written sentence, so a [clause join](/joins#clause-joins) inside it stays in the dependent. *Whether Alazun walks or Ahelan runs* is `derl`, then both clauses with `xel` between them.

> `zazozon vayebel derl zalazun vowurol xel zahelan veruvol.`
>
> z-Azozon | v-see | d-whether-clause | [z-Alazun | v-walk | x-or-exactly-one | z-Ahelan | v-run]
>
> "Azozon sees whether Alazun walks or Ahelan runs."

To join another clause to the main sentence instead, end the sentence and start the next one with the join. An `e`{data-form=parser.JOIN_SERIES.orExactlyOne} join such as `xel` can't start a sentence, though. A set join doesn't care about order, so it reaches the main sentence by going first: put the other clause and its join before the main clause. Now Ahelan's running is no part of what Azozon sees:

> `zahelan veruvol xel zazozon vayebel derl zalazun vowurol.`
>
> [z-Ahelan | v-run | x-or-exactly-one | z-Azozon | v-see | d-whether-clause | z-Alazun | v-walk]
>
> "Ahelan runs, or Azozon sees whether Alazun walks."

A stand-in is not a join, so it never takes `/x/`: there is no `xarl` for *and that*. A stand-in fills a role in the main sentence, either the subject, the object, or the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a hinge. `/x/` marks no role, so the sentence after it would have no role to fill. To add a clause with *and*, use the clause join `xal` (or `xan` for *and then*):

> `zazozon vowurol xal zalazun vehohel.`
>
> [z-Azozon | v-walk | x-and | z-Alazun | v-sit]
>
> "Azozon walks, and Alazun sits."

A stand-in on `/z/`, `/d/` or `/b/` takes no `-x`{data-form=form.pluralMark.plural} either: it stands for what a sentence says, which is not a group, so `darlx` is not a word.

**Compare with:** three English phrases that look alike take different forms. The first reports a claim, the second reports an instruction, and the third gives a purpose, which takes a hinge:

| English | Ageben |
|---------|--------|
| *tells that Alazun sits* | `darl` |
| *tells Alazun to sit* | `dorl` |
| *so that Azozon sits* | `thovam blarl` |

### Pointing back (`-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}) {#stand-in-back}
<!-- Agent summary: `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} on a stand-in points back at content already said: nothing follows it, and the content is not said again (`zalazun vehohel. zazozon vezuyol darth.` = Alazun sits. Azozon says so). `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} hold a place for the next sentence instead. The vowel says the kind, and the word stands for the most recent content of that kind: `darth` the last statement (*so* / *that*), `derth` the last question, `dorth` the last instruction, `durth` the last *not* / *lest* content (*I hope not*). The content can be anything a sentence says: a verbless sentence, a denied event, several sentences chained with `/x/`. The word stands for all of it as it was said, the denial and the whole chain included. Resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} picks up one word ≠ `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} picks up what was said. Inside a quote: only within the quoted words, never what was said before the quote. Otherwise over everything said, by either speaker; a written `yal` or a *by the way* in between does not clear what was said before it. After a goodbye: never the goodbye or anything said before it. The goodbye sentence itself still points back. A greeting claims nothing → a hello is skipped; a bare name that answers a question is content. Nothing of its kind before it → the content you both already know, as resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with no earlier word (`zazozon vezuyol darth.` as a first sentence). One line: key = the vowel's kind of content, selector = the latest, window = the conversation since the last goodbye (a quote its own), fallback = the content you both know. Other role letters: `blarth` after a hinge (*because of that*) or after `hewem` (*like that*), `zarth` as the subject; a stand-in in those three endings fills a participant's place → only the letters that hold one, `/z/` `/d/` `/b/`, same reason as a pointer (pronouns.md#role-pointers); a verb holds none → no stand-in in `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} / `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} on `/v/` (`varl`, `varm`, `varth` are not words); `/y/` and `/x/` words fill no role → no stand-in on them either (`yarl`, `yarth`, `xarth` are not words). *Such* = whole-stem `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; *then* / *so* = a hinge + `blarth`. Order: `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} stand-in ends its sentence because its content follows (dependents.md#dependent-clauses); `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} sits anywhere since its content came before → a `blarth` pair may come first. A hinge orders where it is written; with `blarl` it comes last (its sentence follows) → an earlier whole-claim word covers it (`thagom zazozon vowurol thahum blarl zalazun vezuyol.` = the reason is part of the plan); with `blarth` it may sit at either end: first, it covers the words after it (`zalazun vezuyol. thahum blarth thagom zazozon vowurol.` = the reason is for the plan); last, an earlier whole-claim word covers it (`zalazun vezuyol. thagom zazozon vowurol thahum blarth.` = the reason is part of the plan). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stand-in-back | rows e8edebebf9b3 | prose 2c97b17e1adc | confirmed by agent 2026-12-27, prose changed
rows: 7 (src/grammar/dependents/stand-in-vowels.ts)
form a / e / o / u | set parser.STAND_IN_CONSTRUCTIONS
form ao / ua / uo / ae / ue / a / e / o / oe / u | set parser.JOIN_SERIES
row standInRole | word | closed | rejects standInRole
  slot: g {parser.STAND_IN_CONSTRUCTIONS} -rl|rm|rth|rn ; g root inOrder {parser.JOIN_SERIES} -rn ; g root everythingBut {parser.JOIN_SERIES} -rn ; g root rankLess {parser.JOIN_SERIES} -rn ; g root andOr {parser.JOIN_SERIES} -rn ; g root anythingBut {parser.JOIN_SERIES} -rn
  decision: D-32
  advice: For *such*, use whole-stem `-r`; for *like that*, `hewem blarth`.
  also cites: stand-in-vowels.md#stand-in
  accept: zazozon vowurol. zalazun vowurol hewem blarth.
  teach: zazozon vowurol. zalazun vowurol hewem blarth.
  reject: garl
row reserved.standInRole.hwth | word | open | rejects standInRole
  slot: h|w|th {parser.STAND_IN_CONSTRUCTIONS} -rl|rm|rth|rn ; h|w|th root inOrder {parser.JOIN_SERIES} -rn ; h|w|th root everythingBut {parser.JOIN_SERIES} -rn ; h|w|th root rankLess {parser.JOIN_SERIES} -rn ; h|w|th root andOr {parser.JOIN_SERIES} -rn ; h|w|th root anythingBut {parser.JOIN_SERIES} -rn
  note: Not guessable: a sentence filling an adverb slot could be its manner, its time, or its condition.
  advice: For *such*, use whole-stem `-r`; for *like that*, `hewem blarth`.
  also cites: stand-in-vowels.md#stand-in
  reject: harth
row reserved.standInRole.verb | word | open | rejects standInRole
  slot: v {parser.JOIN_SERIES} -rl|rm|rth
  note: Not guessable: a verb standing for a sentence could be *does so*, *says so* or *is so*.
  advice: For *does so*, say the verb again; for *says so*, a say verb with `darth` (`zazozon vezuyol darth.`).
  accept: zazozon vezuyol darth.
  teach: zazozon vezuyol darth.
  reject: varl
row reserved.standInRole.yx | word | closed | rejects standInRole
  slot: y {parser.JOIN_SERIES} -rl|rm|rth|rn ; x {parser.JOIN_SERIES} -rth|rn
  decision: D-82
  advice: To open a sentence, use the act word (`yal`) or the clause join (`xal`); to point back at what was said, a stand-in on `/z/` `/d/` `/b/` (`zazozon vezuyol darth.`).
  accept: yal zazozon vowurol.
  teach: zazozon vezuyol darth.
  reject: yarl
row word.reading.standInBack | word | allowed
  slot: z|d|b {parser.STAND_IN_CONSTRUCTIONS} -rth
  reads: link | key lexReading:standInBack
  solve: fn Translator.term
  exception to: stand-in-vowels.md#stand-in-back
  accept: zalazun vehohel. zazozon vezuyol darth.
  teach: zalazun vehohel. zazozon vezuyol darth. ; zazozon vowurol. zarth gunugem. ; zalazun vezuyol. zazozon vowurol thahum blarth. ; zazozon vezuyol darth. ; zalazun vezuyol. thahum blarth thagom zazozon vowurol.
row word.ending.standInBack | word | allowed
  slot: z|d|b {parser.STAND_IN_CONSTRUCTIONS} -rth
  reads: link | key ending:standInBack
  also cites: phonotactics.md#phonotactics
  exception to: sound.wordClose
  accept: zalazun vehohel. zazozon vezuyol darth.
  teach: zalazun vehohel. zazozon vezuyol darth.
row standInBack | word | allowed | each member of parser.STAND_IN_CONSTRUCTIONS
  slot: z|d|b {parser.STAND_IN_CONSTRUCTIONS} -rth
  reads: link | key lexReading:standInBack
  accept: zazozon vezuyol balazun d{member}rl zalazun vehohel. zalazun valom d{member}rth.
  teach: zalazun vehohel. zazozon vezuyol darth.
-->

English points back at something already said with *so* (*Azozon says so*) or *that* (*Alazun doubts that*). A stand-in on `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} holds a place for the sentence that comes next. To point back instead, end the stand-in in `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}. Nothing follows it, so the sentence ends as usual and the content is not said again.

Here is one report both ways. With `darl` the content comes after the stand-in, and with `darth` it has already been said:

> `zazozon vezuyol darl zalazun vehohel.`
>
> z-Azozon | v-tell | d-that-clause | z-Alazun | v-sit
>
> "Azozon says that Alazun sits."

> `zalazun vehohel. zazozon vezuyol darth.`
>
> z-Alazun | v-sit . z-Azozon | v-tell | d-that-same-claim
>
> "Alazun sits. Azozon says so."

The vowel still says what kind of content it is, and the word stands for the most recent content of that kind:

<!-- cheat-sheet: linking-clauses -->
| Stand-in | Points back to | English |
|----------|----------------|---------|
| **`darth`** | the last statement | *so* / *that* |
| **`derth`** | the last question | *that question* |
| **`dorth`** | the last instruction | *that (instruction)* |
| **`durth`** | the last *not* / *lest* content | *not* (*I hope not*) |

In the next example the content is the dependent clause after `durl`, and `durth` stands for it:

> `zazozon vezuyol balazun durl vehohel. zalazun valom durth.`
>
> z-Azozon | v-tell | b-Alazun | d-lest-clause | v-sit . z-Alazun | v-wish | d-that-same-prohibition
>
> "Azozon tells Alazun not to sit. Alazun wishes not to." (not to sit)

With `o`{data-form=parser.JOIN_SERIES.rankMore} in both stand-ins, the same two sentences are about an instruction:

> `zazozon vezuyol balazun dorl vehohel. zalazun valom dorth.`
>
> z-Azozon | v-tell | b-Alazun | d-to-clause | v-sit . z-Alazun | v-wish | d-that-same-instruction
>
> "Azozon tells Alazun to sit. Alazun wishes to." (to sit)

And `derth` stands for a question:

> `zazozon vayebel derl zalazun vowurol. zahelan vayebel derth.`
>
> z-Azozon | v-see | d-whether-clause | z-Alazun | v-walk . z-Ahelan | v-see | d-that-same-question
>
> "Azozon sees whether Alazun walks. Ahelan sees that." (whether Alazun walks)

The content can be anything a sentence says: a verbless sentence, a denied event, or several sentences chained with `/x/`. The word stands for all of it, as it was said. After `zalazun vehohel vul.`, the sentence `zazozon vezuyol darth.` means Azozon says that Alazun *doesn't* sit, and after a chain, it means Azozon says the whole chain. A [resume](/pronouns#resume-r), a word ending in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} that means the most recent word with the same stem, picks up one word, and `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} picks up what was said. Watch the object of *sees*. Here `dodozer` picks up the dog:

> `zodozel veruvol. zazozon dodozer vayebel.`
>
> z-dog | v-run . z-Azozon | d-←dog | v-see
>
> "A dog runs. Azozon sees the dog."

And here `darth` picks up the claim:

> `zodozel veruvol. zazozon vayebel darth.`
>
> z-dog | v-run . z-Azozon | v-see | d-that-same-claim
>
> "A dog runs. Azozon sees that." (that a dog runs)

Inside a [quote](/spans#writing), the content has to be within the quoted words: `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} there never stands for something said before the quote.

The content can come from anything said so far, by either speaker, so you can take up the other person's claim (*I know that*). A written statement word such as `yal`, or a [*by the way*](sentence-linkers.md#sentence-linkers) in between, does not clear what was said before it: `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} still stands for the latest content of its kind.

A [goodbye](/word-endings#greeting) ends the conversation: `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} after one never points to the goodbye or to anything said before it. In the goodbye sentence itself, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} still points back, so you can take up a claim as you leave. A greeting claims nothing, so a hello is passed over and `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} stands for the content before it. A bare name that answers a question is content, since it says who.

With nothing of its kind said before it, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} stands for content you both already know, the way [resume](/pronouns#resume-r) `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with no earlier word means the one you both know. As the first sentence of a conversation, this is Azozon saying something you both know about:

> `zazozon vezuyol darth.`
>
> z-Azozon | v-tell | d-that-same-claim
>
> "Azozon says so." (the claim you both know)

In short, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} looks for content of its vowel's kind, takes the latest, looks back as far as the last goodbye, and with nothing there means the content you both know.

The other role letters work as they do on a stand-in in `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen}. **`zarth`** is the content as the subject:

> `zazozon vowurol. zarth gunugem.`
>
> z-Azozon | v-walk . z-that-same-claim | g-fact
>
> "Azozon walks. That is a fact."

**`blarth`** goes after a hinge (*because of that*) or after [*like*](/relations#likeness) `hewem` (*like that*):

> `zalazun vezuyol. zazozon vowurol thahum blarth.`
>
> z-Alazun | v-tell . z-Azozon | v-walk | [th-because | bl-that-same-claim]
>
> "Alazun talks. Azozon walks because of that."

> `zazozon vowurol. zalazun vowurol hewem blarth.`
>
> z-Azozon | v-walk . z-Alazun | v-walk | [h-like | bl-that-same-claim]
>
> "Azozon walks. Alazun walks like that."

A stand-in in `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked}, `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} or `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} fills a participant's place, so it takes only the letters that [hold a participant](/pronouns#role-pointers) (`/z/`, `/d/`, `/b/`), for the same reason as a pointer. A verb holds no participant, so such a stand-in never takes `/v/`: `varl`, `varm` and `varth` are not words. `/y/` and `/x/` words fill no role in a sentence, so a stand-in never takes those letters either: `yarl`, `yarth` and `xarth` are not words. *Such* is [whole-stem `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/pronouns#resume-r), and *then* or *so* is a hinge plus `blarth`.

A stand-in in `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} or `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} [ends its sentence](/dependents#dependent-clauses) because its content comes next. A stand-in in `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} can sit anywhere, since its content came before, so a `blarth` pair may come first.

A hinge takes its place in the order where it is written ([which word covers which](/clause#which-covers-which)). A hinge with [`blarl`](/dependents#hinges) comes last, since its sentence follows, so a word about the whole claim before it covers the hinge. A hinge with `blarth` can sit at either end. Written first, it covers the words after it; written last, a word about the whole claim before it covers it, as with `blarl`. With PLAN, the order says whether the reason is part of the plan (put the hinge last) or the reason for it (put it first):

> `thagom zazozon vowurol thahum blarl zalazun vezuyol.`
>
> th-plan-itinerary | z-Azozon | v-walk | [th-because | bl-that-clause] | z-Alazun | v-tell
>
> "I plan for Azozon to walk because Alazun talks." (the reason is part of the plan)

> `zalazun vezuyol. thahum blarth thagom zazozon vowurol.`
>
> z-Alazun | v-tell . [th-because | bl-that-same-claim] | th-plan-itinerary | z-Azozon | v-walk
>
> "Alazun talks. Because of that, I plan for Azozon to walk." (the reason is for the plan)

> `zalazun vezuyol. thagom zazozon vowurol thahum blarth.`
>
> z-Alazun | v-tell . th-plan-itinerary | z-Azozon | v-walk | [th-because | bl-that-same-claim]
>
> "Alazun talks. I plan for Azozon to walk because of that." (the reason is part of the plan)

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a dance class

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *to-clause* | `dorl` | **o** ≈ rank: an instruction |
| *to-clause.open* | `dorm` | **o** ≈ rank: an instruction, and maybe more |
| *lest-clause* | `durl` | **u** ≈ undo: something to avoid |
| *that-same-claim* | `darth` | **-rth** points back at what was said |
| *wish* | `valom` | 🌠 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *dance* | `vudurol` |
| *sing* | `vozuyel` |
| *tell* | `vezuyol` |
| *see* | `vayebel` |
| *sit* | `vehohel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Ahelan tells Alazun to dance, and maybe more.*

::: details Show answer
`zahelan vezuyol balazun dorm vudurol.`

z-Ahelan | v-tell | b-Alazun | d-to-clause.open | v-dance
:::

**2.** *Azozon tells Ahelan not to sing.*

::: details Show answer
`zazozon vezuyol bahelan durl vozuyel.`

z-Azozon | v-tell | b-Ahelan | d-lest-clause | v-sing
:::

**3.** *Alazun dances unless Azozon sings.*

::: details Show answer
`zalazun vudurol thohem blurl zazozon vozuyel.`

z-Alazun | v-dance | [th-if | bl-lest-clause] | z-Azozon | v-sing
:::

**4.** *Ahelan wishes to sing.*

::: details Show answer
`zahelan valom dorl zahelan vozuyel.`

z-Ahelan | v-wish | d-to-clause | z-Ahelan | v-sing
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan vozuyel. zalazun vezuyol darth.`

::: details Show answer
z-Ahelan | v-sing . z-Alazun | v-tell | d-that-same-claim

*Ahelan sings. Alazun says so.*
:::

**2.** `zalazun vayebel derl zazozon vudurol xel zahelan vozuyel.`

::: details Show answer
z-Alazun | v-see | d-whether-clause | [z-Azozon | v-dance | x-or-exactly-one | z-Ahelan | v-sing]

*Alazun sees whether Azozon dances or Ahelan sings.*
:::

**3.** `zazozon vehohel thovam blurl zalazun vudurol.`

::: details Show answer
z-Azozon | v-sit | [th-so-that | bl-lest-clause] | z-Alazun | v-dance

*Azozon sits, and my aim is for Alazun not to dance.*
:::

**4.** `zazozon vezuyol balazun durl vudurol. zalazun valom durth.`

::: details Show answer
z-Azozon | v-tell | b-Alazun | d-lest-clause | v-dance . z-Alazun | v-wish | d-that-same-prohibition

*Azozon tells Alazun not to dance. Alazun wishes not to.*
:::

**5.** `zalazun vezuyol darm gohevem zahelan vudurol.`

::: details Show answer
z-Alazun | v-tell | [d-that-clause.open | g-UNPICKED] | z-Ahelan | v-dance

*Alazun says Ahelan dances; I'm not saying whether that is all of it.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon tells Alazun not to sing.* `zazozon vezuyol balazun durl vozuyel.` or `zazozon vezuyol balazun dorl vozuyel.`

::: details Show answer
`zazozon vezuyol balazun durl vozuyel.`

z-Azozon | v-tell | b-Alazun | d-lest-clause | v-sing

*Not to* is avoidance, vowel **`u`{data-form=parser.JOIN_SERIES.not}**; **`dorl`** tells Alazun *to* sing.
:::

**2.** *Ahelan tells Alazun to sit, and maybe more.* `zahelan vezuyol balazun dorm vehohel.` or `zahelan vezuyol balazun dorl vehohel.`

::: details Show answer
`zahelan vezuyol balazun dorm vehohel.`

z-Ahelan | v-tell | b-Alazun | d-to-clause.open | v-sit

**`-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen}** leaves the instruction open; **`dorl`** says sitting is the whole of it.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Alazun dances. Azozon says so.* <!-- lint: error -->`zalazun vudurol. zazozon vezuyol darl.`

::: details Show answer
`zalazun vudurol. zazozon vezuyol darth.`

z-Alazun | v-dance . z-Azozon | v-tell | d-that-same-claim

**`darl`** holds a slot for the **next** sentence; to point back at what was said, end the stand-in in **-rth**.
:::
