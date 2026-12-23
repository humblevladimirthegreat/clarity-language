---
band: beginner
checkpoint:
  path: 26
  status: exists
  setting: a bakery
  introduces: >-
    spelled counts (**`gragel`**) and ordinals (**`grodol`**) with the digit syllables; digitless **`gral`** (*more
    than one*); no shorthand (Intermediate) with **-x** on the noun
  notes: >-
    No `/v/` `/h/` `/y/` `/x/` number uses, exponents, ranges, percent, measures (later). **-x** from plurality is
    recycle
movedFrom:
  - from: /numbers.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #counts: 3 construction homes, 10 sound-name rows, 1 interpreter class, 16 grammar row cites (src/grammar/)
- #ordinals: 1 construction home, 6 grammar row cites (src/grammar/)
- #more-than-one: 1 construction home, 5 grammar row cites (src/grammar/)
- #beginner-practice: 10 sound-name rows
- #beginner-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- numbers.md
-->

# Numbers {#numbers}

Use a number word when English would say *how many* of something (*three cats*) or *which place* something has in a series (*the second book*). You write that whole count or rank as one word, and you can also say *more than one* without naming a count.


### Counts {#counts}
<!-- Agent summary: count = one word on `/ɡ/` after the noun: role letter `g`{data-form=form.roleLetter.adjective} + count marker `ra`{data-form=form.numberMarker.plus} + one syllable per digit + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`gragel` three, `gradomol` twenty). English about how many there are → keep `vuzuvem` (`zogozelx gragel vuzuvem.` = there are three cats); without it the count is what the sentence says about the set (`zogozelx gragel.` = the cats number three). Digits 1–0: `ba`{data-form=form.digit.one} `do`{data-form=form.digit.two} `ge`{data-form=form.digit.three} `hu`{data-form=form.digit.four} `za`{data-form=form.digit.five} `vo`{data-form=form.digit.six} `re`{data-form=form.digit.seven} `lu`{data-form=form.digit.eight} `na`{data-form=form.digit.nine} `mo`{data-form=form.digit.zero}. Consonants: `b`{data-form=none} `d`{data-form=none} `g`{data-form=none} (stops, each further back), `h`{data-form=none} `z`{data-form=none} `v`{data-form=none} (breathy, each further forward), `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (word endings). Vowels repeat `a`{data-form=none} `o`{data-form=none} `e`{data-form=none} `u`{data-form=none}. Neighbouring consonants in a group have different vowels → one misheard consonant gives a non-digit. More digits = still one word, left to right; stress on the last digit (other words: first syllable). Alone, outside a sentence: no role letter (`ragel`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #counts | rows 2ffcdca0438e | prose db0aa16680a8 | confirmed by agent 2026-12-18, prose unchanged
rows: 2 (src/grammar/numbers/core.ts)
form marker.scalarPos | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row word.family.number | word | allowed
  slot: *
  reads: structure | key wordFamily:number
  solve: fn Translator.finish
  also cites: numbers.md#counts, numbers.md#ordinals, numbers.md#counts, numbers.md#counts, numbers.md#ordinals, digit-strings.md#digit-strings, digit-strings.md#time, phonotactics.md#number-word-exception, number-markers.md#word-shape, number-markers.md#word-shape, number-markers.md#number-endings, number-markers.md#number-endings, number-markers.md#writing-preferred-shorthand, measures-and-percent.md#measure-phrases, measures-and-percent.md#measure-phrases, stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo, digit-strings.md#digit-strings, digit-strings.md#time, phonotactics.md#number-word-exception, number-markers.md#writing-preferred-shorthand, number-markers.md#number-endings, measures-and-percent.md#measure-phrases, number-markers.md#word-shape, stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo
  accept: zazozon bozerom gradom vowurol.
  teach: zazozon bozerom gradom vowurol. ; h_15,30 zazozon vowurol. ; zanal grodol vuzuvem. ; zogozelx gragel vuzuvem. ; ragel. ; zazozon d_555,123,4567 vayebel. ; +12 ; zahelan dodoralx gragel vayebel. ; gradomol
row number.marker.scalarPos | word | allowed
  slot: root marker.scalarPos {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: numbers.md#counts, phonotactics.md#number-word-exception, measures-and-percent.md#measure-phrases, phonotactics.md#number-word-exception, measures-and-percent.md#measure-phrases
  accept: zazozon bozerom gradol vowurol.
  teach: zazozon bozerom gradol vowurol. ; zogozelx gragel vuzuvem.
-->

To say how many of a thing there are, put a number word after the noun, in the same place as other adjectives (`/ɡ/`). English puts the number first (*three cats*), and here the noun comes first. Any count, however long, is a single word:

> `zogozelx gragel vuzuvem.`
> [z-cat-x | g-three] | v-exist
>
> "There are three cats."

Keep `vuzuvem` when the English is about how many there are. Without it, the count is what the sentence says about the set, as any `/ɡ/` word after a noun is:

> `zogozelx gragel.`
> z-cat-x | g-three
>
> "The cats number three."

The number word in both sentences is **`gragel`**, *three*. Build every count the same way, in this order:

1. the role letter `g`{data-form=form.roleLetter.adjective};
2. the **count marker** **`ra`{data-form=form.numberMarker.plus}**;
3. one syllable for each digit (in `gragel` that's `ge`{data-form=form.digit.three}, the syllable for 3);
4. the ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}.

The `r`{data-form=form.letter.approximant} of `ra`{data-form=form.numberMarker.plus} is the same `r`{data-form=form.letter.approximant} that starts a root's [tail](/root-tails#root-tails) when the root names counting, time or money.

Digits are spoken and written as these syllables:

| Digit | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 0 |
|-------|---|---|---|---|---|---|---|---|---|---|
| Syllable | ba | do | ge | hu | za | vo | re | lu | na | mo |

The table follows two patterns, and you can learn it by them:

- **Consonant:** the digits come in three groups. 1–3 take the stops `b`{data-form=none}, `d`{data-form=none}, `g`{data-form=none}, each further back in the mouth. 4–6 take the breathy sounds `h`{data-form=none}, `z`{data-form=none}, `v`{data-form=none}, each further forward. 7–0 take `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the four letters that end a word ([word endings](word-endings.md)).
- **Vowel:** count through the vowels in the order `a`{data-form=none}, `o`{data-form=none}, `e`{data-form=none}, `u`{data-form=none}, and start again after `u`{data-form=none}: `ba`{data-form=form.digit.one} `do`{data-form=form.digit.two} `ge`{data-form=form.digit.three} `hu`{data-form=form.digit.four}, then `za`{data-form=form.digit.five} `vo`{data-form=form.digit.six} `re`{data-form=form.digit.seven} `lu`{data-form=form.digit.eight}, then `na`{data-form=form.digit.nine} `mo`{data-form=form.digit.zero}. In that order the [pitch](phonology.md#vowel-pitch) of the vowels rises, from low `a`{data-form=none} to high `u`{data-form=none}, so that's how the count sounds. The digits are not built from pitch.

The two patterns don't start again at the same digit: 4 is the first digit of the breathy group, but its vowel is `u`{data-form=none}, the last of the first round.

Three cues help with the group 7–0:

| Digit | Cue |
|-------|-----|
| 7 | The stroke runs back to the left, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is the ending that points back. |
| 8 | The digit is a loop (*l* for *loop*). |
| 0 | The lips close and nothing comes out (*mmm*). |

Neighbouring consonants in a group are the ones easiest to mishear for each other, and they always have different vowels. If you mishear one consonant, the syllable you get is not a digit, so you notice. Hear `da`{data-form=none} where the speaker said `ba`{data-form=form.digit.one}, for example, and no digit matches, because `d`{data-form=none} only goes with `o`{data-form=none}.

To change the count, change the digit syllable. With `ge`{data-form=form.digit.three} Azozon sees three books, and with `za`{data-form=form.digit.five} five:

> `zazozon danalx gragel vayebel.`
> z-Azozon | [d-book-x | g-three] | v-see
>
> "Azozon sees three books."

> `zazozon danalx grazal vayebel.`
> z-Azozon | [d-book-x | g-five] | v-see
>
> "Azozon sees five books."

A number with more digits is still one word: one syllable per digit, left to right. *Twenty* is `g`{data-form=form.roleLetter.adjective} + `ra`{data-form=form.numberMarker.plus} + `do`{data-form=form.digit.two} + `mo`{data-form=form.digit.zero} + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: **`gradomol`**. In the same way *twelve* is `grabadol`, and *105* is `grabamozal`, with `mo`{data-form=form.digit.zero} for the zero in the middle.

Other words stress their first syllable ([rhythm and stress](/phonology#rhythm-and-stress)). A number word stresses its last digit instead, so `gradomol` takes its stress on `mo`{data-form=form.digit.zero}.

On its own, outside a sentence (in a list, or as a reply), a number drops its role letter like any [citation](word-endings.md#citation-forms): **`ragel`** is *three*.

> `ragel.`
> three
>
> "Three."

### Ordinals {#ordinals}
<!-- Agent summary: rank (which place in a series) = the count word with rank marker `ro`{data-form=form.numberMarker.rank} in place of `ra`{data-form=form.numberMarker.plus}, digits unchanged: `grobal` 1st, `grodol` 2nd, `grogel` 3rd. `danalx gragel` three books vs `danal grogel` the third book. `r`{data-form=form.letter.approximant} right after the role letter = a number word; no other word has a consonant there. Cues: `a`{data-form=form.vowelSeries.open} ≈ add (count), `o`{data-form=form.vowelSeries.back} ≈ rank. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #ordinals | rows 94511acf64ea | prose c78ae8a19a91 | first stamp by agent 2026-12-12
rows: 1 (src/grammar/numbers/core.ts)
form marker.ordinalFwd | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.marker.ordinalFwd | word | allowed
  slot: root marker.ordinalFwd {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: numbers.md#ordinals
  accept: zanal grodol vuzuvem.
  teach: zanal grodol vuzuvem.
-->

To say which place a thing has in a series (*the first*, *the second*, …), swap the count marker `ra`{data-form=form.numberMarker.plus} for the **rank marker** **`ro`{data-form=form.numberMarker.rank}**. The digits stay the same, so one changed vowel turns a count into a place. `grobal` is *the first*, `grodol` is *the second*, and `grogel` is *the third*.

> `zanal grodol vuzuvem.`
> [z-book | g-2nd] | v-exist
>
> "There is a second book."

In the next pair, watch the vowel after the `r`{data-form=form.letter.approximant}. With `ra`{data-form=form.numberMarker.plus} the word says how many books Alazun writes, and with `ro`{data-form=form.numberMarker.rank} it says which one:

> `zalazun danalx gragel varuyol.`
> z-Alazun | [d-book-x | g-three] | v-write
>
> "Alazun writes three books."

> `zalazun danal grogel varuyol.`
> z-Alazun | [d-book | g-3rd] | v-write
>
> "Alazun writes the third book."

The noun changes too. Three books are a group, so `danalx` has [`-x`{data-form=form.pluralMark.plural}](plurality.md); the third book is one book, so `danal` has none.

| Marker | Use | English | Cue |
|--------|--------|---------|-----|
| `ra`{data-form=form.numberMarker.plus} | count | *how many* | `a`{data-form=form.vowelSeries.open} ≈ add |
| `ro`{data-form=form.numberMarker.rank} | rank | *which place* | `o`{data-form=form.vowelSeries.back} ≈ rank |

When `r`{data-form=form.letter.approximant} comes right after the role letter, the word is a number: no other word has a consonant there.

### More than one (`gral`) {#more-than-one}
<!-- Agent summary: `gral` = count marker `ra`{data-form=form.numberMarker.plus} with no digits = more than one, count not named. Not the same as `-x`{data-form=form.pluralMark.plural} on the noun: `-x`{data-form=form.pluralMark.plural} = a group (a set in this situation, no count), `gral` = how much; both may sit on one noun (`zogozelx gral`). English *some cats* → noun + `-x`{data-form=form.pluralMark.plural} (`zogozelx vuzuvem.`); `gral` when the amount being more than one is what you mean. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #more-than-one | rows 0dbed6bb9eb2 | prose ec19f81c6773 | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/numbers/core.ts)
form digitless | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.digitless | word | allowed
  slot: root digitless {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: numbers.md#more-than-one, numbers.md#more-than-one, number-markers.md#word-shape, number-markers.md#marker-vowel-referential-identity, digitless-exponents.md#a-number-with-no-digits, digitless-exponents.md#a-number-with-no-digits, digitless-exponents.md#a-number-with-no-digits, digitless-exponents.md#a-number-with-no-digits, digitless-exponents.md#a-number-with-no-digits, digitless-exponents.md#a-number-with-no-digits, digitless-exponents.md#how-many, digitless-exponents.md#how-many, digitless-exponents.md#how-many, digitless-exponents.md#how-many, digitless-exponents.md#how-big, digitless-exponents.md#how-big, number-markers.md#marker-vowel-referential-identity, digitless-exponents.md#a-number-with-no-digits, digitless-exponents.md#how-many, digitless-exponents.md#how-big, number-markers.md#word-shape
  accept: zogozelx gral vuzuvem.
  teach: zogozelx gral vuzuvem. ; yel hrar zodozel veruvol. ; yel dogozelx grar zazozon vayebel. ; zogozelx gral vehohel. ; gral
-->

To say the count is more than one without naming how many, keep the count marker and leave the digits off: **`gral`**. A listener then knows there is more than one, but not how many.

> `zogozelx gral vuzuvem.`
> [z-cat-x | g-more-than-one] | v-exist
>
> "There is more than one cat."

This is a different tool from [`-x`{data-form=form.pluralMark.plural}](plurality.md) on the noun: `-x`{data-form=form.pluralMark.plural} says you mean a group (*cats* as a set), and `gral` says how much. Both may sit on the same noun, as they do in `zogozelx gral`.

**Compare with:** English *some cats* (a set in this situation, no count) uses the noun plus [`-x`{data-form=form.pluralMark.plural}](plurality.md) and no number word:

> `zogozelx vuzuvem.`
> z-cat-x | v-exist
>
> "There are some cats."

Use `gral` when what you mean is that the amount is more than one.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a bakery

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *baguette* | `ebodol` | 🥖 |
| *croissant* | `agedel` | 🥐 |
| *cake* | `egodel` | 🎂 |
| *doughnut* | `ededel` | 🍩 |
| *smell* | `vonebel` | 👃 from *nose* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *ant* | `enezal` |
| *bread* | `obodel` |
| *cookie* | `ugedel` |
| *cook* | `vuguyol` |
| *see* | `vayebel` |
| *find* | `vumewel` |
| *presence* | `vuzuvem` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *There are three croissants.*

::: details Show answer
`zagedelx gragel vuzuvem.`

[z-croissant-x | g-three] | v-exist
:::

**2.** *Azozon sees two cakes.*

::: details Show answer
`zazozon degodelx gradol vayebel.`

z-Azozon | [d-cake-x | g-two] | v-see
:::

**3.** *Alazun finds the second doughnut.*

::: details Show answer
`zalazun dededel grodol vumewel.`

z-Alazun | [d-doughnut | g-2nd] | v-find
:::

**4.** *Ahelan smells more than one baguette.*

::: details Show answer
`zahelan debodolx gral vonebel.`

z-Ahelan | [d-baguette-x | g-more-than-one] | v-smell
:::

**5.** *There are twelve ants.*

::: details Show answer
`zenezalx grabadol vuzuvem.`

[z-ant-x | g-twelve.spelled] | v-exist
:::

**6.** *Azozon cooks the tenth cake.*

::: details Show answer
`zazozon degodel grobamol vuguyol.`

z-Azozon | [d-cake | g-10th.spelled] | v-cook
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zebodolx grahul vuzuvem.`

::: details Show answer
[z-baguette-x | g-four] | v-exist

*There are four baguettes.*
:::

**2.** `zalazun dobodel grogel vonebel.`

::: details Show answer
z-Alazun | [d-bread | g-3rd] | v-smell

*Alazun smells the third loaf of bread.*
:::

**3.** `zenezalx gral dugedel vayebel.`

::: details Show answer
[z-ant-x | g-more-than-one] | d-cookie | v-see

*More than one ant sees a cookie.*
:::

**4.** `zahelan dagedelx gradomol vumewel.`

::: details Show answer
z-Ahelan | [d-croissant-x | g-20.spelled] | v-find

*Ahelan finds twenty croissants.*
:::

**5.** `zegodel grobal vuzuvem.`

::: details Show answer
[z-cake | g-1st] | v-exist

*There is a first cake.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon sees the second baguette.* `zazozon debodol grodol vayebel.` or `zazozon debodol gradol vayebel.`

::: details Show answer
`zazozon debodol grodol vayebel.`

z-Azozon | [d-baguette | g-2nd] | v-see

Rank marker **`ro`{data-form=form.numberMarker.rank}** gives the place in a series; **`ra`{data-form=form.numberMarker.plus}** would count two.
:::

**2.** *There are three doughnuts.* `zededelx gragel vuzuvem.` or `zededelx gral vuzuvem.`

::: details Show answer
`zededelx gragel vuzuvem.`

[z-doughnut-x | g-three] | v-exist

**`gragel`** names the count; **`gral`** only says more than one.
:::

#### Fix it {#beginner-fix-it}

**1.** *Alazun sees four cakes.* <!-- lint: error -->`zalazun grahul degodelx vayebel.`

::: details Show answer
`zalazun degodelx grahul vayebel.`

z-Alazun | [d-cake-x | g-four] | v-see

A number word is a `/ɡ/` word, so it goes after its noun; before `degodelx` it counts Alazun.
:::

## See also

- Digitless forms, exponents, and the spoken comma: [How many and how big](/digitless-exponents)
- Measures and percent: [Measures and percent](/measures-and-percent)
- Phrase fences for ranges: [Joins](joins.md)
- Scalar comparison / measured differentials: [Comparatives](comparatives.md)
- Number-word phonotactics: [Phonology](phonology.md)
- Numeric prefixes (`NUMxROOT`): [Numeric prefixes](/numeric-derivation)
