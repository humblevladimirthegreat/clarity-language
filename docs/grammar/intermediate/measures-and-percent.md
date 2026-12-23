---
band: intermediate
checkpoint:
  path: 90
  status: exists
  setting: a pharmacy
  introduces: >-
    Percent vs points; fractions; measure phrases — as taught in this stage
  notes: >-
    Top up the existing checkpoint: its letter-code and range items moved off, so it is short of Ageben → English and
    decision items and of review roots. Digit-string labels and clock / calendar time are Beginner on
    `digit-strings.md`. One topic per item
movedFrom:
  - from: /numbers-applied.html
    note: Public URL after renaming numbers-applied.md to measures-and-percent.md.
  - from: /measures-and-percent.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #measure-phrases: 1 construction home, 1 rejection, 13 grammar row cites (src/grammar/)
- #stock-units: 1 grammar row cite (src/grammar/)
- #percent-and-percentage-points: 1 construction home, 4 rejections, 21 grammar row cites (src/grammar/)
- #fractions: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- measures-and-percent.md
-->

# Measures and percent {#measures-and-percent}
<a id="numbers-applied"></a>

You already use a number word to count. You can also give an amount of a unit (*two meters*) by putting a number on the unit's noun, a percent of a whole by adding two letters after the number's digits, and a fraction of a whole by using a minus number. How the number word itself is built (markers, endings, writing) is in [numbers](/numbers); unspecified amounts, exponents, and the spoken comma are in [digitless and exponents](digitless-exponents.md).

### Measure phrases {#measure-phrases}
<a id="units"></a>
<a id="unit-amount"></a>
<a id="si-units"></a>
<!-- Agent summary: amount of a unit (*two meters*) = unit noun in abstract `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} + `/ɡ/` number after it, like a count on a noun: `zazozon bozerom gradol vowurol.` = Azozon walks two meters. Unit = abstract sense of an ordinary root (`ozerol` set-square → `ozerom` meter); say that word, never a Latin abbreviation (`m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `kg`, `s`). Amount takes number endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} exact, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about (`zazozon bozerom gradom vowurol.` = about two meters); unit takes ordinary word endings; unit phrase already mentioned → resume with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`bozeror`). Role letter on the unit: `/b/` extra noun (`bozerom g+2`), subject / object (`zazerom g+3`; `zazozon duberem grazal vayebel.` = sees five grams); `/ɡ/` unit after a noun (`zodozel gozerom g+2` = a two-meter dog) = modifier, rare → prefer `/b/` or a freestanding noun phrase. Price (*for five grams*) = the measure phrase in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after `heham` (`zazozon danal heham bluberem grazal veham.` = Azozon trades a book for five grams). The amount hosts nothing → no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it; a plain `/b/` there = the recipient (`zazozon duberem grazal balazun varal.` = pays Alazun five grams). Stock units: 20 roots, unit = `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, everyday meaning = `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} on the same root (`ugorul` hourglass / `ugorum` hour); groups: rows 1–9 the metric units + the minute (meter … candela), five clock and calendar lengths (hour … year), four customary (inch, foot, mile, pound), heat grade, percentage point. Quantity words (`arolem` heavy, `godurom` duration) = ordinary roots, not units. Shorthand `bugorum g+3` = spelled `bugorum gragel`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #measure-phrases | rows 15d7441ddcc9 | prose 2cfcd2f33293 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/numbers/measures.ts)
row slotlessHost | predicate | closed | rejects slotlessHost
  slot: b
  on failure: at HostedB|HostedOdo after any
  decision: D-45
  advice: A plain `/b/` word after the amount is the recipient (`zazozon duberem grazal balazun varal.`).
  also cites: measures-and-percent.md#measure-phrases
  accept: zazozon thevum blugorum grugel vowurol bahelan.
  teach: zazozon duberem grazal balazun varal.
  reject: zazozon thevum blugorum grugel blahelan vowurol.
row slotlessHost.unit | predicate | closed | rejects slotlessHost
  slot: b bl
  predicate: enforceLocks (kept as code)
  decision: D-45
  advice: A plain `/b/` word after the amount is the recipient (`zazozon duberem grazal balazun varal.`).
  also cites: measures-and-percent.md#measure-phrases
  accept: zazozon duberem grazal balazun varal.
  teach: zazozon duberem grazal balazun varal.
  reject: zazozon duberem grazal blalazun varal.
-->

To say how much of a unit you mean (*two meters*, *three hours*), use the unit's noun and put the amount after it as a `/ɡ/` number, the same way a count goes on a noun. Each metric or everyday unit is the [abstract](/word-endings#abstract-m) sense of an ordinary root, so the unit noun ends in `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: `ozerol` is a set-square, and `ozerom` is a meter. Say that word, not a Latin abbreviation (`m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `kg`, `s`).

> `zazozon bozerom gradol vowurol.`
>
> z-Azozon | [b-meter | g-two] | v-walk
>
> "Azozon walks two meters."

The amount is a number word like any other, so it takes the usual number endings. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, as in `gradol`, the amount is exact. With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} it is approximate, *about two*:

> `zazozon bozerom gradom vowurol.`
>
> z-Azozon | [b-meter | g-two.about] | v-walk
>
> "Azozon walks about two meters."

The unit noun takes ordinary word endings. Once the unit phrase has been mentioned, resume it with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`bozeror`), as you resume any noun.

The role letter on the unit noun says what role the measure has in the sentence. In both sentences above it is `/b/`, an extra noun. With `/d/`, the measure is the object:

> `zazozon duberem grazal vayebel.`
>
> z-Azozon | [d-gram | g-five] | v-see
>
> "Azozon sees five grams."

<!-- cheat-sheet: numbers -->
| Ageben | Use | English |
|--------|-----|---------|
| `bozerom g+2` | extra noun (`/b/`) | *two meters* |
| `zazerom g+3`; `duberem g+5` | subject / object / … | *three seconds*; *five grams* |
| `gozerom g+2` after a noun (`zodozel gozerom g+2`) | modifier on a noun | *a two-meter dog* (rare; prefer unit as `/b/` or a freestanding noun phrase) |

In the second row, `zazerom g+3` is *three seconds* as a subject. The third row puts the unit in `/ɡ/` after another noun (`zodozel gozerom g+2`, *a two-meter dog*), and that is rare. When a measure describes a noun, prefer the unit as a `/b/` word or as a noun phrase of its own.

For a price (*for five grams*), put the same measure phrase in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after the [exchange](/relations#exchange) word `heham`, whose `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word names what is given in return.

> `zazozon danal heham bluberem grazal veham.`
>
> z-Azozon | d-book | [h-in-exchange-for | [bl-gram | g-five]] | v-convertibility
>
> "Azozon trades a book for five grams."

The amount itself hosts nothing, so no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word comes after it. A plain `/b/` word there is the recipient:

> `zazozon duberem grazal balazun varal.`
>
> z-Azozon | [d-gram | g-five] | b-Alazun | v-pay
>
> "Azozon pays Alazun five grams."

#### Stock units {#stock-units}

Each unit word reuses an ordinary root whose everyday meaning suggests the unit. The **Literal on same root** column gives that everyday meaning, and the **Cue** column says how it points to the unit.

<!-- cheat-sheet: numbers -->
| SI / everyday unit | Unit root (metaphor) | Example | Literal on same root | Cue |
|--------------------|----------------------|---------|----------------------|-----|
| meter | `ozero` *meter* | `bozerom g+2` | `ozerol` *set-square* | 📐: exact length |
| gram | `ubere` *gram* | `buberem g+5` | `uberel` *pound* (banknote) | 💷: standard mass |
| second | `azero` *second* | `bazerom g+3` | `azerol` *stopwatch* | ⏱️: short tick |
| minute | `umuro` *minute* | `bumurom g+5` | `umurol` *three-o'clock* | 🕒: the hand steps one minute at a time |
| liter | `umuda` *liter* | `bumudam g+1` | `umudal` *milk* | 🥛: a carton of milk is a liter |
| ampere | `ogava` *ampere* | `bogavam g+2` | `ogaval` *cable-car* | 🚠: current along a line |
| kelvin | `uzule` *kelvin* | `buzulem g+300` | `uzulel` *ice* | 🧊: thermodynamic temperature |
| mole | `omowe` *mole* | `bomowem g+1` | `omowel` *microscope* | 🔬: amount of substance |
| candela | `owe` *candela* | `bowem g+100` | `owel` *lightbulb* | 💡: luminous intensity |
| hour (civil duration) | `ugoru` *hour* | `bugorum g+3` | `ugorul` *hourglass* | ⏳: civil hour block |
| day | `azuro` *day* | `bazurom g+2` | `azurol` *sunrise* | 🌅: sunrise to sunrise |
| week | `ogoro` *week* | `bogorom g+1` | `ogorol` *calendar* | 📅: one row of the calendar page |
| month | `amalo` *month* | `bamalom g+6` | `amalol` *moon* | 🌙: one lunar cycle |
| year | `ovuva` *year* | `bovuvam g+10` | `ovuval` *fireworks* | 🎆: fireworks greet each new year |
| inch | `ebuvu` *inch* | `bebuvum g+3` | `ebuvul` *pinch* | 🤏: about a finger-pinch |
| foot | `evobo` *foot-length* | `bevobom g+6` | `evobol` *foot* | 🦶: about one foot long |
| mile | `unoba` *mile* | `bunobam g+2` | `unobal` *boot* | 🥾: a long walk |
| pound | `awoba` *pound-mass* | `bawobam g+5` | `awobal` *shopping-bag* | 🛍️: sold by the pound |
| heat grade (not kelvin) | `overo` *temperature* | `boverom g+37` | `overol` *thermometer* | 🌡️: how hot or cold |
| percentage point | `oduru` *percentage point* | `bodurum g+2` | `odurul` *divide* | ➗: a whole divided into a hundred steps |

In every row the unit is the `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} word and the everyday meaning is the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} word on the same root: `ugorul` is an hourglass, and `ugorum` is an hour. Learn the rows in groups, in the order of the table. The first nine rows run from the meter to the candela: the metric units, and the minute beside the second. Next are five lengths of clock and calendar time, from the hour to the year, and then four customary units: inch, foot, mile and pound. The last two rows are the heat grade, for how hot or cold something is when you don't mean kelvin, and the percentage point.

A few of these roots are one letter apart. Learn each pair together: `ugorum` *hour* and `ogorom` *week*, `azerom` *second* and `azurom` *day*, `ozerom` *meter* and `overom` *temperature*.

Words for a quantity itself (*heavy*, *flow*, *time* as a continuum, …) are ordinary roots (`arolem` *heavy*, `godurom` *duration*, …). They aren't units.

The tables write each amount in shorthand. Spelled out, `bugorum g+3` is `bugorum gragel` *three hours*.

### Percent and percentage points {#percent-and-percentage-points}
<!-- Agent summary: percent of a whole = count number (`ra`{data-form=form.numberMarker.plus} / `ru`{data-form=form.numberMarker.minus}) with `yo`{data-form=form.numberWord.percent} after its digits, on the noun for the whole in the `/ɡ/` role of a count: `zogozelx g+25%` (spoken `zogozelx gradozayol`) = 25% of the cats. `yo`{data-form=form.numberWord.percent} = a portion of the whole; no `yo`{data-form=form.numberWord.percent} = a count (`zogozelx g+25 vehohel.` 25 cats sit / `zogozelx g+25% vehohel.` 25% of the cats sit). `yu`{data-form=form.numberWord.percentagePoints} = percentage points, point-scale amount or delta (`gradoyul` two percentage points / `gradoyol` two percent); both = digits ÷ 100. Order in the word: integer digits, optional `ye`{data-form=form.numberWord.decimalPoint} + fractional digits, `yo`{data-form=form.numberWord.percent} or `yu`{data-form=form.numberWord.percentagePoints}, ending (`g+2.5%` = `gradoyezayol`); say the digits you mean (`g+100%` = `grabamomoyol`). `ra`{data-form=form.numberMarker.plus} / `ru`{data-form=form.numberMarker.minus} only; at most one `yo`{data-form=form.numberWord.percent} / `yu`{data-form=form.numberWord.percentagePoints} group; no `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} in that word; endings `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} exact, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about (`gradozayom`), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named label, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume. Writing: `%` = `yo`{data-form=form.numberWord.percent}, `%*` = `yu`{data-form=form.numberWord.percentagePoints}, sign `+` / `-`. Points changed in a clause → measure phrase on `oduru`: `zuderem bodurum gradol vabuhom.` = the cost rose two percentage points; `zuderem gradoyol` = two percent of the cost. Fractions, one reason: `g-N` right after a noun divides (one part in N, N ≥ 2; `ru`{data-form=form.numberMarker.minus} divides, as in `hrugel`), unless the noun is a unit, which can take a negative amount. Plain noun: `zogozelx grudol vehohel.` half of the cats sit / `zogozelx gradol vehohel.` two cats sit; `zedudal grugel vehohel.` a third of the tea. N parts of M = `g+N` then `g-M` (`zogozelx gradol grugel vehohel.` two thirds of the cats). Unit: `bozerom grudol` = minus 2 meters → for a fraction of a unit put a count first, even a count of one (`zazozon vowurol bugorum grabal grugel.` a third of an hour); a count then a minus is always a fraction. Half of a unit also `bozerom g+0.5`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #percent-and-percentage-points | rows aa019b4543f4 | prose eb7b6b8d7595 | confirmed by agent 2026-12-22, prose unchanged
rows: 5 (src/grammar/numbers/measures.ts)
form percent | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.percent | word | allowed
  slot: root percent {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: digitless-exponents.md#exponents, measures-and-percent.md#percent-and-percentage-points, measures-and-percent.md#percent-and-percentage-points, measures-and-percent.md#percent-and-percentage-points, measures-and-percent.md#percent-and-percentage-points, measures-and-percent.md#percent-and-percentage-points, measures-and-percent.md#percent-and-percentage-points, digitless-exponents.md#exponents
  accept: zogozelx g+25% vehohel.
  teach: zogozelx g+25% vehohel.
  reject: zogozelx gradoyoyezal vehohel.
row number.percentMarker | word | allowed | rejects percentMarker
  slot: family number|x body(markers ro|ruo|rue|re, percent) ; family number|x body(markers ro|ruo|rue|re, percentPoints) ; z|d|b|v|g|h|th|y|x family number|x body(markers rua, percent) ; z|d|b|v|g|h|th|y|x family number|x body(markers rua, percentPoints)
  also cites: stacked-markers.md#stacked-markers, measures-and-percent.md#percent-and-percentage-points
  accept: zogozelx g+25% vehohel.
  teach: zogozelx g+25% vehohel. ; zogozelx wruadoyul g+40% vehohel.
  reject: zogozelx g#25% vehohel.
row number.percentGroups | word | allowed | rejects percentGroups
  slot: family number|x body(percentGroups 2..)
  also cites: measures-and-percent.md#percent-and-percentage-points
  accept: zogozelx g+2,300% vehohel.
  teach: zogozelx g+25% vehohel.
  reject: zogozelx g+2%,300% vehohel.
row number.percentNotLast | word | allowed | rejects percentNotLast
  slot: family number|x body(percentNotLast)
  accept: zogozelx g+2,300% vehohel.
  teach: zogozelx g+25% vehohel.
  reject: zogozelx g+2%,300 vehohel.
row number.percentExponent | word | allowed | rejects percentExponent
  slot: family number|x body(percent, exponent) ; family number|x body(percentPoints, exponent)
  also cites: measures-and-percent.md#percent-and-percentage-points, measures-and-percent.md#percent-and-percentage-points
  accept: zogozelx g+2000% vehohel.
  teach: g+100%
  reject: zogozelx g+2e3% vehohel.
-->

To give a percent of a whole (*25% of the cats*), end the digits of a count number (`ra`{data-form=form.numberMarker.plus} / `ru`{data-form=form.numberMarker.minus}) with **`yo`{data-form=form.numberWord.percent}**. Put the number on the noun for the whole, in the same `/ɡ/` role as a count (`zogozelx gragel` is *three cats*). With `yo`{data-form=form.numberWord.percent} the number is a portion of the whole, not a count of it.

> `zogozelx g+25%`
>
> 🔊 `zogozelx gradozayol`
>
> z-cat-x | g-25yo
>
> "25% of the cats"

Leave `yo`{data-form=form.numberWord.percent} out and the same digits count the cats. Here are both in a sentence, the count first:

> `zogozelx g+25 vehohel.`
>
> 🔊 `zogozelx gradozal vehohel.`
>
> [z-cat-x | g-25] | v-sit
>
> "25 cats sit."

> `zogozelx g+25% vehohel.`
>
> 🔊 `zogozelx gradozayol vehohel.`
>
> [z-cat-x | g-25yo] | v-sit
>
> "25% of the cats sit."

With **`yu`{data-form=form.numberWord.percentagePoints}** in the same place, the digits are percentage points: `gradoyol` is *two percent*, and `gradoyul` is *two percentage points*. They measure different things. For example, a rate of 10% that rises by two percentage points is 12%, and one that rises by two percent is 10.2%.

<!-- cheat-sheet: numbers -->
| Ageben | Use | English |
|--------|-----|---------|
| **`yo`{data-form=form.numberWord.percent}** | percent (portion of a whole) | everyday percent figure (`25` in `25%`); those digits ÷ 100 |
| **`yu`{data-form=form.numberWord.percentagePoints}** | percentage points (point-scale amount or delta) | point figure (`2` in `+2%*`); those digits ÷ 100 |

The digits before `yo`{data-form=form.numberWord.percent} or `yu`{data-form=form.numberWord.percentagePoints} follow the [normal digit rules](digitless-exponents.md#exponents), so `ye`{data-form=form.numberWord.decimalPoint}, the decimal point, can stand among them: `g+2.5%` is spoken `gradoyezayol`. Say the digits you mean. For *100%* that is all three, `g+100%`, spoken `grabamomoyol`.

Inside the number word the order is fixed: the integer digits, then `ye`{data-form=form.numberWord.decimalPoint} and the fractional digits if there are any, then `yo`{data-form=form.numberWord.percent} or `yu`{data-form=form.numberWord.percentagePoints}, then the ending. Only a `ra`{data-form=form.numberMarker.plus} or `ru`{data-form=form.numberMarker.minus} number takes `yo`{data-form=form.numberWord.percent} or `yu`{data-form=form.numberWord.percentagePoints}. The word has at most one `yo`{data-form=form.numberWord.percent} or `yu`{data-form=form.numberWord.percentagePoints} group, and you leave the exponent syllables `wa`{data-form=form.numberWord.exponentUp} and `wu`{data-form=form.numberWord.exponentDown} off it. The endings still apply: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} exact, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about (`gradozayom` *about 25%*), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} a named label, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} a resume.

In [preferred writing](number-markers.md#writing-preferred-shorthand), the shorthand with Arabic digits, `%` after the digits stands for spoken `yo`{data-form=form.numberWord.percent} and `%*` for spoken `yu`{data-form=form.numberWord.percentagePoints}. The sign is still the marker `ra`{data-form=form.numberMarker.plus} or `ru`{data-form=form.numberMarker.minus}, written `+` or `-`.

To say by how many points something changed in a clause (*the cost rose two points*), use a [measure phrase](#measure-phrases), a unit noun with its amount after it. The unit root is `oduru` *percentage point*, and the phrase works the same way as *two hours*.

> `zuderem bodurum gradol vabuhom.`
>
> z-cost | [b-percentage-point | g-two] | v-rise
>
> "The cost rose two percentage points."

With `yo`{data-form=form.numberWord.percent} on the cost instead, `zuderem gradoyol` is *two percent of the cost*.

#### Fractions (*half of*) {#fractions}

To name one part of a whole (*half of the cats*, *a third of the tea*), put a minus number **`g-N`** right after the noun. A minus number has the marker `ru`{data-form=form.numberMarker.minus}, and here `ru`{data-form=form.numberMarker.minus} divides, as it does on an `/h/` number, where `hrugel` is *divided by three*. With N of 2 or more, the word names one part in N.

Watch the marker, because a plus number in the same place is a count. The first sentence has `gradol`, with `ra`{data-form=form.numberMarker.plus}, and the second has `grudol`, with `ru`{data-form=form.numberMarker.minus}:

> `zogozelx gradol vehohel.`
>
> [z-cat-x | g-two] | v-sit
>
> "Two cats sit."

> `zogozelx grudol vehohel.`
>
> [z-cat-x | g-half-of] | v-sit
>
> "Half of the cats sit."

*A third of the tea* is built the same way:

> `zedudal grugel vehohel.`
>
> [z-tea | g-third-of] | v-sit
>
> "A third of the tea sits there."

To say how many parts, put the count first and the fraction after it: `g+N` then `g-M` is *N parts of M*. English *two thirds* is the same two words in the same order.

> `zogozelx gradol grugel vehohel.`
>
> [z-cat-x | g-two | g-third-of] | v-sit
>
> "Two thirds of the cats sit."

`g-N` right after a noun divides, unless the noun is a [measure](#measure-phrases) unit, which can take a negative amount: `bozerom grudol` is *minus 2 meters*. For a fraction of a unit, put a count first, even when the count is one. A count then a minus is always a fraction, since a unit takes one amount:

> `zazozon vowurol bugorum grabal grugel.`
>
> z-Azozon | v-walk | [b-hour | g-one | g-third-of]
>
> "Azozon walks for a third of an hour."

You can also give *half* of a unit as a decimal (`bozerom g+0.5`).

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a pharmacy

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *bottle* | `ubodal` | 🍼 |
| *meter* | `ozerom` | 📐 from *set square* |
| *hour* | `ugorum` | ⏳ from *hourglass* |
| *cost* | `uderem` | 💵 from *dollar* |
| *percentage point* | `odurum` | ➗ from *divide* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *pill* | `ebebul` |
| *walk* | `vowurol` |
| *see* | `vayebel` |
| *growth* | `elom` |
| *pay* | `varal` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *25% of the pills.*

::: details Show answer
`zebebulx g+25%`

🔊 `zebebulx gradozayol`

z-pill-x | g-25yo
:::

**2.** *Azozon walks two meters.*

::: details Show answer
`zazozon bozerom gradol vowurol.`

z-Azozon | [b-meter | g-two] | v-walk
:::

**3.** *The cost grew two percentage points.*

::: details Show answer
`zuderem bodurum gradol velom.`

z-cost | [b-percentage-point | g-two] | v-growth

A change in points is a measure phrase on `oduru`, like *two hours*. **`yo`{data-form=form.numberWord.percent}** (`zuderem gradoyol`) would be two percent of the cost.
:::

**4.** *Two thirds of the pills.*

::: details Show answer
`zebebulx gradol grugel`

[z-pill-x | g-two] | g-third-of
:::

**5.** *Azozon pays a bottle for two hours.*

::: details Show answer
`zazozon dubodal heham blugorum gradol varal.`

z-Azozon | d-bottle | [h-in-exchange-for | [bl-hour | g-two]] | v-pay

A price is the measure phrase in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after `heham`.
:::



#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zubodalx g+50%`

::: details Show answer

🔊 `zubodalx grazamoyol`

z-bottle-x | g-50yo

*50% of the bottles.*
:::

**2.** `zubodalx gragel gruhul`

::: details Show answer

[z-bottle-x | g-three] | g-quarter-of

*Three quarters of the bottles.*
:::

**3.** `zazozon vowurol bugorum gradom.`

::: details Show answer
z-Azozon | v-walk | [b-hour | g-two.about]

*Azozon walks for about two hours.*
:::

**4.** `zazozon dubodalx g+25% vayebel.`

::: details Show answer
🔊 `zazozon dubodalx gradozayol vayebel.`

z-Azozon | [d-bottle-x | g-25yo] | v-see

*Azozon sees 25% of the bottles.*
:::


#### Pick one {#intermediate-pick-one}

**1.** *a third of the pills* `zebebulx grugel` or `zebebulx gragel`

::: details Show answer
`zebebulx grugel`

z-pill-x | g-third-of

Marker **`ru`{data-form=form.numberMarker.minus}** divides: *a third of*; **`ra`{data-form=form.numberMarker.plus}** is three pills.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon walks for half an hour.* <!-- lint: error -->`zazozon vowurol bugorum grudol.`

::: details Show answer
`zazozon vowurol bugorum grabal grudol.`

z-Azozon | v-walk | [b-hour | g-one | g-half-of]

`g-N` right after a noun divides, unless the noun is a unit, which can take a negative amount (*minus two hours*). Put the count first: *one*, then *half of*.
:::

## See also

- Number-word anatomy (markers, endings, exponents): [Numbers](/numbers)
- Numeric prefixes (`NUMxROOT`): [Numeric prefixes](/numeric-derivation)
- Measured differentials on comparative scales: [Comparatives](/comparatives)
