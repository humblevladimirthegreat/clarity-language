---
band: intermediate
checkpoint:
  path: 76
  status: exists
  setting: a boxing gym
  introduces: >-
    Number on `/v/` / `/h/` / `/y/` / `/x/` / `/w/` / `/th/` by marker (add / remove, *N times*, *Nth time*, shouts,
    list points, likelihood)
  notes: Recycle markers and endings from `number-markers.md`
movedFrom:
  - from: /number-roles.html#number-as-roles
    to: number-as-verb-by-marker
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #a-number-in-other-roles: 2 grammar row cites (src/grammar/)
- #number-as-verb-by-marker: 1 construction home, 1 interpreter class, 10 grammar row cites (src/grammar/)
- #number-as-adverb-by-marker: 20 grammar row cites (src/grammar/)
- #number-as-interjection-by-marker: 1 construction home, 7 grammar row cites (src/grammar/)
- #number-as-discourse-marker-by-marker: 1 construction home, 6 grammar row cites (src/grammar/), 1 word test quote (word-test-lists.ts), 1 solver law quote (solver-laws/lists.ts)
- #number-as-degree: 1 rejection, 14 grammar row cites (src/grammar/)
- #number-as-stance-by-marker: 1 construction home, 2 rejections, 1 interpreter class, 1 frame key, 24 grammar row cites (src/grammar/), 1 word test quote (word-test-lists.ts)
- #grid-exceptions: 7 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 1 grammar row cite (src/grammar/)
- #intermediate-pick-one: 3 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- number-roles.md
-->

# A number in other roles {#a-number-in-other-roles}

You can use a number as the action (*add three*), as how often (*three times*), as how likely (*70% likely*), as a shout (*Three more!*), as a list label (*point 2:*), or as a place on a scale (*second biggest*). Put the same number word on `/v/`, `/h/`, `/th/`, `/y/`, `/x/`, or `/w/`. The role letter says which of these uses you mean, and the marker still says count, rank, or code.

On `/ɡ/`, `/z/`, `/d/`, and `/b/`, the number stays a plain amount, rank, or code ([marker vowel](number-markers.md#marker-vowel-referential-identity)).

<a id="role-marker-grid"></a>
In the other six roles, what the number means comes from two things together: the role says which use it is, and the marker says what kind of number it is. The grid below has a row for each role and a column for each marker, and a cell says what the number means there. Once you know a role and a marker, you can work out their cell, unless it is marked †. A † cell is an exception that its row and column do not predict. The sections below teach each one, and a table after the last section lists them together.

| Role | `+` add | `-` undo | `#` place | `_` label |
|------|---------|----------|-----------|-----------|
| `/v/` the act | add N, increase by N | remove N, decrease by N | come in Nth, rank as Nth | enter or dial the digits N |
| `/h/` how often | N times, ×N | ÷N, into N parts, every Nth † | for the Nth time | a clock time or a date |
| `/y/` a shout | *N more!* | *N short!* | *Nth!*, a place cheer | *N!*, the digits read out |
| `/x/` a list label | corroborating point N † | independent point N † | point N | cite label N, *item N* |
| `/w/` a scale place | *not used* † | *not used* † | Nth place on the scale (from 2) | *not used* † |
| `/th/` how likely | N percent likely † | *not used* with digits † | N-th hand (from 2) † | according to source N † |

### A number as the action {#number-as-verb-by-marker}
<!-- Agent summary: number on `/v/` = the verb; marker decides the action: `ra`{data-form=form.numberMarker.plus} add N / increase by N (`vradol`), `ru`{data-form=form.numberMarker.minus} remove N / decrease by N (`vrudol`), the rank marker take or assign rank N from the start (`vrogel`), `re`{data-form=form.numberMarker.label} enter / dial the digit string (`v_12`). Object = what is changed or ranked; with `re`{data-form=form.numberMarker.label} the object (if any) is the channel or device. No object: grow by N (when what grows is clear from context), shrink by N, place Nth. Setting a quantity to a value → an ordinary verb + the number as object or adverb; multiplying or dividing → an ordinary verb + `h+N` / `h-N`. Endings: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about that amount / code / rank, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume (needs a digit); digitless `vrar` / `vrer` = blank. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #number-as-verb-by-marker | rows b8a59fadeb27 | prose 70da18935965 | confirmed by agent 2026-12-26, prose unchanged
rows: 2 (src/grammar/numbers/roles.ts)
form pos.verb | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row word.reading.number | word | allowed
  slot: *
  reads: structure | key lexReading:number
  prefer: slot detailsBefore | realizer prefersNumberShorthand
  also cites: numbers.md#counts, number-markers.md#parts-of-speech-on-numbers, number-roles.md#number-as-adverb-by-marker, number-roles.md#number-as-adverb-by-marker, number-roles.md#number-as-adverb-by-marker, number-roles.md#number-as-adverb-by-marker, number-roles.md#number-as-adverb-by-marker, number-roles.md#number-as-adverb-by-marker, number-roles.md#number-as-adverb-by-marker, number-roles.md#number-as-adverb-by-marker
  accept: zalazun dodoram vradol.
  teach: zalazun dodoram vradol. ; zogozelx gragel vuzuvem. ; zogozelx vehohel. zogozerx gragel veruvol. ; zragel vezuvel. ; zalazun vowurol hrogel. ; zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel. ; zazozon dogozelx gragel hrudol blazurom vayebel.
row number.pos.verb | word | allowed
  slot: root pos.verb {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-roles.md#number-as-verb-by-marker, number-roles.md#number-as-verb-by-marker
  accept: zalazun dodoram vradol.
  teach: zalazun dodoram vradol. ; zahelan vrogel. ; zazozon v_12. ; zazozon dahelan vrogel.
-->

On `/v/`, the number is the verb, and the marker decides which action it names. To remember the four, think of what each marker means on a plain number: a count is added, a negative amount is taken away, a rank is taken or given, and a string of digits is typed in.

With `ra`{data-form=form.numberMarker.plus} and `ru`{data-form=form.numberMarker.minus}, the object is the thing whose amount changes: *add N to it* or *take N off it*. Watch the marker vowel in the verb:

> `zalazun dodoram vradol.`
> z-Alazun | d-score | v-two
>
> "Alazun adds two to the score."

> `zalazun dodoram vrudol.`
> z-Alazun | d-score | v-minus-two
>
> "Alazun takes two off the score."

Without an object, `vradol` is *grow by two*, when what grows is clear from context, and `vrudol` is *shrink by two*.

A rank verb with no object says where the subject places:

> `zahelan vrogel.`
> z-Ahelan | v-3rd
>
> "Ahelan comes in third."

Give it an object and the subject puts that object in the place: `zazozon dahelan vrogel.` is *Azozon ranks Ahelan third.*

With `re`{data-form=form.numberMarker.label}, the digits you enter are in the verb itself: you type the code, dial the phone number, or key in the ID. If you add an object, it's the channel or device you enter them on.

> `zazozon v_12.`
> z-Azozon | v-_12
>
> "Azozon enters 12."

*Set the score to three* is not one of the four, because `ra`{data-form=form.numberMarker.plus} adds to the amount that is already there. To set a quantity to a value, use an ordinary verb with the number as its object or as an adverb. For *multiply* and *divide*, use an ordinary verb plus `h+N` / `h-N`.

The endings mean what they mean on any number word ([number endings](number-markers.md#number-endings)). `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is *about* that amount, code, or rank (`vragem` *add about three*), and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with a digit resumes a number you gave earlier. With no digits, `vrar` and `vrer` are blanks: the amount or the code is left open.

### A number as how often {#number-as-adverb-by-marker}
<!-- Agent summary: number on `/h/` = adverb; marker decides the kind: `ra`{data-form=form.numberMarker.plus} (`h+N`) N times / ×N / by a factor of N (`hragel`); `ru`{data-form=form.numberMarker.minus} (`h-N`) ÷N / into N parts / 1/N as often / every Nth (`hrugel`); the rank marker (`h#N`) for the Nth time, Nth occurrence of the event from the start (`hrogel`), not a list number; `re`{data-form=form.numberMarker.label} (`h_…`) clock and date. `zalazun vowurol hragel.` three times vs `zalazun vowurol hrogel.` for the third time. `h+N` / `h-N` stand alone or go with an ordinary multiply / divide verb; relative %-change factors use `h+…` (×1.5). *Apiece* / *per person* = count on the object, then `hrubal` (÷1), then the member's kind as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel.` three cats each); without it a group subject + plain verb leaves apiece or total open (collectives#verbs-v). Divider + a unit of time (`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}) = the count for each stretch of that many units: `hragel hrubal blazurom` three times a day, `hrubal blazurom` once a day, `hrudol blazurom` once every two days = every other day, `hrugel blogorom` once every three weeks, `hradol hrugel blazurom` twice every three days; no count = one; a counted object is the count (`zazozon dogozelx gragel hrudol blazurom vayebel.` three cats every two days). It is an average: two walks one day and none the next fit `hrubal blazurom` and make `hual blazurom` *every day* false. Not `hual blazurom grodol` for *every other day*: a rank after the time picks out one day in some order (*every second day of the month*). A channel, a frequency or another code → a relation word + a `/b/` code (or `/ɡ/` on a noun). Endings: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about that many times / that clock or date, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume (needs a digit); digitless `hrar` how many times?, `hrer` when? = blanks. -->

*Three times* and *for the third time* are both adverbs built on a number. In Ageben both are the number word on `/h/`, and the marker decides what kind of adverb it is.

A count (`h+N`) says how many times the event happens (*N times*) or what factor something is multiplied by (*×N*, *by a factor of N*):

> `zalazun vowurol hragel.`
> z-Alazun | v-walk | h-three
>
> "Alazun walks three times."

A rank (`h#N`) says which occurrence this one is, counted from the start (*for the Nth time*, *on the Nth try*):

> `zalazun vowurol hrogel.`
> z-Alazun | v-walk | h-3rd
>
> "Alazun walks for the third time."

The rank counts occurrences of the event in its own clause. It doesn't number the points of a list.

`ru`{data-form=form.numberMarker.minus} is the inverse of `ra`{data-form=form.numberMarker.plus}: `hrugel` is *divided by three* or *into three parts*, and also *a third as often* or *every third*. Each of the two works alone, and `h+N` also goes with an ordinary verb for *multiply*, `h-N` with one for *divide*. A relative change in percent is given as a factor too, with `h+…` (for example ×1.5).

To say *apiece* or *per person*, use `hrubal` (÷1). Put the count on the object, then `hrubal`, then the kind of member as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, and the count is each member's. Without `hrubal`, a group subject with a plain verb leaves open whether the count is each member's or the total ([collectives](collectives.md#verbs-v)).

> `zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel.`
> [z-Azozon | z-Alazun | z-and] | [d-cat-x | g-three] | [h-divided-by-one | bl-person] | v-see
>
> "Azozon and Alazun see three cats each." (three cats per person)

A unit of time goes right after the divider too, and then the count is for each day, week or month. The number on the divider says how many units go together, so `hrudol blazurom` is one count for every two days:

| Ageben | English |
|--------|---------|
| `hragel hrubal blazurom` | *three times a day* |
| `hrubal blazurom` | *once a day* |
| `hrudol blazurom` | *once every two days* / *every other day* |
| `hrugel blogorom` | *once every three weeks* |
| `hradol hrugel blazurom` | *twice every three days* |

When you leave the count out, it's one: `hrabal hrubal blazurom` says the same as `hrubal blazurom`. When the object has a count, that is the count:

> `zazozon dogozelx gragel hrudol blazurom vayebel.`
> z-Azozon | [d-cat-x | g-three] | [h-divided-by-two | bl-day] | v-see
>
> "Azozon sees three cats every two days."

**Compare with:** `hrubal blazurom` *once a day* is an average, and [`hual blazurom`](restrictors.md#time-after-restrictor) *every day* is a claim about each day. If Azozon walks twice today and not at all tomorrow, *once a day* is still true and *every day* is false. Use the divider for a pace, such as how much you train, and `hual` for something that can't skip a day, such as feeding the cat.

*Every other day* is never `hual blazurom grodol`. A rank after the time picks out one day in some order, so that phrase is about each day that comes second, such as the second day of each month.

With `re`{data-form=form.numberMarker.label}, the digits are a clock time or a date, as in `h_9` *at 9:00* ([time](/digit-strings#time)). Other codes don't go on `/h/`. A channel, a frequency, or another code goes after a relation word, as a `/b/` code: *on* (on `/h/`) + `b_101`. After a noun, a code goes on `/ɡ/`.

The endings still apply. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is *about* that many times, or about that clock time or date (`hragem` *about three times*), and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with a digit resumes an earlier number. With no digits, `hrar` *how many times?* and `hrer` *when?* are blanks.

### A number as a shout {#number-as-interjection-by-marker}
<!-- Agent summary: number on `/y/` = a shout; sits with the other opening `/y/` words (before the act word when a clause follows: `yrobal zahelan vrobal.` First! Ahelan comes in first; act word written → shout before it, `yrobal yel zahelan vrobal.`) or alone as a whole turn with no act word. Markers: `ra`{data-form=form.numberMarker.plus} (`y+N`) N more: add N to the count / tally / order (`yragel`); `ru`{data-form=form.numberMarker.minus} (`y-N`) N short / fewer / down by N, mirror of `y+` (`yrugel`); `ro`{data-form=form.numberMarker.rank} (`y#N`) place / rank cheer from the start (`yrobal` First!); `re`{data-form=form.numberMarker.label} (`y_…`) bare reading of the digits: score, bingo, code, ID (`y_3`). English *Three!* as a score or count → `re`{data-form=form.numberMarker.label} (`y_3`); *Three more!* → `ra`{data-form=form.numberMarker.plus} (`yragel`). Endings: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about three more, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named call, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume a prior shout's value (needs a digit). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #number-as-interjection-by-marker | rows f74e89a1a6e1 | prose a3725a60e28c | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/numbers/roles.ts)
form pos.act | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.pos.act | word | allowed
  slot: root pos.act {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  accept: yrobal zahelan vrobal.
  teach: yrobal zahelan vrobal. ; yrobal yel zahelan vrobal.
-->

On `/y/`, a number is a shout (*Three more!*, a score). It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word.

Watch the difference between adding to a count and reading one out. *Three more!* adds three to a count, a tally, or an order, so the shout is `yragel`, with `ra`{data-form=form.numberMarker.plus} (`y+N`). English *Three!* naming a score or count is `y_3` (spoken `yregel`), with `re`{data-form=form.numberMarker.label}, which reads the digits out as they are.

A bingo call (*B-12!*), a code, or an ID is a `y_…` shout too, since it reads out digits and is not *N more*.

`ru`{data-form=form.numberMarker.minus} (`y-N`) is the opposite of `ra`{data-form=form.numberMarker.plus}: it calls out a shortfall (`yrugel` *Three short!*, *Three fewer!*, *Down by three!*). `ro`{data-form=form.numberMarker.rank} (`y#N`) shouts a place counted from the start, as on a podium (`yrobal` *First!*).

A clause may follow the shout:

> `yrobal zahelan vrobal.`
>
> y-1st | z-Ahelan | v-1st
>
> "First! Ahelan comes in first."

When the act word is written, the shout comes before it:

> `yrobal yel zahelan vrobal.`
>
> y-1st | y-question | z-Ahelan | v-1st
>
> "First! Did Ahelan come in first?"

The endings still apply. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} makes the amount approximate (`yragem` *about three more!*), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is a named call, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with a digit resumes the value of an earlier shout.

**Compare with:** the statement, question, and command words in the [speech-act section](/firm-soft#firm-or-soft-act) are `/y/` words too, but they say what kind of act the sentence is. A number shout says nothing about the act, so it can stand before one of them or be a whole turn alone.

### A number as a list label {#number-as-discourse-marker-by-marker}
<!-- Agent summary: number on `/x/` = list label or cited label, outside the sentence's own roles. Marker = how the point stands toward the other points: `x#N` neutral point N from the start, ordinary firstly / secondly (`xrodol`), and the choice when unsure how a point stands toward the others (it numbers the point and claims nothing more); `ra`{data-form=form.numberMarker.plus} (`x+N`) corroborating item N: backs or restates an earlier item, not a new line of support (`xradol`); `ru`{data-form=form.numberMarker.minus} (`x-N`) independent item N: a new line of support that would still matter if the other items were gone (`xrudol`); `re`{data-form=form.numberMarker.label} (`x_…`) cite a label: agenda item, section code, slide, ticket id (`x_12`). Marker never says for or against: say that in ordinary words or with evidentiality on the claim. Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} newly stated item, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as in (N) above (needs a digit; digitless `xror` = blank), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} titled item name, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} around item N. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #number-as-discourse-marker-by-marker | rows 98b423baba1e | prose 886203a4afdd | confirmed by agent 2026-12-24, prose unchanged
rows: 1 (src/grammar/numbers/roles.ts)
form pos.joiner | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.pos.joiner | word | allowed
  slot: root pos.joiner {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-roles.md#grid-exceptions
  exception to: word.reading.number
  accept: xrobal zalazun vowurol. xrodol zazozon veruvol.
  teach: xrobal zalazun vowurol. xrodol zazozon veruvol. ; xradol zazozon veruvol. ; xrudol zazozon veruvol.
-->

To number the points of a list (*point 2:*, *firstly*) or to cite a label (*item 12*), put the number on `/x/`, the role of words like *therefore* that open a sentence and link it to the one before. The marker says how the point stands toward the other points: `#` is a plain numbered step, `+` backs up an earlier point, and `-` is a new, independent line of support. `_` cites a label instead. None of these is part of the sentence's own roles, unlike `/ɡ/` *the second page* or `/h/` *three times*.

Ordinary *firstly* / *secondly* is `x#N`, a neutral point counted from the start (*point N:*, *note N:*, a bare *(N)*):

> `xrobal zalazun vowurol. xrodol zazozon veruvol.`
> x-1st | z-Alazun | v-walk . x-2nd | z-Azozon | v-run
>
> "Point 1: Alazun walks. Point 2: Azozon runs."

When you are not sure how a point stands toward the others, use `x#N`. It numbers the point and claims nothing more.

`+` and `-` number a point too, and they also say how it relates to what you've already listed. Use `x+N` when the item backs up or restates an earlier one. That's a legitimate thing to do for emphasis, for clarity, in teaching, or with a related source, and the marker says the item isn't a new line of support.

> `xradol zazozon veruvol.`
> x-two | z-Azozon | v-run
>
> "Corroborating 2: Azozon runs."

Use `x-N` when the item is a new line of support, one that would still matter if the other items were gone:

> `xrudol zazozon veruvol.`
> x-minus-two | z-Azozon | v-run
>
> "Independent 2: Azozon runs."

The glosses show the plain number, a count for `ra`{data-form=form.numberMarker.plus} and a negative amount for `ru`{data-form=form.numberMarker.minus}. The marker does not say whether a point argues for or against; say that in ordinary words (or with evidentiality on the claim).

With `re`{data-form=form.numberMarker.label}, the digits are a label you cite, such as an agenda item, a section code, a slide, or a ticket id: `x_12` is *regarding item 12*, and a section code reads *under 3.2*.

The endings still apply. `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is a newly stated item, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with a digit is *as in (N) above* (digitless `xror` is a blank). `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is a titled item name, and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is *around item N*.

### A number as a place on a scale {#number-as-degree}
<a id="place-on-a-scale"></a>
<!-- Agent summary: number on `/w/` = degree position right before an adjective or adverb. With digits, only the ordinal marker gives a new reading: `w#N` (N from 2) = Nth place on that scale, in superlative shape: `zazozon zol gelazem.` the biggest → `zazozon zol wrodol gelazem.` the second biggest. `w#N` only in this shape, one name before `zol` or `zuol`. Rank from 2 on any role with its own word for first place; on `/w/` that is the superlative itself (`zazozon zol gelazem`, no number). Count or fraction on `/w/` (`w+3`) not used. With no digits, `/w/` has two blanks: `wrar` *how much?*, and `wror` *which place?* in the same shape as `w#N`. No other blank is used on `/w/` (`wrer`, `wrur`). Near miss: A factor is `hradol` / `hrudol` on `/h/`, after the adjective of an equative; *how much?* is `wrar`, and *which place?* is `wror` after `zol` or `zuol`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #number-as-degree | rows 5ad01a509ca8 | prose 8ba56e3c66ac | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/numbers/roles.ts)
row number.reserved.degreeCount | word | open | rejects degreeNumber
  slot: w family number body(markers ro) ; w family number -r body(markers ra, tails none, groups ..0) ; w family number body(markers ra|ru, digits 0, tails wu, groups ..0) ; w family number body(markers rua, digits 1.., tails none)
  note: Before an adjective a count could be a ratio (*twice as big*) or a difference (*bigger by two*), so no reading is guessable; a blank on another marker, or a labelled degree, asks for nothing a learner would reach for.
  advice: A factor is `hradol` / `hrudol` on `/h/`, after the adjective of an equative; *how much?* is `wrar`, and *which place?* is `wror` after `zol` or `zuol`.
  also cites: number-roles.md#number-as-degree, number-roles.md#number-as-degree, number-roles.md#number-as-degree, stacked-markers.md#stacked-markers, comparative-arity.md#place-on-a-scale, special-values.md#special-values, number-roles.md#grid-exceptions
  exception to: word.reading.number
  accept: zazozon zol wrodol gelazem.
  teach: zazozon zol wrodol gelazem. ; yel zodozel zol wror gelazem.
  reject: zazozon zol wragel gelazem.
row number.reserved.degreeRank | word | open | rejects degreeNumber
  slot: w family number body(markers ro, value ..1) ; w family number body(markers ro, digits 1.., !plain) ; w family number body(markers ruo, digits 1..) ; w family number !-r body(markers ro|ruo, digits 0, !special) ; w family number body(markers ro|ruo, special)
  note: No learner reaches for these: English never says *the first biggest* or counts a scale from the end.
  advice: First place is the plain superlative (`zazozon zol gelazem.`); *second smallest* is `zuol` with `w#2`.
  also cites: comparative-arity.md#place-on-a-scale
  accept: zazozon zol wrodol gelazem.
  teach: zazozon zol wrodol gelazem. ; zazozon zol gelazem.
  reject: zazozon zol wruodol gelazem.
-->

On `/w/`, a number sits in the degree position right before an adjective or adverb ([clause](/clause#adjective-detail-w)), where it describes the word right after it. With digits, only the ordinal marker gives a new reading: **`w#N`** (N from 2) is the place on that scale, in superlative shape. A scale right after a rank join of one item is a superlative ([rank joins](rank-joins.md#rank-joins)): `zazozon zol gelazem` is *Azozon is the biggest*. Put the rank right before the adjective:

> `zazozon zol wrodol gelazem.`
> [z-Azozon | z-rank/more | [w-2nd | g-big]]
>
> "Azozon is the second biggest."

`w#N` is used only in this shape, with one name before `zol` or `zuol`.

Where a role has its own word for first place, a rank number on that role counts from 2. On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number.

A count or a fraction on `/w/` (`w+3`) is not used. For *twice as big*, the factor is the `/h/` number `hradol`, placed after the adjective of an equative.

With no digits, `/w/` has two blanks: `wrar` *how much?*, and `wror` *which place?* in the same shape as `w#N`.

> `yel zodozel zol wror gelazem.`
> y-question | [z-dog | z-rank/more | [w-which-place | g-big]]
>
> "Which place is the dog in size?"

No other blank is used on `/w/` (`wrer`, `wrur`).

### A number as how likely {#number-as-stance-by-marker}
<a id="likelihood"></a>
<!-- Agent summary: `/th/` + number = stance on the whole claim: how likely, which numbered source, or how many hands. Spoken `thr…`. `ra`{data-form=form.numberMarker.plus} + digits (`th+N`) = N percent likely; digits already a percent 0–100, no `%` (`zalazun vowurol th+70.` probably, 70%); over 100 not used (`th+150`). Digitless `th+` / `th-`{data-form=form.roleLetter.stance+form.writtenMarker.minus} (spelled `thral` / `thrul`) = likely / unlikely with no figure. `th_N` = according to source N (footnote, reference, exhibit); digitless `th_` = per a source not named. `th#N` (N from 2; `throgel` third-hand) = N-th hand: hands between the event and the speaker, any channel that is not first-hand. *30% unlikely* → likelihood of the claim itself (`th+70`). Not used: `th-N` with digits, `th#-N`, `th#1` (first-hand is a live look or a memory, each with its own channel word: `thugem`, `thevum`; rank from 2 as in #number-as-degree). Nothing goes in `/b/` right after a number on `/th/`: a noun, a name or a date there = not a sentence. Endings: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about (`th~+70`), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named level (`th@+95`), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} same likelihood as before (`th=+70`); digitless `thrar` how likely? under question, `thror` how many hands? -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #number-as-stance-by-marker | rows 37938a5ca922 | prose df50acd67815 | confirmed by agent 2026-12-24, prose changed
rows: 4 (src/grammar/numbers/roles.ts)
form pos.stance | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.pos.stance | word | allowed
  slot: root pos.stance {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-roles.md#number-as-stance-by-marker, number-roles.md#number-as-stance-by-marker, number-roles.md#grid-exceptions, number-roles.md#grid-exceptions
  exception to: word.reading.number
  accept: zalazun vowurol th+70.
  teach: zalazun vowurol th+70. ; zalazun vowurol thral. ; zalazun vowurol th_3. ; zalazun vowurol throgel.
row number.reserved.stanceMinus | word | open | rejects stanceNumber
  slot: th family number body(markers ru, digits 1..)
  note: A minus on a likelihood (*30% unlikely*, or *30 points less likely*?) has no guessable reading.
  advice: Give the likelihood of the claim itself (`th+70`), or `thrul` with no figure.
  also cites: number-roles.md#grid-exceptions
  exception to: word.reading.number
  accept: zalazun vowurol thrul.
  teach: zalazun vowurol thrul. ; zalazun vowurol th+70.
  reject: zalazun vowurol thrudol.
row number.reserved.stanceLikelihoodRange | word | open | rejects stanceLikelihoodRange
  slot: th family number body(markers ra, digits 1..) ; th family number body(markers ra, digits 0, special, exponent sign + value 2..)
  predicate: stanceLikelihoodRange (kept as code)
  note: A likelihood is already a percent: `%` would say it twice, and a figure over 100 (*150% likely*) or a size over 100 (`th+e2`, *hundreds of percent*) has no guessable reading.
  advice: Write the percent from 0 to 100 with no `%` (`th+70`); for *certain*, `thrawal` (`th+e`).
  also cites: number-roles.md#number-as-stance-by-marker, special-values.md#special-number-as-stance, special-values.md#special-number-as-stance, special-values.md#special-number-as-stance
  accept: zalazun vowurol th+70.
  teach: zalazun vowurol th+70.
  reject: zalazun vowurol th+70%.
row number.reserved.stanceFromEnd | word | open | rejects stanceNumber
  slot: th family number body(markers ruo)
  note: An end-relative count of tellers has no guessable reading.
  advice: Count the hands from 2 (`throdol`).
  accept: zalazun vowurol throdol.
  reject: zalazun vowurol thruodol.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which) · Doubling: [with another of its kind, the earlier covers the later](/clause#which-covers-which)*
<!-- /trait-badge -->

A number on `/th/` is your [stance](/clause#stance-th) on the whole claim: how likely you think it is, or which numbered source it rests on. Spoken, it starts `thr…`, as in English *three*.

> `zalazun vowurol th+70.`
>
> 🔊 `zalazun vowurol thraremol.`
>
> z-Alazun | v-walk | th-70-percent-likely
>
> "Alazun is probably walking." (I'd put it at 70%)

With `ra`{data-form=form.numberMarker.plus}, `th+N` is a likelihood of N percent: `th+70` is *70% likely*, and `th+99` is *99% likely*. The digits are already a percent, from 0 to 100, so don't add `%`. A number over 100 is no likelihood, so `th+150` isn't used.

When you have no figure to give, leave the digits out. `th+` is spelled `thral` and `th-`{data-form=form.roleLetter.stance+form.writtenMarker.minus} is spelled `thrul`:

> `zalazun vowurol thral.`
> z-Alazun | v-walk | th-likely
>
> "Alazun is likely walking."

> `zalazun vowurol thrul.`
> z-Alazun | v-walk | th-unlikely
>
> "Alazun is unlikely to be walking."

A minus is used only without digits. For *30% unlikely*, give the likelihood of the claim itself (`th+70`). A minus with digits (`th-N`) and an end-relative rank (`th#-N`) are not used.

The other two markers say where you have the claim from. `th_N` names a numbered source, such as a footnote, and with no digits `th_` is *per a source* you do not name:

> `zalazun vowurol th_3.`
> z-Alazun | v-walk | th-per-source-3
>
> "Alazun is walking, according to source 3."

The source can also be a reference or an exhibit label: `th_3` reads *per [3]*.

`th#N` counts how many hands stand between the event and you, on any channel that is not first-hand:

> `zalazun vowurol throgel.`
> z-Alazun | v-walk | th-3rd-hand
>
> "Alazun is walking, as I have it third-hand." (from a tertiary source)

`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`). So the hands count from 2, as a rank does on any role with its own word for first place ([place on a scale](#number-as-degree)).

Nothing goes in `/b/` right after a number on `/th/`, so a noun, a name or a date there isn't a sentence.

The endings still apply. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is *about* that likelihood (`th~+70` *roughly 70%*), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is a named level (`th@+95` *at the 95% confidence level*), and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is *the same likelihood as before* (`th=+70`). With no digits, `thrar` asks *how likely?* in a question, and `thror` asks *how many hands?*

<a id="grid-exceptions"></a>
The table below is for all six roles on this page. It gathers the cells marked † in the [grid](#role-marker-grid) and gives, for each, its form, its reading, why it is kept, and the section that teaches it.

| Cell | Form | Reading | Why it is kept | Section |
|------|------|---------|----------------|---------|
| `/h/` `-` | `h-N` (`hrugel`) | *÷N*, *into N parts*, also *every Nth* | the inverse of the factor `h+N`: *every third* is *a third as often* | [how often](#number-as-adverb-by-marker) |
| `/x/` `+` and `-` | `x+N` (`xradol`), `x-N` (`xrudol`) | corroborating point N, independent point N | they say whether a point backs up an earlier one or is a new line of support, which a plain point number leaves open | [list label](#number-as-discourse-marker-by-marker) |
| `/w/` `+`, `-` and `_` | `w+3` | not used with digits: `w#N` alone gives a reading | for *twice as big*, the factor is the `/h/` number `hradol`, after the adjective of an equative | [place on a scale](#number-as-degree) |
| `/th/` `-` | `th-N` | not used with digits; `thrul` *unlikely* has none | for *30% unlikely*, give the likelihood of the claim itself (`th+70`) | [how likely](#number-as-stance-by-marker) |
| `/th/` `+` | `th+N` (`th+70`) | N percent likely | the digits are already a percent, from 0 to 100, so `%` is left out | [how likely](#number-as-stance-by-marker) |
| `/th/` `_` | `th_N` (`th_3`), `th_` | according to source N; per a source you do not name | the label says which source the claim rests on | [how likely](#number-as-stance-by-marker) |
| `/th/` `#` | `th#N` (`throgel`) | N-th hand, counted from 2 | first-hand is a live look or a memory, each with its own channel word (`thugem`, `thevum`), so the count starts at 2 ([place on a scale](#number-as-degree)) | [how likely](#number-as-stance-by-marker) |

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**. Use shorthand for two or more digits (`th+70`); spell zero, one digit, or none (`hragel`, `xrodol`).

**Setting:** a boxing gym

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *score* | `odoram` |
| *sit* | `vehohel` |
| *run* | `veruvol` |
| *punch* | `vabuvul` |
| *big* | `gelazem` |
| *week* | `ogorom` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Alazun runs three times.*

::: details Show answer
`zalazun veruvol hragel.`

z-Alazun | v-run | h-three
:::

**2.** *Point 2: Azozon sits.*

::: details Show answer
`xrodol zazozon vehohel.`

x-2nd | z-Azozon | v-sit
:::

**3.** *Alazun removes three from the score.*

::: details Show answer
`zalazun dodoram vrugel.`

z-Alazun | d-score | v-minus-three
:::

**4.** *Azozon is probably throwing a punch.* (I'd put it at 70%)

::: details Show answer
`zazozon vabuvul th+70.`

🔊 `zazozon vabuvul thraremol.`

z-Azozon | v-punch | th-70-percent-likely
:::

**5.** *Ahelan is the third biggest.*

::: details Show answer
`zahelan zol wrogel gelazem.`

[z-Ahelan | z-rank/more | [w-3rd | g-big]]

The rank marker on `/w/` gives the place on the scale.
:::

**6.** *Alazun runs every other week.*

::: details Show answer
`zalazun veruvol hrudol blogorom.`

z-Alazun | v-run | [h-divided-by-two | bl-week]
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `y_3.`

::: details Show answer
🔊 `yregel.`

y-_3

*Three!* (the score)
:::

**2.** `zahelan vehohel hrogel.`

::: details Show answer
z-Ahelan | v-sit | h-3rd

*Ahelan sits down for the third time.*
:::

**3.** `zazozon vabuvul hradol.`

::: details Show answer
z-Azozon | v-punch | h-two

*Azozon punches twice.*
:::

**4.** `zalazun zol wrodol gelazem.`

::: details Show answer
[z-Alazun | z-rank/more | [w-2nd | g-big]]

*Alazun is the second biggest.*
:::

**5.** `zahelan veruvol hradol hrubal blogorom.`

::: details Show answer
z-Ahelan | v-run | h-two | [h-divided-by-one | bl-week]

*Ahelan runs twice a week.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Three more!* (three more punches to go) `yragel.` or `y_3.`

::: details Show answer
`yragel.`

y-three

**`ra`{data-form=form.numberMarker.plus}** adds to the count: *three more*. **`re`{data-form=form.numberMarker.label}** (`y_3`) only reads out the digits, as a score.
:::

**2.** *Alazun punches for the third time.* `zalazun vabuvul hrogel.` or `zalazun vabuvul hragel.`

::: details Show answer
`zalazun vabuvul hrogel.`

z-Alazun | v-punch | h-3rd

A rank on `/h/` (**`ro`{data-form=form.numberMarker.rank}**) is the third time the event happens. A count (**`ra`{data-form=form.numberMarker.plus}**) is *three times*.
:::

**3.** *Alazun runs every week, and never skips one.* `zalazun veruvol hual blogorom.` or `zalazun veruvol hrubal blogorom.`

::: details Show answer
`zalazun veruvol hual blogorom.`

z-Alazun | v-run | [h-always | bl-week]

`hual blogorom` is a claim about each week. `hrubal blogorom` is *once a week* on average, which is still true when two runs one week make up for none the next.
:::
