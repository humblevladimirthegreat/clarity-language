---
band: advanced
checkpoint:
  path: 105
  status: exists
  setting: a parking garage
  introduces: From the end (`#-` / `uo`{data-form=form.vowelSeries.closeBack}); stacked markers (`_-` / `+-`)
movedFrom:
  - from: /numbers.html#advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #from-the-end-end-relative-ordinal-marker-uo: 1 construction home, 11 grammar row cites (src/grammar/)
- #stacked-markers: 2 construction homes, 2 rejections, 27 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- stacked-markers.md
-->

# Stacked markers, from the end first {#stacked-markers-from-the-end-first}

To name a place counted from the last one, as in *second-to-last*, you give a rank number a marker that counts back from the end. That marker is one of four stacks of two marker symbols. The other three mark labels below zero, error bounds of plus or minus N, and calendar dates.

### From the end: end-relative ordinal marker **`#-`** / **`uo`{data-form=form.vowelSeries.closeBack}** {#from-the-end-end-relative-ordinal-marker-uo}
<a id="from-the-end"></a>
<a id="nth-from-the-end"></a>
<a id="negative-ordinal"></a>
<!-- Agent summary: place counted from the last one = rank number with marker `uo`{data-form=form.vowelSeries.closeBack}, written `#-`, spelled and spoken `ruo`{data-form=form.numberMarker.rankFromEnd} before the digit syllables and ending: `gruodol` = `g#-2` *2nd from the end* vs `grodol` *2nd* from the start (`zanal gruodol vuzuvem.`). Role letter + `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} → a number, not the join word `uo`{data-form=parser.JOIN_SERIES.rank/less}. Endings and marks as on other numbers: `g~#-2` about, `g@#-2` named, `g=#-2` resume, `g#-` (`gruol`) unspecified end-relative rank. `g#-1` = the last one, framed as counting from the end. Counts back among peers at one level, so no digitless exponent on `#-` and no landmark or special value of its own (the ends are `#e` / `#e-`): on a rank, an `/x/` point, or a prefix before a root. Other roles keep marker and digits: `h#-2` *for the 2nd-from-last time*, `v#-2` *come in 2nd from the end*, `y#-2` *Penultimate!*, `x#-1` / `x#-2` open an end-relative point. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #from-the-end-end-relative-ordinal-marker-uo | rows e6434e349e42 | prose 979172cbd68c | first stamp by agent 2026-12-18
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.reserved.rankFromEndSpecial | word | open | rejects specialValueMarker
  slot: family x body(markers ruo, tails mowa|mowu|bawa|bawu|wa|wu)
  note: The prefix rule gives no reading yet: a free special value on `#-` (`gruowal`) has none, so a kind in front of a root takes none from it
  also cites: stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo
  accept: zruobaxezuyol vayebel.
  reject: zruowaxobewom vayebel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #from-the-end-end-relative-ordinal-marker-uo | rows 43c12e9cf293 | prose 979172cbd68c | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/numbers/roles.ts)
form marker.ordinalEnd | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.marker.ordinalEnd | word | allowed
  slot: root marker.ordinalEnd {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo, stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo, phonotactics.md#number-word-exception, stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo, stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo, stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo, phonotactics.md#number-word-exception
  accept: zanal gruodol vuzuvem.
  teach: zanal gruodol vuzuvem. ; zazozon hruodol vowurol. ; yruodol.
-->

English counts from the last place with words like *penultimate* and phrases like *starting with the last one*. In Ageben you give the rank number the marker **`uo`{data-form=form.vowelSeries.closeBack}**, written `#-`. The [rank marker](/number-markers#marker-vowel-referential-identity) you know, `ro`{data-form=form.numberMarker.rank} (`#`), counts from the start, and this one counts back from the end. In the pair below, watch the marker after the role letter `g`{data-form=form.roleLetter.adjective}: `ro`{data-form=form.numberMarker.rank} in the first sentence and `ruo`{data-form=form.numberMarker.rankFromEnd} in the second.

> `zanal grodol vuzuvem.`
>
> [z-book | g-2nd] | v-exist
>
> "There is a second book."

> `zanal gruodol vuzuvem.`
>
> [z-book | g-2nd-from-end] | v-exist
>
> "There is a second-to-last book."

You say the marker's two vowels with `u`{data-form=form.vowelSeries.close} first: `#-` is spelled and pronounced **`ruo`{data-form=form.numberMarker.rankFromEnd}** before its digit syllables and ending, so `gruodol` is `g`{data-form=form.roleLetter.adjective} + `ruo`{data-form=form.numberMarker.rankFromEnd} + `do`{data-form=form.digit.two} (*2*) + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. Say the two vowels as two syllables. The join word `uo`{data-form=parser.JOIN_SERIES.rank/less} has the same two vowels, but a number has `r`{data-form=form.letter.approximant} right after its role letter, so a listener can tell the two apart.

The table shows other places from the end, then the [ending marks](/number-markers#number-endings) you use on any number: `~` for *about*, `@` for a title or official label, and `=` for a resume.

<!-- cheat-sheet: numbers -->
| Form | Reading |
|------|---------|
| **`g#-1`** | *1st from the end*: same referent as last place, framed as counting from the end (English *Starting with the last one*) |
| **`g#-2`** | *2nd from the end* / *penultimate* |
| **`g#-3`** | *3rd from the end* / *antepenultimate* |
| **`g~#-2`** | *about 2nd from the end* |
| **`g@#-2`** | named / titled *penultimate* (etc.) |
| **`g=#-2`** | resume that prior end-relative place |
| **`g#-`** | unspecified end-relative rank ([zero groups](/digitless-exponents#a-number-with-no-digits)) |

Each form is said the way `g#-2` is: `g#-1` is `gruobal`, `g#-3` is `gruogel`, and the endings give `gruodom` (`g~#-2`), `gruodon` (`g@#-2`) and `gruodor` (`g=#-2`). Use `g=#-2` when the place has been stated and you mean that same place again. With no digits, `g#-` (`gruol`) says the rank is counted from the end and gives no place, as a digitless number does for any marker.

`#-` counts back within the same generation, among peers at one level, so it takes no digitless exponent and has no landmark or special value of its own: the two ends are already `#e` and `#e-`. That holds on a plain rank, on an `/x/` point, and in front of a root, where a number becomes a prefix in a later lesson. Landmarks and the other special values, `#e` and `#e-` among them, are the next lesson.

`g#-1` is the last one. Use it when you are counting from the end and start there.

A number takes another role when you change its first letter, and the marker and digits stay. The next table gives the forms on `/h/`, `/v/`, `/y/`, and `/x/`.

| Form | Reading |
|------|---------|
| **`h#-2`** | *for the 2nd-from-last time* / *the penultimate time* |
| **`v#-2`** | *place / come in 2nd from the end* |
| **`y#-2`** | *Penultimate!* / *Second from last!* |
| **`x#-1`** | *1st-from-end point:* / *Starting with the last one:* |
| **`x#-2`** | *2nd-from-end point:* / *penultimate item:* |

The `/h/` form goes where an adverb goes and says which time this is, counted from the last time:

> `zazozon hruodol vowurol.`
>
> z-Azozon | h-2nd-from-end | v-walk
>
> "Azozon walks for the second-to-last time."

The `/v/` form is the whole verb: `zazozon vruodol.` is *Azozon comes in second from the end.* The `/y/` form stands alone as an exclamation (`yruodol.` *Penultimate!*). An `/x/` form opens a sentence and numbers it as a point in a list that you count from the end, as in `x#-1 zazozon vowurol.` *Starting with the last one: Azozon walks.*

### Stacked markers {#stacked-markers}
<!-- Agent summary: two marker symbols on one number word; a stack writes the symbols of its two vowels, and the vowels are spoken `u`{data-form=form.vowelSeries.close} first. `_-` = `rue`{data-form=form.numberMarker.negativeLabel}, a digit-string label whose value is negative (`gruebal` = floor −1; `al blurahal grebal` room 1 vs `al blurahal gruebal` room −1); `+-` = `rua`{data-form=form.numberMarker.errorBound}, a symmetric error bound ±N: a `/w/` word right before the number word it bounds, a `ra`{data-form=form.numberMarker.plus} / `ru`{data-form=form.numberMarker.minus} number with digits on `/ɡ/` or `/h/` (`wruagel` = ±3; `dogozelx wruabal grazal` = five cats, give or take one; `bozerom wruabal gradol` = two meters, give or take one); it grades that word alone, with anything else after it it has no reading, and `rua`{data-form=form.numberMarker.errorBound} on `/ɡ/` is not used; a plain bound is in the figure's units, `yo`{data-form=form.numberWord.percent} (`%`) makes it a percent of the figure, `yu`{data-form=form.numberWord.percentagePoints} (`%*`) percentage points before a figure in percent or points (`wruadoyul g+40%` = 40%, give or take two points); `#-` = `ruo`{data-form=form.numberMarker.rankFromEnd}, count from the end; `_#` = `roe`{data-form=form.numberMarker.labelRank}, a calendar date, day then month then year. Word = role letter, symbol stack, digits, ordinary number ending. These four are the whole set; `rao`{data-form=none} and `rae`{data-form=none} are not used. A plain label has no sign (`+44` → `_44`); a count and a rank are separate markers on separate words. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stacked-markers | rows 3133190d87ee | prose 3d53b338d1e3 | confirmed by agent 2026-12-22, prose unchanged
rows: 7 (src/grammar/numbers/roles.ts)
form marker.negativeLabel / marker.errorBound | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.marker.negativeLabel | word | allowed
  slot: root marker.negativeLabel {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: stacked-markers.md#stacked-markers
  accept: zazozon al blurahal gruebal vehohel.
  teach: zazozon al blurahal gruebal vehohel.
row number.marker.errorBound | word | allowed
  slot: root marker.errorBound {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: stacked-markers.md#stacked-markers, stacked-markers.md#stacked-markers, stacked-markers.md#stacked-markers, stacked-markers.md#stacked-markers
  accept: zazozon dogozelx wruabal grazal vayebel.
  teach: zazozon dogozelx wruabal grazal vayebel. ; zazozon bozerom wruabal gradol vowurol. ; zogozelx wruadoyul g+40% vehohel.
row number.errorBoundHost | partner | allowed | rejects degreeNumber
  slot: w family number body(markers rua)
  partner: after g|h family number body(markers ra|ru, digits 1..) [required, adjacent]
  also cites: stacked-markers.md#stacked-markers, stacked-markers.md#stacked-markers, stacked-markers.md#stacked-markers
  accept: zazozon dogozelx wruabal grazal vayebel.
  teach: zazozon dogozelx wruabal grazal vayebel.
  reject: zazozon zol wruabal gelazem.
row number.errorBoundPoints | partner | allowed | rejects boundPointsHost
  slot: w family number body(markers rua, percentPoints)
  partner: after family number body(percent) [required, adjacent, except w family number body(markers rua, percentPoints) + family number body(percentPoints)]
  also cites: stacked-markers.md#stacked-markers
  accept: zogozelx wruadoyul g+40% vehohel.
  teach: zogozelx wruadoyul g+40% vehohel.
  reject: zazozon dogozelx w+-2%* g+5 vayebel.
row number.reserved.boundOnG | word | closed | rejects boundOnG
  slot: g family number body(markers rua)
  decision: D-99
  advice: Put the bound on `/w/`, right before the figure it bounds (`wruabal grazal`).
  also cites: stacked-markers.md#stacked-markers
  accept: zazozon dogozelx wruabal grazal vayebel.
  teach: zazozon dogozelx wruabal grazal vayebel.
  reject: zazozon dogozelx grazal gruabal vayebel.
row number.reserved.stackRao | word | open
  slot: family number body(markers rao)
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? ((marker:rao body:…+) | (mark:~|@|=? marker:+#|#+ body:…*))
  note: No reading composes: labels carry no sign, and a count and a rank are separate markers on separate words.
  advice: Write a count and a rank as two number words.
  also cites: stacked-markers.md#stacked-markers, number-markers.md#marker-vowel-referential-identity, stacked-markers.md#stacked-markers, stacked-markers.md#stacked-markers, number-markers.md#marker-vowel-referential-identity
  reject: zazozon dogozelx grazal graobal vayebel.
row number.reserved.stackRae | word | open
  slot: family number body(markers rae)
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? marker:rae body:…+
  note: No reading composes: labels carry no sign, and a count and a rank are separate markers on separate words.
  advice: Write a count and a rank as two number words.
  also cites: stacked-markers.md#stacked-markers, stacked-markers.md#stacked-markers, stacked-markers.md#stacked-markers
  reject: zazozon dogozelx grazal graebal vayebel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stacked-markers | rows b5d64925b79e | prose 3d53b338d1e3 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/numbers/markers.ts)
row number.reserved.labelStackReversed | word | closed
  slot: family number body(markers rue)
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? mark:~|@|=? marker:#_ body:…*
  decision: D-92
  advice: The label below zero is written `_-` (`g_-1`).
  also cites: stacked-markers.md#stacked-markers
  accept: zazozon debebul g_-1 vozedal.
  reject: zazozon debebul g#_1 vozedal.
-->

Some numbers need two marks at once: a label for a value below zero, such as a basement floor, or a value with an uncertainty of plus or minus N, written `+-N`. A stack writes the symbols of its two vowels, and the vowels are spoken `u`{data-form=form.vowelSeries.close} first. So you spell and say **`rue`{data-form=form.numberMarker.negativeLabel}** for a negative digit-string label (`_-`) and **`rua`{data-form=form.numberMarker.errorBound}** for a symmetric error bound (`+-`). These stacked forms take the ordinary number endings, so a floor label or an error bound works as one number word.

Write the role letter, then the symbol stack, then the digits: `gruebal` labels a floor numbered −1, and `wruagel` gives an uncertainty of ±3.

<!-- cheat-sheet: numbers -->
| Symbol stack | Spelled and spoken marker | Use |
|--------------|---------------------------|-----|
| **`_-`** | `rue`{data-form=form.numberMarker.negativeLabel} | A digit-string label whose value is negative (for example, a below-ground floor label). |
| **`+-`** | `rua`{data-form=form.numberMarker.errorBound} | A symmetric error bound of ±N. |
| **`#-`** | `ruo`{data-form=form.numberMarker.rankFromEnd} | Count from the end ([from the end](#from-the-end)). |
| **`_#`** | `roe`{data-form=form.numberMarker.labelRank} | A calendar date, day then month then year ([time](/digit-strings#time)). |

A plain label and a label below zero differ in the marker, `re`{data-form=form.numberMarker.label} or `rue`{data-form=form.numberMarker.negativeLabel}. Here a room is labeled 1, and then −1:

> `zazozon al blurahal grebal vehohel.`
>
> z-Azozon | [in | [bl-room | g-_1.spelled]] | v-sit
>
> "Azozon sits in room 1."

> `zazozon al blurahal gruebal vehohel.`
>
> z-Azozon | [in | [bl-room | g-negative-label-1]] | v-sit
>
> "Azozon sits in room −1."

An error bound is a `/w/` word. It goes right before the number word it bounds and grades that word alone, as any `/w/` word grades the word after it. In this sentence it bounds the count `grazal`:

> `zazozon dogozelx wruabal grazal vayebel.`
>
> z-Azozon | [d-cat-x | [w-plus-minus-1 | g-five]] | v-see
>
> "Azozon sees five cats, give or take one."

Without `wruabal`, the sentence says *Azozon sees five cats* and gives no bound.

The number after the bound is a count or an amount with digits, on `/ɡ/` or on `/h/`. In a measure, the amount comes after its unit, so the bound stands between the two:

> `zazozon bozerom wruabal gradol vowurol.`
>
> z-Azozon | [b-meter | [w-plus-minus-1 | g-two]] | v-walk
>
> "Azozon walks two meters, give or take one."

A bound with anything else after it has no reading: an adjective, an adverb, a rank, a noun. On `/ɡ/`, `rua`{data-form=form.numberMarker.errorBound} is not used: the bound is the `/w/` word before the figure, not a second `/ɡ/` word after it.

A plain bound is in the units of its figure, so `wruabal grazal` is five, give or take one. The bound also takes `yo`{data-form=form.numberWord.percent} and `yu`{data-form=form.numberWord.percentagePoints}, which no other stacked marker does. With `yo`{data-form=form.numberWord.percent} (`%`) the bound is a percent of the figure it grades, so `wruazayol` before a count of 100 is ±5. With `yu`{data-form=form.numberWord.percentagePoints} (`%*`) the bound is in percentage points, so the figure after it must itself be in percent or in points. Here a share of 40% has a margin of two points:

> `zogozelx wruadoyul g+40% vehohel.`
>
> [z-cat-x | [w-plus-minus-2yu.spelled | g-40yo]] | v-sit
>
> "40% of the cats sit, give or take two points."

You've used the last two rows already. `ruo`{data-form=form.numberMarker.rankFromEnd} counts from the end, as in the section before this one. `roe`{data-form=form.numberMarker.labelRank} marks a calendar date, as in `h_#22,7` *on 22 July*.

The comma in a date works as on any rank ([group separator](/digitless-exponents#group-separator)): the inner place comes first, so the day comes before the month.

These four are the whole set. Two other pairs, `rao`{data-form=none} and `rae`{data-form=none}, have no reading and are not used. A plain label has no sign (a dialing code `+44` is written `_44`), and a count and a rank are separate markers on separate words.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a parking garage

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *car* | `ugaval` | 🚗 |
| *parking* | `ebahal` | 🅿️ |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *see* | `vayebel` |
| *sit* | `vehohel` |
| *stand* | `vuzuvel` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *A second-to-last car stands.*

::: details Show answer
`zugaval gruodol vuzuvel.`

[z-car | g-2nd-from-end] | v-stand
:::

**2.** *Ahelan sees parking −2.* (a label below zero)

::: details Show answer
`zahelan debahal gruedol vayebel.`

z-Ahelan | [d-parking | g-negative-label-2] | v-see
:::

**3.** *Alazun sees three cars, give or take one.*

::: details Show answer
`zalazun dugavalx wruabal gragel vayebel.`

z-Alazun | [d-car-x | [w-plus-minus-1 | g-three]] | v-see
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zebahal gruodol vuzuvem.`

::: details Show answer
[z-parking | g-2nd-from-end] | v-exist

*There is a second-to-last parking stall.*
:::

**2.** `x#-2 zazozon vehohel.`

::: details Show answer
🔊 `xruodol zazozon vehohel.`

x-2nd-from-end.short | z-Azozon | v-sit

*Penultimate item: Azozon sits.*
:::

**3.** `zugaval hruodol vehohel.`

::: details Show answer
z-car | h-2nd-from-end | v-sit

*The car sits here for the second-to-last time.*
:::

#### Pick one {#advanced-pick-one}

**1.** *There is a second car.* `zugaval grodol vuzuvem.` or `zugaval gruodol vuzuvem.`

::: details Show answer
`zugaval grodol vuzuvem.`

[z-car | g-2nd] | v-exist

**`ro`{data-form=form.numberMarker.rank}** counts from the start; **`ruo`{data-form=form.numberMarker.rankFromEnd}** would be second from the end.
:::

**2.** *Azozon sees parking −1.* (a floor label below zero) `zazozon debahal gruebal vayebel.` or `zazozon debahal gruobal vayebel.`

::: details Show answer
`zazozon debahal gruebal vayebel.`

z-Azozon | [d-parking | g-negative-label-1] | v-see

**`rue`{data-form=form.numberMarker.negativeLabel}** (`_-`) labels a value below zero; **`ruo`{data-form=form.numberMarker.rankFromEnd}** (`#-`) would count from the end: the last stall.
:::
