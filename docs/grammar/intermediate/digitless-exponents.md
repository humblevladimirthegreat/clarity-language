---
band: intermediate
checkpoint:
  path: 77
  status: exists
  setting: a grain elevator
  introduces: >-
    Digitless amounts (`gram` / `gral` / `grar`); *how many?* / *how big?*; exponents; bare OoM; `Ne0` (ones place);
    group separator
  notes: >-
    No Beginner slot. Recycle = all Beginner + numbers Intermediate (markers, endings, PoS, number as verb)
movedFrom:
  - from: /digitless-exponents.html#intermediate
  - from: /stacked-markers.html#ambient-magnitude-casual
    to: exponents
  - from: /stacked-markers.html#ambient-magnitude
    to: exponents
  - from: /digitless-exponents.html#digitless
    to: a-number-with-no-digits
  - from: /digitless-exponents.html#ambient-magnitude-casual
    to: exponents
  - from: /digitless-exponents.html#exponent-the-conversation-sets
    to: exponents
  - from: /digitless-exponents.html#ambient-magnitude
    to: exponents
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (4): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (7): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #a-number-with-no-digits: 21 grammar row cites (src/grammar/)
- #how-many: 9 grammar row cites (src/grammar/)
- #how-big: 8 grammar row cites (src/grammar/)
- #exponents: 2 construction homes, 14 grammar row cites (src/grammar/)
- #bare-oom: 1 construction home, 11 grammar row cites (src/grammar/)
- #group-separator: 1 rejection, 15 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- digitless-exponents.md
-->

# How many and how big {#how-many-and-how-big}

English can leave an amount open (*some*, *a few*), ask for it (*how many?*, *how big?*), or say how big a number is (*27 million*, *thousands*). In Ageben a number word with its digits dropped leaves the amount, rank, or code open, and the same word with another ending asks for one. An exponent inside the number word gives its size: with digits after it, the one word is a large or tiny amount, and alone the exponent names a band such as *thousands*. A long number is said group by group, with a spoken comma between groups.

Everyday *three cats* and *the second book* stay in [numbers](/numbers).

### A number with no digits {#a-number-with-no-digits}
<a id="digitless-numbers"></a>
<a id="bare-marker"></a>
<!-- Agent summary: digitless number = role letter + marker + ending, no digit groups: says the kind of number, gives no value. `ra`{data-form=form.numberMarker.plus} unspecified positive amount, specialized to more than one (`gral`), beside `gramol` zero, `grabal` one, exact N; `ru`{data-form=form.numberMarker.minus} some negative amount (`zrul`); `ro`{data-form=form.numberMarker.rank} some rank (`grol`); `re`{data-form=form.numberMarker.label} some code (`drel`); an exact value keeps its digits. Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} leave the amount, rank, or label unspecified; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = a blank, *some amount*, or *some number* of things you count, in a statement (`zazozon drar vayebel.`), *how many?* in a fill-ask (`yel drar zazozon vayebel.`), with no claim of more than one; `dral` still says more than one. `gram` = soft count, *a few* / *some* (`zogozelx gram vehohel.`) vs `gral` *more than one*. Mass noun + `gral` = *some*, an amount that is not zero (`zedudal gral vehohel.`). `-x`{data-form=form.pluralMark.plural} on the noun = a group, `gral` = an amount above one; both may sit on one noun (`zogozelx gral`); plain *some cats* → `-x`{data-form=form.pluralMark.plural} alone. *Many*, *few*, *enough*, *too much* = comparatives, not number words. Hosted offset right after a channel: `blral` later, `blrul` earlier, no amount claimed (`zazozon thevum blrul vowurol.` = I saw Azozon walk earlier); written `bl+`; its `l`{data-form=form.wordMark.hosted} is a beat of its own. Repeat a number already given → keep a digit (`drager`). -->

You already use `gral` for *more than one*: it is the count marker `ra`{data-form=form.numberMarker.plus} with no digits after it ([more than one](/numbers#more-than-one)). Any marker may drop every digit group the same way, leaving only the role letter, the marker, and the ending. The word still says what kind of number it is, but gives no value. So you can mention an amount, a rank, or a code without stating it, or ask for one.

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Cue |
|--------|---------|---------|-----|
| `ra`{data-form=form.numberMarker.plus} (`…+`) | unspecified positive scalar, specialized to plural count / amount `>1` | complements `…+0` (zero), `…+1` (one), `…+N` (exact N≥2) | `a`{data-form=form.vowelSeries.open} ≈ add |
| `ru`{data-form=form.numberMarker.minus} (`…-`) | unspecified negative scalar | *some negative amount*; exact negatives keep digits (`…-N`) | `u`{data-form=form.vowelSeries.close} ≈ undo |
| `ro`{data-form=form.numberMarker.rank} (`…#`) | unspecified rank from the start | *some nth* / *some place*; exact ranks keep digits (`…#N`) | `o`{data-form=form.vowelSeries.back} ≈ rank |
| `re`{data-form=form.numberMarker.label} (`…_`) | unspecified digit-string / label | *some code*; *a label*; exact labels keep digits (`…_…`) | `e`{data-form=form.vowelSeries.front} ≈ choice (one string) |

The table has one row for each marker, with the marker's written symbol in parentheses. `zrul` is *some negative amount*, `grol` is *some rank*, and `drel` is *some code*. Look at the `ra`{data-form=form.numberMarker.plus} row again: with no digits it means *more than one*, and it stands beside the digit forms for zero (`gramol`), one (`grabal`), and an exact count (`gragel`). On the other rows too, an exact value keeps its digits, as in `drugel` *−3*, `grogel` *the third*, or `g_3`.

**Compare with:** noun [`-x`{data-form=form.pluralMark.plural}](/plurality) names a group of things. Digitless `ra`{data-form=form.numberMarker.plus} names a count or amount above one without saying how many. Both may sit on the same noun (`zogozelx gral`). For plain English *some cats*, `-x`{data-form=form.pluralMark.plural} on the noun is enough (`zogozelx vuzuvem.`); add `gral` when the amount being more than one is what you mean.

A digitless number can also be [hosted](/clause#extra-nouns): a `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word placed right after its host, the word it completes. The example below hosts one on a word that says how you know something, there *from memory*. In that place the number is a time offset with no amount claimed: the positive marker `ra`{data-form=form.numberMarker.plus} gives **`blral`** *later*, and the negative marker `ru`{data-form=form.numberMarker.minus} gives **`blrul`** *earlier*. A hosted number keeps its `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} in writing too (`bl+` for `blral`), and its `l`{data-form=form.wordMark.hosted} is a [beat of its own](phonotactics.md#syllabic-l).

> `zazozon thevum blrul vowurol.`
>
> z-Azozon | [th-MEMORY | bl-earlier] | v-walk
>
> "I saw Azozon walk earlier."

<a id="a-few"></a>

On a word with no digits, with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, or `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the amount, rank, or label is left unspecified. On the count marker, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} gives `gral`, which says *more than one* outright:

> `zogozelx gral vehohel.`
>
> [z-cat-x | g-more-than-one] | v-sit
>
> "More than one cat sits."

With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the ending that makes a number *about N* ([number endings](number-markers.md#number-endings)), you get **`gram`**. It is a soft count, *a few* or *some*: it says there is more than one without claiming a number.

> `zogozelx gram vehohel.`
> [z-cat-x | g-more-than-one.about] | v-sit
>
> "A few cats sit."

<a id="mass-some"></a>

A mass noun such as *tea* is not counted, so *more than one* makes no sense for it. On a mass noun, `gral` is *some*: an amount that is not zero.

> `zedudal gral vehohel.`
> [z-tea | g-more-than-one] | v-sit
>
> "Some tea sits there."

*Many*, *few*, *enough*, and *too much* compare the amount against a baseline, so they are comparatives, not number words.

With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, a digitless number is a blank, like a standalone join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. Words such as `zar` / `zer` stand for an unnamed member of a set, and the number stands for an unnamed value the same way: *some amount*, with no claim that it is more than one. When the things are ones you count, English says *some number*, as in the translation below.

> `zazozon drar vayebel.`
> z-Azozon | d-some-amount | v-see
>
> "Azozon sees some number of them."

Put `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} back and the word still brings in an unnamed amount, but now it says that the amount is more than one:

> `zazozon dral vayebel.`
>
> z-Azozon | d-more-than-one | v-see
>
> "Azozon sees more than one of them."

In a question, the same word asks *how many?*, which the next section teaches:

> `yel drar zazozon vayebel.`
> y-question | d-how-many | z-Azozon | v-see
>
> "How many does Azozon see?"

A digitless `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} never repeats a number. To repeat a number already given, keep at least one digit (`drager`), as in [number endings](number-markers.md#number-endings), where `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with a digit is a resume: it points back to a number already stated.

### How many? {#how-many}
<!-- Agent summary: ask for a number = number word with no digits and ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (written `=` after the role letter): the blank of a fill-ask, as `zar` is for *who?*. Marker = the kind of number asked for: `grar` (`g=+`) *how many?* / *how much?*; `gror` (`g=#`) *which place?* (floor, chapter); `grer` (`g=_`) *what number?* (phone, room). `yel dogozelx grar zazozon vayebel.`; `yel el blror zalazun vehohel.`; `yel drer zazozon vayebel.` Answer: the number as a citation (`yal ragel.`), with the counted noun (`yal ogozelx gragel.`), or a full sentence. Outside a question the same word = *some number* (`zazozon drar vayebel.`). Cue: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} names this member; marker vowel = count, place, or code. -->

To ask for a number, write a [number word](/numbers) with no digits and the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} ending (written `=` after the role letter). That empty number is the blank, the same way `zar` is the blank for *who?*: in a [fill-ask](/questions#fill-ask-r), a word in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} asks the listener to name the member it stands for. The marker says which kind of number you want. (cue: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} names this member; the marker vowel says count, place, or code)

> `yel dogozelx grar zazozon vayebel.`
> y-question | [d-cat-x | g-how-many] | z-Azozon | v-see
>
> "How many cats does Azozon see?"

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `g=+` (`grar`) | fill a count or amount | *How many?* / *How much?* | `a`{data-form=form.vowelSeries.open} ≈ add |
| `g=#` (`gror`) | fill a place in order | *Which place?* (*which floor, which chapter*) | `o`{data-form=form.vowelSeries.back} ≈ rank |
| `g=_` (`grer`) | fill a code or label | *What number?* (*phone, room*) | `e`{data-form=form.vowelSeries.front} ≈ choice |

The question above used the count marker. With `ro`{data-form=form.numberMarker.rank} you ask for a place in an order instead. Here the blank is on `/b/`, after `el` *at*:

> `yel el blror zalazun vehohel.`
> y-question | [at | bl-which-place] | z-Alazun | v-sit
>
> "Which place does Alazun sit in?" (first, second, and so on)

With `re`{data-form=form.numberMarker.label} you ask for a code or label, such as a phone number or a room number:

> `yel drer zazozon vayebel.`
>
> y-question | d-what-code | z-Azozon | v-see
>
> "What number does Azozon see?"

Answer with the number as a [citation](/word-endings#citation-forms) (`yal ragel.` *Three.*), with the counted noun (`yal ogozelx gragel.` *Three cats.*), or with a full sentence.

**Compare with:** outside a question, the same word is *some number* (`zazozon drar vayebel.` *Azozon sees some number of them*).

### How big? How fast? {#how-big}
<!-- Agent summary: how much of a quality = the same blank on `/w/`, `wrar`, immediately before the adjective or adverb: `yel wrar gelazem zodozel.` *how big?*; `yel wrar hadurom zodozel veruvol.` *how fast?* Other role letters take the same blank (marker, no digits, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}): `hrar` *how many times?* (`yel hrar zodozel veruvol.`). `har` ≠ that blank: a restrictor, not a number, *sometimes*, or *when?* in a question (`yel har zodozel veruvol.`). -->

English asks *how big?* or *how fast?* with *how* in front of the quality word. To ask how much of a quality in Ageben, put the same digitless `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} blank on `/w/` immediately before the adjective or adverb: **`wrar`**.

> `yel wrar gelazem zodozel.`
> y-question | [w-how-many | g-big] | z-dog
>
> "How big is the dog?"

> `yel wrar hadurom zodozel veruvol.`
> y-question | [w-how-many | h-haste] | z-dog | v-run
>
> "How fast does the dog run?"

Other role letters take the same blank: the marker with no digits and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. On `/h/` it is `hrar`, *how many times?*:

> `yel hrar zodozel veruvol.`
>
> y-question | h-how-many | z-dog | v-run
>
> "How many times does the dog run?"

Do not confuse that blank with `har`, which has no number marker. `har` is a [restrictor](/restrictors), the word for *sometimes*, and in a question it asks *when?*:

> `yel har zodozel veruvol.`
>
> y-question | h-when | z-dog | v-run
>
> "When does the dog run?"

### Exponents {#exponents}
<!-- Agent summary: exponent = a power of ten inside the digit group, before the mantissa (the ordinary digits): one word for a large or tiny amount, no separate *times ten to the …* phrase. Speech: `wa`{data-form=form.numberWord.exponentUp} (positive) / `wu`{data-form=form.numberWord.exponentDown} (negative) + exponent digits, then `ya`{data-form=form.numberWord.exponentEnd} if mantissa digits follow, then the mantissa; writing: mantissa, then `e`{data-form=form.writtenExponent.exponentUp} for `wa`{data-form=form.numberWord.exponentUp} / `e-`{data-form=form.writtenExponent.exponentDown} for `wu`{data-form=form.numberWord.exponentDown}: `g+27e12` = `grawabadoyadorel`, `g+5e-6` = `grawuvoyazal`. Exponent only → no `ya`{data-form=form.numberWord.exponentEnd} (*e9* = `wa`{data-form=form.numberWord.exponentUp} + `na`{data-form=form.digit.nine}). `ye`{data-form=form.numberWord.decimalPoint} = decimal point, after the digits left of the point (`g+5.2` = `grazayedol`; `g+5.2e-4` = `grawuhuyazayedol`); a `_` code may hold the point too (`zazozon darowel g_101.9vm vebal.` the station on 101.9 FM; a version stays separate fields). `yo`{data-form=form.numberWord.percent} = percent closer (*25%*); `yu`{data-form=form.numberWord.percentagePoints} = percentage-point closer (*+2 pp*). No exponent = always read at the ones place (`gragel` = 3); `Ne0` = the same number with the ones place written out (`g+3e0` = 3). Default: engineering notation, exponents usually multiples of 3 (`27e6`). Cues: `a`{data-form=form.vowelSeries.open} ≈ add, `u`{data-form=form.vowelSeries.close} ≈ undo. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #exponents | rows 5f4bb084a7de | prose b2da69b39e5c | confirmed by agent 2026-12-19, prose unchanged
rows: 4 (src/grammar/numbers/exponents.ts)
form exponent / decimal | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.exponent | word | allowed
  slot: root exponent {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: digitless-exponents.md#exponents, generations.md#generation-counting, digitless-exponents.md#exponents, digitless-exponents.md#exponents, digitless-exponents.md#exponents, digitless-exponents.md#bare-oom, digitless-exponents.md#group-separator, digitless-exponents.md#exponents, digitless-exponents.md#group-separator, generations.md#generation-counting, generations.md#generation-counting, generations.md#generation-counting, generations.md#generation-counting, generations.md#generation-counting, generations.md#generation-counting, digitless-exponents.md#group-separator, digitless-exponents.md#bare-oom
  accept: zogozelx g+5e3,860 vuzuvem.
  teach: zeyel g#3e2 vowurol. ; zogozelx g+4e6 vuzuvem. ; zogozelx g+4e3 vuzuvem. ; g+5e3,860
  reject: zazozon grawageyal vayebel.
row number.decimal | word | allowed
  slot: root decimal {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: digitless-exponents.md#exponents, measures-and-percent.md#percent-and-percentage-points, measures-and-percent.md#percent-and-percentage-points
  accept: bozerom g+0.5
  teach: bozerom g+0.5 ; g+5.2
row number.reserved.wo | word | closed
  slot: family number body
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? marker:ra|ru|ro|ruo|rue|rua (digits:(mo|ba|do|ge|hu|za|vo|re|lu|na | ya|ye|the))* exponent:wo rest:…+
  decision: D-52
  advice: Open an exponent with `wa` or `wu` (`grawagel`).
  accept: zazozon grawagel vayebel.
  reject: zazozon grawogel vayebel.
row number.reserved.we | word | closed
  slot: family number body
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? marker:ra|ru|ro|ruo|rue|rua (digits:(mo|ba|do|ge|hu|za|vo|re|lu|na | ya|ye|the))* exponent:we rest:…+
  decision: D-52
  advice: Open an exponent with `wa` or `wu` (`grawagel`).
  accept: zazozon grawagel vayebel.
  reject: zazozon grawegel vayebel.
-->

To write a large or tiny amount in one word (*27 million*, *5.2e-4*, *25%*), put an exponent in the digit group, before the ordinary digits (the mantissa). The exponent is the **order of magnitude** (the power of ten): `27e12` is 27 × 10¹². You never need a separate *times ten to the …* phrase: the size is part of the number word.

In speech, say `wa`{data-form=form.numberWord.exponentUp} for a positive exponent or `wu`{data-form=form.numberWord.exponentDown} for a negative one, then the exponent's digits, then `ya`{data-form=form.numberWord.exponentEnd} if mantissa digits follow. Preferred writing is `e`{data-form=form.writtenExponent.exponentUp} for `wa`{data-form=form.numberWord.exponentUp} and `e-`{data-form=form.writtenExponent.exponentDown} for `wu`{data-form=form.numberWord.exponentDown}, and it puts the mantissa first, the way English writes *27e12*.

> `g+27e12`
>
> 🔊 `grawabadoyadorel`
>
> g-27e12
>
> "27 × 10¹²."

Syllable by syllable: `g`{data-form=form.roleLetter.adjective} + `ra`{data-form=form.numberMarker.plus} + wa ba do + `ya`{data-form=form.numberWord.exponentEnd} + do re + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. The exponent 12 is said before the mantissa 27, and `ya`{data-form=form.numberWord.exponentEnd} stands between them.

| Marker | Use | English | Cue |
|--------|-----|---------|-----|
| **`wa`{data-form=form.numberWord.exponentUp}** | positive exponent, then its digits | *e12* | `a`{data-form=form.vowelSeries.open} ≈ add |
| **`wu`{data-form=form.numberWord.exponentDown}** | negative exponent, then its digits | *e-6* | `u`{data-form=form.vowelSeries.close} ≈ undo |
| **`ya`{data-form=form.numberWord.exponentEnd}** | after exponent digits when a mantissa follows | (not a digit) | |
| **`ye`{data-form=form.numberWord.decimalPoint}** | decimal point | *5.2* | |
| **`yo`{data-form=form.numberWord.percent}** | percent closer | *25%* | |
| **`yu`{data-form=form.numberWord.percentagePoints}** | percentage-point closer | *+2 pp* | |

Learn the six as two sets. The two `w`{data-form=form.letter.labialGlide} syllables open an exponent, and their vowels have the cues you know from the markers `ra`{data-form=form.numberMarker.plus} and `ru`{data-form=form.numberMarker.minus}. The four `y`{data-form=form.letter.palatalGlide} syllables each mark a place in the number: `ya`{data-form=form.numberWord.exponentEnd} where the exponent ends and the mantissa starts, `ye`{data-form=form.numberWord.decimalPoint} the decimal point, and `yo`{data-form=form.numberWord.percent} or `yu`{data-form=form.numberWord.percentagePoints} the end of a percent or percentage-point figure. Each is used like this:

- `wa`{data-form=form.numberWord.exponentUp} and `wu`{data-form=form.numberWord.exponentDown}: the exponent comes before that group's mantissa digits. A tiny amount takes `wu`{data-form=form.numberWord.exponentDown}: `g+5e-6` is said `grawuvoyazal`.
- `ya`{data-form=form.numberWord.exponentEnd}: if a mantissa follows, say `ya`{data-form=form.numberWord.exponentEnd} after the last exponent digit, then the mantissa. Example: `27e12` is `wa`{data-form=form.numberWord.exponentUp} + `ba`{data-form=form.digit.one} + `do`{data-form=form.digit.two} + `ya`{data-form=form.numberWord.exponentEnd} + `do`{data-form=form.digit.two} + `re`{data-form=form.digit.seven}. With an exponent only and no mantissa, say `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} and the exponent digits, with no `ya`{data-form=form.numberWord.exponentEnd}. Example: *e9* is `wa`{data-form=form.numberWord.exponentUp} + `na`{data-form=form.digit.nine}.
- `ye`{data-form=form.numberWord.decimalPoint}: for a decimal point, say `ye`{data-form=form.numberWord.decimalPoint} after the digit(s) left of the point; digits after `ye`{data-form=form.numberWord.decimalPoint} are the fractional part. With an exponent too, `g+5.2e-4` is said `grawuhuyazayedol`.
- `yo`{data-form=form.numberWord.percent} and `yu`{data-form=form.numberWord.percentagePoints}: each closes its figure, `yo`{data-form=form.numberWord.percent} a percent such as *25%* and `yu`{data-form=form.numberWord.percentagePoints} a count of percentage points such as *+2 pp*.

> `g+5.2`
>
> 🔊 `grazayedol`
>
> g-5.2
>
> "5.2."

A [code](/digit-strings#digit-strings) may hold a decimal point too, when it is a figure written with one, such as a radio frequency. The point is `ye`{data-form=form.numberWord.decimalPoint} there as well, between the digits of the code. *The station on 101.9 FM* is the noun for the station with the code `_101.9vm` after it:

> `zazozon darowel g_101.9vm vebal.`
>
> 🔊 `zazozon darowel grebamobayenavemel vebal.`
>
> z-Azozon | [d-radio | g-_101.9vm] | v-hear
>
> "Azozon hears the station on 101.9 FM."

The *FM* is two letters of a [letter code](/number-markers#letter-codes), and English *f* is written `v`{data-form=form.roleLetter.verb}, as in *F-16*. A version number such as *1.2.3* still takes [separate fields](/digit-strings#code-fields), because each of its parts is a value of its own. A frequency is one value with a point in it.

An exponent sits in a sentence like any other number word:

> `zogozelx g+4e6 vuzuvem.`
>
> 🔊 `zogozelx grawavoyahul vuzuvem.`
>
> [z-cat-x | g-4e6] | v-exist
>
> "There are 4 million cats."

A number with no exponent is always read at the ones place: `gragel` is 3. `Ne0` is the same number with the ones place written out, so `g+3e0` is 3 as well:

> `zogozelx g+3e0 vuzuvem.`
>
> 🔊 `zogozelx grawamoyagel vuzuvem.`
>
> [z-cat-x | g-3e0] | v-exist
>
> "There are three cats."

When you write an exponent, the default is **engineering notation**: exponents are usually multiples of 3, as in `27e6`.

### *Hundreds*, *thousands*: a size without a count {#bare-oom}
<a id="bare-oom-bands"></a>
<!-- Agent summary: bare order of magnitude (OoM) = exponent digits with no mantissa: a band of sizes, no count. Exponent K covers 10ᴷ up to, not including, 10ᴷ⁺¹: `g+e3` = 1000–9999 (*thousands*), not every larger amount; spoken `wa`{data-form=form.numberWord.exponentUp} + exponent digits, no `ya`{data-form=form.numberWord.exponentEnd} (`grawagel`). `g+e0` ones (1–9), `g+e1` tens, `g+e2` hundreds, `e4` / `e5` tens / hundreds of thousands, `g+e6` millions band only, `g-e3` negative thousands band (marker `ru`{data-form=form.numberMarker.minus}, `gruwagel`). `zogozelx grawagel vuzuvem.` Same on `/z/`, `/d/`, `/b/` (`zazozon drawagel vayebel.`). `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: `grawagem` = about in the thousands band. Exact count inside a band → mantissa (`g+4e3` = 4000), not bare OoM. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #bare-oom | rows 6c2693ca1f30 | prose bd8dc71084bd | confirmed by agent 2026-12-20, prose unchanged
rows: 1 (src/grammar/numbers/exponents.ts)
form exp.bareOom | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.exp.bareOom | word | allowed
  slot: root exp.bareOom {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: digitless-exponents.md#bare-oom, digitless-exponents.md#bare-oom, digitless-exponents.md#bare-oom, digitless-exponents.md#bare-oom, digitless-exponents.md#bare-oom, digitless-exponents.md#bare-oom, generations.md#generation-counting, generations.md#generation-counting
  accept: zogozelx grawagel vuzuvem.
  teach: zogozelx grawagel vuzuvem. ; zazozon drawagel vayebel. ; growamol
  reject: zazozon grawageyal vayebel.
-->

English *hundreds* or *thousands* names a range of sizes without a count. To say that, write a **bare order of magnitude** (OoM): exponent digits with no mantissa. For exponent K, the word then covers every amount from 10ᴷ up to, but not including, 10ᴷ⁺¹, so `g+e3` is 1000–9999, not every larger amount. In speech that is `wa`{data-form=form.numberWord.exponentUp} and the exponent digit with no `ya`{data-form=form.numberWord.exponentEnd}: `grawagel`. In a sentence, `zogozelx grawagel vuzuvem.` is *There are thousands of cats*.

<!-- cheat-sheet: numbers -->
| Form | Band | Gloss |
|------|------|--------|
| **`g+e0`** | `[10⁰, 10¹)` = **1–9** | *ones* (some amount in the ones place) |
| **`g+e1`** | `[10¹, 10²)` = **10–99** | *tens* |
| **`g+e2`** | `[10², 10³)` = **100–999** | *hundreds* |
| **`g+e3`** | `[10³, 10⁴)` = **1000–9999** | *thousands* (`e4` / `e5` are tens/hundreds of thousands) |
| **`g+e6`** | `[10⁶, 10⁷)` | *millions* band only |
| **`g-e3`** | `(−10⁴, −10³]` polarity with `ru`{data-form=form.numberMarker.minus} | negative thousands band |

Read the exponent as the number of digits after the first: an amount in the `e2` band has three digits, and one in the `e3` band has four. Each band is one exponent wide, so `g+e6` runs from one million up to, but not including, ten million. The last row has the negative marker `ru`{data-form=form.numberMarker.minus} in place of `ra`{data-form=form.numberMarker.plus}, spoken `gruwagel`, and its band runs from −1000 down to, but not including, −10,000.

These work the same way on `/z/`, `/d/`, and `/b/`: `zazozon drawagel vayebel.` is *Azozon sees thousands of them*. With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `grawagem` is *about in the thousands band*.

A bare OoM never gives a count. For an exact count inside a band, write a mantissa:

> `zogozelx g+4e3 vuzuvem.`
>
> 🔊 `zogozelx grawageyahul vuzuvem.`
>
> [z-cat-x | g-4e3] | v-exist
>
> "There are 4000 cats."

### Group separator {#group-separator}
<!-- Agent summary: a comma splits by marker: amount (`+` / `-`) → thousands groups, where English writes its commas (*5,860*); label (`_`) → a code's fields (`d_555,123,4567`); rank (`#`) → a place within the place before it, inner place first (`g#2,3`). A count's group with no exponent that is not the last counts in thousands: `g+5,860` = 5860, `g+12,345,678` = 12,345,678; so after the first group of such a run each group has three digits (`g+1,5` is rejected: *1.5* is `g+1.5`). The first group of such a run has at most three digits (`g+1,234,567`; one run `g+1234567` takes no comma). A group with an exponent adds as written: `g+5e3,860` = 5860. A number with more than one digit group: each written comma is said `the`{data-form=form.numberWord.groupSeparator}, whatever the marker; written text keeps the comma. `g+5e3,860` = `grawageyazatheluvomol` (5860). A separator exactly where a comma is written, nowhere else (`g+860` none). Sign said once, at the start of the word (`g-1e9,265e3,4` = −1,000,265,004). Cue: `e`{data-form=form.vowelSeries.front} of `the`{data-form=form.numberWord.groupSeparator} = the vowel of order. Nested rank: on an ordinal each comma opens a place within the place before it, innermost first, as in dates: `g#2,3` seat 2 in row 3, `g#16,4` verse 16 of chapter 4 (`zuzohel g#2,3 vuzuvem.`); a large ordinal = one group of plain digits (`g#1005`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #group-separator | rows 79a602375820 | prose 388f02cd6937 | confirmed by agent 2026-12-18, prose changed
rows: 1 (src/grammar/numbers/exponents.ts)
row number.reserved.shortGroup | predicate | closed | rejects thousandsGroup
  slot: family number body(markers ra|ru, groups)
  predicate: enforceThousandsGroups (kept as code)
  decision: D-91
  advice: For *1.5* write the decimal point, `g+1.5`; a thousands group has three digits (`g+5,860`).
  also cites: digitless-exponents.md#group-separator, digitless-exponents.md#group-separator, digitless-exponents.md#group-separator, number-markers.md#writing-preferred-shorthand, number-markers.md#body, number-markers.md#writing-preferred-shorthand
  accept: zogozelx g+5,860 vuzuvem.
  reject: zogozelx g+1,5 vuzuvem.
-->

English breaks a long number with commas and a phone number with hyphens. In Ageben a comma breaks a number into digit groups, and what the groups are depends on the marker:

<!-- cheat-sheet: numbers -->
| Marker | Ageben | A comma splits off | English |
|--------|--------|--------------------|---------|
| amount (`+` / `-`) | `g+5e3,860`, `g-1e9,265e3,4` | thousands groups, where English writes its commas | *5860*, *−1,000,265,004* |
| label (`_`) | `d_555,123,4567` | the code's [fields](/digit-strings#code-fields) | *555-123-4567* |
| rank (`#`) | `g#2,3` | a place within the place before it, inner place first | *2nd within the 3rd* |

When a number has more than one digit group, you say each comma aloud as `the`{data-form=form.numberWord.groupSeparator}, whatever the marker. Written text keeps the comma.

> `g+5e3,860`
>
> 🔊 `grawageyazatheluvomol`
>
> g-5e3,860
>
> "5860."

Syllable by syllable: `g`{data-form=form.roleLetter.adjective} + `ra`{data-form=form.numberMarker.plus} + wa ge ya za + `the`{data-form=form.numberWord.groupSeparator} + lu vo mo + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. The first group is `5e3`, five thousand, and the second is `860`.

On a count, a group with no exponent that is not the last counts in thousands, as an English comma does. So `g+5,860` is also 5860, and `g+12,345,678` is 12,345,678. A group with an exponent is added as written, as `5e3` is above. After the first group, each of these thousands groups has exactly three digits, so `g+1,5` has no reading: for *1.5*, write the decimal point, `g+1.5`. The first group has at most three digits, as in English: *1,234,567* is `g+1,234,567`, or `g+1234567` in one run with no comma.

> `g+5,860`
>
> 🔊 `grazatheluvomol`
>
> g-5,860
>
> "5860."

The negative count in the table, `g-1e9,265e3,4`, has three groups, `1e9`, `265e3`, and `4`, and two separators. Its sign is said once, at the start of the word.

The `e`{data-form=form.vowelSeries.front} of `the`{data-form=form.numberWord.groupSeparator} is the vowel of order: the next group comes in order. Say a separator exactly where a comma is written, and nowhere else: `g+860` has none, and `g+5e3,860` has one.

<a id="nested-rank"></a>

**Nested rank.** On a count, the groups are parts of one amount. On an ordinal, each comma opens a place *within* the place before it, innermost first, as in dates: `g#2,3` is *seat 2 in row 3*; `g#16,4` is *verse 16 of chapter 4*. A large ordinal is one group of plain digits: `g#1005` (*the 1005th*).

> `zuzohel g#2,3 vuzuvem.`
>
> 🔊 `zuzohel grodothegel vuzuvem.`
>
> [z-seat | g-#2,3] | v-exist
>
> "There is seat 2 in row 3."

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**. Use shorthand for two or more digits (`g+12`, `g#12`); spell zero, one digit, or none (`gragem`, `grodol`, `gral`).

**Setting:** a grain elevator

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *truck* | `udaval` | 🚚 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *cereal-grain* | `egelal` |
| *cart* | `ogowal` |
| *see* | `vayebel` |
| *sit* | `vehohel` |
| *slow* | `uzezam` |
| *presence* | `vuzuvem` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *A few grains sit.*

::: details Show answer
`zegelalx gram vehohel.`

[z-cereal-grain-x | g-more-than-one.about] | v-sit
:::

**2.** *How many trucks does Azozon see?*

::: details Show answer
`yel dudavalx grar zazozon vayebel.`

y-question | [d-truck-x | g-how-many] | z-Azozon | v-see
:::

**3.** *Thousands of grains sit.* (somewhere from 1000 to 9999, no exact count)

::: details Show answer
`zegelalx grawagel vehohel.`

[z-cereal-grain-x | g-+-e3] | v-sit
:::

**4.** *There are 5860 carts.*

::: details Show answer
`zogowalx g+5e3,860 vuzuvem.`

🔊 `zogowalx grawageyazatheluvomol vuzuvem.`

[z-cart-x | g-5e3,860] | v-exist
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `yel wrar guzezam zudaval.`

::: details Show answer
y-question | [w-how-many | g-slow] | z-truck

*How slow is the truck?*
:::

**2.** `zegelalx g+27e6 vuzuvem.`

::: details Show answer
🔊 `zegelalx grawavoyadorel vuzuvem.`

[z-cereal-grain-x | g-27e6] | v-exist

*There are 27 million grains.*
:::

**3.** `zahelan degelalx grar vayebel.`

::: details Show answer
z-Ahelan | [d-cereal-grain-x | g-some-amount] | v-see

*Ahelan sees some number of grains.*
:::

**4.** `zudavalx g+3e0 vuzuvem.`

::: details Show answer
🔊 `zudavalx grawamoyagel vuzuvem.`

[z-truck-x | g-3e0] | v-exist

*There are three trucks.* (the ones place written out: the same three as a plain *three*)
:::

#### Pick one {#intermediate-pick-one}

**1.** *How many trucks does Alazun see?* `yel dudavalx grar zalazun vayebel.` or `yel dudavalx gror zalazun vayebel.`

::: details Show answer
`yel dudavalx grar zalazun vayebel.`

y-question | [d-truck-x | g-how-many] | z-Alazun | v-see

**-r** on the count marker asks *how many?*; **`ro`{data-form=form.numberMarker.rank}** would ask *which place?*
:::

#### Fix it {#intermediate-fix-it}

**1.** *How slow is the truck?* <!-- lint: error -->`yol har guzezam zudaval.`

::: details Show answer
`yel wrar guzezam zudaval.`

y-question | [w-how-many | g-slow] | z-truck

The blank for *how much* of a quality sits on `/w/` as **`wrar`**; **`har`** is *sometimes*, or *when?* in a question.
:::

#### What changes {#intermediate-what-changes}

**1.** `zegelalx grawagel vehohel.` / `zegelalx g+4e3 vehohel.`

::: details Show answer
[z-cereal-grain-x | g-+-e3] | v-sit

🔊 `zegelalx grawageyahul vehohel.`

[z-cereal-grain-x | g-4e3] | v-sit

The first is a bare order of magnitude: thousands of grains, somewhere from 1000 to 9999, with the count left open. The mantissa `4` in **`4e3`** makes the second a count, exactly 4000 grains.
:::

## See also

- Everyday number words: [numbers](/numbers)
- Measures and percent: [Measures and percent](measures-and-percent.md)
- Numeric prefixes (`NUMxROOT`): [Numeric prefixes](/numeric-derivation)
