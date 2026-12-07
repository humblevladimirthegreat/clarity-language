---
band: intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Sections named by data:
- #number-as-verb-by-marker: 1 construction home, 1 interpreter class, 4 grammar row cites (src/grammar/)
- #number-as-adverb-by-marker: 2 grammar row cites (src/grammar/)
- #number-as-interjection-by-marker: 1 construction home, 1 grammar row cite (src/grammar/)
- #number-as-discourse-marker-by-marker: 1 construction home, 1 grammar row cite (src/grammar/)
- #number-as-degree: 1 rejection, 3 grammar row cites (src/grammar/)
- #number-as-stance-by-marker: 1 construction home, 1 rejection, 1 interpreter class, 1 frame key, 6 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- number-roles.md
-->

# A number in other roles {#a-number-in-other-roles}

You can use a number as the action (*add three*), as how often (*three times*), as how likely (*70% likely*), as a shout (*Three more!*), as a list label (*point 2:*), or as a place on a scale (*second biggest*). Put the same number word on `/v/`, `/h/`, `/th/`, `/y/`, `/x/`, or `/w/`. The role letter says which of these uses you mean, and the marker still says count, rank, or code.

On `/ɡ/`, `/z/`, `/d/`, and `/b/`, the number stays a plain amount, rank, or code ([marker vowel](number-markers.md#marker-vowel-referential-identity)).

### A number as the action {#number-as-verb-by-marker}
<!-- Agent summary: number on `/v/` = the verb; marker decides the action: `ra` add N / increase by N (`vradol`), `ru` remove N / decrease by N (`vrudol`), `ro` take or assign rank N from the start (`vrogel`), `re` enter / dial the digit string (`v_12`). Object = what is changed or ranked; with `re` the object (if any) is the channel or device. No object: grow by N (when what grows is clear from context), shrink by N, place Nth. Set a quantity to a value → ordinary verb + number as object or adverb; multiply / divide → ordinary verb + `h+N` / `h-N`. Endings: `-m` about that amount / code / rank, `-r` resume (needs a digit); digitless `vrar` / `vrer` = blank. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 2 (src/grammar/numbers/roles.ts)
form pos.v = (no English: a parser set member) | no job | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row word.reading.number | word | allowed
  slot: *
  reads: structure | key lexReading:number
  prefer: slot detailsBefore | realizer prefersNumberShorthand
  also cites: numbers.md#counts
  accept: zalazun dodoram vradol.
row number.pos.v | word | allowed
  slot: root pos.v {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-roles.md#number-as-verb-by-marker, number-roles.md#number-as-verb-by-marker
  accept: zalazun dodoram vradol.
-->

On `/v/`, the number is the verb, and the marker decides which action it names. To remember the four, think of what each marker means on a plain number: a count is added, a negative amount is taken away, a rank is taken or given, and a string of digits is typed in.

| Marker | Verb sense |
|--------|------------|
| `ra` | **Add N / increase by N**: transitive *add N of (object)* / *increase (object) by N*; intransitive *grow by N* when what grows is clear from context. |
| `ru` | **Remove N / decrease by N**: transitive *remove N of (object)* / *decrease (object) by N*; intransitive *shrink by N*. |
| `ro` | **Take / assign rank N (from the start)**: intransitive *place Nth* / *come in Nth*; transitive *put (object) in Nth place* / *rank as Nth*. |
| `re` | **Enter / dial / input that digit-string**: type the code, dial the phone number, key the ID. Object (if any) is the channel or device; the digits are in the verb. |

With `ra` and `ru`, the object is the thing whose amount changes. Watch the marker vowel in the verb:

> `zalazun dodoram vradol.`
> z-Alazun | d-score | v-two
>
> "Alazun adds two to the score."

> `zalazun dodoram vrudol.`
> z-Alazun | d-score | v-minus-two
>
> "Alazun takes two off the score."

A rank verb with no object says where the subject places:

> `zahelan vrogel.`
> z-Ahelan | v-3rd
>
> "Ahelan comes in third."

Give it an object and the subject puts that object in the place: `zazozon dahelan vrogel.` is *Azozon ranks Ahelan third.*

With `re`, the digits you enter are in the verb itself. If you add an object, it's the channel or device you enter them on.

> `zazozon v_12.`
> z-Azozon | v-_12
>
> "Azozon enters 12."

*Set the score to three* is not one of the four, because `ra` adds to the amount that is already there. To set a quantity to a value, use an ordinary verb with the number as its object or as an adverb. For *multiply* and *divide*, use an ordinary verb plus `h+N` / `h-N`.

The endings mean what they mean on any number word ([number endings](number-markers.md#number-endings)). `-m` is *about* that amount, code, or rank (`vragem` *add about three*), and `-r` with a digit resumes a number you gave earlier. With no digits, `vrar` and `vrer` are blanks: the amount or the code is left open.

### A number as how often {#number-as-adverb-by-marker}
<!-- Agent summary: number on `/h/` = adverb; marker decides the kind: `ra` (`h+N`) N times / ×N / by a factor of N (`hragel`); `ru` (`h-N`) ÷N / into N parts / 1/N as often / every Nth (`hrugel`); `ro` (`h#N`) for the Nth time, Nth occurrence of the event from the start (`hrogel`), not a list number; `re` (`h_…`) clock and date. `zalazun vowurol hragel.` three times vs `zalazun vowurol hrogel.` for the third time. `h+N` / `h-N` stand alone or go with an ordinary multiply / divide verb; relative %-change factors use `h+…` (×1.5). Channel, frequency, other codes → relation word + `/b/` code (or `/ɡ/` on a noun). Endings: `-m` about that many times / that clock or date, `-r` resume (needs a digit); digitless `hrar` how many times?, `hrer` when? = blanks. -->

*Three times* and *for the third time* are both adverbs built on a number. In Ageben both are the number word on `/h/`, and the marker decides what kind of adverb it is.

| Marker | Writing | Adverb sense |
|--------|---------|--------------|
| `ra` | `h+N` | **Multiplicative / factor**: *N times*; *×N*; *by a factor of N* (alone, or with ordinary *multiply*). |
| `ru` | `h-N` | **Inverse / partition**: *÷N*; *into N parts*; *1/N as often*; *every Nth* (alone, or with ordinary *divide*). |
| `ro` | `h#N` | **Nth occurrence of the event (from the start)**: *for the Nth time*; *on the Nth try* (clause-event ordinal, not discourse list independence). |
| `re` | `h_…` | **Clock** and **date** (a calendar ordinal). Channel, frequency, and other codes use a host relation + `/b/` (or `/ɡ/` on a noun). |

A count says how many times the event happens:

> `zalazun vowurol hragel.`
> z-Alazun | v-walk | h-three
>
> "Alazun walks three times."

A rank says which occurrence this one is, counted from the start:

> `zalazun vowurol hrogel.`
> z-Alazun | v-walk | h-3rd
>
> "Alazun walks for the third time."

The rank counts occurrences of the event in its own clause. It doesn't number the points of a list.

`ru` is the inverse of `ra`: `hrugel` is *divided by three* or *into three parts*, and also *a third as often* or *every third*. Each of the two works alone, and `h+N` also goes with an ordinary verb for *multiply*, `h-N` with one for *divide*. Relative %-change factors use `h+…` (e.g. ×1.5).

With `re`, the digits are a clock time or a date, as in `h_9` *at 9:00* ([time](/digit-strings#time)). Other codes don't go on `/h/`. A frequency code goes after a relation word: *on* (on `/h/`) + `b_101`.

The endings still apply. `-m` is *about* that many times, or about that clock time or date (`hragem` *about three times*), and `-r` with a digit resumes an earlier number. With no digits, `hrar` *how many times?* and `hrer` *when?* are blanks.

### A number as a shout {#number-as-interjection-by-marker}
<!-- Agent summary: number on `/y/` = a shout; sits with the other opening `/y/` words (before the act word when a clause follows: `yrobal zahelan vrobal.` First! Ahelan comes in first; act word written → shout before it, `yrobal yel zahelan vrobal.`) or alone as a whole turn with no act word. Markers: `ra` (`y+N`) N more: add N to the count / tally / order (`yragel`); `ru` (`y-N`) N short / fewer / down by N, mirror of `y+` (`yrugel`); `ro` (`y#N`) place / rank cheer from the start (`yrobal` First!); `re` (`y_…`) bare reading of the digits: score, bingo, code, ID (`y_3`). English *Three!* as a score or count = `re` (`y_3`); *Three more!* = `ra` (`yragel`). Endings: `-m` about three more, `-n` named call, `-r` resume a prior shout's value (needs a digit). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numbers/roles.ts)
form pos.y = (no English: a parser set member) | no job | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.pos.y | word | allowed
  slot: root pos.y {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  accept: yrobal zahelan vrobal.
-->

On `/y/`, a number is a shout (*Three more!*, a score). It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word.

| Marker | Writing | Interjection sense |
|--------|---------|-------------------|
| `ra` | `y+N` | **Quantity addition**: *Three more!*; *Ten more!* (add N to the relevant count / tally / order). |
| `ru` | `y-N` | **Deficit / shortfall call**: *Three short!*; *Three fewer!*; *Down by 2!*; *−3!* (mirror of `y+`). |
| `ro` | `y#N` | **Place / rank cheer (from the start)**: *First!*; *Second!* (podium / place shout). |
| `re` | `y_…` | **Digit-label / magnitude call-out**: *Three!*; *B-12!*; *five-five-five!*; score, bingo, code, or ID as a bare reading of the digits (not “N more”). |

Watch the difference between adding to a count and reading one out. *Three more!* adds three to the tally, so the shout is `yragel`, with `ra`. English *Three!* naming a score or count is `y_3` (spoken `yregel`), with `re`, which reads the digits out as they are.

`ru` is the mirror of `ra`: it calls out a shortfall (`yrugel` *Three short!*). `ro` is a place shout, as on a podium (`yrobal` *First!*).

A clause may follow the shout: `yrobal zahelan vrobal.` is *First! Ahelan comes in first.* When the act word is written, the shout comes before it: `yrobal yel zahelan vrobal.` (*First! Did Ahelan come in first?*)

The endings still apply. `-m` makes the amount approximate (`yragem` *about three more!*), `-n` is a named call, and `-r` with a digit resumes the value of an earlier shout.

**Compare with:** the statement, question, and command words in the [speech-act section](/firm-soft#firm-or-soft-act) are `/y/` words too, but they say what kind of act the sentence is. A number shout says nothing about the act, so it can stand before one of them or be a whole turn alone.

### A number as a list label {#number-as-discourse-marker-by-marker}
<!-- Agent summary: number on `/x/` = list label or cited label, outside the sentence's own roles. Marker = how the point stands toward the other points: `ro` (`x#N`) neutral point N from the start, ordinary firstly / secondly (`xrodol`), and the choice when unsure how a point stands toward the others (it numbers the point and claims nothing more); `ra` (`x+N`) corroborating item N: backs or restates an earlier item, not a new line of support (`xradol`); `ru` (`x-N`) independent item N: a new line of support that would still matter if the other items were gone (`xrudol`); `re` (`x_…`) cite a label: agenda item, section code, slide, ticket id (`x_12`). Marker never says for or against: say that in ordinary words or with evidentiality on the claim. Endings: `-l` newly stated item, `-r` as in (N) above (needs a digit; digitless `xror` = blank), `-n` titled item name, `-m` around item N. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numbers/roles.ts)
form pos.x = (no English: a parser set member) | no job | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.pos.x | word | allowed
  slot: root pos.x {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  accept: xrobal zalazun vowurol. xrodol zazozon veruvol.
-->

To number the points of a list (*point 2:*, *firstly*) or to cite a label (*item 12*), put the number on `/x/`, the role of words like *therefore* that open a sentence and link it to the one before. The marker says how the point stands toward the other points: `#` is a plain numbered step, `+` backs up an earlier point, and `-` is a new, independent line of support. `_` cites a label instead. None of these is part of the sentence's own roles, unlike `/ɡ/` *the second page* or `/h/` *three times*.

| Marker | Writing | Discourse sense |
|--------|---------|-----------------|
| `ro` | `x#N` | **Neutral point N**: numbered item from the start, no independence framing (*point N:*, *note N:*, bare *(N)*). |
| `ra` | `x+N` | **Corroborating item N**: backs, restates, or same-directions an earlier item (*corroborating N:*, *echoing N:*). Legitimate for emphasis, clarity, teaching, or a related source, not a new line of support. |
| `ru` | `x-N` | **Independent item N**: a new line of support or consideration (*independent N:*, *distinct N:*). Would still matter if other listed items were gone. |
| `re` | `x_…` | **Cite a discourse label**: agenda item, section code, slide, ticket id (digits as label, not independence framing) (*regarding item 12; under 3.2*). |

Ordinary *firstly* / *secondly* is `x#N`:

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

The glosses show the plain number, a count for `ra` and a negative amount for `ru`. The marker does not say whether a point argues for or against; say that in ordinary words (or with evidentiality on the claim).

With `re`, the digits are a label you cite, such as an agenda item or a ticket id: `x_12` is *regarding item 12*.

The endings still apply. `-l` is a newly stated item, and `-r` with a digit is *as in (N) above* (digitless `xror` is a blank). `-n` is a titled item name, and `-m` is *around item N*.

### A number as a place on a scale {#number-as-degree}
<a id="place-on-a-scale"></a>
<!-- Agent summary: number on `/w/` = degree position right before an adjective or adverb. Only the ordinal marker gives a new reading: `w#N` (N from 2) = Nth place on that scale, in superlative shape: `zazozon zol gelazem.` the biggest → `zazozon zol wrodol gelazem.` the second biggest. Count starts at 2: first place is the superlative itself (`zazozon zol gelazem`, no number). Count or fraction on `/w/` (`w+3`) not used; *twice as big* = the factor, the `/h/` number `hradol`, placed after the adjective of an equative (taught later, with the factor). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 2 (src/grammar/numbers/roles.ts)
row number.reserved.degreeCount | word | open | rejects degreeNumber
  slot: w body(markers ro|ruo) ; w -r body(tails none, groups ..0) ; w body(markers ra|ru, digits 0, tails wu, groups ..0)
  note: Before an adjective a count could be a ratio (*twice as big*) or a difference (*bigger by two*), so no reading is guessable.
  advice: A factor is `hradol` / `hrudol` on `/h/`, after the adjective of an equative.
  also cites: number-roles.md#number-as-degree
  accept: zazozon zol wrodol gelazem.
  reject: zazozon zol wragel gelazem.
row number.reserved.degreeRank | word | open | rejects degreeNumber
  slot: w body(markers ro, value ..1) ; w body(markers ro, digits 1.., !plain) ; w body(markers ruo, digits 1..) ; w !-r body(markers ro|ruo, digits 0, !special) ; w body(markers ro|ruo, special)
  note: No learner reaches for these: English never says *the first biggest* or counts a scale from the end.
  advice: First place is the plain superlative (`zazozon zol gelazem.`); *second smallest* is `zuol` with `w#2`.
  accept: zazozon zol wrodol gelazem.
  reject: zazozon zol wruodol gelazem.
-->

On `/w/`, a number sits in the degree position right before an adjective or adverb ([clause](/clause#adjective-detail-w)), where it describes the word right after it. Only the ordinal marker gives a new reading: **`w#N`** (N from 2) is the place on that scale, in superlative shape. A scale right after a rank join of one item is a superlative ([rank joins](rank-joins.md#rank-joins)): `zazozon zol gelazem` is *Azozon is the biggest*. Put the rank right before the adjective:

> `zazozon zol wrodol gelazem.`
> [z-Azozon | z-rank/more | [w-2nd | g-big]]
>
> "Azozon is the second biggest."

The count starts at 2, because first place is the superlative itself: `zazozon zol gelazem`, with no number.

A count or a fraction on `/w/` (`w+3`) is not used. For *twice as big*, the factor is the `/h/` number `hradol`, placed after the adjective of an equative.

### A number as how likely {#number-as-stance-by-marker}
<a id="likelihood"></a>
<!-- Agent summary: `/th/` + number = stance on the whole claim: how likely, which numbered source, or how many hands. Spoken `thr…`. `ra` + digits (`th+N`) = N percent likely; digits already a percent 0–100, no `%` (`zalazun vowurol th+70.` probably, 70%). Digitless `th+` / `th-` (spelled `thral` / `thrul`) = likely / unlikely with no figure. `re` (`th_N`) = according to source N (footnote, reference, exhibit); digitless `th_` = per a source not named. `ro` (`th#N`, N from 2; `throgel` third-hand) = N-th hand: hands between the event and the speaker, any channel that is not first-hand. *30% unlikely* → likelihood of the claim itself (`th+70`). Not used: `th-N` with digits, `th#-N`, `th#1` (first-hand is a live look or a memory, each with its own channel word: `thugem`, `thevum`). Endings: `-m` about (`th~+70`), `-n` named level (`th@+95`), `-r` same likelihood as before (`th=+70`); digitless `thrar` how likely? under question, `thror` how many hands? -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 3 (src/grammar/numbers/roles.ts)
form pos.th = (no English: a parser set member) | no job | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.pos.th | word | allowed
  slot: root pos.th {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-roles.md#number-as-stance-by-marker, number-roles.md#number-as-stance-by-marker
  accept: zalazun vowurol th+70.
row number.reserved.stanceMinus | word | open | rejects stanceNumber
  slot: th body(markers ru, digits 1..)
  note: A minus on a likelihood (*30% unlikely*, or *30 points less likely*?) has no guessable reading.
  advice: Give the likelihood of the claim itself (`th+70`), or `thrul` with no figure.
  accept: zalazun vowurol thrul.
  reject: zalazun vowurol thrudol.
row number.reserved.stanceFromEnd | word | open | rejects stanceNumber
  slot: th body(markers ruo)
  note: An end-relative count of tellers has no guessable reading.
  advice: Count the hands from 2 (`throdol`).
  accept: zalazun vowurol throdol.
  reject: zalazun vowurol thruodol.
-->

A number on `/th/` is your [stance](/clause#stance-th) on the whole claim: how likely you think it is, or which numbered source it rests on. Spoken, it starts `thr…`, as in English *three*.

> `zalazun vowurol th+70.`
>
> 🔊 `zalazun vowurol thraremol.`
>
> z-Alazun | v-walk | th-70-percent-likely
>
> "Alazun is probably walking." (I'd put it at 70%)

| Marker | Writing | Stance sense |
|--------|---------|--------------|
| `ra` | `th+N` | **Likelihood N percent**: `th+70` *70% likely*; `th+99` *99% likely*. The digits are already a percent, 0–100; do not add `%`. |
| `ra` / `ru` | `th+` / `th-` | **likely** / **unlikely**, with no figure |
| `re` | `th_N` | **According to source N**: a footnote, reference, or exhibit label (`th_3` *per [3]*). Digitless `th_` = *per a source* you do not name. |
| `ro` | `th#N` | **N-th hand** (N from 2): how many hands stand between the event and you, on any channel that is not first-hand (`th#3` *third-hand*, a tertiary source). |

When you have no figure to give, leave the digits out. `th+` is spelled `thral` and `th-` is spelled `thrul`:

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

`th#N` counts how many hands stand between the event and you, on any channel that is not first-hand:

> `zalazun vowurol throgel.`
> z-Alazun | v-walk | th-3rd-hand
>
> "Alazun is walking, as I have it third-hand."

The count starts at 2. `th#1` is not used. First-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`).

The endings still apply. `-m` is *about* that likelihood (`th~+70` *roughly 70%*), `-n` is a named level (`th@+95` *at the 95% confidence level*), and `-r` is *the same likelihood as before* (`th=+70`). With no digits, `thrar` asks *how likely?* in a question, and `thror` asks *how many hands?*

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

#### Pick one {#intermediate-pick-one}

**1.** *Three more!* (three more punches to go) `yragel.` or `y_3.`

::: details Show answer
`yragel.`

y-three

**`ra`** adds to the count: *three more*. **`re`** (`y_3`) only reads out the digits, as a score.
:::

**2.** *Alazun punches for the third time.* `zalazun vabuvul hrogel.` or `zalazun vabuvul hragel.`

::: details Show answer
`zalazun vabuvul hrogel.`

z-Alazun | v-punch | h-3rd

A rank on `/h/` (**`ro`**) is the third time the event happens. A count (**`ra`**) is *three times*.
:::
