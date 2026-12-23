---
band: advanced
checkpoint:
  path: 106
  status: exists
  setting: an observatory
  introduces: >-
    Digitless exponents / hyperbole / zero×exp / special stance **as used in the stage’s teach examples** — not
    unassigned cells
  notes: >-
    Recycle sibling Intermediate. Just-short time offsets (*just* / *about to* / *soon* / *recently*: `blruwul`,
    `blrawul`, `blrawum`, `blruwum` on a channel) now live here; the dated channel is Intermediate on
    `dated-channel.md`
movedFrom:
  - from: /digitless-exponents.html#advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #infinity-zero-and-hyperbole: 4 grammar row cites (src/grammar/)
- #special-values: 1 construction home, 2 rejections, 27 grammar row cites (src/grammar/)
- #special-referential: 1 construction home, 3 grammar row cites (src/grammar/)
- #special-number-as-verb-and-adverb: 7 grammar row cites (src/grammar/)
- #special-number-as-discourse: 1 rejection, 3 grammar row cites (src/grammar/)
- #zero-exponent: 1 construction home, 17 grammar row cites (src/grammar/)
- #zero-exponent-number-as-verb-and-adverb: 1 grammar row cite (src/grammar/)
- #ordinal-rank-annihilated-0e: 1 rejection, 1 grammar row cite (src/grammar/)
- #hyperbole: 1 construction home, 10 grammar row cites (src/grammar/)
- #the-umpteenth-place-toward-the-end-or-the-start: 2 grammar row cites (src/grammar/)
- #special-number-as-stance: 7 grammar row cites (src/grammar/)
- #advanced-ageben-to-english: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- special-values.md
-->

# Infinity, zero, and hyperbole {#infinity-zero-and-hyperbole}

English has words for amounts and places past ordinary counting: *infinitely many*, *last place*, *a gazillion*, *absolutely zero*. In Ageben you say them with a number word whose exponent mark, **`wa`{data-form=form.numberWord.exponentUp}** or **`wu`{data-form=form.numberWord.exponentDown}**, has no exponent digits after it. What comes before that empty exponent decides the meaning: nothing, nonzero mantissa digits, or the mantissa `0`.

| Shape | Reading |
|-------|---------|
| **`wa`{data-form=form.numberWord.exponentUp}/`wu`{data-form=form.numberWord.exponentDown} alone** (no mantissa) | special value: +∞ / −∞ / last place / start place / … (tables below) |
| **Mantissa `≠0` + `wa`{data-form=form.numberWord.exponentUp}/`wu`{data-form=form.numberWord.exponentDown}∅** | hyperbole (*N gazillion* / *umpteenth*) |
| **Mantissa `0` + `wa`{data-form=form.numberWord.exponentUp}/`wu`{data-form=form.numberWord.exponentDown}∅** | zero × digitless exp |

A word has only one such group, and that group takes no percent closer. All three kinds keep their meaning as a stance, where they say how sure you are.

In writing, `e`{data-form=form.forceVowel.orExactlyOne} stands for spoken `wa`{data-form=form.numberWord.exponentUp}, and `e-`{data-form=form.forceVowel.orExactlyOne} for spoken `wu`{data-form=form.numberWord.exponentDown}. Digitless means no power digits after that mark. An `e0`, bare (`g+e0`) or after a mantissa (`g+3e0`), writes the power `0`, so it is not digitless ([a bare order of magnitude](/digitless-exponents#bare-oom)). The marker before the exponent still says amount or rank: `ra`{data-form=form.numberMarker.plus} for a positive amount, `ru`{data-form=form.numberMarker.minus} for a negative one, `ro`{data-form=form.numberMarker.rank} for a rank. A code has no magnitude, so it takes no exponent.

### Special values {#special-values}
<a id="extremum-digitless"></a>
<a id="infinity"></a>
<a id="special-numeric-values"></a>
<!-- Agent summary: No mantissa + digitless `wa`{data-form=form.numberWord.exponentUp}/`wu`{data-form=form.numberWord.exponentDown} = special value; marker × exponent gives six: `grawal` +∞, `gruwal` −∞, `growal` last place, `grawul` arbitrarily small but finite (a hair over zero), `gruwul` just short (a hair under; *almost* against a target), `growul` start place (onset first; numbered 1st = `grobal`). Not words: `gruewal` (`rue`{data-form=form.numberMarker.negativeLabel} takes no exponent or letter), `groewal` (a date, `roe`{data-form=form.numberMarker.labelRank}, takes no digitless exponent), `h_#22,7e3` (nor an exponent with digits). `wa`{data-form=form.numberWord.exponentUp} far / `wu`{data-form=form.numberWord.exponentDown} near, stated once here for all three classes: landmark far / near end, zero × exponent total / seed scale, hyperbole huge / tiny or late / early. Same on `/z/` `/d/` `/b/`. Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} exact (default); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on `wa`{data-form=form.numberWord.exponentUp} → arbitrarily large but finite / near last place; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on `wu`{data-form=form.numberWord.exponentDown} → soft small / *nearly* / near first place; unsure whether you mean the extreme itself → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (knowing.md#when-unsure); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume (same marker + exponent polarity). Time offset after a channel word: `blruwul` *just*, `blrawul` *about to*, `blrawum` *soon*, `blruwum` *recently*. `/v/` `/h/`: `vrawal` / `vruwal` increase / decrease without bound, `vrawul` / `vruwul` nudge up / down; `hrawal` unboundedly many times; `hrawul` *barely* vs `hruwul` *almost* (margin by a hair; *barely X* says X, *almost X* says not X), `hrawum` / `hruwum` = felt effort; `vrowal` come in last, `hrowal` for the last time, `hrowul` for the first time (onset; counted first = `hrobal`). `/w/` before adjective / adverb: `wrawul` *barely*, `wruwul` *almost*. Before a restrictor, measured against it: `wruwul hual` *almost always* = not always (whether any one time counts is left open), `wruwul hal` *almost never* = not never, `wrawul har` *hardly ever* = a hair over *sometimes*, so not never. `/th/`: `thruwul` *virtually* (claim a hair short of exact; `hruwul` = event fell short), `thruwum` *more or less*. `/y/` cheers: `yrawal`, `yruwal` *Down without end!* (a drop with no floor), `yrowal` *Finally!*, `yrowul` onset, `yruwul` *So close!*, `yrawul` *Just made it!*, each with a soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} form; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = a call to the one named by the value (`yrawan`), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = an earlier cheer's value again (`yrawar`, after a number to resume). `/x/`: `xrowal` *Finally:*, `xrowul` *Starting with:*, `xruwul` *just before that:* (the one amount landmark under `/x/`: `xrawal`, `xruwal`, `xrawul` are not words, an unbounded or hair-over amount places no point); numbered *firstly* = `xrobal`; marker with no number: `xral` = a corroborating point (backs up an earlier one), `xrul` = an independent point (a new line of support) (`xral zazozon veruvol.` = Corroborating: Azozon runs.); extra items → hook `al`; digitful exponent on `#` under `/x/` counts outline levels (`x#3e2`; taught on the later generations page, named in words, no link). Pretend *as if* is not these: mood `eyu`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #special-values | rows bdb93f5cb93b | prose 65a76b2929a3 | confirmed by agent 2026-12-21, prose changed
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.reserved.negativeLabelSpecial | word | closed | rejects specialValueMarker
  slot: family x body(markers rue, special) ; family x body(markers rue, tails wa|wu) ; family x body(markers rue, exponent)
  decision: D-61
  advice: Write the label below zero with its digits alone before `x` (`zruebaxezuyol`).
  accept: zruebaxezuyol vayebel.
  reject: zruewaxobewom vayebel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #special-values | rows ae56ddaaf9d1 | prose 65a76b2929a3 | confirmed by agent 2026-12-21, prose changed
rows: 5 (src/grammar/numbers/special-values.ts)
form exp.landmark | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.exp.landmark | word | allowed
  slot: root exp.landmark {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: special-values.md#infinity-zero-and-hyperbole, special-values.md#infinity-zero-and-hyperbole, special-values.md#the-umpteenth-place-toward-the-end-or-the-start, special-values.md#special-values, special-values.md#special-values, special-values.md#special-values, special-values.md#special-values, special-values.md#special-values, special-values.md#special-values, special-values.md#special-values, special-values.md#hyperbole, special-values.md#hyperbole
  accept: zogozelx grawal vuzuvem.
  teach: zogozelx grawal vuzuvem. ; yruwal. ; yrawan. ; yrawal. yrawar. ; growal
  reject: zazozon grawayol vayebel.
row number.reserved.fromEndSpecial | word | open | rejects specialValueMarker
  slot: family number body(markers ruo, digits 0, special)
  note: Counting from the end flips which landmark the form points at, so no reading is guessable.
  advice: Count from the end with digits (`g#-3e3`), or use the special value on `ra`, `ru` or `ro` (`growal`).
  also cites: stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo, stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo
  accept: zazozon g#-3e3 vayebel.
  reject: zazozon gruowal vayebel.
row number.reserved.dateSpecial | word | open | rejects specialValueMarker
  slot: family number body(markers roe, special) ; family number body(markers roe, tails wa|wu)
  note: A date names a day by its fields, so it has no far or near end and no amount to exaggerate, and no reading is guessable.
  advice: Write the date with its digits alone (`h_#22,7`), or the special value on `ra`, `ru` or `ro` (`growal`).
  also cites: special-values.md#special-values
  accept: h_#22,7 zazozon vowurol.
  reject: zazozon groewal vayebel.
row number.reserved.dateExponent | word | open | rejects dateExponent
  slot: family number body(markers roe, exponent)
  note: A date's fields are a day, a month and a year, and no page says which of them an exponent would scale, so no reading is guessable.
  advice: Write the date's fields with their digits alone (`h_#22,7`), and the year as one group (`h_#22,7,2026`).
  accept: h_#22,7 zazozon vowurol.
  reject: zazozon g_#5e3 vayebel.
row number.reserved.negativeLabelSpecial | word | closed | rejects specialValueMarker
  slot: family number body(markers rue, special) ; family number body(markers rue, tails wa|wu) ; family number body(markers rue, exponent)
  decision: D-61
  advice: Write the label below zero with its digits alone (`g_-1`), or the special value on `ra`, `ru` or `ro` (`growal`).
  also cites: special-values.md#special-values
  accept: zazozon debebul g_-1 vozedal.
  reject: xruewal zazozon vayebel.
-->

With nothing before the empty exponent, the number names a special value: plus or minus infinity, last place, the start place, or an amount a hair over or under. One number word then says *infinitely many* or *last place*.

> `zogozelx grawal vuzuvem.`
> [z-cat-x | g-plus-infinity] | v-exist
>
> "There are infinitely many cats."

Three markers and two exponent marks give six special values. With `wa`{data-form=form.numberWord.exponentUp}, `ra`{data-form=form.numberMarker.plus} is plus infinity, `ru`{data-form=form.numberMarker.minus} is minus infinity, and `ro`{data-form=form.numberMarker.rank} is last place. With `wu`{data-form=form.numberWord.exponentDown}, `ra`{data-form=form.numberMarker.plus} is a hair over zero, `ru`{data-form=form.numberMarker.minus} is a hair short, and `ro`{data-form=form.numberMarker.rank} is the start place.

The label below zero, `rue`{data-form=form.numberMarker.negativeLabel}, takes neither an exponent nor a letter, so `gruewal` is not a word. A date, `roe`{data-form=form.numberMarker.labelRank}, takes no digitless exponent, so `groewal` is not a word either. Nor does a date take an exponent with digits, so `h_#22,7e3` is not a word.

Across this page, `wa`{data-form=form.numberWord.exponentUp} means toward the far end and `wu`{data-form=form.numberWord.exponentDown} toward the near end. On these special values, that is the far or near end of what the marker measures. On zero × exponent, it is a total wipe or a wipe at the scale of the seed. On hyperbole, it is a comically huge or tiny amount, or a comically late or early place on a rank.

The tables and lists on this page write each form in number shorthand, and the examples spell it as you say it. In the shorthand, `+` is `ra`{data-form=form.numberMarker.plus}, `-` is `ru`{data-form=form.numberMarker.minus}, and `#` is `ro`{data-form=form.numberMarker.rank}. A `~`, `@` or `=` after the role letter is the ending `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and with none of them the ending is `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. That makes `g+e` the word `grawal`, and `g~#e-` the word `growum`.

<a id="value-classes"></a>

This page has three kinds of value: the special values of this section, called landmarks in the table, then zero × exponent, and hyperbole. Each keeps its meaning from role to role. The role letter says what the value is used as there (an act, how often, a cheer, a list point, how likely), as it does for an ordinary number in [the grid of roles and markers](/number-roles#role-marker-grid). So once you know the value and the role, you can read the word.

The table spells the landmarks as you say them. Zero × exponent and hyperbole are taught further down, so the table gives their readings and leaves their forms for those sections:

| Value | `/ɡ/` | `/v/` | `/h/` | `/y/` | `/x/` | `/th/` |
|-------|-------|-------|-------|-------|-------|--------|
| Landmark with `wa`{data-form=form.numberWord.exponentUp} | `grawal` +∞ | `vrawal` *increase without bound* | `hrowal` *for the last time* | `yrowal` *Finally!* | `xrowal` *Finally:* | `thrawal` *certain* |
| Landmark with `wu`{data-form=form.numberWord.exponentDown} | `growul` the start place | `vrawul` *nudge up* | `hrawul` *barely* | `yrawul` *Just made it!* | `xrowul` *Starting with:* | *virtually* |
| Zero × digitless exponent | absolute zero | *annihilate* | *zero times, totally* | *Annihilate!* | *Struck:* (the rank) | *no chance at all* |
| Hyperbole | *one gazillion* | *add a gazillion* | *a gazillion times* | *a gazillion more!* | *umpteenth point:* | *a gazillion percent sure* |

A few cells mean more than the value and the role together predict, such as `hrawul`, which is measured against one full time. The section for each one says how, and a table just before the practice lists them together.

#### Referential (`/ɡ/` `/z/` `/d/` `/b/`) {#special-referential}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #special-referential | rows 5562e6a9e70a | prose 2299390097af | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/numbers/special-values.ts)
form exp.shortfall | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.exp.shortfall | word | allowed
  slot: root exp.shortfall {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  solve: fn marginRows | [almost] holds(neg(M)) :- holds(T), on(Id). [barely] holds(M) :- holds(T), on(Id). [almostMark] holds(almost(E, M)) :- on(Id). [barelyMark] holds(barely(E, M)) :- on(Id). [notAlways] clash(always(T)) :- always(T), on(Id). [notAlwaysFits] clash(always(P)) :- always(P), fits(T, P), on(Id). [notNever] clash(never(T)) :- never(T), on(Id). [notNeverFits] clash(never(P)) :- never(P), fits(P, T), on(Id).
  also cites: special-values.md#special-values, special-values.md#special-number-as-verb-and-adverb, special-values.md#special-number-as-verb-and-adverb, special-values.md#special-number-as-verb-and-adverb, special-values.md#special-number-as-verb-and-adverb, special-values.md#special-values, special-values.md#special-values, special-values.md#special-values
  accept: zazozon gruwul vayebel.
  teach: zazozon thevum blruwul vowurol. ; zazozon thruwul vehohel. ; zazozon hruwul vehohel. ; zazozon vowurol wruwul hual.
-->

<!-- cheat-sheet: numbers -->
| Form | Anatomy | Reading |
|------|---------|---------|
| **`g+e`** (etc.) | **`ra`{data-form=form.numberMarker.plus}** + **`wa`{data-form=form.numberWord.exponentUp}∅** + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | **+∞** |
| **`g~+e`** | **`ra`{data-form=form.numberMarker.plus}** + **`wa`{data-form=form.numberWord.exponentUp}∅** + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | **arbitrarily large but finite** |
| **`g+e-`** | **`ra`{data-form=form.numberMarker.plus}** + **`wu`{data-form=form.numberWord.exponentDown}∅** + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | **arbitrarily small but finite** |
| **`g-e`** | **`ru`{data-form=form.numberMarker.minus}** + **`wa`{data-form=form.numberWord.exponentUp}∅** + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | **−∞** |
| **`g~-e`** | **`ru`{data-form=form.numberMarker.minus}** + **`wa`{data-form=form.numberWord.exponentUp}∅** + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | **arbitrarily large but finite** (negative / deficit) |
| **`g#e`** | **`ro`{data-form=form.numberMarker.rank}** + **`wa`{data-form=form.numberWord.exponentUp}∅** + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | **last place** / final-place landmark |
| **`g~#e`** | **`ro`{data-form=form.numberMarker.rank}** + **`wa`{data-form=form.numberWord.exponentUp}∅** + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | **near last place** |
| **`g#e-`** | **`ro`{data-form=form.numberMarker.rank}** + **`wu`{data-form=form.numberWord.exponentDown}∅** + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | **start / beginning place** / origin landmark: first with emphasis on **onset** (*the starting one*, *at the beginning*). Numbered 1st is `g#1`. Ultimate-ancestor pole |
| **`g~#e-`** | **`ro`{data-form=form.numberMarker.rank}** + **`wu`{data-form=form.numberWord.exponentDown}∅** + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | **near first place** |
| **`g-e-`** | **`ru`{data-form=form.numberMarker.minus}** + **`wu`{data-form=form.numberWord.exponentDown}∅** + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | **just short:** arbitrarily small but finite shortfall (*a hair under*); against a target, *almost* |
| **`g~-e-`** | **`ru`{data-form=form.numberMarker.minus}** + **`wu`{data-form=form.numberWord.exponentDown}∅** + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | **nearly**: a small shortfall, not claimed to be tiny |

The forms are the same under `/z/`, `/d/` and `/b/`: `zrawal` is plus infinity as subject, `drowul` is the start place as object, `brawul` is *of an arbitrarily small but finite amount*, and `zruwul` is a hair-short amount as subject.

The ending says whether you mean the extreme itself. `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is the exact value. Soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on `grawal` gives an amount as large as you like that is still finite:

> `zogozelx grawam vuzuvem.`
>
> [z-cat-x | g-plus-infinity.about] | v-exist
>
> "There is a huge but finite number of cats."

`gruwal` and `gruwam` are the same pair on the negative side: minus infinity, and a deficit as large as you like that is still finite.

On a rank, the two landmarks are the two ends of the series. `growal` is last place and `growul` is the start place:

> `zodozel growal vowurol.`
>
> [z-dog | g-last-place] | v-walk
>
> "The last dog walks."

> `zodozel growul vowurol.`
>
> [z-dog | g-start-place] | v-walk
>
> "The dog at the start walks."

English *first* covers two things here. `growul` is first with the stress on the onset: *the starting one*, *at the beginning*. A numbered first, as in 1st, 2nd, 3rd, is `grobal`:

> `zodozel grobal vowurol.`
>
> [z-dog | g-1st] | v-walk
>
> "The first dog walks."

Soft `growam` is *near last place*, and soft `growum` is *near first place*.

**Compare with:** `gruobal` (`g#-1`, [from the end](stacked-markers.md#from-the-end)) names the same place as `growal`. Use `gruobal` when you are counting back from the end and start with the last one, and `growal` for the last place itself, the fixed end of the series.

<a id="just-short"></a>

`gruwul` is the last of the six: the negative marker `ru`{data-form=form.numberMarker.minus} plus the digitless negative exponent `wu`{data-form=form.numberWord.exponentDown}, with no mantissa. It is the matching word to `grawul` on the other side of zero: `grawul` is a hair over zero, and `gruwul` is a hair under, the smallest shortfall. Against a target it reads *almost*. Soft `gruwum` is *nearly*, a small shortfall that you don't claim is tiny.

The same shortfall has a reading on other role letters:

| Form | Reading |
|------|---------|
| `gruwul` | the amount |
| `xruwul` | *just before that:* |
| `thruwul` | *virtually* |
| `vruwul` | *nudge down* |
| `hruwul` | *almost* |
| `yruwul` | *so close!* |

*Almost* here is a measured shortfall. Pretending, *as if*, is a different thing with its own form: the mood `eyu` ([Notional](/notional#notional)), as in `theyum`.

On `/y/`, the matching word on the other side of zero is **`yrawul`**, a hair over the line: the cheer *just made it!* for clearing a target by the smallest margin. Soft **`yrawum`** is *just about made it!*

The endings on a special value with no mantissa:

| Ending | Sense |
|--------|-------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | Exact special value (default): +∞ / −∞ / last place / start place / arbitrarily small but finite / just short as in the form table |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on **`wa`{data-form=form.numberWord.exponentUp}∅** (`…em`) | **Arbitrarily large but finite** on scalars (`g~+e` / `g~-e`); on ordinals (`g~#e`) = **near last place** |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on **`wu`{data-form=form.numberWord.exponentDown}∅** (`…e-m`) | Soft / approximate small on scalars (`g~+e-`); *nearly* on **`ru`{data-form=form.numberMarker.minus}+`wu`{data-form=form.numberWord.exponentDown}∅** (`g~-e-`); on ordinals (`g~#e-`) = **near first place** |
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | Named designation of that special (named ∞ symbol, official *last place* / *starting* title, …) |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | Resume a prior special value of that marker+exp polarity (`g=+e` = *that +∞ again*; `g=+e-` = *that arbitrarily small amount again*; `g=-e-` = *that same hair-short amount again*) |

Use `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} unless you mean one of the others. If you're not sure you mean the extreme itself, use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ([when unsure](/knowing#when-unsure)). What soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} does depends on the exponent. On `wa`{data-form=form.numberWord.exponentUp} the value stays finite: *arbitrarily large* on an amount, *near last place* on a rank. On `wu`{data-form=form.numberWord.exponentDown} it is a looser small amount, *nearly* on the shortfall, and *near first place* on a rank.

`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes the value a name, such as the named symbol ∞ or an official *last place* title. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes an earlier special value with the same marker and the same exponent mark, so `g=+e` is *that +∞ again* and `g=-e-` is *that same hair-short amount again*.

The two tiny amounts, a hair over and a hair short, also date an event. With no unit, they fill the [signed time offset](/dated-channel#counting-from-now), the number right after a channel word that counts time from now. **`blruwul`** is *a hair before now*, which is English *just*:

> `zazozon thevum blruwul vowurol.`
>
> z-Azozon | [th-MEMORY | bl---e-] | v-walk
>
> "I just saw Azozon walk."

**`blrawul`** is *a hair after now*, which is English *about to*:

> `theyom blrawul verulal.`
>
> [th-CLUES | bl-+-e-] | v-rain
>
> "It looks like it's about to rain."

For *soon*, put soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on that word: **`blrawum`** is *a short while after now*. It is later than *about to* (`blrawul`) but still close, unlike open-ended *later* (`blral`).

> `theyom blrawum verulal.`
>
> [th-CLUES | bl-+-e-.about] | v-rain
>
> "It looks like it will rain soon."

The matching word on the other side of zero, **`blruwum`**, is *a short while before now*: *recently*.

> `zazozon thevum blruwum vowurol.`
>
> z-Azozon | [th-MEMORY | bl---e-.about] | v-walk
>
> "I saw Azozon walk recently."

#### Number as verb and adverb {#special-number-as-verb-and-adverb}

On `/v/` and `/h/`, these special values (infinity, last, start, a tiny amount) become actions and adverbs. Soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} softens them the same way it does on `/ɡ/` (*a lot but finite*, *near last*, …). The amount markers `ra`{data-form=form.numberMarker.plus} and `ru`{data-form=form.numberMarker.minus} come first:

> `zalazun degewam vruwul.`
>
> z-Alazun | d-pressure | v---e-
>
> "Alazun nudges the pressure down."

In shorthand, the amount forms are these:

- `v+e` *increase without bound* and `v-e` *decrease without bound*, with soft `v~+e` *increase a lot but finite* and `v~-e` *decrease a lot but finite*.
- `v+e-` *nudge up* and `v-e-` *nudge down*: increase or decrease by an arbitrarily small but finite amount. Soft `v~-e-` is *ease down a little*.
- `h+e` *unboundedly many times*, an unbounded multiplicity, with soft `h~+e` *many times but finite*.
- `h+e-` *barely*: the action clears one full time by a tiny amount (`zazozon h+e- vehohel.` *Azozon barely sits*): it happened. Soft `h~+e-` is *scraped by*: it happened, though with strain.
- `h-e-` *almost*: the action falls a tiny amount short of one full time (`zazozon h-e- vehohel.` *Azozon almost sits*): it didn't happen. Soft `h~-e-` is *came close*: it fell short despite a real effort.

On `/v/`, the amount is a change. `vrawal` and `vruwal` increase and decrease without bound, soft `vrawam` and `vruwam` change by a lot that is still finite, and `vrawul` and `vruwul` nudge up and down by a hair. Soft `vruwum` is *ease down a little*. As on any `ra`{data-form=form.numberMarker.plus} verb, the object is what changes, or the subject when there is no object:

> `zalazun degewam vrawal.`
>
> z-Alazun | d-pressure | v-plus-infinity
>
> "Alazun raises the pressure without bound."

> `zegewam vrawal.`
>
> z-pressure | v-plus-infinity
>
> "The pressure rises without bound."

On `/h/`, the amount is a number of times. With `wa`{data-form=form.numberWord.exponentUp} there is no bound on it:

> `zazozon hrawal vowurol.`
>
> z-Azozon | h-plus-infinity | v-walk
>
> "Azozon walks unboundedly many times."

Soft `hrawam` is *many times, but finitely many*.

With `wu`{data-form=form.numberWord.exponentDown}, the count is measured against one full time. `hrawul` clears it by a tiny amount, which is *barely*, and `hruwul` falls a tiny amount short, which is *almost*. Watch the marker vowel:

> `zazozon hrawul vehohel.`
>
> z-Azozon | h-+-e- | v-sit
>
> "Azozon barely sits."

> `zazozon hruwul vehohel.`
>
> z-Azozon | h---e- | v-sit
>
> "Azozon almost sits."

So the two words give opposite answers to *Does Azozon sit?* (`yel zazozon vehohel.`). After *Azozon barely sits* the answer is *yes*, and after *Azozon almost sits* it is *no*.

The ending changes what these two report. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `hrawul` and `hruwul` measure the margin, a tiny amount over or a tiny amount under. With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (written `~`), they report the felt effort instead: `zazozon hrawum vehohel.` is *Azozon managed to sit, just*, and `zazozon hruwum vehohel.` is *Azozon tried hard to sit and didn't quite*. Division into parts keeps its counted form `h-N`.

The same pair sits on `/w/` before an adjective or adverb, to say *barely* or *almost* of a quality: **`wrawul`** is *barely* and **`wruwul`** is *almost*.

> `zodozel wruwul gonumul vowurol.`
> [z-dog | [w---e- | g-angry]] | v-walk
>
> "An almost angry dog walks."

With `wrawul` in the same place, `zodozel wrawul gonumul vowurol.` is *a barely angry dog walks*. The barely angry dog is angry, and the almost angry one isn't.

The pair also goes right before a [restrictor](restrictors.md#only-when-never-hal), as a degree word does: `zazozon vowurol wruwul hual.` is *Azozon almost always walks*, and `zazozon vowurol wrawul har.` is *Azozon hardly ever walks*. Here the margin is measured against the restrictor. *Almost always* falls short of *always*, so there are times when Azozon doesn't walk, and `zazozon vowurol hual.` is not true. *Hardly ever* is a hair over *sometimes*, so it is not *never*: Azozon does walk now and then. In the same way, *almost never* (`wruwul hal`) is not *never*.

*Almost* can also be about your whole claim. A claim that holds all but a hair is stance, so the word goes on `/th/`: **`thruwul`** is *virtually* or *practically*, and **`thruwum`** is *more or less*. Compare this with *Azozon almost sits* above:

> `zazozon thruwul vehohel.`
>
> z-Azozon | th-virtually | v-sit
>
> "Azozon virtually sits."

`hruwul` says the event fell short. `thruwul` says your claim is a hair short of exact.

The rank marker `ro`{data-form=form.numberMarker.rank} gives the start and last landmarks. `vrowal` (`v#e`) is *take last place* or *come in last*, and `vrowul` (`v#e-`) is *take the starting place* or *come in at the starting place*. On `/h/`, the landmark is one time in a series of times:

> `zazozon hrowal vowurol.`
>
> z-Azozon | h-last-place | v-walk
>
> "Azozon walks for the last time."

> `zazozon hrowul vowurol.`
>
> z-Azozon | h-start-place | v-walk
>
> "Azozon walks for the first time."

In shorthand these are `h#e` and `h#e-`. `hrowul` is *first* with the stress on the onset. A counted first is the numbered `hrobal` (`h#1`). The soft forms are *near*: `vrowam` and `vrowum` (`v~#e`, `v~#e-`) take or come in near last and near first place, and `hrowam` and `hrowum` (`h~#e`, `h~#e-`) are *for a near-last time* and *for a near-first time*.

Soft, named, and resume endings (`~` / `@` / `=`) work as on the other special values.

#### Number as interjection {#special-number-as-interjection}

On `/y/`, the special values are cheers:

> `yrowal. zazozon vehohel.`
>
> y-last-place . z-Azozon | v-sit
>
> "Finally! Azozon sits."

In shorthand, the cheers are these:

- `y+e` *To infinity!*, with soft `y~+e` *To a huge (but finite) amount!*
- `y-e` *Down without end!*, the cry at a bottomless drop, with soft `y~-e` *Down a huge (but finite) way!*
- `y#e` *Finally!*, the cheer at the end, and soft `y~#e` *Almost finally!* In discourse, `x#e` is *Finally:*
- `y#e-` *(finally, we're) starting!*, the onset cheer, and its soft form `y~#e-`. In discourse, `x#e-` is *Starting with:*
- `y-e-` *So close!* or *Almost!*, the near-miss cheer, with soft `y~-e-` *nearly!*
- `y+e-` *Just made it!*, for a target cleared by a hair: the matching word to `y-e-` on the other side of zero. Soft `y~+e-` is *just about made it!*

The cheers fall into three groups: the two infinities, the two ends of a series, and the two sides of a target. `yrawal` cheers toward infinity, and `yruwal` is the cry at a bottomless drop, the cheer that matches `vruwal`, *decrease without bound*. `yrowal` is the cheer when the end comes, and `yrowul` the cheer when something starts. `yruwul` and `yrawul` are for a target missed by a hair and a target cleared by a hair. Each of the six has a soft form on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. The other two endings work as on any other `/y/` number: named `yrawan` is a call to the one who goes by that value's name, and resume `yrawar` says an earlier cheer's value again, as in `yrawal. yrawar.`

The marker vowel tells the last two apart, `ru`{data-form=form.numberMarker.minus} when you fall short and `ra`{data-form=form.numberMarker.plus} when you clear it:

> `yruwul. zazozon hruwul vehohel.`
>
> y---e- . z-Azozon | h---e- | v-sit
>
> "So close! Azozon almost sits."

> `yrawul. zazozon hrawul vehohel.`
>
> y-+-e- . z-Azozon | h-+-e- | v-sit
>
> "Just made it! Azozon barely sits."

#### Number as discourse {#special-number-as-discourse}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #special-number-as-discourse | rows 5883188ea005 | prose 18cfdec5ccde | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/numbers/special-values.ts)
row number.reserved.discourseFromEnd | word | open | rejects specialValueMarker
  slot: x family number body(markers ruo, digits 0, special)
  note: Counting from the end has no far landmark of its own: the two ends are `#e` and `#e-`.
  advice: Mark the last or the starting point with `xrowal` or `xrowul`, or count from the end with digits (`xruobal`).
  also cites: stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo, stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo
  accept: xrowal zazozon vayebel.
  reject: xruowal zazozon vayebel.
row number.reserved.discourseAmountLandmark | word | closed | rejects discourseAmountLandmark
  slot: x family number body(markers ra, digits 0, tails wa|wu) ; x family number body(markers ru, digits 0, tails wa)
  decision: D-97
  advice: Mark the last or the starting point with `xrowal` or `xrowul`, a step back with `xruwul`, or number the point (`xrobal`).
  also cites: special-values.md#special-values, special-values.md#special-values
  accept: xruwul zodozel vowurol.
  teach: xruwul zodozel vowurol.
  reject: xrawal zazozon vayebel.
-->

As discourse, last place and the start place mark the last point and the starting point of what you are telling:

> `xrowul zodozel vowurol.`
>
> x-starting-with | z-dog | v-walk
>
> "Starting with: the dog walks."

> `xrowal zazozon vehohel.`
>
> x-finally | z-Azozon | v-sit
>
> "Finally: Azozon sits."

With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the item is committed (you stand behind it): `xrowal` is the closing item, *Finally:* or *last point:*, and `xrowul` the opening item, *Starting with:* or *to begin:*. The other endings work on both:

- soft `xrowam` is near-final, and `xrowum` near-start
- named `xrowan` is a ritual or titled *Finally*, and `xrowun` a ritual or titled *Starting with*
- resume `xrowar` resumes that last-point marker, and `xrowur` that start-point marker

Two words are close to these. Numbered *firstly* is `xrobal`, one point in a counted list. The cheer *Finally!* is `yrowal`, on `/y/`. Extra items use the discourse hook `al` (*additionally*: [Glue this sentence to prior talk](/hooks#discourse-hooks)).

Under `/x/`, an exponent with digits on `#` counts outline levels from the focused item, so **`x#3e2`** is *3rd sub-sub-point under the focus*, as a later lesson on generations teaches.

These sit beside the numbered points of [Number as discourse marker](/number-roles#number-as-discourse-marker-by-marker). End-relative discourse points use `x#-N` ([from the end](stacked-markers.md#from-the-end)).

A point can also carry its marker with no number. `xral` opens a point that backs up an earlier one, and `xrul` opens a point that is a new line of support, one that would still matter without the others ([a number as a list label](/number-roles#number-as-discourse-marker-by-marker)). So `xral zazozon veruvol.` is *Corroborating: Azozon runs.*

The shortfall has a discourse form too. **`xruwul`** is *just before that:*, a step back by a moment in the telling, so `xruwul zodozel vowurol.` is *Just before that: the dog walks.* Its soft form is `xruwum`, its named form `xruwun`, and its resume form `xruwur`.

It is the one amount landmark with a discourse form: `xrawal`, `xruwal` and `xrawul` are not words, because a list label places one point, and an unbounded or hair-over amount places no point.

### Zero × exponent {#zero-exponent}
<a id="zero-exponential"></a>
<a id="annihilate"></a>
<!-- Agent summary: Mantissa `0` + digitless exponent = stressed zero, stronger than plain `gramol`. Marker: `ra`{data-form=form.numberMarker.plus} wipe, `ru`{data-form=form.numberMarker.minus} residue that will not wipe. Exponent: digitless `wa`{data-form=form.numberWord.exponentUp} total, digitless `wu`{data-form=form.numberWord.exponentDown} at seed / grain scale. `gramowal` absolute zero, `gramowul` sterile, `grumowal` absolute residue, `grumowul` micro-residue; same on `/z/` `/d/` `/b/`. Mantissa `0` + exponent with digits (`g+0eK`, `g-0eK`) = an ordinary number: `+0eK` zero measured to the 10ᴷ place (`g+0e-1` zero to the tenths, `g+0e0` zero to the ones), `-0eK` residue at that precision, not zero but too small for that place to show (`g-0e-1`); on any role letter it reads as zero reads there, with its place stated. On a rank the exponent with digits is a generation, not a place (generations page, later; named in words, no link): mantissa `0` = zeroth member of that generation (`g#0e0` zeroth of the current generation, `g#0e-1` zeroth of the generation above). `/v/`: `vramowal` annihilate, `vrumowal` leave irreducible residue. `/h/`: `hramowal` zero times, totally; applicability *never* = restrictor `hal`. `/y/`: `yramowal` *Annihilate!*, `yrumowal` *Residue stands!*, `yrumowul` *A trace remains!* (micro-residue). Rank: `gromowal` rank annihilated / disqualified, unplaceable (not `gromol` numbered zeroth, `#e-` origin landmark, `#e0` current generation, `+0e` scalar absolute zero); `v#0e` disqualify, `h#0e` for a struck turn, `y#0e` *Disqualified!*, `x#0e` (`xromowal`) *Struck:* = a point taken off the list (drop the point just made = hook `ur`); under `/x/` it is the one zero with a digitless exponent: the amounts `xramowal`, `xrumowul` are not words (a wiped amount numbers no item). Near miss: `grawamol` (`mo`{data-form=form.digit.zero} after `wa`{data-form=form.numberWord.exponentUp}) = ones decade band, ordinary bare OoM. Soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} hedges; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as on special values. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #zero-exponent | rows 8c037b08b2aa | prose d38e280e7dbb | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/numbers/special-values.ts)
form exp.zero | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.exp.zero | word | allowed
  slot: root exp.zero {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: special-values.md#zero-exponent, special-values.md#zero-exponent, special-values.md#zero-exponent, special-values.md#zero-exponent, special-values.md#zero-exponent, special-values.md#zero-exponent, special-values.md#zero-exponent, special-values.md#zero-exponent, special-values.md#zero-exponent, special-values.md#zero-exponent, special-values.md#zero-exponent
  accept: zogozelx gramowal vuzuvem.
  teach: vramowal. ; yrumowul. ; xromowal zazozon vayebel.
-->

English stresses an empty or leftover amount with phrases like *absolutely nothing*, *empty at the seed*, or *a residue that will not go away*, and states a measured zero as *zero to the nearest tenth*. In Ageben you pair the **mantissa `0`** with an exponent: a digitless one, or an exponent with digits. With a digitless exponent, the result says more than a plain zero: a total wipe, or a leftover that will not go away. With exponent digits, it says to which place the zero was measured.

Start from plain zero, `gramol`, and add the digitless `wa`{data-form=form.numberWord.exponentUp}:

> `zalelx gramol vuzuvem.`
>
> [z-star-x | g-zero] | v-exist
>
> "There are zero stars."

> `zalelx gramowal vuzuvem.`
>
> [z-star-x | g-+-0e] | v-exist
>
> "There are absolutely no stars."

The second is the stronger statement: an absolute zero, a total null. The marker then says whether anything is left. `ra`{data-form=form.numberMarker.plus} is the wipe, and `ru`{data-form=form.numberMarker.minus} is the leftover that will not wipe:

> `zalelx grumowal vuzuvem.`
>
> [z-star-x | g---0e] | v-exist
>
> "There is a residue of stars that will not go away."

The exponent says at what scale, with `wa`{data-form=form.numberWord.exponentUp} at the far end and `wu`{data-form=form.numberWord.exponentDown} at the near end, as [on the special values](#special-values). Digitless `wa`{data-form=form.numberWord.exponentUp} is total. Digitless `wu`{data-form=form.numberWord.exponentDown} is at the scale of the seed or grain, so `gramowul` is a sterile amount, empty at the seed, and `grumowul` is a micro-residue. Soft, named, and resume endings (`~` / `@` / `=`) work as on the other special values.

An exponent with digits names a place instead, as in any number with an exponent, and the word is an ordinary number. `+0eK` is zero measured to the 10ᴷ place: `grawubayamol` (`g+0e-1`) is zero to the tenths, `g+0e-2` zero to the hundredths, and `g+0e0` zero to the ones. With `ru`{data-form=form.numberMarker.minus}, `-0eK` is a residue at that precision: `gruwubayamol` (`g-0e-1`) is not zero, but too small for the tenths to show. Whatever its role letter, such a word reads as the number zero reads there, with its place stated.

On a rank, an exponent with digits is a generation, not a place (a later lesson teaches generations). The mantissa `0` is then the zeroth member of that generation. So `g#0e0` is the zeroth of the current generation, and `g#0e-1` the zeroth of the generation above.

#### Referential (`/ɡ/` `/z/` `/d/` `/b/`) {#zero-exponent-referential}

<!-- cheat-sheet: numbers -->
| Form | Anatomy | Reading |
|------|---------|---------|
| **`g+0e`** | mantissa **`0`** + digitless **`wa`{data-form=form.numberWord.exponentUp}** | **absolute zero** / totalized null quantity; stronger than plain **`g+0`** |
| **`g+0e-`** | mantissa **`0`** + digitless **`wu`{data-form=form.numberWord.exponentDown}** | **sterile / null-at-seed** amount: emptiness at grain scale |
| **`g-0e`** | **`ru`{data-form=form.numberMarker.minus}** + mantissa **`0`** + digitless **`wa`{data-form=form.numberWord.exponentUp}** | **absolute residue** quantity: amount that will not totally wipe |
| **`g-0e-`** | **`ru`{data-form=form.numberMarker.minus}** + mantissa **`0`** + digitless **`wu`{data-form=form.numberWord.exponentDown}** | **micro-residue** amount |
| **`g+0eK`** | mantissa **`0`** + exponent with digits | **zero measured to the 10ᴷ place**: `g+0e-1` is zero to the tenths. Plain zero is **`g+0`**; the bare band at 10⁻¹ is **`g+e-1`**. |
| **`g-0eK`** | **`ru`{data-form=form.numberMarker.minus}** + mantissa **`0`** + exponent with digits | **residue at the 10ᴷ place**: not zero, but too small for that place to show |

The forms are the same under `/z/`, `/d/` and `/b/`: `zramowal` is absolute zero as subject, and `z+0e-1` is zero to the tenths as subject.

Here are the empty and near-empty amounts side by side:

| Form | Amount |
|------|--------|
| `gruwal` | −∞ deficit |
| `gramol` | plain zero |
| `gramowal` | absolute zero |
| `gramowul` | sterile micro-null |
| `g+0e-1` | zero, measured to the tenths |

Keep `gramowal` apart from `grawamol`, where the `mo`{data-form=form.digit.zero} comes after the `wa`{data-form=form.numberWord.exponentUp}. That one is the exponent `e0` with its digit, the [ones decade band](/digitless-exponents#bare-oom-bands) (1–9), which is an ordinary size.

#### Number as verb and adverb {#zero-exponent-number-as-verb-and-adverb}

On `/v/`, each of these zeros is an act, and on `/h/` it frames how many times something happens. The `/v/` forms repeat the amounts as acts: `vramowal` is *annihilate*, to wipe totally, and `vrumowal` is to leave a residue that will not wipe. The object is what gets wiped, as on any `ra`{data-form=form.numberMarker.plus} verb:

> `zalazun degewam vramowal.`
>
> z-Alazun | d-pressure | v-+-0e
>
> "Alazun wipes out the pressure completely."

On `/h/`, `zazozon hramowal vehohel.` is *Azozon sits zero times, totally*. The *never* that is a restrictor is a different word, `hal`.

In shorthand, the zeros as acts and as times are these:

- `v+0e` (or `v+0el`) *annihilate*, to wipe totally: the total null as an act, without a host. `v-0e` is *leave an irreducible residue*, to refuse a total wipe.
- `v+0e-` *sterilize*, to null at the seed, and `v-0e-` *leave a micro-residue*.
- `h+0e` *zero times, totally*: it annihilates the repetition. `h-0e` is *with an irreducible residual repetition*.
- `h+0e-` frames the repetition as sterile, null at the grain.

The ones band works as verb, adverb, interjection, and discourse in the ordinary way, and so does `Ne0`, a number with its ones place written out (`vrawamol`, `h+3e0`, …): [A size without a count](/digitless-exponents#bare-oom-bands). Soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} hedges the zero forms (*almost annihilate*, *almost sterilize*, …).

#### Number as interjection {#zero-exponent-number-as-interjection}

On `/y/`, each zero is an exclamation: `yramowal. zalazun degewam vramowal.` is *Annihilate! Alazun wipes out the pressure completely.*

With `ru`{data-form=form.numberMarker.minus}, `yrumowal` is *Residue stands!* In shorthand, the exclamations are these:

- `y+0e` *Annihilate!* or *Wipe it!*, and `y-0e` *Residue stands!* or *Won’t totally wipe!*
- `y+0e-` *Sterilize!* or *Null the seed!*, and `y-0e-` *A trace remains!*, spelled `yrumowul`: the cry at a micro-residue

**`yrawamol`**, with `mo`{data-form=form.digit.zero} after `wa`{data-form=form.numberWord.exponentUp}, is the cheer for the ones decade band (1–9), an ordinary size.

#### Ordinal rank annihilated (`#0e`)
<a id="rank-annihilated"></a>
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #ordinal-rank-annihilated-0e | rows 78f5f44b2a80 | prose 8e206bc7126e | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/numbers/special-values.ts)
row number.reserved.discourseZeroAmount | word | closed | rejects discourseZeroAmount
  slot: x family number body(markers ra|ru, tails mowa|mowu)
  decision: D-96
  advice: Mark a struck point with `xromowal`, or number the point (`xrobal`).
  also cites: special-values.md#zero-exponent, special-values.md#zero-exponent
  accept: xromowal zazozon vayebel.
  teach: xromowal zazozon vayebel.
  reject: xramowal zazozon vayebel.
-->

To say a place in a ranking is wiped out, as in *disqualified*, put mantissa `0` and a digitless `wa`{data-form=form.numberWord.exponentUp} under the forward ordinal `ro`{data-form=form.numberMarker.rank} / `#`:

> `zodozel gromowal vowurol.`
>
> [z-dog | g-#-0e] | v-walk
>
> "The disqualified dog walks."

Keep it apart from these nearby forms:

| Form | Reading |
|------|---------|
| `#0` | numbered zeroth, still a place in the series |
| `#e-` | origin landmark |
| `#e0` | current generation |
| `#0e0` | zeroth of the current generation |
| `+0e` | scalar absolute zero |

Take `#0`: `zodozel gromol vowurol.` is *the zeroth dog walks*, and that dog still has a place in the series. The disqualified dog can't be placed in it.

In shorthand, `g#0e` is the rank annihilated: *disqualified*, the place wiped, unplaceable in the series. It has a form in each of the other roles:

- `z#0e`, `d#0e` and `b#0e` are the same as subject, object and modifier
- `v#0e` is *disqualify*, to take an annihilated place
- `h#0e` is *for a disqualified turn* or *for a struck turn*
- `y#0e` is *Disqualified!* or *Rank wiped!*
- `x#0e` is *Struck:*, a point taken off the list: `xromowal zazozon vayebel.` is *Struck: Azozon sees.*

Under `/x/`, the struck point is the one zero with a digitless exponent: the amount forms `xramowal` and `xrumowul` are not words there, because a wiped amount numbers no item. `xromowal` marks the point it opens as struck. To drop the point you just made, say `ur` instead, the hook that [drops the last point](/discourse-hooks#discourse).

Soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} hedges (*near-disqualified*, …).

#### Free vs derived

On a free-standing number, `grawamol` is a bare order of magnitude and `g+Ne0` a number with its ones place written out, not parts that derive a new word. A free `±0eK` is zero, or a residue, measured to the 10ᴷ place.

### Hyperbole {#hyperbole}
<a id="gazillion"></a>
<a id="hyperbole-gazillion"></a>
<!-- Agent summary: Nonzero mantissa + digitless `wa`{data-form=form.numberWord.exponentUp}/`wu`{data-form=form.numberWord.exponentDown} = hyperbole. Amount: `grabawal` *one gazillion*, `g+1e-` *one gazillionth*, `grubawal` *minus one gazillion*; the mantissa counts the gazillions. Rank: `grobawal` *the umpteenth* (comic late place), `g#1e-` comic early place; the place is still finite. Not hyperbole: no mantissa → `grawal` +∞ / `growal` last place; mantissa classes stated once in the page lead (linked back); digitful exponent `g+1e9` → real power of ten; from the end → marker `#-`. Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} committed, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} hedged (`grabawam` *about a gazillion*), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} proper name, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume and keep the mantissa (`g=+1e`; `g=+e` resumes +∞). Same on `/z/` `/d/` `/b/` and on `/v/` `/h/` `/y/` `/x/`: `hrabawal` *a gazillion times*, `hrobawal` *for the gazillionth time*. The digitless exponent sits in its own group: no `ye`{data-form=form.numberWord.decimalPoint} / `yo`{data-form=form.numberWord.percent} / `yu`{data-form=form.numberWord.percentagePoints} stacked in it. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hyperbole | rows 4d2d254f8c21 | prose 48fc47c1148a | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/numbers/special-values.ts)
form exp.hyperbole | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.exp.hyperbole | word | allowed
  slot: root exp.hyperbole {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: special-values.md#hyperbole, special-values.md#hyperbole, special-values.md#hyperbole, special-values.md#hyperbole, special-values.md#hyperbole, special-values.md#hyperbole
  accept: zogozelx grabawal vuzuvem.
  teach: zogozelx grabawal vuzuvem.
  reject: zogozelx grabawayol vuzuvem.
-->

For a joking exaggeration (*a gazillion*, *the umpteenth*), write nonzero mantissa digits and then a digitless `wa`{data-form=form.numberWord.exponentUp} or `wu`{data-form=form.numberWord.exponentDown}. On an amount this is comically huge (`wa`{data-form=form.numberWord.exponentUp}) or tiny (`wu`{data-form=form.numberWord.exponentDown}); on a rank it is a comically late or early place.

> `zogozelx grabawal vuzuvem.`
>
> [z-cat-x | g-+-1e] | v-exist
>
> "There are one gazillion cats."

What comes before the empty exponent sets which of the [three kinds of value](#infinity-zero-and-hyperbole) a word is. With no mantissa, `grawal` is infinity. Two other forms look close to the word in the example and are not jokes either. With digits after the exponent mark, as in `g+1e9`, the word is a real power of ten. A place counted from the end has its own marker, `#-` ([from the end](stacked-markers.md#from-the-end)).

#### Scalar (`ra`{data-form=form.numberMarker.plus} / `ru`{data-form=form.numberMarker.minus})

<!-- cheat-sheet: numbers -->
| Form | Reading |
|------|---------|
| **`g+1e`** | *one gazillion* (committed hyperbolic huge) |
| **`g+3e`** | *three gazillion* |
| **`g+1e-`** | *one gazillionth* / vanishingly small hyperbole |
| **`g-1e`** | *minus one gazillion* (hyperbolic deficit) |

The mantissa counts the gazillions, which is why `g+3e` is *three gazillion*. With `ru`{data-form=form.numberMarker.minus} the amount is a comic deficit (`grubawal`, *minus one gazillion*). Amounts work the same way on `/z/`, `/d/`, and `/b/`.

#### The umpteenth place, toward the end or the start

For *the umpteenth* or *the gazillionth*, the mantissa counts how many joke-units late (`wa`{data-form=form.numberWord.exponentUp}) or early (`wu`{data-form=form.numberWord.exponentDown}) the place is. The place is still finite, because this is only exaggeration.

| Form | Reading |
|------|---------|
| **`g#1e`** | *the gazillionth* / *umpteenth* (comic late place, toward last place) |
| **`g#3e`** | *the three-gazillionth* |
| **`g~#1e`** | *about the gazillionth* / soft umpteenth |
| **`g#1e-`** | *the gazillionth-first* / comic early place (toward onset) |
| **`g#3e-`** | *the three-gazillionth-first* |
| **`g~#1e-`** | *about the gazillionth-first* |

> `zodozel grobawal vowurol.`
>
> [z-dog | g-#-1e] | v-walk
>
> "The umpteenth dog walks."

The landmarks and the numbered rank are separate words: `growal` is last place, `growul` is the start landmark, and `grobal` is numbered *1st*.

A hyperbolic form takes these endings:

| Ending | Sense | Example |
|--------|-------|---------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | Committed hyperbole: speaker stands behind the joke magnitude | `g+1e` *one gazillion*; `g#1e` *the gazillionth*; `g#1e-` *the gazillionth-first* |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | Soft / hedged hyperbole: *about a gazillion*, *umpteen* | `g~+1e` *roughly a gazillion*; `g~#1e` *about the gazillionth* |
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | **Proper noun / proper designation**: the hyperbolic numeral as a name (a building called *the Gazillion*, a title *One Gazillion*, *the Gazillionth*, …) | `g@+1e`; `g@#1e` |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | Resume that prior hyperbolic amount or place; keep the mantissa (`g=+1e`, `g=#1e`), since `g=+e` / `g=#e` resume +∞ / last place | |

With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} in place of `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `zogozelx grabawam vuzuvem.` is *there are about a gazillion cats*. A resumed hyperbole keeps its mantissa, because without one the word resumes infinity or last place.

On `/v/`, `/h/`, `/y/`, and `/x/`, hyperbole works the same way:

> `zazozon hrobawal vehohel.`
>
> z-Azozon | h-#-1e | v-sit
>
> "Azozon sits for the gazillionth time."

With `ra`{data-form=form.numberMarker.plus} in place of `ro`{data-form=form.numberMarker.rank}, the word counts the times: `zazozon hrabawal vehohel.` is *Azozon sits a gazillion times*. In shorthand, the forms in these four roles are:

- `h+1e` *a gazillion times*, `h#1e` *for the gazillionth time*, and `h#1e-` *for the gazillionth-first time*
- `v+1e` *add a gazillion*, `v#1e` *place gazillionth*, *come in gazillionth*, or *rank as umpteenth*, and `v#1e-` *place gazillionth-first* or *come in gazillionth-first*
- `y+1e` *a gazillion more!*, `y#1e` *Gazillionth!*, a comic late-place cheer, and `y#1e-` *Gazillionth-first!*, a comic early-place cheer
- `x#1e` *umpteenth point:*, a joke late agenda item, and `x#1e-` *umpteenth-first point:*, a joke early agenda item

Digitless `e`{data-form=form.forceVowel.orExactlyOne} / `e-`{data-form=form.forceVowel.orExactlyOne} sits in its own group, and no `ye`{data-form=form.numberWord.decimalPoint} / `yo`{data-form=form.numberWord.percent} / `yu`{data-form=form.numberWord.percentagePoints} is stacked in that group.

### Number as stance {#special-number-as-stance}
<!-- Agent summary: Digitless special, zero × exponent, or hyperbole on `/th/` keeps its meaning as a stance. `thrawal` certain (no exceptions; not an estimate); `thramowal` no chance at all (ruled out, not just 0%); `thrabawal` *a gazillion percent sure*; `thruwul` *virtually* / *practically* (the claim holds all but a hair); `thruwum` *more or less*. Plain numbers stay estimates: `th+100`, `thramol`. -->

To say how sure you are in extreme terms (*certain*, *no chance at all*, *a gazillion percent sure*), put a digitless special, zero × exponent, or hyperbole on the [stance](/number-roles#number-as-stance-by-marker) letter `/th/`, where a plain number is your estimate in percent. Each keeps its meaning there:

| Form | Reading |
|------|---------|
| **`th+e`** | **certain**: not an estimate; no exceptions allowed |
| **`th+0e`** | **no chance at all**: ruled out, not just 0% |
| **`th+1e`** | *a gazillion percent sure* (hyperbole) |
| **`th-e-`** | **virtually** / *practically*: the claim holds all but a hair |
| **`th~-e-`** | *more or less* |

A plain number on `/th/` is an estimate, even at the top of the range: `th+100` is *I'd put it at 100%*. The digitless infinity isn't an estimate: it says the claim is certain and allows no exceptions.

> `zodozel thrawal vowurol.`
>
> z-dog | th-certain | v-walk
>
> "I'm certain the dog walks."

Zero works the same way. `thramol` is still an estimate:

> `zodozel thramol vowurol.`
>
> z-dog | th-0-percent-likely | v-walk
>
> "I'd put it at 0% that the dog walks."

`thramowal` rules the claim out:

> `zodozel thramowal vowurol.`
>
> z-dog | th-no-chance | v-walk
>
> "There is no chance at all that the dog walks."

Hyperbole is still a joke on `/th/`: `zodozel thrabawal vowurol.` is *I'm a gazillion percent sure the dog walks*. The shortfall says the claim holds all but a hair, so `zodozel thruwul vowurol.` is *the dog virtually walks*, and with soft `thruwum` it is *the dog more or less walks*.

<a id="value-exceptions"></a>

A few words on this page mean more than their value and their role together predict. The table gives each one with its reading, why it is kept, and the section that teaches it:

| Form | Reading | Why it is kept | Section |
|------|---------|----------------|---------|
| `hrawul` / `hruwul` | *barely* / *almost* | On `/h/`, `wu`{data-form=form.numberWord.exponentDown} is measured against one full time, not against zero, so the word gives the margin of one event | [Number as verb and adverb](#special-number-as-verb-and-adverb) |
| `hrawum` / `hruwum` | *managed it, just* / *tried hard and didn't quite* | Soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} reports the felt effort, not a looser margin: one word credits the effort as well as the outcome | [Number as verb and adverb](#special-number-as-verb-and-adverb) |
| `wrawul` / `wruwul`, `thruwul` | *barely* / *almost*, *virtually* | `/w/` takes no count and `/th/` takes no `ru`{data-form=form.numberMarker.minus} with digits, yet both take the landmarks: a hair over or under has a reading on a quality and on a claim | [Number as degree](/number-roles#number-as-degree), [number as stance](/number-roles#number-as-stance-by-marker) |
| `grumowal`, `g-0e-1` | an absolute residue, a residue too small for the tenths | With mantissa `0`, `ru`{data-form=form.numberMarker.minus} is a residue, not a negative zero: one that will not wipe, or, with exponent digits, one too small for that place to show | [Zero × exponent](#zero-exponent) |
| `bozerom grudol` | *minus 2 meters* | `g-N` right after a noun divides, unless the noun is a unit, which can take a negative amount | [Fractions](/measures-and-percent#fractions) |
| `x#3e2` | *3rd sub-sub-point under the focus* | On a rank, an exponent with digits is not a power of ten: it counts generations from the one in focus (a later page), and on `/x/` it is outline depth | [Number as discourse](#special-number-as-discourse) |

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** an observatory

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *telescope* | `udowol` | 🔭 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *star* | `alel` |
| *cloud* | `ugalal` |
| *sun* | `ezalol` |
| *see* | `vayebel` |
| *presence* | `vuzuvem` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *There are infinitely many stars.*

::: details Show answer
`zalelx grawal vuzuvem.`

[z-star-x | g-plus-infinity] | v-exist
:::

**2.** *There are one gazillion telescopes.*

::: details Show answer
`zudowolx grabawal vuzuvem.`

[z-telescope-x | g-+-1e] | v-exist
:::

**3.** *It looks like Alazun will see the clouds soon.*

::: details Show answer
`zalazun theyom blrawum dugalalx vayebel.`

z-Alazun | [th-CLUES | bl-+-e-.about] | d-cloud-x | v-see

Open **-m** softens *about to* (`blrawul`) into *soon*.
:::

**4.** *Just made it! Azozon sees the sun.* (She reached the telescope a moment before sunset.)

::: details Show answer
`yrawul. zazozon dezalol vayebel.`

y-+-e- . z-Azozon | d-sun | v-see

`yrawul` cheers a target cleared by a hair; `yruwul` (*so close!*) would mean she missed it.
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zalelx grawam vuzuvem.`

::: details Show answer
[z-star-x | g-plus-infinity.about] | v-exist

*There is a huge but finite number of stars.*
:::

**2.** `zugalalx gramowal vuzuvem.`

::: details Show answer
[z-cloud-x | g-+-0e] | v-exist

*There are absolutely no clouds.*
:::

**3.** `xrowul zahelan dalel vayebel.`

::: details Show answer
x-starting-with | z-Ahelan | d-star | v-see

*Starting with: Ahelan sees the star.*
:::

**4.** `yrawum. theyom blrawul zugalalx vuzuvem.`

::: details Show answer
y-+-e-.about . [th-CLUES | bl-+-e-] | z-cloud-x | v-exist

*Just about made it! It looks like there are about to be clouds.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Azozon barely sees the star.* `zazozon hrawul dalel vayebel.` or `zazozon hruwul dalel vayebel.`

::: details Show answer
`zazozon hrawul dalel vayebel.`

z-Azozon | h-+-e- | d-star | v-see

**`ra`{data-form=form.numberMarker.plus}** clears one full time by a hair (*barely*); **`ru`{data-form=form.numberMarker.minus}** falls a hair short (*almost*).
:::

**2.** *I just saw Alazun look at the star.* `zalazun thevum blruwul dalel vayebel.` or `zalazun thevum blruwum dalel vayebel.`

::: details Show answer
`zalazun thevum blruwul dalel vayebel.`

z-Alazun | [th-MEMORY | bl---e-] | d-star | v-see

**-l** is *just now*; open **-m** is *recently*.
:::
