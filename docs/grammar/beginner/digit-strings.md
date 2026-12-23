---
band: beginner
checkpoint:
  path: 29
  status: exists
  setting: a clinic clock
  introduces: Digit-string labels; clock / calendar time
  notes: >-
    Recycle = all earlier Beginner. Not letter codes, measures, ranges, or percent
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- #digit-strings-and-time: 1 grammar row cite (src/grammar/)
- #digit-strings: 2 construction homes, 15 grammar row cites (src/grammar/)
- #plural-labels: 1 rejection, 1 grammar row cite (src/grammar/)
- #time: 3 construction homes, 1 rejection, 17 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- digit-strings.md
-->

# Digits and time {#digit-strings-and-time}

English writes some numbers as codes rather than amounts, such as a phone or room number, and writes clock times and dates in digits too. A code takes the digit-string marker `re`{data-form=form.numberMarker.label} (written `_`), so it stays a code rather than an amount and can stand in any role. A clock time or a date is the same kind of digit string with no relation word before it, and its numbers are read by position, so the word already says which one is the hour or the month.

### Digit-strings {#digit-strings}
<!-- Agent summary: number as a code (phone, room, channel, serial), not an amount → digit-string marker `re`{data-form=form.numberMarker.label}, written `_`: `danalx gragel` three books vs `danal g_3` book 3. Spoken like a count word with `re`{data-form=form.numberMarker.label} for `ra`{data-form=form.numberMarker.plus}: role letter + `re`{data-form=form.numberMarker.label} + digit syllables + ending; a comma is spoken `the`{data-form=form.numberWord.groupSeparator}. No exponent, no percent. Any role (`/d/`, `/b/`, `/ɡ/`): to keep the noun the code labels → code on that noun as `/ɡ/`; to place an event by a code → code in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a relation word. Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} exact label (usual), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} official designation. Digits kept exactly as written (`d_007` ≠ `d_7`). Fields: comma between fields, part of the code (`d_15,30` ≠ `d_1530`); no comma inside one long field; version = separate fields. Plural label `-x`{data-form=form.pluralMark.plural} = the run of labels starting with it (`z_90x` 90–99); a count takes no `-x`{data-form=form.pluralMark.plural}. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #digit-strings | rows bb2895bd9589 | prose 744e7b195023 | confirmed by agent 2026-12-19, prose unchanged
rows: 2 (src/grammar/numbers/core.ts)
form marker.label / groups | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.marker.label | word | allowed
  slot: root marker.label {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: digit-strings.md#digit-strings, digit-strings.md#digit-strings, digit-strings.md#digit-strings, digit-strings.md#digit-strings
  accept: zazozon d_555,123,4567 vayebel.
  teach: zazozon d_555,123,4567 vayebel. ; zazozon danal g_3 vayebel.
row number.groups | word | allowed
  slot: root groups {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: digit-strings.md#digit-strings, digit-strings.md#digit-strings, digitless-exponents.md#group-separator, digitless-exponents.md#group-separator, digitless-exponents.md#group-separator, digitless-exponents.md#group-separator, digitless-exponents.md#group-separator, digitless-exponents.md#group-separator
  accept: zazozon d_555,123,4567 vayebel.
  teach: zazozon d_555,123,4567 vayebel. ; zuzohel g#2,3 vuzuvem.
  reject: zogozelx gratheluvomol vuzuvem.
-->

When English uses a number as a **code** (a phone, room, channel, or serial number) rather than an amount, write it with the digit-string marker **`re`{data-form=form.numberMarker.label}** (written **`_`**). After the `_` you write the digits as they are. The code can then fill whatever role the clause needs (`/d/`, `/b/`, `/ɡ/`).

> `zazozon d_555,123,4567 vayebel.`
>
> 🔊 `zazozon drezazazathebadogethehuzavorel vayebel.`
>
> z-Azozon | d-_555,123,4567 | v-see
>
> "Azozon sees 555-123-4567."

The 🔊 line is how you say it. The word is built like a [count](numbers.md#counts) word, with `re`{data-form=form.numberMarker.label} where a count has `ra`{data-form=form.numberMarker.plus}: the role letter `d`{data-form=form.roleLetter.object}, the marker `re`{data-form=form.numberMarker.label}, one syllable for each digit, and the ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. Each comma is said as `the`{data-form=form.numberWord.groupSeparator}. A code takes no exponent (power of ten) and no percent.

The marker is how a listener tells a code from an amount. With `ra`{data-form=form.numberMarker.plus} the number says how many books there are, and with `_` it's the label on one book:

> `zazozon danalx gragel vayebel.`
>
> z-Azozon | [d-book-x | g-three] | v-see
>
> "Azozon sees three books."

> `zazozon danal g_3 vayebel.`
>
> 🔊 `zazozon danal gregel vayebel.`
>
> z-Azozon | [d-book | g-_3] | v-see
>
> "Azozon sees book 3."

In *book 3* the code sits on the noun it labels, as `/ɡ/`. Do that whenever you keep the noun (*channel* `g_7`). To place an event by a code (*on channel 7*), put the code in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a relation word (`/h/` *on* + `bl_7`).

Pick the ending by what the code does:

| Ending | Use |
|--------|-----|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | an exact label (the usual ending) |
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | an official designation |

Every code so far ends in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. The other goes in the same place: code 7 as an official designation is `dreren`.

A label keeps its digits exactly as written, so `d_007` and `d_7` are different codes.

#### Fields {#code-fields}

A comma in a code marks a **field**: a part that is a value of its own, such as the area code in a phone number or the hour in a clock time. The comma is part of the code, so `d_15,30` and `d_1530` are different words. You hear the difference as well, because the comma is said as `the`{data-form=form.numberWord.groupSeparator}: `drebazathegemol` has it and `drebazagemol` doesn't.

| Rule | Examples |
|------|----------|
| Put a comma between fields | version `d_2,1,3` (*2.1.3*); phone `d_555,123,4567` (area code, exchange, line) |
| Two number fields side by side always take one; without it they merge | `d_15,30` (two fields) is not `d_1,530` |
| Drop source punctuation that marks no field | spaces in a serial number |
| Do not chunk one long field: pause if you like, but say no `the`{data-form=form.numberWord.groupSeparator} (the spoken comma) | serial `d_4071229385` |
| Write a version as separate fields, not a decimal | *1.2.3* is `d_1,2,3` |

#### Plural labels {#plural-labels}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #plural-labels | rows 9abab80a7afa | prose 9b38d8d6da02 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/numbers/core.ts)
row numberPlural | word | allowed | rejects numberPlural
  slot: z|d|b family number body(markers re, groups 1..)
  also cites: digit-strings.md#digit-strings, digit-strings.md#digit-strings
  accept: zazozon vowurol herom bl_90x.
  teach: zazozon vowurol herom bl_90x.
  reject: zazozon danalx gragelx vayebel.
-->

English makes a label plural to name the whole run of labels that start with it: *the ’90s* are the years 90 through 99, and *the 1800s* are 1800 through 1899. Put plural `-x`{data-form=form.pluralMark.plural} on the label: `z_90x`. The final zeros stand for any digit, so `_90x` covers 90 to 99, and `z_1800x` covers 1800 to 1899.

> `zazozon vowurol herom bl_90x.`
>
> 🔊 `zazozon vowurol herom blrenamolx.`
>
> z-Azozon | v-walk | [h-while | bl-_90-x]
>
> "Azozon walked in the ’90s."

Only a label with digits takes `-x`{data-form=form.pluralMark.plural}; a count does not. For *three books* the `-x`{data-form=form.pluralMark.plural} goes on the noun and the number word stays as it is: `danalx gragel`.

### Time {#time}
<!-- Agent summary: clock or calendar time = a digit string under `/h/`, no relation word before it; fields read by position. Clock: marker `re`{data-form=form.numberMarker.label}, spoken `hre`{data-form=form.roleLetter.adverb+form.numberMarker.label}, written `h_…`; default 24h; hour, minute, optional seconds (`h_15,30`, `h_15,30,00`). Date: calendar-ordinal `oe`{data-form=form.vowelSeries.backFront}, spoken `hroe`{data-form=form.roleLetter.adverb+form.numberMarker.labelRank}, written `h_#…`; day, month, optional year (`h_#22,7`, `h_#22,7,2026`); year = one digit group; zero-padding optional; may stop after the day (`h_#12`, context gives the month); modifier `g_#22,7`. `h_9` at 9:00 vs `h_#9` on the 9th. Weekday = ordinal on `olero` from Monday (`zolerom grobal`); month = ordinal on `amalo` from January (`zamalom grogel`); year = label on `ovuva` (`zovuvam g_1962`); event in a year → the year's label in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after `herom` (`zazozon vowurol herom bl_1962.`), as the decade. Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} exact, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} fuzzy, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named schedule or date. No past or future ending. Timezone, era, calendar system = lexicon `/h/` beside the number word. *From … to*: `ul` + `/b/`, `oel` + `/b/`; adjacent = one unit, or split around one verb; any two endpoints. Decade → plural label. Near misses: `hragel` three times, `hrogel` for the third time (counts, not clock times); a code uses the same `_` under `/d/` `/b/` `/ɡ/`, not bare `/h/`; restrictor `har` = sometimes. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #time | rows e75e0f4d71a9 | prose 58df1bba4cec | confirmed by agent 2026-12-22, prose unchanged
rows: 4 (src/grammar/numbers/core.ts)
form calendar / pos.adverb | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.calendar | word | allowed
  slot: root calendar {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: digit-strings.md#time
  accept: h_#22,7 zazozon vowurol.
  teach: h_#22,7 zazozon vowurol. ; h_#9 zazozon vowurol.
  reject: h_#22,7,2,026 zazozon vowurol. (dateFields)
row number.reserved.dateFields | word | closed | rejects dateFields
  slot: family number body(markers roe, groups 4..)
  decision: D-101
  advice: Write the year as one digit group (`h_#22,7,2026`).
  also cites: digit-strings.md#time
  accept: h_#22,7,2026 zazozon vowurol.
  reject: h_#22,7,2,026 zazozon vowurol.
row number.pos.adverb | word | allowed
  slot: root pos.adverb {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: digit-strings.md#time, digit-strings.md#time
  accept: h_15,30 zazozon vowurol.
  teach: h_15,30 zazozon vowurol. ; h_9 zazozon vowurol.
row reading.fromTo | word | allowed
  slot: hook job extraNoun
  also cites: digit-strings.md#time, digit-strings.md#time
  accept: zazozon ul bl_9 oel bl_17 vowurol.
  teach: zazozon ul bl_9 oel bl_17 vowurol.
-->

To say when something happens by the clock or the calendar (*at 15:30*, *on 22 July*), write a digit string under `/h/` with no relation word before it. A clock time takes the marker `re`{data-form=form.numberMarker.label}, so it's spoken **`hre`{data-form=form.roleLetter.adverb+form.numberMarker.label}** and written `h_…`. Its fields are read by position, the hour and then the minute, so the word already says which number is which.

> `h_15,30 zazozon vowurol.`
>
> 🔊 `hrebazathegemol zazozon vowurol.`
>
> h-_15,30 | z-Azozon | v-walk
>
> "At 15:30 Azozon walks."

A date takes the calendar-ordinal **`oe`{data-form=form.vowelSeries.backFront}**, which marks the digits as a calendar date (spoken **`hroe`{data-form=form.roleLetter.adverb+form.numberMarker.labelRank}**, written `h_#…`). `oe`{data-form=form.vowelSeries.backFront} takes the place of the `e`{data-form=form.vowelSeries.front} in `re`{data-form=form.numberMarker.label}, so a date starts `hroe…` where a clock time starts `hre…`. Its fields are the day and then the month:

> `h_#22,7 zazozon vowurol.`
>
> 🔊 `hroedodotherel zazozon vowurol.`
>
> h-_#22,7 | z-Azozon | v-walk
>
> "On 22 July Azozon walks."

In writing, the `#` tells a date from a clock time, and in speech it's `hroe`{data-form=form.roleLetter.adverb+form.numberMarker.labelRank} against `hre`{data-form=form.roleLetter.adverb+form.numberMarker.label}. Here the digit is an hour:

> `h_9 zazozon vowurol.`
>
> 🔊 `hrenal zazozon vowurol.`
>
> h-_9 | z-Azozon | v-walk
>
> "At 9:00 Azozon walks."

Add the `#` and the same digit is a day of the month:

> `h_#9 zazozon vowurol.`
>
> 🔊 `hroenal zazozon vowurol.`
>
> h-_#9 | z-Azozon | v-walk
>
> "On the 9th Azozon walks."

The first two rows below gather the clock and the date, and the rest add the weekday, the month, the year, and other ways to say when:

| Job | How |
|-----|-----|
| **Clock / schedule** | Digit-string `re`{data-form=form.numberMarker.label} as bare `/h/`. Default 24h. Fields left to right: hour, minute, optional seconds (`h_15,30`, `h_15,30,00`). |
| **Calendar date** | Digit-string `_` with `oe`{data-form=form.vowelSeries.backFront} (spoken `hroe`{data-form=form.roleLetter.adverb+form.numberMarker.labelRank}, written `h_#…`). Fields: day, month, optional year (`h_#22,7`, `h_#22,7,2026`; modifier `g_#22,7`). Zero-padding is optional. Write a year as one digit group (`2026` is one group). A date may stop after the day (`h_#12`, *on the 12th*); context gives the month. You may also name the relation with a *date* word plus `/b/`, but you do not need to. |
| **Day of the week** | Ordinal on **`olero`** *weekday*, counting from Monday: `zolerom grobal` is *Monday*, `zolerom grorel` is *Sunday* (the seventh). |
| **Month or year alone** | A month is an ordinal on **`amalo`** *month*, counting from January, the same way as weekdays: *March* is the third month (`zamalom grogel`). A year is a label on **`ovuva`** *year* (`zovuvam g_1962`). To place an event in a year, put the year's label in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after **`herom`** *during*, as the decade does (`herom bl_1962`). |
| **When-frame** (a word or phrase that says when the event happens) | Ordinary lexicon `/h/` (*until*, *before*, recency), clock/date above, or a signed offset, an amount of time counted back or forward from now (*three hours ago* / *in three hours*). There is no past or future ending. An amount of time (*for 3 days*) is a relation word plus a measure phrase, a number with its unit (*3 days*). |

The weekday and month rows use the [rank](numbers.md#ordinals) words with `ro`{data-form=form.numberMarker.rank}: `zolerom grobal` is word for word *the first weekday*, and `zamalom grogel` is *the third month*. The year row puts a code on a noun, the way *book 3* does. To place an event in a year, the bare label is enough, as it is for a [decade](#plural-labels):

> `zazozon vowurol herom bl_1962.`
>
> 🔊 `zazozon vowurol herom blrebanavodol.`
>
> z-Azozon | v-walk | [h-while | bl-_1962]
>
> "Azozon walked during 1962."

The endings work as on a code, with one more:

| Ending | Use |
|--------|-----|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | exact |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | fuzzy (*around 15:30*) |
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | a named schedule or date |

The ending is the last letter of the spoken word, so *at 15:30* exactly is `hrebazathegemol`, and *around 15:30* is `hrebazathegemom`.

A timezone, an era, or a calendar system is an ordinary `/h/` word beside the number word.

For *from … to* with clock times, put each time in `/b/` after the hooks `ul` *from* and `oel` *toward* ([extra nouns](extra-noun-hooks.md#extra-noun-intermediate)). Right after an `ul` extra noun, `oel` and its `/b/` close the pair: `ul X oel Y` is one unit, *from X to Y*. It works for any two endpoints, not only times.

> `zazozon ul bl_9 oel bl_17 vowurol.`
>
> 🔊 `zazozon ul blrenal oel blrebarel vowurol.`
>
> z-Azozon | [from | bl-_9 | toward | bl-_17] | v-walk
>
> "Azozon walks from 9:00 to 17:00."

With one verb, the two halves may also sit on either side of it, as two extra nouns:

> `zazozon ul bl_9 vowurol oel bl_17.`
>
> 🔊 `zazozon ul blrenal vowurol oel blrebarel.`
>
> z-Azozon | [from | bl-_9] | v-walk | [toward | bl-_17]
>
> "Azozon walks from 9:00 to 17:00."

For a decade (*the ’90s*), use a [plural label](#plural-labels), a label with `-x`{data-form=form.pluralMark.plural} on it (`bl_90x`).

**Compare with:** a phone or room code uses the same `_` marker under `/d/` `/b/` `/ɡ/`, not bare `/h/`. The restrictor `har` is *sometimes*, not a clock time: a clock time starts `hre`{data-form=form.roleLetter.adverb+form.numberMarker.label}.

**Not the same job as:** `hragel` (*three times*) and `hrogel` (*for the third time*). Those are a count and a rank under `/h/`, with `ra`{data-form=form.numberMarker.plus} and `ro`{data-form=form.numberMarker.rank} where a clock time has `re`{data-form=form.numberMarker.label}. Here are a count and a clock time with the same digit:

> `hragel zazozon vowurol.`
>
> h-three | z-Azozon | v-walk
>
> "Azozon walks three times."

> `h_3 zazozon vowurol.`
>
> 🔊 `hregel zazozon vowurol.`
>
> h-_3 | z-Azozon | v-walk
>
> "At 3:00 Azozon walks."

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a clinic clock

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *pill* | `ebebul` | 💊 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *walk* | `vowurol` |
| *see* | `vayebel` |
| *scream* | `vozumul` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon sees pill 12.*

::: details Show answer
`zazozon debebul g_12 vayebel.`

🔊 `zazozon debebul grebadol vayebel.`

z-Azozon | [d-pill | g-_12] | v-see
:::

**2.** *From 9:00 to 17:00 Azozon sees Ahelan.*

::: details Show answer
`zazozon ul bl_9 oel bl_17 dahelan vayebel.`

🔊 `zazozon ul blrenal oel blrebarel dahelan vayebel.`

z-Azozon | [from | bl-_9 | toward | bl-_17] | d-Ahelan | v-see
:::

**3.** *At 15:30 Azozon walks.*

::: details Show answer
`h_15,30 zazozon vowurol.`

🔊 `hrebazathegemol zazozon vowurol.`

h-_15,30 | z-Azozon | v-walk
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `h_9 zazozon vozumul.`

::: details Show answer

🔊 `hrenal zazozon vozumul.`

h-_9 | z-Azozon | v-scream

*At 9:00 Azozon screams.*
:::

**2.** `h_#1,4 zalazun vowurol.`

::: details Show answer

🔊 `hroebathehul zalazun vowurol.`

h-_#1,4 | z-Alazun | v-walk

*On 1 April, Alazun walks.*
:::

**3.** `zazozon ul bl_9 vowurol oel bl_17.`

::: details Show answer

🔊 `zazozon ul blrenal vowurol oel blrebarel.`

z-Azozon | [from | bl-_9] | v-walk | [toward | bl-_17]

*Azozon walks from 9:00 to 17:00.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Alazun sees pill 3.* `zalazun debebul gregel vayebel.` or `zalazun debebul gragel vayebel.`

::: details Show answer
`zalazun debebul gregel vayebel.`

z-Alazun | [d-pill | g-_3.spelled] | v-see

A label is a digit string, marker **`re`{data-form=form.numberMarker.label}**; **`ra`{data-form=form.numberMarker.plus}** counts three pills.
:::

#### Fix it {#beginner-fix-it}

**1.** *At 15:30 Alazun walks.* <!-- lint: error -->`hragel zalazun vowurol.`

::: details Show answer
`h_15,30 zalazun vowurol.`

🔊 `hrebazathegemol zalazun vowurol.`

h-_15,30 | z-Alazun | v-walk

A clock time is a digit string under `/h/`; **`hragel`** is *three times*.
:::

