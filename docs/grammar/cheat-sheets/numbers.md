---
pageClass: cheat-sheet
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost (src/english-helper/load.ts)
Inbound links: npm run page-refs -- cheat-sheets/numbers.md
-->

<PrintButton />

# Numbers cheat sheet {#numbers-cheat-sheet}

This sheet summarizes [numbers](/numbers), [digit-strings and time](/digit-strings), [digitless and exponents](/digitless-exponents), and [numbers in use](/measures-and-percent). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced. Written shorthand is used from two digits up; zero, one digit, or none stays spelled.

## Building a number word {#build}

A number word is one word: role letter, marker, one syllable per digit, ending. `gragel` is *three*.

| Digit | Syllable | Digit | Syllable |
|-------|----------|-------|----------|
| [1](/numbers#counts) | `ba`{data-form=form.digit.one} | [6](/numbers#counts) | `vo`{data-form=form.digit.six} |
| [2](/numbers#counts) | `do`{data-form=form.digit.two} | [7](/numbers#counts) | `re`{data-form=form.digit.seven} |
| [3](/numbers#counts) | `ge`{data-form=form.digit.three} | [8](/numbers#counts) | `lu`{data-form=form.digit.eight} |
| [4](/numbers#counts) | `hu`{data-form=form.digit.four} | [9](/numbers#counts) | `na`{data-form=form.digit.nine} |
| [5](/numbers#counts) | `za`{data-form=form.digit.five} | [0](/numbers#counts) | `mo`{data-form=form.digit.zero} |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Count](/numbers#counts) | `zogozelx gragel vuzuvem.` | *There are three cats.* | B |
| [Count, many digits](/numbers#counts): one word | `gradomol` | *twenty* | B |
| [Ordinal](/numbers#ordinals): `ro`{data-form=form.numberMarker.rank} for `ra`{data-form=form.numberMarker.plus} | `zanal grodol vuzuvem.` | *There is a second book.* | B |
| [More than one](/numbers#more-than-one) | `zogozelx gral vuzuvem.` | *There is more than one cat.* | B |

### The marker {#marker}

<!-- cheat-sheet: numbers -->
| Marker | Writing | Use | Example | Stage |
|--------|---------|-----|---------|-------|
| [`a`{data-form=parser.JOIN_SERIES.and}](/number-markers#marker-vowel-referential-identity) | `+` | positive count or amount | `g+3` *three cats*; `b+12` *of size 12* | B |
| [`u`{data-form=parser.JOIN_SERIES.not}](/number-markers#marker-vowel-referential-identity) | `-` | negative amount | `d-3` *−3* (object); `z-`{data-form=form.roleLetter.subject+form.writtenMarker.minus} *some negative amount*; `g-2` a signed measure | I |
| [`o`{data-form=parser.JOIN_SERIES.rankMore}](/number-markers#marker-vowel-referential-identity) | `#` | rank from the start | `g#2` *the second page*; `z#2` *second* (as subject) | B |
| [`e`{data-form=parser.JOIN_SERIES.orExactlyOne}](/number-markers#marker-vowel-referential-identity) | `_` | digit-string label or code | `g_12` *room 12*; `d_5551234`; `d_` *some code* | I |

A sign applies once to the whole word; a label never takes one. In other roles the number stays an amount, rank, or code:

<!-- cheat-sheet: numbers -->
| Prefix | Use | English | Stage |
|--------|-----|---------|-------|
| [`/ɡ/`](/number-markers#parts-of-speech-on-numbers) | modifier after the noun | *three cats*, *the second page*, *room 12* | I |
| [`/z/`](/number-markers#parts-of-speech-on-numbers) | subject | the value, code, or rank as subject | I |
| [`/d/`](/number-markers#parts-of-speech-on-numbers) | direct object | a code being dialed or a value being stated | I |
| [`/b/`](/number-markers#parts-of-speech-on-numbers) | extra noun | *of size 12* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Number as subject](/number-markers#parts-of-speech-on-numbers) | `zragel vezuvel.` | *Three are sleeping.* | I |

<PageBreak />

### The ending {#ending}

<!-- cheat-sheet: numbers -->
| Written | Spoken | Use | Stage |
|---------|--------|-----|-------|
| [*(none)*](/number-markers#number-endings): `g+3`, `g+`, [`d_12`](/number-markers#ending-marks-second-slot-after-pos) | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | exact, newly stated | B |
| [`~`](/number-markers#number-endings): `g~+3`, `g~+`, [`g~+12`, `g~#2`](/number-markers#ending-marks-second-slot-after-pos) | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | approximate: *about N* | I |
| [`@`](/number-markers#number-endings): `g@#2`, [`g@_12`](/number-markers#ending-marks-second-slot-after-pos) | `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | named title or label | I |
| [`=`](/number-markers#number-endings): `g=+3`, `g=#2`, `d=_12` | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | resume a number already given (needs a digit) | I |

Digitless `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is not a resume: `grar` is *some number* in a statement and *which number?* in a question.

### Writing it down {#writing}

<!-- cheat-sheet: numbers -->
| Speech | Writing | Stage |
|--------|---------|-------|
| [digit syllables `ba`{data-form=form.digit.one} … `mo`{data-form=form.digit.zero}](/number-markers#body) | `0`–`9` | I |
| [`wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown}](/digitless-exponents#exponents) | `e`{data-form=form.writtenExponent.exponentUp} / `e-`{data-form=form.writtenExponent.exponentDown} | I |
| [group separator `the`{data-form=form.numberWord.groupSeparator}](/digitless-exponents#group-separator) | `,` | I |
| [`ye`{data-form=form.numberWord.decimalPoint}](/digitless-exponents#exponents) | `.` | I |
| [`yo`{data-form=form.numberWord.percent}](/digitless-exponents#exponents) | `%` | I |
| [`yu`{data-form=form.numberWord.percentagePoints}](/digitless-exponents#exponents) | `%*` | I |

<!-- cheat-sheet: numbers -->
| Value | Writing | Reading | Stage |
|-------|---------|---------|-------|
| [plural / more than one](/number-markers#starter-examples) | `g+` | digitless `ra`{data-form=form.numberMarker.plus} | I |
| [three (modifier)](/number-markers#starter-examples) | `g+3` | on a noun | I |
| [three (subject)](/number-markers#starter-examples) | `z+3` | | I |
| [−3 (object)](/number-markers#starter-examples) | `d-3` | | I |
| [second (modifier)](/number-markers#starter-examples) | `g#2` | | I |
| [about 3](/number-markers#starter-examples) | `g~+3` | approximate | I |
| [how many? / some amount](/number-markers#starter-examples) | `g=+` | digitless `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} blank | I |
| [that three again](/number-markers#starter-examples) | `g=+3` | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume | I |
| [room 12](/number-markers#starter-examples) | `g_12` | digit-string label | I |

Choose by digit count: two or more digits and every label or code in shorthand (`g+12`, `d_555,123,4567`); one digit or none spelled (`gragel`, `grodol`, `gramol`, `gral`). Number words side by side share one writing. A number built onto a root is always spelled and never takes `~`, `@`, or `=`.

<PageBreak />

## Blanks and bands {#blanks}

Drop every digit and the word says what kind of number, not its value. With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} it is the blank: *some number* in a statement, *which number?* in a question.

<!-- cheat-sheet: numbers -->
| Marker | Writing | Unspecified | Stage |
|--------|---------|-------------|-------|
| [`ra`{data-form=form.numberMarker.plus}](/digitless-exponents#a-number-with-no-digits) | `…+` | positive amount, specialized to *more than one* | I |
| [`ru`{data-form=form.numberMarker.minus}](/digitless-exponents#a-number-with-no-digits) | `…-` | a negative amount | I |
| [`ro`{data-form=form.numberMarker.rank}](/digitless-exponents#a-number-with-no-digits) | `…#` | a rank from the start | I |
| [`re`{data-form=form.numberMarker.label}](/digitless-exponents#a-number-with-no-digits) | `…_` | a digit-string or label | I |

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`g=+` (`grar`)](/digitless-exponents#how-many) | fill a count or amount | *How many?* / *How much?* | I |
| [`g=#` (`gror`)](/digitless-exponents#how-many) | fill a place in order | *Which place?* | I |
| [`g=_` (`grer`)](/digitless-exponents#how-many) | fill a code or label | *What number?* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [A few](/digitless-exponents#a-number-with-no-digits): open `gram` | `zogozelx gram vehohel.` | *A few cats sit.* | I |
| [Some, on a mass noun](/digitless-exponents#a-number-with-no-digits) | `zedudal gral vehohel.` | *Some tea sits there.* | I |
| [Some amount](/digitless-exponents#a-number-with-no-digits) | `zazozon drar vayebel.` | *Azozon sees some number of them.* | I |
| [How many?](/digitless-exponents#a-number-with-no-digits) | `yel drar zazozon vayebel.` | *How many does Azozon see?* | I |
| [How many cats?](/digitless-exponents#how-many) | `yel dogozelx grar zazozon vayebel.` | *How many cats does Azozon see?* | I |
| [Which place?](/digitless-exponents#how-many) | `yel el blror zalazun vehohel.` | *Which place does Alazun sit in?* (first, second, and so on) | I |
| [How big?](/digitless-exponents#how-big): blank on `/w/` | `yel wrar gelazem zodozel.` | *How big is the dog?* | I |
| [How fast?](/digitless-exponents#how-big) | `yel wrar hadurom zodozel veruvol.` | *How fast does the dog run?* | I |

*Many*, *few*, *enough*, and *too much* are [comparatives](/vague-amounts#vague-amounts), not number words. Don't confuse the blank on `/h/` with `har` *sometimes*.

<PageBreak />

## Big and small {#big-small}

An **exponent** is a power of ten before the mantissa (the ordinary digits): `wa`{data-form=form.numberWord.exponentUp} positive, `wu`{data-form=form.numberWord.exponentDown} negative, `ya`{data-form=form.numberWord.exponentEnd} after exponent digits when a mantissa follows. Use engineering notation (multiples of 3). A bare exponent, with no mantissa, names a band.

<!-- cheat-sheet: numbers -->
| Form | Band | Reading | Stage |
|------|------|---------|-------|
| [`g+e0`](/digitless-exponents#bare-oom) | 1–9 | *ones* | I |
| [`g+e1`](/digitless-exponents#bare-oom) | 10–99 | *tens* | I |
| [`g+e2`](/digitless-exponents#bare-oom) | 100–999 | *hundreds* | I |
| [`g+e3`](/digitless-exponents#bare-oom) | 1000–9999 | *thousands* | I |
| [`g+e6`](/digitless-exponents#bare-oom) | 10⁶ up | *millions* band only | I |
| [`g-e3`](/digitless-exponents#bare-oom) | negative | negative thousands band | I |

The next bands, `e4` and `e5`, are tens and hundreds of thousands. Soft `grawagem` is *about in the thousands band*. An exact count inside a band takes a mantissa (`g+4e3` is 4000).

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Exponent](/digitless-exponents#exponents) | `g+27e12` | *27 × 10¹²* | I |
| [Decimal](/digitless-exponents#exponents) | `g+5.2` | *5.2* | I |
| [Several groups](/digitless-exponents#group-separator) | `g+5e3,860` | *5860* | I |
| [Seat in a row](/digitless-exponents#group-separator) | `zuzohel g#2,3 vuzuvem.` | *There is seat 2 in row 3.* | I |

Each comma is spoken as the separator `the`{data-form=form.numberWord.groupSeparator}, on every marker.

<!-- cheat-sheet: numbers -->
| Example | Use | English | Stage |
|---------|-----|---------|-------|
| [`g+5e3,860`](/digitless-exponents#group-separator) | count | *5860* | I |
| [`g-1e9,265e3,4`](/digitless-exponents#group-separator) | negative count | *−1,000,265,004* | I |
| [`g#2,3`](/digitless-exponents#group-separator) | rank | *2nd within the 3rd* | I |
| [`d_555,123,4567`](/digitless-exponents#group-separator) | code | *555-123-4567* | I |

On a rank, each comma opens a place within the one before. A large ordinal is one group (`g#1005`).

A number with no exponent is always read at the ones place; `Ne0` is the same number with the ones place written out ([exponents](/digitless-exponents#exponents)).

<PageBreak />

## The number in another role {#slots}

The role letter picks the use; the marker still says amount, rank, or code. Every row is the same shape: `v`{data-form=form.roleLetter.verb}, `h`{data-form=form.roleLetter.adverb}, `y`{data-form=form.roleLetter.act}, `x`{data-form=form.roleLetter.joiner}, `w`{data-form=form.roleLetter.nextDescriber}, `th`{data-form=form.roleLetter.stance} + the number. A cell marked † is an exception that its row and column do not predict; the table below the grid shows these cells.

| Role | `ra`{data-form=form.numberMarker.plus} `+` add | `ru`{data-form=form.numberMarker.minus} `-` undo | `ro`{data-form=form.numberMarker.rank} `#` place | `re`{data-form=form.numberMarker.label} `_` label | Stage |
|------|--------------|---------------|----------------|----------------|-------|
| [`/v/` the act](/number-roles#number-as-verb-by-marker) | add N | remove N | place Nth | enter / dial the code | I |
| [`/h/` how often](/number-roles#number-as-adverb-by-marker) | *N times* | *÷N*, *every Nth* † | *for the Nth time* | clock time, date | I |
| [`/y/` a shout](/number-roles#number-as-interjection-by-marker) | *N more!* | *N short!* | *First!*, *Second!* | *Three!* (a score) | I |
| [`/x/` a list label](/number-roles#number-as-discourse-marker-by-marker) | *corroborating N:* † | *independent N:* † | *point N:* | cite label N | I |
| [`/w/` a scale place](/number-roles#number-as-degree) | not used † | not used † | *Nth* on the scale, from 2 | not used † | I |
| [`/th/` how likely](/number-roles#number-as-stance-by-marker) | *N% likely* † | *unlikely*, no digits † | *N-th hand*, from 2 † | *per source N* † | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Every third](/number-roles#number-as-adverb-by-marker): `h-N` divides | `hrugel` | *divided by three*, *every third* | I |
| [Once a day](/number-roles#number-as-adverb-by-marker): the divider + a unit of time | `hrubal blazurom` | *once a day* | I |
| [Three times a day](/number-roles#number-as-adverb-by-marker): the count goes first | `hragel hrubal blazurom` | *three times a day* | I |
| [Every other day](/number-roles#number-as-adverb-by-marker) | `hrudol blazurom` | *once every two days* | I |
| [Every third week](/number-roles#number-as-adverb-by-marker) | `hrugel blogorom` | *once every three weeks* | I |
| [Twice every three days](/number-roles#number-as-adverb-by-marker) | `hradol hrugel blazurom` | *twice every three days* | I |
| [Corroborating 2](/number-roles#number-as-discourse-marker-by-marker) | `xradol` | *corroborating 2:* | I |
| [Independent 2](/number-roles#number-as-discourse-marker-by-marker) | `xrudol` | *independent 2:* | I |
| [Place on a scale](/number-roles#number-as-degree): `w#N` from 2; [see comparatives](/comparative-arity#place-on-a-scale) | `zazozon zol wrodol gelazem.` | *Azozon is the second biggest.* | I |
| [Likelihood](/number-roles#number-as-stance-by-marker): the digits are already a percent | `zalazun vowurol th+70.` | *Alazun is probably walking.* (I'd put it at 70%) | I |
| [Likely, no figure](/number-roles#number-as-stance-by-marker) | `zalazun vowurol thral.` | *Alazun is likely walking.* | I |
| [Unlikely, no figure](/number-roles#number-as-stance-by-marker) | `zalazun vowurol thrul.` | *Alazun is unlikely to be walking.* | I |

A factor goes on `/h/`, never `/w/`. Likelihood `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} hedges (`th~+70`), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names a level (`th@+95`), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} repeats it (`th=+70`).

<PageBreak />

## Numbers in use {#applied}

### Codes and labels {#codes}

The digit-string marker `_` holds a phone, room, channel, or serial number, with letters too. A comma marks a field, spoken `the`{data-form=form.numberWord.groupSeparator}; no exponent or percent. `-x`{data-form=form.pluralMark.plural} on a label names a run (`z_90x`, the ’90s).

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [A code as object](/digit-strings#digit-strings) | `zazozon d_555,123,4567 vayebel.` | *Azozon sees 555-123-4567.* | B |
| [Fields](/digit-strings#code-fields) | `d_2,1,3` | *version 2.1.3* | B |
| [Plural label](/digit-strings#plural-labels) | `zazozon vowurol herom bl_90x.` | *Azozon walked in the ’90s.* | B |
| [Letter code](/number-markers#letter-codes) | `zazozon debebul g_b12 vozedal.` | *Azozon takes a B12 pill.* | I |
| [Initials](/initials#initials) | `z@_nl` | *the NL* (for `zanaxalazun`) | A |

Say a code one character per syllable: a digit by its digit syllable, a consonant by its letter name, and a vowel after a break `'`.

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`z_b12` (🔊 `zrebubadol`)](/number-markers#letter-codes) | letter, then digits | *B12* | I |
| [`z_4b` (🔊 `zrehubul`)](/number-markers#letter-codes) | digit, then letter | *4B* | I |
| [`z_vba` (🔊 `zrevebu'al`)](/number-markers#letter-codes) | vowel after a break | *VBA* | I |
| [`z_e1` (🔊 `zre'ebal`)](/number-markers#letter-codes) | code that starts with a vowel | *E1* | I |
| [`z_thw` (🔊 `zrethowal`)](/number-markers#letter-codes) | `th`{data-form=form.letter.dentalFricative} is one letter | *THW* | I |
| [`z_2,1` (🔊 `zredothebal`)](/number-markers#letter-codes) | two fields | *version 2.1* | I |

### Time and date {#time}

A digit string under `/h/` with no relation word before it. Clock is `h_…`; a date is `h_#…`, read day, month, optional year.

<!-- cheat-sheet: numbers -->
| Job | How | Stage |
|-----|-----|-------|
| [Clock](/digit-strings#time) | marker `re`{data-form=form.numberMarker.label} (`_`) as bare `/h/`, 24-hour, fields left to right (`h_15,30`, `h_15,30,00`) | B |
| [Date](/digit-strings#time) | calendar-ordinal `oe`{data-form=form.vowelSeries.backFront} (`h_#22,7`, `h_#22,7,2026`; modifier `g_#22,7`) | B |
| [Day of the week](/digit-strings#time) | ordinal on `olero`, from Monday (`zolerom grobal` *Monday*) | B |
| [Month or year](/digit-strings#time) | ordinal on `amalo`; label on `ovuva` (`zovuvam g_1962`) | B |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [At a time](/digit-strings#time) | `h_15,30 zazozon vowurol.` | *At 15:30 Azozon walks.* | B |
| [March](/digit-strings#time) | `zamalom grogel` | *March* | B |
| [A year](/digit-strings#time) | `zovuvam g_1962` | *1962* | B |
| [From … to](/digit-strings#time) | `zazozon ul bl_9 oel bl_17 vowurol.` | *Azozon walks from 9:00 to 17:00.* | B |

Digitless `hrel` is *some clock or date*; `hrer` asks *when?* *Three times* (`hragel`) is not a clock time.

<PageBreak />

### Units {#units}

Put the amount on the unit's noun as `/ɡ/`. Each unit is the abstract `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} of a published root. Say the word, never `m`{data-form=none} or `kg`.

<!-- cheat-sheet: numbers -->
| Unit | Root | Example | Same root, concrete sense | Stage |
|------|------|---------|----------------------|-------|
| [meter](/measures-and-percent#stock-units) | `ozero` | `bozerom g+2` | `ozerol` *set-square* | I |
| [gram](/measures-and-percent#stock-units) | `ubere` | `buberem g+5` | `uberel` *pound* (banknote) | I |
| [second](/measures-and-percent#stock-units) | `azero` | `bazerom g+3` | `azerol` *stopwatch* | I |
| [minute](/measures-and-percent#stock-units) | `umuro` | `bumurom g+5` | `umurol` *three-o'clock* | I |
| [liter](/measures-and-percent#stock-units) | `umuda` | `bumudam g+1` | `umudal` *milk* | I |
| [ampere](/measures-and-percent#stock-units) | `ogava` | `bogavam g+2` | `ogaval` *cable-car* | I |
| [kelvin](/measures-and-percent#stock-units) | `uzule` | `buzulem g+300` | `uzulel` *ice* | I |
| [mole](/measures-and-percent#stock-units) | `omowe` | `bomowem g+1` | `omowel` *microscope* | I |
| [candela](/measures-and-percent#stock-units) | `owe` | `bowem g+100` | `owel` *lightbulb* | I |
| [hour](/measures-and-percent#stock-units) | `ugoru` | `bugorum g+3` | `ugorul` *hourglass* | I |
| [day](/measures-and-percent#stock-units) | `azuro` | `bazurom g+2` | `azurol` *sunrise* | I |
| [week](/measures-and-percent#stock-units) | `ogoro` | `bogorom g+1` | `ogorol` *calendar* | I |
| [month](/measures-and-percent#stock-units) | `amalo` | `bamalom g+6` | `amalol` *moon* | I |
| [year](/measures-and-percent#stock-units) | `ovuva` | `bovuvam g+10` | `ovuval` *fireworks* | I |
| [inch](/measures-and-percent#stock-units) | `ebuvu` | `bebuvum g+3` | `ebuvul` *pinch* | I |
| [foot](/measures-and-percent#stock-units) | `evobo` | `bevobom g+6` | `evobol` *foot* | I |
| [mile](/measures-and-percent#stock-units) | `unoba` | `bunobam g+2` | `unobal` *boot* | I |
| [pound](/measures-and-percent#stock-units) | `awoba` | `bawobam g+5` | `awobal` *shopping-bag* | I |
| [heat grade (not kelvin)](/measures-and-percent#stock-units) | `overo` | `boverom g+37` | `overol` *thermometer* | I |
| [percentage point](/measures-and-percent#stock-units) | `oduru` | `bodurum g+2` | `odurul` *divide* | I |

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`bozerom g+2`](/measures-and-percent#measure-phrases) | extra noun (`/b/`) | *two meters* | I |
| [`zazerom g+3`; `duberem g+5`](/measures-and-percent#measure-phrases) | subject / object / … | *three seconds*; *five grams* | I |
| [`zodozel gozerom g+2`](/measures-and-percent#measure-phrases) | modifier on a noun (rare) | *a two-meter dog* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Two meters](/measures-and-percent#measure-phrases) | `zazozon bozerom gradol vowurol.` | *Azozon walks two meters.* | I |
| [A price](/measures-and-percent#measure-phrases): after `heham` | `bugorum g+3` | *for three hours* | I |

Quantities themselves (*heavy*, *duration*) are ordinary roots, not units.

<PageBreak />

### Ranges {#ranges}

Write both ends with a [range hook](/ranges#ranges): `A oel B`. `uel` leaves out the end said second. Both ends are the same kind of number (amounts, ordinals, or labels).

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`zragel oel zrazal`](/ranges#number-ranges) | both ends in | *3 to 5* | I |
| [`zragel uel zrazal`](/ranges#number-ranges) | 5 left out | *3 up to but not including 5* | I |
| [`zrazal uel zragel`](/ranges#number-ranges) | 3 left out | *more than 3, up to 5* | I |
| [`zragel oem zrazal`](/ranges#number-ranges) | both ends in, roughly placed | *roughly 3 to 5* | I |
| [`zragel uem zrazal`](/ranges#number-ranges) | soft exclusion | *3 up to about 5, not quite 5* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [3 to 5](/ranges#number-ranges) | `zragel oel zrazal` | *from 3 to 5* (both ends included) | I |
| [Of a noun](/ranges#number-ranges) | `zodozel gragel oel grazal vowurol.` | *Three to five dogs walk.* | I |

To limit to one end, make the other end infinity:

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`zrazal oel zrawal`](/open-ranges#rays) | 5 up to +∞ | *5 or more* | A |
| [`zrawal uel zrazal`](/open-ranges#rays) | 5 left out | *more than 5* | A |
| [`zruwal oel zrazal`](/open-ranges#rays) | −∞ up to 5 | *5 or less* | A |
| [`zruwal uel zrazal`](/open-ranges#rays) | 5 left out | *less than 5* | A |
| [`zrazal oem zrawal`](/open-ranges#rays) | 5 in, roughly placed | *about 5 or more* | A |

Ranks take `growal` (last) and `growul` (first) as ends: `zrodol oel zrowal` is *2nd through last*. A named band uses `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stands for a value in it.

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`z+13 oen z+19`](/open-ranges#named-ranges) | a named band | *the teens* | A |
| [`zragel oer zrazal`](/open-ranges#named-ranges) | some value in the band | *some value from 3 to 5* | A |
| [`zragel uer zrazal`](/open-ranges#named-ranges) | some value, 5 left out | *some value from 3 up to 5* | A |

<PageBreak />

### Percent, parts, and kin {#parts}

End a count with `yo`{data-form=form.numberWord.percent} for a percent, `yu`{data-form=form.numberWord.percentagePoints} for percentage points. A minus number right after a plain noun is a fraction.

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`yo`{data-form=form.numberWord.percent}](/measures-and-percent#percent-and-percentage-points) | percent of a whole | `25` in `25%`; those digits ÷ 100 | I |
| [`yu`{data-form=form.numberWord.percentagePoints}](/measures-and-percent#percent-and-percentage-points) | percentage points | `2` in `+2%*`; those digits ÷ 100 | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [A percent](/measures-and-percent#percent-and-percentage-points) | `zogozelx g+25%` | *25% of the cats* | I |
| [Half of](/measures-and-percent#fractions) | `zogozelx grudol vehohel.` | *Half of the cats sit.* | I |
| [A third of](/measures-and-percent#fractions) | `zedudal grugel vehohel.` | *A third of the tea sits there.* | I |
| [Two thirds](/measures-and-percent#fractions): the count, then the fraction | `zogozelx gradol grugel vehohel.` | *Two thirds of the cats sit.* | I |
| [A third of an hour](/measures-and-percent#fractions) | `zazozon vowurol bugorum grabal grugel.` | *Azozon walks for a third of an hour.* | I |

After a measure unit a lone minus number is a negative amount (`bozerom grudol` *minus 2 meters*).

## Special values {#special}

A digitless exponent (`e`{data-form=form.writtenExponent.exponentUp} speech `wa`{data-form=form.numberWord.exponentUp}, `e-`{data-form=form.writtenExponent.exponentDown} speech `wu`{data-form=form.numberWord.exponentDown}, no digits after it) makes a special value. What comes before it decides which kind.

<!-- cheat-sheet: numbers -->
| Form | Reading | Stage |
|------|---------|-------|
| [`g+e`](/special-values#special-referential) | +∞ | A |
| [`g~+e`](/special-values#special-referential) | arbitrarily large but finite | A |
| [`g+e-`](/special-values#special-referential) | arbitrarily small but finite | A |
| [`g-e`](/special-values#special-referential) | −∞ | A |
| [`g#e`](/special-values#special-referential) | last place | A |
| [`g~#e`](/special-values#special-referential) | near last place | A |
| [`g#e-`](/special-values#special-referential) | start place (the onset); numbered 1st is `g#1` | A |
| [`g~#e-`](/special-values#special-referential) | near first place | A |
| [`g-e-`](/special-values#special-referential) | just short: a hair under; *almost* | A |
| [`g~-e-`](/special-values#special-referential) | nearly | A |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Infinitely many](/special-values#special-values) | `zogozelx grawal vuzuvem.` | *There are infinitely many cats.* | A |
| [Azozon barely sits](/special-values#special-number-as-verb-and-adverb) | `zazozon h+e- vehohel.` | *Azozon barely sits.* | A |
| [Azozon almost sits](/special-values#special-number-as-verb-and-adverb) | `zazozon h-e- vehohel.` | *Azozon almost sits.* | A |
| [Almost angry](/special-values#special-number-as-verb-and-adverb) | `zodozel wruwul gonumul vowurol.` | *An almost angry dog walks.* | A |
| [Finally:](/special-values#special-number-as-discourse) | `xrowal` | *Finally:* | A |
| [Starting with:](/special-values#special-number-as-discourse) | `xrowul` | *Starting with:* | A |

<PageBreak />

The same values in each role (on `/ɡ/` they are the tables above; † marks a cell the grid of roles does not predict):

| Value class | `/ɡ/` | `/v/` | `/h/` | `/y/` | `/x/` | `/w/` | `/th/` | Stage |
|-------------|-------|-------|-------|-------|-------|-------|--------|-------|
| [Landmark, `wa`{data-form=form.numberWord.exponentUp}](/special-values#special-referential) | `grawal` +∞ | [`v+e`](/special-values#special-number-as-verb-and-adverb) *increase without bound* | `hrawal` *unboundedly many times* | [`y+e`](/special-values#special-number-as-interjection) *To infinity!*; `y#e` *Finally!* | [`xrowal`](/special-values#special-number-as-discourse) *Finally:* | — | [`th+e`](/special-values#special-number-as-stance) *certain* | A |
| [Landmark, `wu`{data-form=form.numberWord.exponentDown}](/special-values#special-referential) | `gruwul` *just short* | [`vruwul`](/special-values#special-number-as-verb-and-adverb) *nudge down* | `hrawul` *barely*, `hruwul` *almost* † | [`yruwul`](/special-values#special-number-as-interjection) *So close!* | [`xruwul`](/special-values#special-number-as-discourse) *just before that:* | `wruwul` *almost* † | [`thruwul`](/special-values#special-number-as-stance) *virtually* † | A |
| [Zero × digitless exponent](/special-values#zero-exponent) | `gramowal` *absolute zero* | `v+0e` *annihilate* | `h+0e` *zero times* | `y+0e` *Annihilate!*; `y#0e` *Disqualified!* |  | — | [`th+0e`](/special-values#special-number-as-stance) *no chance at all* | A |
| [Hyperbole](/special-values#hyperbole) | `g+1e` *one gazillion* | `v+1e` *add a gazillion* | `h+1e` *a gazillion times* | `y+1e` *a gazillion more!* | `x#1e` *umpteenth point:* | — | [`th+1e`](/special-values#special-number-as-stance) *a gazillion percent sure* | A |

On `/h/`, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} measures the margin (`hrawul` a tiny amount over, `hruwul` a tiny amount under); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} reports the felt effort (`hrawum` *managed it, just*; `hruwum` *tried hard and didn't quite*).

### Zero and hyperbole {#zero-hyperbole}

Mantissa `0` with a digitless exponent is a strong zero. With exponent digits, it is zero measured to the exponent's place, or with `ru`{data-form=form.numberMarker.minus} a residue too small for that place to show. A nonzero mantissa with a digitless exponent is a joke size.

<!-- cheat-sheet: numbers -->
| Form | Reading | Stage |
|------|---------|-------|
| [`g+0e`](/special-values#zero-exponent-referential) | absolute zero | A |
| [`g+0e-`](/special-values#zero-exponent-referential) | sterile: empty at the seed | A |
| [`g-0e`](/special-values#zero-exponent-referential) | absolute residue: will not wipe | A |
| [`g-0e-`](/special-values#zero-exponent-referential) | micro-residue | A |
| [`g+0eK`](/special-values#zero-exponent-referential) | zero measured to the 10ᴷ place | A |
| [`g-0eK`](/special-values#zero-exponent-referential) | residue at the 10ᴷ place: too small to show | A |
| [`g#0e`](/special-values#rank-annihilated) | rank annihilated: disqualified | A |

<!-- cheat-sheet: numbers -->
| Form | Reading | Stage |
|------|---------|-------|
| [`g+1e`](/special-values#hyperbole) | *one gazillion* | A |
| [`g+3e`](/special-values#hyperbole) | *three gazillion* | A |
| [`g+1e-`](/special-values#hyperbole) | *one gazillionth*, vanishingly small | A |
| [`g-1e`](/special-values#hyperbole) | *minus one gazillion* | A |

Plain zero is `g+0`, zero to the tenths is `g+0e-1`, and the bare band at 10⁻¹ is `g+e-1`. `gramol` is plain zero, `gramowal` absolute zero, `grawamol` the ones band. A gazillionth is `g#1e` (late) and `g#1e-` (early): finite jokes.

<PageBreak />

## From the end, stacked, and generations {#end-stacked}

Marker `uo`{data-form=form.vowelSeries.closeBack} (written `#-`, spoken `ruo`{data-form=form.numberMarker.rankFromEnd}) counts from the last place within the same generation.

<!-- cheat-sheet: numbers -->
| Form | Reading | Stage |
|------|---------|-------|
| [`g#-1`](/stacked-markers#from-the-end) | 1st from the end: the last, framed as counting back | A |
| [`g#-2`](/stacked-markers#from-the-end) | *penultimate* | A |
| [`g#-3`](/stacked-markers#from-the-end) | *antepenultimate* | A |
| [`g~#-2`](/stacked-markers#from-the-end) | about 2nd from the end | A |
| [`g@#-2`](/stacked-markers#from-the-end) | titled *penultimate* | A |
| [`g=#-2`](/stacked-markers#from-the-end) | resume that end-relative place | A |
| [`g#-`](/stacked-markers#from-the-end) | some end-relative rank | A |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Penultimate](/stacked-markers#from-the-end) | `zanal gruodol vuzuvem.` | *There is a second-to-last book.* | A |
| [Penultimate time](/stacked-markers#from-the-end) | `h#-2` | *the penultimate time* | A |

Two marker vowels in one word: speak `u`{data-form=parser.JOIN_SERIES.not} first.

<!-- cheat-sheet: numbers -->
| Stack | Spoken | Use | Stage |
|-------|--------|-----|-------|
| [`_-`](/stacked-markers#stacked-markers) | `rue`{data-form=form.numberMarker.negativeLabel} | a label whose value is negative: a basement floor (`gruebal`) | A |
| [`+-`](/stacked-markers#stacked-markers) | `rua`{data-form=form.numberMarker.errorBound} | a symmetric error bound ±N (`wruagel`) | A |
| [`#-`](/stacked-markers#stacked-markers) | `ruo`{data-form=form.numberMarker.rankFromEnd} | count from the end | A |
| [`_#`](/stacked-markers#stacked-markers) | `roe`{data-form=form.numberMarker.labelRank} | a calendar date | A |

Those four are the whole set.

<PageBreak />

### Generations and kin {#generations}

On a rank, an exponent with digits is a generation, not a power of ten: `eK` goes K deeper, `e-K` K up. On `/x/`, `/h/`, `/v/` and `/y/` the mantissa counts the members of that generation.

<!-- cheat-sheet: numbers -->
| Form | Reading | Stage |
|------|---------|-------|
| [`x#3`](/generations#generation-counting) | 3rd point of the current level, from the start | A |
| [`x#-3`](/generations#generation-counting) | 3rd point of the current level, from the end | A |
| [`x#3e0`](/generations#generation-counting) | 3rd point of the current level, asserted | A |
| [`x#e0`](/generations#generation-counting) | the current level as a whole | A |
| [`x#3e2`](/generations#generation-counting) | 3rd point two levels deeper | A |
| [`x#3e-2`](/generations#generation-counting) | 3rd point two levels up | A |
| [`x#-1e2`](/generations#generation-counting) | last point two levels deeper | A |
| [`x#e2`](/generations#generation-counting) | the points two levels deeper as a whole | A |

On `/ɡ/`, `/z/`, `/d/` and `/b/` it is a kin number, and the mantissa says how close the relative is. Closeness = the smaller of the steps up to the shared ancestor and down to the relative, plus one (in the person's own generation, nothing added).

| Generation | Closest (no digit) | 2 | 3 | Stage |
|------------|--------------------|---|---|-------|
| [two up](/generations#kin-generations) | `growudol` grandparent | `growudoyadol` great-aunt or great-uncle | `growudoyagel` grandparent's first cousin | A |
| [one up](/generations#kin-generations) | `growubal` parent | `growubayadol` aunt or uncle | `growubayagel` parent's first cousin | A |
| [the same](/generations#kin-generations) | `growamol` sibling | `growamoyadol` first cousin | `growamoyagel` second cousin | A |
| [one down](/generations#kin-generations) | `growabal` child | `growabayadol` niece or nephew | `growabayagel` first cousin's child | A |
| [two down](/generations#kin-generations) | `growadol` grandchild | `growadoyadol` sibling's grandchild | `growadoyagel` first cousin's grandchild | A |

To say whose, put that person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the number. On a noun letter the number is the noun, with whose left unsaid.

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Whose relative](/generations#kin-generations) | `zalazun growamol blazozon vowurol.` | *Alazun, Azozon's sibling, walks.* | A |
| [Siblings of each other](/generations#kin-generations) | `zazozon zalazun zal growamol.` | *Azozon and Alazun are siblings.* | A |
| [Birth order](/generations#kin-generations) | `zohoyol grodol growabal blazozon vowurol.` | *Azozon's second child walks.* | A |
| [The relative as the noun](/generations#kin-nouns) | `zrowubal vowurol.` | *A parent walks.* | A |
| [Whose, as the noun](/generations#kin-nouns) | `zeyel growubal blazozon vowurol.` | *Azozon's parent walks.* | A |
| [In that place, not strictly](/generations#kin-nouns) | `zalazun growamom blazozon.` | *Alazun is like a sibling to Azozon.* | A |
| [What you call them](/generations#kin-nouns) | `zrowuban vowurol.` | *Mom walks.* / *Dad walks.* | A |
| [A title after a name](/generations#kin-nouns) | `zalazun g@#2e-1 vowurol.` | *Aunt Alazun walks.* / *Uncle Alazun walks.* | A |

Only kin make generations: friends and bosses are [social relations](/social-ties#social-relations).

<PageBreak />

## Don't mix up {#dont-mix-up}

| This | vs | That |
|------|----|------|
| `gragel` *three* ([a count](/numbers#counts)) | | `grogel` *the third* ([a rank](/numbers#ordinals)) |
| `gral` *more than one* ([an amount](/numbers#more-than-one)) | | `zogozelx` *cats* ([a group, with `-x`{data-form=form.pluralMark.plural}](/digitless-exponents#a-number-with-no-digits)) |
| `gram` *a few* ([a soft count](/digitless-exponents#a-number-with-no-digits)) | | `gral` *more than one* ([a firm one](/numbers#more-than-one)) |
| `grar` *how many?* ([a blank](/digitless-exponents#how-many)) | | `drager` *those three again* ([a resume, needs a digit](/digitless-exponents#a-number-with-no-digits)) |
| `hragel` *three times* ([a factor](/number-roles#number-as-adverb-by-marker)) | | `h_15,30` *at 15:30* ([a clock time](/digit-strings#time)) |
| `hragel` *three times* ([a count of times](/number-roles#number-as-adverb-by-marker)) | | `hrogel` *for the third time* ([which time](/number-roles#number-as-adverb-by-marker)) |
| `grodol` *the second* ([from the start](/numbers#ordinals)) | | `gruodol` *second from the end* ([from the end](/stacked-markers#from-the-end)) |
| `growal` *last place* ([the landmark](/special-values#special-referential)) | | `grobal` *1st* ([numbered first](/special-values#special-referential)) |
| `growul` *the start landmark* ([the onset](/special-values#special-referential)) | | `grobal` *1st* ([a counted first](/special-values#special-referential)) |
| `grawamol` *the ones band* ([a bare band](/digitless-exponents#bare-oom)) | | `gramowal` *absolute zero* ([a strong zero](/special-values#zero-exponent-referential)) |
| `gruwul` *just short* ([a hair under](/special-values#special-referential)) | | `grawul` *a hair over* ([a hair above zero](/special-values#special-referential)) |
| `xrodol` *point 2:* ([a numbered step](/number-roles#number-as-discourse-marker-by-marker)) | | `x#-2` *2nd from the end:* ([counting back](/stacked-markers#from-the-end)) |
| `xrudol` *independent item 2:* ([a new line of support](/number-roles#number-as-discourse-marker-by-marker)) | | `x#-2` *2nd from the end:* ([counting back](/stacked-markers#from-the-end)) |
| `th+70` *70% likely* ([a stance](/number-roles#number-as-stance-by-marker)) | | `thomam` *maybe* ([open, with no figure](/knowing#may)) |
| `zragel oel zrazal` *3 to 5* ([a band](/ranges#number-ranges)) | | `zragel zrazal zaol` *3, then 5* ([two values in order](/ranges#number-ranges)) |
