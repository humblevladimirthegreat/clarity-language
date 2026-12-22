---
band: advanced
checkpoint:
  path: 101
  status: exists
  setting: a records room
  introduces: >-
    Hosted *as-of* **`henam` / `hunom`**; `/h/` `/ɡ/` `/w/`; resume **-r**; date in `/b/`
  notes: Recycle RESIDUE, forecast, calendar `b_#…`. Not persist hooks
movedFrom:
  - from: /relations.html#advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (2): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #as-of: 4 construction homes, 5 rejections, 12 overlay rows, 4 interpreter classes, 8 discourse slot cells, 71 grammar row cites (src/grammar/)
- #stance-as-of: 4 overlay rows, 1 discourse slot cell, 23 grammar row cites (src/grammar/)
- #advanced-what-changes: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- as-of.md
-->

# Whose now {#whose-now}

English *as of Friday* and *I was sure then* measure a sentence from a moment other than the one you speak in, and this page calls that moment the sentence's *whose-now*. The first section moves it for the event with an *as-of* word followed by the moment in `/b/`, so you can say what was still left over, what used to hold, or what was planned as of that moment. The second moves it the same way for your stance, so you can say what you thought or felt then without claiming you think it now.

### As-of (whose now) {#as-of}
<a id="as-of-ledger"></a>
<a id="as-of-bookmark"></a>
<!-- Agent summary: whose-now = the "now" a clause is measured from; default speech-now. As-of pair = as-of word + the snapshot in `/b/` right after it. `henam` = snapshot claimed as real (a dated entry); `hunom` = placeholder you don't claim (English *would*, *if he had*): `zazozon henam bl_#22,7 vehohel al blohahal.` vs `zazozon hunom bl_#22,7 vehohel al blohahal.` A date that has come or an event already said to have happened = `henam`; a moment that didn't happen or may never come = `hunom`; unsure whether to claim the moment = `hunom` (unclaimed, not unreal). The pair covers its own clause; resume in a later clause = same word with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, no `/b/` (`henar`, `hunor`), the displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} of knowing#ending-traits (the snapshot was said earlier): `zalazun haram henam bl_#22,7 vudurul. xazozon haram henar vowurol.` A resume takes the latest pair of its letter (`henam` or `hunom`), in any earlier sentence, by either speaker, until a new pair of that letter or a goodbye; it goes on every clause it covers, and a clause with none is at speech-now (`zalazun haram henam bl_#22,7 vudurul. zazozon vowurol. zahelan haram henar vehohel.`). A resume with no earlier pair of its letter = not a sentence (say `henam` + `/b/` first). A new pair with its own `/b/` replaces whose-now. At most one pair per clause, noun or adjective (a second as-of word on one noun, pair or resume = not a sentence). Role letter = what the snapshot applies to: `/h/` the clause; `/ɡ/` one noun (`genam`, `gunom`; resume `genar`, `gunor`); `/w/` the `/ɡ/` adjective right after the pair (`wenam`, `wunom`; resume `wenar`, `wunor`). A clause snapshot and an adjective snapshot may co-occur; a noun or adjective snapshot does not reach the verb. Snapshot = clock time or date, event noun (`bludurul`), `blarl` + the next sentence (pair goes last: `zalazun haram vudurul henam blarl zalazun vezuyol.`), or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} back to a time already said (`=` on a date). Never an offset from speech-now, on `/h/`, `/ɡ/` or `/w/` (not a sentence). A bare person as the snapshot parses but is odd: a person is not a moment (`zazozon henam blalazun vehohel.` leaves open which moment; a person after `hanem` = proxy). A separate `h_#22,7` beside the pair repeats the date (`zazozon henam bl_#22,7 h_#22,7 vehohel.`); a bare `h_#…` with no pair dates the event. A clock time, *before* or *after* may sit beside the pair. Counted from whose-now: forecast `blral`, signed offset, RESIDUE, FORMER, a bare verb (`zalazun thebam blazurom grugel henam bl_#22,7 vudurul.` = three days before 22 July; `zazozon hual vozuyel helam henam bl_#22,7.` = the pattern was over by 22 July). The pair right before `hual` is not one of the restrictor's occasions: it keeps whose-now, as after the verb. Still from speech-now: MAY, CAUSE, every other stance, and channel words (apart from LIVE at the snapshot). ≠ `halam`, `el` (place the event); ≠ `thohem` (condition judged at speech-now); ≠ NOTIONAL (pretend); scope islands don't stretch a pair past its own clause. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #as-of | rows 14e5ea1aed1e | prose eded26cf5945 | confirmed by agent 2026-12-22, prose unchanged
rows: 25 (src/grammar/relations/as-of.ts)
form henam / genam / wenam / thenam = as-of.ledger | job asOfLedger | set overlay.clauseHinge
form henar / genar / wenar / thenar = as-of.ledger | job asOfLedgerResume | set overlay.clauseHinge
form hunom / gunom / wunom / thunom = as-of.bookmark | job asOfBookmark | set overlay.clauseHinge
form hunor / gunor / wunor / thunor = as-of.bookmark | job asOfBookmarkResume | set overlay.clauseHinge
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
form herom / gerom = while | job while | set overlay.clauseHinge
form herol / gerol = while.only | job whileOnly | set overlay.clauseHinge
form harum / garum = until | job until | set overlay.clauseHinge
form huvahum / guvahum = by | job by | set overlay.clauseHinge
form habam / gabam = before | job before | set overlay.clauseHinge
form halam / galam = after | job after | set overlay.clauseHinge
form thovam / govam = so-that | job soThat | set overlay.clauseHinge
form thoval / goval = so-that.only | job soThatOnly | set overlay.clauseHinge
form hahom = so-result | job soResult | set overlay.clauseHinge
row sentence.asOfWPair.W | placement | allowed
  template: [clause] asOf:(w {overlay.clauseHinge}) snapshot:b?
  reads: detail:time | key slot:asOf
  prefer: slot beforeHost
  also cites: as-of.md#as-of
  accept: zalazun wenam b_#22,7 gamahum vudurul.
  teach: zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum.
row sentence.asOfWPair.B | placement | allowed
  template: [clause] snapshot:b
  reads: detail:time | key slot:asOf
  accept: zalazun wenam b_#22,7 gamahum vudurul.
  teach: zazozon zalazun zol wenam b_#22,7 gamahum.
row sentence.gPackage.asOfWPair | placement | allowed
  template: [clause] pair:(w {overlay.clauseHinge}) snapshot:b? adjective:g
  reads: detail:time | key slot:asOf
  also cites: as-of.md#as-of
  accept: zalazun wenam b_#22,7 gamahum vudurul.
  teach: zazozon zalazun zol wenam b_#22,7 gamahum.
row overlay.asOfLedger.adverb | word | allowed
  slot: h root asOfLedger {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.ledger
  also cites: as-of.md#as-of, as-of.md#as-of, as-of.md#as-of, as-of.md#as-of, as-of.md#as-of, as-of.md#as-of, as-of.md#as-of
  accept: zazozon henam bl_#22,7 vehohel al blohahal.
  teach: zazozon henam bl_#22,7 vehohel al blohahal. ; zazozon henam blalazun vehohel. ; zazozon henam bl_#22,7 h_#22,7 vehohel.
row overlay.asOfLedger.adjective | word | allowed
  slot: g root asOfLedger {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.ledger
  prefer: slot afterHost
  also cites: as-of.md#as-of, as-of.md#as-of
  accept: zalazun dohahal genam bl_#22,7 vudurul.
  teach: zazozon dohahal genam bl_#22,7 vayebel.
row overlay.asOfLedger.nextDescriber | word | allowed
  slot: w root asOfLedger {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.ledger
  also cites: as-of.md#as-of
  accept: zalazun wenam b_#22,7 gamahum vudurul.
  teach: zazozon zalazun zol wenam b_#22,7 gamahum.
row overlay.asOfLedger.stance | word | allowed
  slot: th root asOfLedger {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.ledger
  also cites: as-of.md#stance-as-of, as-of.md#stance-as-of, as-of.md#stance-as-of, as-of.md#as-of, as-of.md#stance-as-of, as-of.md#stance-as-of, as-of.md#stance-as-of, as-of.md#stance-as-of
  accept: zalazun thenam bl_#22,7 thomam vudurul.
  teach: zalazun thenam bl_#22,7 thomam vudurul. ; zalazun thevum thenam bl_#22,7 thomam vudurul.
row overlay.asOfLedgerResume.adverb | word | allowed
  slot: h root asOfLedgerResume {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.ledger
  accept: zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.
  teach: zalazun haram henam bl_#22,7 vudurul. xazozon haram henar vowurol.
row overlay.asOfLedgerResume.adjective | word | allowed
  slot: g root asOfLedgerResume {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.ledger
  also cites: as-of.md#as-of
  accept: zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel.
  teach: zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel.
row overlay.asOfLedgerResume.nextDescriber | word | allowed
  slot: w root asOfLedgerResume {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.ledger
  also cites: as-of.md#as-of
  accept: zalazun dohahal wenam b_#22,7 gamahum vayebel. xazozon dohahal wenar gamahum vayebel.
  teach: zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum.
row overlay.asOfLedgerResume.stance | word | allowed
  slot: th root asOfLedgerResume {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.ledger
  also cites: as-of.md#stance-as-of
  accept: zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol.
  teach: zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol.
row overlay.asOfBookmark.adverb | word | allowed
  slot: h root asOfBookmark {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.bookmark
  also cites: as-of.md#as-of, as-of.md#as-of
  accept: zazozon hunom bl_#22,7 vehohel al blohahal.
  teach: zazozon hunom bl_#22,7 vehohel al blohahal.
row overlay.asOfBookmark.adjective | word | allowed
  slot: g root asOfBookmark {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.bookmark
  also cites: as-of.md#as-of
  accept: zalazun dohahal gunom bl_#22,7 vudurul.
  teach: zazozon dohahal gunom bl_#23,7 vayebel.
row overlay.asOfBookmark.nextDescriber | word | allowed
  slot: w root asOfBookmark {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.bookmark
  also cites: as-of.md#as-of
  accept: zalazun wunom b_#22,7 gamahum vudurul.
  teach: zazozon zalazun zol wunom b_#23,7 gamahum.
row overlay.asOfBookmark.stance | word | allowed
  slot: th root asOfBookmark {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.bookmark
  also cites: as-of.md#stance-as-of, as-of.md#stance-as-of, as-of.md#stance-as-of
  accept: zalazun thunom bl_#22,7 thomam vudurul.
  teach: zalazun thunom bl_#22,7 thomam vudurul.
row overlay.asOfBookmarkResume.adverb | word | allowed
  slot: h root asOfBookmarkResume {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.bookmark
  accept: zalazun hunom bl_#22,7 vudurul. xazozon hunor vowurol.
  teach: zalazun thubom blral hunom bl_#23,7 vowurol. xazozon thubom blral hunor vehohel.
row overlay.asOfBookmarkResume.adjective | word | allowed
  slot: g root asOfBookmarkResume {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.bookmark
  also cites: as-of.md#as-of
  accept: zazozon dohahal gunom bl_#23,7 vayebel. xalazun dohahal gunor vayebel.
  teach: zazozon dohahal gunom bl_#23,7 vayebel. xalazun dohahal gunor vayebel.
row overlay.asOfBookmarkResume.nextDescriber | word | allowed
  slot: w root asOfBookmarkResume {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.bookmark
  also cites: as-of.md#as-of
  accept: zalazun dohahal wunom b_#22,7 gamahum vayebel. xazozon dohahal wunor gamahum vayebel.
  teach: zazozon zalazun zol wunom b_#23,7 gamahum. xalazun wunor gamahum.
row overlay.asOfBookmarkResume.stance | word | allowed
  slot: th root asOfBookmarkResume {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:as-of.bookmark
  also cites: as-of.md#stance-as-of
  accept: zalazun thunom bl_#23,7 thomam vudurul. xazozon thunor thomam vowurol.
  teach: zalazun thunom bl_#23,7 thomam vudurul. xazozon thunor thomam vowurol.
row asOfIntroduceBound | partner | allowed | rejects asOfIntroduceBound
  slot: h|g|w|th root asOfLedger|asOfBookmark {overlay.clauseHinge}
  partner: after * [required, adjacent]
  also cites: as-of.md#as-of, as-of.md#as-of
  accept: zazozon henam bl_#22,7 vehohel al blohahal.
  teach: zazozon henam bl_#22,7 vehohel al blohahal. ; zaral haram henam bludurul vuzuvem. ; zalazun haram vudurul henam blarl zalazun vezuyol. ; zalazun vowurol el bl_#22,7. xalazun haram henam bl=_#22,7 vudurul.
  reject: zazozon henam vehohel al blohahal. (asOfIntroduceBound)
row asOfResumeBound | partner | allowed | rejects asOfResumeBound
  slot: h|g|w|th root asOfLedgerResume|asOfBookmarkResume {overlay.clauseHinge}
  partner: after * [forbidden, adjacent]
  also cites: as-of.md#as-of, as-of.md#stance-as-of, as-of.md#as-of, as-of.md#stance-as-of
  accept: zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.
  teach: zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol. ; zalazun haram henam bl_#22,7 vudurul. xazozon haram henar vowurol.
  reject: zazozon henar bl_#22,7 vowurol. (asOfResumeBound)
row asOfResumeUnbound | predicate | allowed | rejects asOfResumeUnbound
  bind: asOf unbound
  also cites: as-of.md#as-of, as-of.md#as-of, as-of.md#as-of
  accept: zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.
  teach: zalazun haram henam bl_#22,7 vudurul. zazozon vowurol. zahelan haram henar vehohel.
  reject: zazozon henar vowurol.
row resolve.asOf.bound | binding | allowed
  slot: h|g|w|th root asOfLedgerResume|asOfBookmarkResume {overlay.clauseHinge}
  depends on: antecedent
  reads: link | key anaphor:asOf
  also cites: as-of.md#as-of, as-of.md#as-of
  accept: zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.
  teach: zalazun haram henam bl_#22,7 vudurul. xazozon haram henar vowurol.
row asOfPerHost | predicate | allowed | rejects asOfPerHost
  slot: h|th {overlay.clauseHinge} ; g root asOfLedger|asOfLedgerResume|asOfBookmark|asOfBookmarkResume {overlay.clauseHinge}
  predicate: enforceUnitList (kept as code)
  also cites: as-of.md#stance-as-of, as-of.md#as-of, as-of.md#as-of, as-of.md#as-of, as-of.md#stance-as-of
  accept: zalazun thenam bl_#22,7 thomam henam bl_#22,7 vudurul.
  teach: zalazun thenam bl_#22,7 thomam henam bl_#22,7 vudurul.
  reject: zalazun dohahal genam bl_#22,7 gunom bl_#23,7 vudurul. (asOfPerHost)
row asOfOffset | partner | allowed | rejects asOfOffset
  slot: h|g|w root ena|uno -m|r
  partner: after family number body(sign +|-) [forbidden, adjacent, or amount family number body(sign +|-)]
  also cites: as-of.md#stance-as-of, as-of.md#as-of, as-of.md#stance-as-of
  accept: zalazun thenam blazurom grugel thomam vudurul.
  teach: zalazun thenam blrul thomam vudurul. ; zazozon henam bl_#22,7 vehohel al blohahal. ; zazozon zalazun zol wenam b_#22,7 gamahum.
  reject: zalazun henam blazurom grugel vudurul. (asOfOffset)
-->

English *as of Friday*, *would*, *was going to*, and *if he had* mix two times: when the event happens, and which “now” the rest of the sentence is measured from (what is still left over, what used to be the pattern, what is planned, what is forecast). Call that second one **whose-now**.

With no extra marking, whose-now is **speech-now**, the moment you are speaking. To move it, write an *as-of* word and put the moment, called the **snapshot**, in `/b/` immediately after it. The two together are the *as-of* pair.

There are two *as-of* words, and you choose between them by whether you claim the snapshot. Use **`henam`** when you claim that moment as real, a dated entry in the record. (cue: same root as `enal` *ledger*: a ledger holds the dated line) Use **`hunom`** when the moment is only a placeholder you are not claiming. (cue: same root as `unol` *bookmark*: a bookmark holds the place without stamping) Here is one sentence with each word. English often needs *would* for the `hunom` one:

> `zazozon henam bl_#22,7 vehohel al blohahal.`
>
> z-Azozon | [h-as-of.ledger | bl-_#22,7] | v-sit | [in | bl-house]
>
> "As of 22 July, Azozon is sitting in a house."

> `zazozon hunom bl_#22,7 vehohel al blohahal.`
>
> z-Azozon | [h-as-of.bookmark | bl-_#22,7] | v-sit | [in | bl-house]
>
> "Taking 22 July as now, Azozon would be sitting in a house."

With nothing else marked, the sitting happens at that now.

A date that has come, or an event you have already said happened, takes `henam`. A moment that didn't happen, or may never come, takes `hunom`. When you aren't sure whether to claim the moment, use `hunom`: it leaves the moment unclaimed and doesn't say it is unreal.

Other words in the clause are measured from whose-now too. [RESIDUE](/residue-and-former#residue), written `haram`, says the outcome of an event is still in effect now. On its own, that now is speech-now: `zalazun haram vudurul.` is *Alazun has left and is still gone*. Add the pair, and *still* is measured from the snapshot:

> `zalazun haram henam bl_#22,7 vudurul.`
>
> z-Alazun | h-RESIDUE | [h-as-of.ledger | bl-_#22,7] | v-departure
>
> "As of 22 July, Alazun had left and was still gone."

The pair covers only its own clause. To keep the same whose-now in a later clause, repeat the same word with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and no `/b/` (`henar` / `hunor`). This is the displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} of a word that refers ([ending traits](/knowing#ending-traits)): the snapshot isn't in this word but was said earlier, so you don't restate the date when the next sentence is measured from the same moment.

> `zalazun haram henam bl_#22,7 vudurul. xazozon haram henar vowurol.`
>
> z-Alazun | h-RESIDUE | [h-as-of.ledger | bl-_#22,7] | v-departure . x-Azozon | h-RESIDUE | h-←as-of.ledger | v-walk
>
> "As of 22 July, Alazun had left and was still gone. As of that same day, Azozon's walk still counted too."

> `zalazun thubom blral hunom bl_#23,7 vowurol. xazozon thubom blral hunor vehohel.`
>
> z-Alazun | [th-PATTERN | bl-later] | [h-as-of.bookmark | bl-_#23,7] | v-walk . x-Azozon | [th-PATTERN | bl-later] | h-←as-of.bookmark | v-sit
>
> "Taking 23 July as now, Alazun would walk, going by the pattern. From that same now, Azozon would sit."

A resume takes the latest pair of its letter, `henam` or `hunom`, in any earlier sentence, by either speaker, until a new pair of that letter replaces it or a goodbye ends the conversation. Its own word says whether you claim the snapshot. It goes on every clause it covers, so a clause without one is measured from speech-now. Here the middle sentence has no resume, and the third takes the 22 July now again:

> `zalazun haram henam bl_#22,7 vudurul. zazozon vowurol. zahelan haram henar vehohel.`
>
> z-Alazun | h-RESIDUE | [h-as-of.ledger | bl-_#22,7] | v-departure . z-Azozon | v-walk . z-Ahelan | h-RESIDUE | h-←as-of.ledger | v-sit
>
> "As of 22 July, Alazun had left and was still gone. Azozon walks. As of that same day, Ahelan had sat down and was still seated."

A resume with no earlier pair of its letter is not a sentence, because it has no snapshot of its own: say the pair first, `henam` and a `/b/`.

A new pair with its own `/b/` replaces whose-now, whether it repeats the word or switches between `henam` and `hunom`. In the next example the second sentence's own pair replaces the 22 July now:

> `zalazun haram henam bl_#22,7 vudurul. xazozon thubom blral hunom bl_#23,7 vowurol.`
>
> z-Alazun | h-RESIDUE | [h-as-of.ledger | bl-_#22,7] | v-departure . x-Azozon | [th-PATTERN | bl-later] | [h-as-of.bookmark | bl-_#23,7] | v-walk
>
> "As of 22 July, Alazun had left and was still gone. Taking 23 July as now, Azozon would walk, going by the pattern."

A clause (or a noun or adjective, below) takes at most one *as-of* pair.

The role letter says what the snapshot applies to: `/h/` the whole clause, `/ɡ/` one noun (`genam`, *as of* said of the noun before it), and `/w/` the `/ɡ/` adjective immediately after the pair (`wenam b_#22,7 gamahum`). These are separate, so one clause may carry a clause snapshot and an adjective snapshot at once.

Compare a clause snapshot with a noun snapshot. In the first sentence the pair is on `/h/`, so the seeing happens at that now. In the second the pair is on `/ɡ/` after `dohahal`, and it applies to the house alone:

> `zazozon henam bl_#22,7 dohahal vayebel.`
>
> z-Azozon | [h-as-of.ledger | bl-_#22,7] | d-house | v-see
>
> "As of 22 July, Azozon sees the house."

> `zazozon dohahal genam bl_#22,7 vayebel.`
>
> z-Azozon | [d-house | [g-as-of.ledger | bl-_#22,7]] | v-see
>
> "Azozon sees the house as of 22 July."

A noun or adjective snapshot does not reach the verb, so the seeing in the second sentence still counts from speech-now. If the verb should also count from that now, the clause needs its own `/h/` *as-of* (or a resume).

`gunom` is the placeholder on a noun:

> `zazozon dohahal gunom bl_#23,7 vayebel.`
>
> z-Azozon | [d-house | [g-as-of.bookmark | bl-_#23,7]] | v-see
>
> "Azozon sees the house as it would be on 23 July."

On an adjective, the pair comes first and the adjective follows it. In the next two sentences the snapshot covers only *challenging*:

> `zazozon zalazun zol wenam b_#22,7 gamahum.`
>
> [z-Azozon | z-Alazun | z-rank/more | [[w-as-of.ledger | b-_#22,7] | g-challenge]]
>
> "As of 22 July, Azozon is more challenging than Alazun."

> `zazozon zalazun zol wunom b_#23,7 gamahum.`
>
> [z-Azozon | z-Alazun | z-rank/more | [[w-as-of.bookmark | b-_#23,7] | g-challenge]]
>
> "Taking 23 July as now, Azozon would be more challenging than Alazun."

A noun or adjective snapshot resumes the same way as the clause one. In a later clause, `genar` / `gunor` on a noun and `wenar` / `wunor` before an adjective take the snapshot of the latest pair of their letter: the same word with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and no `/b/`.

> `zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel.`
>
> z-Azozon | [d-house | [g-as-of.ledger | bl-_#22,7]] | v-see . x-Alazun | [d-house | g-←as-of.ledger] | v-see
>
> "Azozon sees the house as of 22 July. Alazun sees it as of that same day too."

> `zazozon dohahal gunom bl_#23,7 vayebel. xalazun dohahal gunor vayebel.`
>
> z-Azozon | [d-house | [g-as-of.bookmark | bl-_#23,7]] | v-see . x-Alazun | [d-house | g-←as-of.bookmark] | v-see
>
> "Azozon sees the house as it would be on 23 July. Alazun sees it as it would be then too."

> `zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum.`
>
> [z-Azozon | z-Alazun | z-rank/more | [[w-as-of.ledger | b-_#22,7] | g-challenge]] . x-Alazun | [w-←as-of.ledger | g-challenge]
>
> "As of 22 July, Azozon is more challenging than Alazun. As of that same day, Alazun is challenging too."

> `zazozon zalazun zol wunom b_#23,7 gamahum. xalazun wunor gamahum.`
>
> [z-Azozon | z-Alazun | z-rank/more | [[w-as-of.bookmark | b-_#23,7] | g-challenge]] . x-Alazun | [w-←as-of.bookmark | g-challenge]
>
> "Taking 23 July as now, Azozon would be more challenging than Alazun. From that same now, Alazun would be challenging too."

The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after the pair can be:

- a clock time or date digit string
- an event noun
- `blarl`, with the next sentence as whose-now (the pair then goes last)
- extra-noun `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, which points back to a time already said (on a date, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is written `=`: `bl=_#22,7` is *that 22 July again*; see the example below where Alazun walks on 22 July)

Every example so far has a date as its snapshot. Here are the other three kinds, in the order of the list. With an event noun, the event is the now:

> `zaral haram henam bludurul vuzuvem.`
>
> z-money | h-RESIDUE | [h-as-of.ledger | bl-departure] | v-exist
>
> "As of the departure, the money still stood."

With `blarl`, the pair goes last and the sentence after it is the snapshot:

> `zalazun haram vudurul henam blarl zalazun vezuyol.`
>
> z-Alazun | h-RESIDUE | v-departure | [h-as-of.ledger | bl-that-clause] | z-Alazun | v-tell
>
> "As of when Alazun spoke, Alazun had left and was still gone."

The speaking only sets the now. RESIDUE still applies to the departure.

When the date was said a moment ago, `=` points back to it:

> `zalazun vowurol el bl_#22,7. xalazun haram henam bl=_#22,7 vudurul.`
>
> z-Alazun | v-walk | [at | bl-_#22,7] . x-Alazun | h-RESIDUE | [h-as-of.ledger | bl-←_#22,7] | v-departure
>
> "Alazun walked on 22 July. As of that day, Alazun had left and was still gone."

The snapshot is never an offset from speech-now such as *three hours ago*: that would date the event without saying how you know the date. A bare person as the snapshot is odd, because a person is not a moment: `zazozon henam blalazun vehohel.` leaves open which moment of Alazun's is meant. A person after `hanem` is [proxy](/relations#proxy), the person someone acts on behalf of. To mean *as of when Alazun told it*, use `blarl` and a sentence, as in the example above: `henam blarl zalazun vezuyol`.

The *as-of* word already carries the date, so a separate `h_#22,7` beside the pair repeats it: `zazozon henam bl_#22,7 h_#22,7 vehohel.` says 22 July twice, once as whose-now and once as the day of the sitting. A bare `h_#…` with no pair dates the event itself ([time](/digit-strings#time)) and leaves whose-now at speech-now: `zazozon h_#22,7 vehohel al blohahal.` is *On 22 July Azozon sits in a house*.

Because whose-now and the time of the event are two separate times, a clock time, *before*, or *after* may sit beside an *as-of* pair:

> `zazozon henam bl_#22,7 habam bludurul vehohel al blohahal.`
>
> z-Azozon | [h-as-of.ledger | bl-_#22,7] | [h-before | bl-departure] | v-sit | [in | bl-house]
>
> "As of 22 July, Azozon is sitting in a house before the departure."

*Before the departure* places the sitting itself, and *as of 22 July* only sets the now the clause is measured from.

Once whose-now is set, these count from it:

- A [forecast](/evidentiality#forecast) offset (`blral`) counts forward *from* that now.
- A [signed offset](/dated-channel#counting-from-now) counts *from* that now, not from the moment you speak.
- [RESIDUE](/residue-and-former#residue) is what is still left over *at* that now.
- [FORMER](/residue-and-former#former-climate) means the pattern no longer held *at* that now.
- A bare verb happens *at* that now.

Here are a signed offset and FORMER, each counted from 22 July:

> `zalazun thebam blazurom grugel henam bl_#22,7 vudurul.`
>
> z-Alazun | [th-REPORTED | [bl-day | g-minus-three]] | [h-as-of.ledger | bl-_#22,7] | v-departure
>
> "I hear that, as of 22 July, Alazun had left three days before." (the three days count back from 22 July, not from today)

> `zazozon hual vozuyel helam henam bl_#22,7.`
>
> z-Azozon | h-always | v-sing | h-FORMER | [h-as-of.ledger | bl-_#22,7]
>
> "As of 22 July, Azozon's always singing was already in the past."

The pair may also come right before `hual`. It is not one of the occasions `hual` lists, because those are occasion words, so it still sets whose-now there, just as [FORMER](/residue-and-former#former-climate) keeps its own reading before `hual`.

[MAY](/knowing#may), [CAUSE](/cause#mechanism), and every other stance still count from speech-now. Channel words, apart from LIVE at the snapshot, still say how *you* know at speech-now.

**Compare with:** [*after*](/dependents#time-hinges) `halam` and extra-noun `el` *at* place the event in time or next to a landmark, and neither sets whose-now. [Causal *if*](/causation#if) `thohem` is a condition judged at speech-now, and English *if he had* is `hunom`. [NOTIONAL](/notional#notional) is pretend, not a placeholder now. [Scope islands](/scope-islands#scope-islands) limit how far a join reaches, and they don't stretch an *as-of* pair past its own clause. On the next clause, repeat the channel word, resume the *as-of*, or both.

<!-- table-source: overlay@as-of.md#as-of column=Ageben complete -->
<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`henam` / `genam` / `wenam`** | asserted whose-now | *as of* (dated ledger) | `enal` *ledger* | 📒: a dated line in the books |
| **`hunom` / `gunom` / `wunom`** | unasserted whose-now | *as of* (placeholder now) | `unol` *bookmark* | 🔖: hold the place without stamping |
| **`henar` / `genar` / `wenar`, `hunor` / `gunor` / `wunor`** | resume that whose-now | *same books* | same | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} restates the stem; no `/b/` |

### Stance as-of {#stance-as-of}
<!-- Agent summary: a bare stance = yours at speech-now. Stance as-of = the as-of pair on `/th/`: `thenam` (a real now) or `thunom` (a now you don't claim, *I'd think*) + the snapshot in `/b/`. Every stance word in the clause (MAY, WANT, CAUSE, sakes, feelings) then counts from that now, with no claim about what you think now: `zalazun thenam bl_#22,7 thomam vudurul.` vs `zalazun thomam vudurul.` PLAN is planned from that now; DECISION is held at it (`zuwen thenam bl_#22,7 thagom vudurul.` = I was going to leave; `zuwen thenam bl_#22,7 thogem vudurul.` = I had decided to leave). The `/th/` pair dates only the stances and the `/h/` pair sets the event's now; a clause may carry one of each: `zalazun thenam bl_#22,7 thomam henam bl_#22,7 vudurul.` The pair on `/h/` alone leaves the doubt at speech-now (`zalazun henam bl_#22,7 thomam vudurul.` = as of 22 July, Alazun may be leaving). `thenam` = a stance you held vs `thunom` = one you would hold: `zalazun thunom bl_#22,7 thomam vudurul.` Resume = `thenar`, `thunor`, no `/b/`, in a later clause: the latest `/th/` pair, as on `/h/`. Unlike the `/h/` pair, its `/b/` may be a signed offset from speech-now; digitless `blrul` = back then, no amount claimed. A channel word = how you know at speech-now, even under the `/th/` pair. With a holder, `thenam` dates the holder's stance. *I remember feeling it* = `thevum` + `thenam` (`zalazun thevum thenam bl_#22,7 thomam vudurul.` = I remember thinking, on 22 July, that Alazun might leave). -->

English *I was sure then*, *back then it stung*, and *I'd be relieved* date the stance itself, not the event. A bare stance is yours at speech-now: `thomam` is how unsure you are as you speak, and a sake or feeling word is likewise your stance at that moment. To date it, put the same *as-of* pair on `/th/`: **`thenam`** for a real now, **`thunom`** for a now you are not claiming, then the snapshot in `/b/`. Every stance word in the clause, including MAY, WANT, CAUSE, sakes, and feelings, then counts from that now, so you can say what you thought then without a claim about what you think now.

Here is one guess with the pair and without it:

> `zalazun thenam bl_#22,7 thomam vudurul.`
>
> z-Alazun | [th-as-of.ledger | bl-_#22,7] | th-MAY | v-departure
>
> "On 22 July, I thought Alazun might leave." (no claim about what I think now)

> `zalazun thomam vudurul.`
>
> z-Alazun | th-MAY | v-departure
>
> "Alazun might leave."

A [PLAN](/intention#plan-predict) is then planned *from* that now, and a [DECISION](/want-and-decide#decision) is held *at* it.

> `zuwen thenam bl_#22,7 thagom vudurul.`
>
> z-speaker | [th-as-of.ledger | bl-_#22,7] | th-plan-itinerary | v-departure
>
> "As of 22 July, I was going to leave." (no claim about what I plan now)

> `zuwen thenam bl_#22,7 thogem vudurul.`
>
> z-speaker | [th-as-of.ledger | bl-_#22,7] | th-DECISION | v-departure
>
> "As of 22 July, I had decided to leave."

`/th/` *as-of* dates only the stances, and `/h/` *as-of* sets the now the event is measured from. With the pair on `/h/` in place of `/th/`, the doubt stays at speech-now:

> `zalazun henam bl_#22,7 thomam vudurul.`
>
> z-Alazun | [h-as-of.ledger | bl-_#22,7] | th-MAY | v-departure
>
> "As of 22 July, Alazun may be leaving." (the doubt is mine as I speak)

A clause may take one of each, so a stance you held then can be about an event measured from then:

> `zalazun thenam bl_#22,7 thomam henam bl_#22,7 vudurul.`
>
> z-Alazun | [th-as-of.ledger | bl-_#22,7] | th-MAY | [h-as-of.ledger | bl-_#22,7] | v-departure
>
> "On 22 July, I thought Alazun might have left by then."

With `thunom`, the stance is one you would hold from that now. Compare this with the first example, where `thenam` dates a stance you did hold:

> `zalazun thunom bl_#22,7 thomam vudurul.`
>
> z-Alazun | [th-as-of.bookmark | bl-_#22,7] | th-MAY | v-departure
>
> "Taking 22 July as now, I'd think Alazun might leave."

The snapshot can be a sentence here too, with `blarl` and the pair last:

> `zalazun thomam vudurul thunom blarl zazozon vezuyol.`
>
> z-Alazun | th-MAY | v-departure | [th-as-of.bookmark | bl-that-clause] | z-Azozon | v-tell
>
> "Once Azozon had spoken, I'd think Alazun might leave."

Resume works as on `/h/`: **`thenar`** / **`thunor`** with no `/b/` in a later clause keeps the stance-now of the latest `/th/` pair.

> `zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol.`
>
> z-Alazun | [th-as-of.ledger | bl-_#22,7] | th-MAY | v-departure . x-Azozon | th-←as-of.ledger | th-MAY | v-walk
>
> "On 22 July, I thought Alazun might leave. Then too, I thought Azozon might walk."

> `zalazun thunom bl_#23,7 thomam vudurul. xazozon thunor thomam vowurol.`
>
> z-Alazun | [th-as-of.bookmark | bl-_#23,7] | th-MAY | v-departure . x-Azozon | th-←as-of.bookmark | th-MAY | v-walk
>
> "Taking 23 July as now, I'd think Alazun might leave. From that same now, I'd think Azozon might walk."

Unlike the event pair, stance *as-of* also takes a signed offset from speech-now in its `/b/`, an amount of time earlier or later than now, because it dates only your stance. Digitless `blrul` is *back then*, with no amount claimed:

> `zalazun thenam blrul thomam vudurul.`
>
> z-Alazun | [th-as-of.ledger | bl-earlier] | th-MAY | v-departure
>
> "Back then, I thought Alazun might leave."

That's how you report a change of mind: *I was fairly sure on the 22nd* takes `thenam`, *I'm unsure now* takes no pair, and both are true.

A channel word can go beside the pair. It says how you know, as you speak, what you thought then:

> `zalazun thevum thenam bl_#22,7 thomam vudurul.`
>
> z-Alazun | th-MEMORY | [th-as-of.ledger | bl-_#22,7] | th-MAY | v-departure
>
> "I remember thinking, on 22 July, that Alazun might leave."

**Compare with:** a channel word is how you know at speech-now, even under `/th/` *as-of*. Someone else's stance takes a [holder](/holder#naming-a-holder); with one, `thenam` dates *their* stance. *I remember feeling it* is a remembering channel (`thevum`) plus `thenam`.

<!-- table-source: overlay@as-of.md#stance-as-of column=Ageben complete -->
<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`thenam`** | stances as of a real now | *I thought / I felt (then)* | 📒: a dated line |
| **`thunom`** | stances as of a now you are not claiming | *I would think / I'd feel* | 🔖: a held place |
| **`thenar` / `thunor`** | resume that stance-now | *still as I saw it then* | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} restates |

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a records room

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *as-of.ledger* | `henam` | 📒 from *ledger*: a dated line in the books |
| *as-of.bookmark* | `hunom` | 🔖 from *bookmark*: hold the place without stamping |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *RESIDUE* | `haram` |
| *PATTERN* | `thubom` |
| *MAY* | `thomam` |
| *book* | `anal` |
| *challenge* | `amahum` |
| *rain* | `erulal` |
| *departure* | `vudurul` |
| *presence* | `vuzuvem` |
| *sit* | `vehohel` |
| *tell* | `vezuyol` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *As of 22 July, Alazun had left and was still gone.*

::: details Show answer
`zalazun haram henam bl_#22,7 vudurul.`

z-Alazun | h-RESIDUE | [h-as-of.ledger | bl-_#22,7] | v-departure
:::

**2.** *the book as of 22 July*

::: details Show answer
`zanal genam bl_#22,7`

z-book | [g-as-of.ledger | bl-_#22,7]
:::

**3.** *As of 22 July, Azozon is more challenging than Alazun.*

::: details Show answer
`zazozon zalazun zol wenam b_#22,7 gamahum.`

[z-Azozon | z-Alazun | z-rank/more | [[w-as-of.ledger | b-_#22,7] | g-challenge]]
:::

**4.** *On 22 July, I thought it might rain.* (the doubt was then)

::: details Show answer
`thenam bl_#22,7 thomam verulal.`

[th-as-of.ledger | bl-_#22,7] | th-MAY | v-rain
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zahelan haram henam bl_#23,7 vudurul. xazozon haram henar vehohel.`

::: details Show answer
z-Ahelan | h-RESIDUE | [h-as-of.ledger | bl-_#23,7] | v-departure . x-Azozon | h-RESIDUE | h-←as-of.ledger | v-sit

*As of 23 July, Ahelan had left and was still gone. As of that same day, Azozon had sat down and was still sitting.*
:::

**2.** `thubom blral hunom bl_#22,7 verulal.`

::: details Show answer
[th-PATTERN | bl-later] | [h-as-of.bookmark | bl-_#22,7] | v-rain

*Taking 22 July as now, it would rain, going by the pattern.*
:::

**3.** `zaral haram henam bludurul vuzuvem.`

::: details Show answer
z-money | h-RESIDUE | [h-as-of.ledger | bl-departure] | v-exist

*As of the departure, the money still stood.*
:::

**4.** `zalazun thomam vudurul thunom blarl zazozon vezuyol.`

::: details Show answer
z-Alazun | th-MAY | v-departure | [th-as-of.bookmark | bl-that-clause] | z-Azozon | v-tell

*Once Azozon had spoken, I'd think Alazun might leave.*
:::

#### Pick one {#advanced-pick-one}

**1.** *On 22 July, I thought Alazun might leave.* (the doubt was then) `zalazun thenam bl_#22,7 thomam vudurul.` or `zalazun henam bl_#22,7 thomam vudurul.`

::: details Show answer
`zalazun thenam bl_#22,7 thomam vudurul.`

z-Alazun | [th-as-of.ledger | bl-_#22,7] | th-MAY | v-departure

On `/th/` the pair moves the stance; on `/h/` it moves the event's books and leaves the doubt at speech-now.
:::

#### What changes {#advanced-what-changes}

**1.** `zazozon henam bl_#22,7 vehohel.` / `zazozon hunom bl_#22,7 vehohel.`

::: details Show answer
z-Azozon | [h-as-of.ledger | bl-_#22,7] | v-sit

z-Azozon | [h-as-of.bookmark | bl-_#22,7] | v-sit

**`henam`** claims 22 July as a real dated entry (*as of 22 July, Azozon sits*); **`hunom`** only takes it as a placeholder now (*taking 22 July as now, Azozon would sit*).
:::
