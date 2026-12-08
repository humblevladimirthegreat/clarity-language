---
band: advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Sections named by data:
- #more-numeric-prefixes-page: 1 grammar row cite (src/grammar/)
- #longer-part-count: 11 grammar row cites (src/grammar/)
- #part-count-with-exponent: 3 grammar row cites (src/grammar/)
- #thousands-of-a-kind: 5 grammar row cites (src/grammar/)
- #portion-of-a-kind: 3 grammar row cites (src/grammar/)
- #rank-from-the-end: 1 grammar row cite (src/grammar/)
- #label-below-zero: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- more-numeric-prefixes.md
-->

# More numeric prefixes {#more-numeric-prefixes-page}

English names many kinds with a number inside the name: *a twelve-part dialogue*, *a half-truth*, *a last draft*. A [numeric prefix](numeric-derivation.md#numeric-derivation) does that with a number body in front of an `x` and a root. The body is a free number, a number that is a word of its own, without its role letter and its ending.

The bodies you have used so far are short: a marker with one digit, or a marker with a digitless exponent. The slot before the `x` also holds the longer bodies of a free [number](/numbers), wherever such a body says something about the kind. Each one names a kind, where the free number after a noun counts, ranks or labels a thing in the sentence.

The first three sections are about how many parts a kind has: a count with more digits, a count written with an exponent, and a size with no count, such as *thousands*. The first of them also covers the minus, hyperbole and label bodies, which take a longer number too. After those, a percent body gives a portion of a kind, a rank counted from the end gives the last of a kind, and a label below zero makes a negative code part of the kind.

### A longer count of parts {#longer-part-count}
<!-- Agent summary: Example of the prefix rule: any free number body may stand before `x`, however many digits; for a count the word = the kind with that many parts, not a count of things. Several digits: `+12xROOT` = `ra` + `ba` `do` (`zrabadoxezuyol` a twelve-part dialogue). Decimal point `ye` after the digits to its left: `+2.5xROOT` (`zradoyezaxonom` a story in two and a half parts). A thousand or more: groups with `the` where English writes the comma, each group after the first three digits: `+3,000xROOT` (`zragethemomomoxobeval` a 3,000-piece puzzle). Always spelled out. Pair: `zazozon dezuyolx grabadol vayebel.` twelve dialogues / `zazozon drabadoxezuyol vayebel.` a twelve-part dialogue. The other bodies take a longer number too, each with its one-digit sense. Minus = still the privative, with several digits, a decimal or groups: `-12xROOT` (`zazozon drubadoxezuyol vayebel.` a dialogue without a twelve-part structure); free `-12` after a noun is a fraction. Hyperbole mantissa: several digits or a decimal, on any of its markers: `+12exROOT` (`zrabadowaxazulam` a twelve-gazillion mess). Label: fields with `the` as in a free code, of any length (`_12,3xROOT`, `zrebadothegexohahal` house 12-3), or a decimal point `ye` (`_101.9xROOT`, `zrebamobayenaxarowel` station 101.9). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 4 (src/grammar/numeric-prefixes.ts)
row numeric.body.partsLong | word | allowed
  slot: body(markers ra, digits 2.., tails none)
  reads: label | key xFamily:numeric
  accept: zragegexezuyol vayebel.
row numeric.body.decimal | word | allowed
  slot: body(markers ra, decimal)
  reads: label | key xFamily:numeric
  accept: zrabayebaxezuyol vayebel.
row numeric.body.groups | word | allowed
  slot: body(groups)
  reads: label | key xFamily:numeric
  accept: zragethemomomoxezuyol vayebel.
  reject: zragethegexezuyol vayebel. (thousandsGroup)
row numeric.body.privativeLong | word | allowed
  slot: body(markers ru, digits 2.., decimal, groups)
  reads: label | key xFamily:numeric
  also cites: more-numeric-prefixes.md#longer-part-count, more-numeric-prefixes.md#part-count-with-exponent
  accept: zrudodoxezuyol vayebel.
-->

Any free [number](/numbers) can be the body of a [numeric prefix](/numeric-derivation#numeric-derivation), and for a count the word names the kind with that many parts. English can give a kind a part count of any size (*a twelve-part dialogue*, *a 3,000-piece puzzle*). A number body before the `x` takes as many digits as a free number does. The word still says what kind the thing is, and it counts nothing in the sentence.

In this pair the *twelve* is first a free number after the noun, and then a prefix inside the noun:

> `zazozon dezuyolx g+12 vayebel.`
>
> 🔊 `zazozon dezuyolx grabadol vayebel.`
>
> z-Azozon | [d-speech-x | g-twelve] | v-see
>
> "Azozon sees twelve dialogues."

> `zazozon drabadoxezuyol vayebel.`
>
> z-Azozon | d-twelve-x-speech | v-see
>
> "Azozon sees a twelve-part dialogue."

The prefix is spelled out, as every numeric prefix is: the marker `ra`, the digits `ba` `do`, then `x`.

A decimal point in the body is `ye` after the digits to its left, as [in a free number](/digitless-exponents#exponents). So `+2.5` is `ra` `do` `ye` `za`:

> `zalazun dradoyezaxonom varuyol.`
>
> z-Alazun | d-2.5-x-tale | v-write
>
> "Alazun writes a story in two and a half parts."

A body of a thousand or more is said in groups, with `the` where English writes the comma, and each group after the first has three digits. This is the [group separator](/digitless-exponents#group-separator) of a free number. So `+3,000` is `ra` `ge`, then `the`, then `mo` `mo` `mo`:

> `zalazun dragethemomomoxobeval vayebel.`
>
> z-Alazun | d-3,000-x-puzzle | v-see
>
> "Alazun sees a 3,000-piece puzzle."

The other bodies you know take a longer number too, and each keeps the sense it has with one digit.

A minus body stays the [privative](numeric-derivation.md#scalar-digit-morphs-n-n) with a longer count: the kind lacks a structure of that many parts. Its count is written as a plus body's count is, with several digits, a decimal point or groups. So `-12` is `ru` `ba` `do`:

> `zazozon drubadoxezuyol vayebel.`
>
> z-Azozon | d-minus-twelve-x-speech | v-see
>
> "Azozon sees a dialogue without a twelve-part structure."

As a free number after a noun, `-12` is a [fraction](/measures-and-percent#fractions), *a twelfth of*. Before a root it is the privative, as the one-digit `-2` is.

The mantissa of a [hyperbole](numeric-derivation.md#hyperbole-sense) body may have several digits or a decimal point, on any of its markers. So `zrabadowaxazulam`, with the body `+12e`, is *a twelve-gazillion mess*.

A [label](numeric-derivation.md#label-code-sense) body may have fields, with `the` between them as in a free [code](/digit-strings#code-fields): `zrebadothegexohahal`, with the body `_12,3`, is *house 12-3* as a coded kind. A code's fields are not a count's groups, so a field after the first may have fewer than three digits. The code may also have a decimal point, said `ye` as [in a free code](/digitless-exponents#exponents): `zrebamobayenaxarowel`, with `_101.9`, is *station 101.9*, a station named by its frequency.

| Ageben | Use | English |
|--------|-----|---------|
| **`+12xROOT`** | a part count with several digits | `zrabadoxezuyol`: *a twelve-part dialogue* |
| **`+2.5xROOT`** | a part count with a decimal point | `zradoyezaxonom`: *a story in two and a half parts* |
| **`+3,000xROOT`** | a part count in groups of three digits | `zragethemomomoxobeval`: *a 3,000-piece puzzle* |
| **`-12xROOT`** | the privative of a longer count | `zrubadoxezuyol`: *a dialogue without a twelve-part structure* |
| **`+12exROOT`** | [hyperbole](numeric-derivation.md#hyperbole-sense) with two digits | `zrabadowaxazulam`: *a twelve-gazillion mess* |
| **`_12,3xROOT`** | a code with fields | `zrebadothegexohahal`: *house 12-3* |
| **`_101.9xROOT`** | a code with a decimal point | `zrebamobayenaxarowel`: *station 101.9* |

### A part count with an exponent {#part-count-with-exponent}
<!-- Agent summary: Example of the prefix rule: a free number with an exponent is a body too; before `x` = the same part count its plain digits give, spelled as on a free number: `wa` / `wu` + exponent digits, `ya`, then the count's digits. The body `+3e3`: `zalazun drawageyagexobeval vayebel.` a 3,000-piece puzzle. Negative exponent as on a free number: `+25e-1` = 2.5 (`zrawubayadozaxonom` = `zradoyezaxonom`). A minus body takes the exponent spelling too, still the privative: `-3e3` (`zruwageyagexobeval`). Pick the exponent for a count you would write that way as a free number; plain digits otherwise. Near bodies, not counts: digit + bare `wa` / `wu` (no exponent digits) = hyperbole (`zrabawaxazulam`); `+0e-1` = the engineering null (`zrawubayamoxobevam`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.partsExponent | word | allowed
  slot: body(markers ra, digits 2.., tails wa|wu)
  reads: label | key xFamily:numeric
  accept: zrawubayazaxaram vayebel.
-->

A free number [with an exponent](/digitless-exponents#exponents), such as `g+3e3` for 3000, is a body as well, so a [numeric prefix](/numeric-derivation#numeric-derivation) can give its part count that way and name the kind its plain digits name. Put the exponent in the body the way [a free number](/digitless-exponents#exponents) does: `wa` or `wu`, the exponent's digits, `ya`, and then the digits of the count.

The body `+3e3` gives the puzzle of the last section again:

> `zalazun drawageyagexobeval vayebel.`
>
> z-Alazun | d-three-e-three-x-puzzle | v-see
>
> "Alazun sees a 3,000-piece puzzle."

A negative exponent works as it does on a free number: `zrawubayadozaxonom`, with `+25e-1`, is the story in two and a half parts, the kind that `zradoyezaxonom` names. A minus body takes the exponent spelling too: `zruwageyagexobeval`, with `-3e3`, is the privative of that puzzle, one without a 3,000-piece structure.

Pick the exponent for a count you would write that way as a free number, such as a very large one. For other counts, plain digits are shorter.

**Compare with:** two bodies with a digit and an exponent that are not counts. A digit before a bare `wa` or `wu`, with no exponent digits, is the comic body of [hyperbole](numeric-derivation.md#hyperbole-sense): `zrabawaxazulam` is *a gazillion-mess*. And `+0e-1`, with zero as the digit, is the [engineering null](numeric-derivation.md#zero-exponent-derivation), which wipes the kind at the scale of tenths: `zrawubayamoxobevam` is *a deci-null problem*.

### Thousands of a kind (`+eN`) {#thousands-of-a-kind}
<!-- Agent summary: Example of the prefix rule: a free bare order of magnitude (exponent digits, no count digit) is a body too; before `x` = the kind at that size, no count (`+e3xROOT` thousands of the kind), spoken `ra` + `wa` + exponent digit, no `ya`. Each exponent digit gives its free size: `+e1` tens (`zrawabaxadowem`), `+e2` hundreds (`zrawadoxadowem`), `zrawagexadowem` thousands, `+e6` millions (`zrawavoxadowem`). Pair: `zazozon dadowemx grawagel vebal.` thousands of voices (a count band) / `zazozon drawagexadowem vebal.` a voice of thousands (one thing, that kind). Exponent 1 or more: a kind has no ones band, `+e0` is not a word before a root. By what follows `wa`: nothing = essence (`zrawaxolamal`); a digit = that size band; a digit + `ya` + count digits = an exact count (`+3e3`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.magnitude | word | allowed
  slot: body(markers ra, digits 1.., tails wa)
  reads: label | key xFamily:numeric
  also cites: more-numeric-prefixes.md#thousands-of-a-kind, more-numeric-prefixes.md#thousands-of-a-kind
  accept: zrawagexolamal vayebel.
  reject: zrawamoxolamal vayebel.
-->

Any free number can be the body of a [numeric prefix](/numeric-derivation#numeric-derivation), and that includes the [bare order of magnitude](/digitless-exponents#bare-oom). English *thousands of* gives a size and no count. A free number does that with a bare order of magnitude, an exponent with no other digits: `grawagel` is *thousands*. Before a root, a bare order of magnitude says the kind is that size: `+e3xROOT` is *thousands of* the kind, taken as one thing. In speech the body is `ra`, then `wa`, then the exponent digit, with no `ya`.

As a free number after the noun, the thousands give a band, a range of sizes, for how many voices there are: `zazozon dadowemx grawagel vebal.` is *Azozon hears thousands of voices*. As a prefix they are part of the kind. Azozon then hears one thing, and its kind is voices by the thousand:

> `zazozon drawagexadowem vebal.`
>
> z-Azozon | d-magnitude-three-x-voice | v-hear
>
> "Azozon hears a voice of thousands."

The second word is built like `zrabaxadowem`, *a single voice*, with a size where that word has the digit one. Each exponent digit gives the size it gives a free number: `zrawabaxadowem`, with `+e1`, is *a voice of tens*, `zrawadoxadowem` (`+e2`) *a voice of hundreds*, and `zrawavoxadowem` (`+e6`) *a voice of millions*.

The exponent is 1 or more. A kind has no ones band, so `+e0` is not a word before a root.

Three bodies start `ra` `wa`, and what follows the `wa` tells them apart. With nothing after the `wa`, the body is the [essence](numeric-derivation.md#limit-polarity-stage), as `rawa` in `zrawaxolamal`. With one exponent digit it is a size, as in `zrawagexadowem`. With an exponent digit, then `ya` and a count, it is an exact count, as `+3e3` is in the last section.

### A portion of the kind (percent) {#portion-of-a-kind}
<!-- Agent summary: Example of the prefix rule: a free percent (a count closed by `yo`) is a body too; before `x` = a portion of the kind: the thing is that kind to that percent, not fully. `yo` is last in the body, right before `x`: `+50%` = `ra` `za` `mo` `yo` (`grazamoyoxunugem` a half-truth), `+25%` (`zradozayoxunugem` a quarter-truth). Pair: `zemunam gunugem.` a fact / `zemunam grazamoyoxunugem.` a half-truth. Free percent after a noun = a share of the things, each a whole one: `zazozon dunugemx g+50% vayebel.` half of the facts. Quasi- (`ruwu`) = the kind's shape, no amount; a percent body = how much. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.percent | word | allowed
  slot: body(markers ra, percent)
  reads: label | key xFamily:numeric
  accept: zrageyoxezuyol vayebel.
-->

A free [percent](/measures-and-percent#percent-and-percentage-points), a count number closed by `yo`, can be the body of a [numeric prefix](/numeric-derivation#numeric-derivation) too. English *half-truth* names something that is a kind only in part. Before a root, a body closed by `yo` gives a portion of the kind: the thing is that kind to that percent, and not fully. The `yo` comes last in the body, right before the `x`, so `+50%` is `ra` `za` `mo` `yo`.

Compare a plain claim with the half one. The role letter, the root and the ending are the same:

> `zemunam gunugem.`
>
> z-message | g-fact
>
> "The message is a fact."

> `zemunam grazamoyoxunugem.`
>
> z-message | g-50-percent-x-fact
>
> "The message is a half-truth."

Other digits work the same way: `zradozayoxunugem`, with `+25%`, is *a quarter-truth*.

A free percent after a noun takes a share of the things instead. `zazozon dunugemx g+50% vayebel.` is *Azozon sees half of the facts*, and each fact in that half is a whole fact.

**Compare with:** [quasi-](numeric-derivation.md#quasi) (`ruwu`), which gives the shape of a kind and no amount: `zruwuxahuyayel` is *a quasi-friend*. Use a percent body when you say how much of the kind is there.

### Rank from the end (`#-N`) {#rank-from-the-end}
<!-- Agent summary: Example of the prefix rule: a free rank from the end (`#-N`, stacked marker `ruo`) is a body too; before `x` = which rank the kind holds, counted back from the end: `#-1xROOT` the last of its kind (`druobaxobewom` a last draft), `#-2` second to last (`druodoxobewom`). `ro` counts from the start (`drobaxobewom` a first draft). Pair: `zalazun druobaxobewom varuyol.` a last draft (kind) / `zalazun dobewom gruobal varuyol.` the last draft in this stack (free `g#-1` after the noun). Digitless `#e` = the kind's final form, what it is when finished (`drowaxonom`); `#-1` = a place in a run. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.rankFromEnd | word | allowed
  slot: body(markers ruo, digits 1.., tails none)
  reads: label | key xFamily:numeric
  accept: zruobaxezuyol vayebel.
-->

A free rank [from the end](/stacked-markers#from-the-end-end-relative-ordinal-marker-uo), `#-N` with the stacked marker `ruo`, can be the body of a [numeric prefix](/numeric-derivation#numeric-derivation) too. Before a root, the word says which rank the kind holds, counted back from the last one, so `#-1xROOT` is the last of its kind, as in English *a last draft*. The `ruo` stands where a rank counted from the start has `ro`: `drobaxobewom` is [*a first draft*](numeric-derivation.md#ordinal-digit-morphs-n).

> `zalazun druobaxobewom varuyol.`
>
> z-Alazun | d-1st-from-end-x-draft | v-write
>
> "Alazun writes a last draft."

A free `g#-1` after the noun picks an item instead. Here the rank is its own word, and the draft is the last one in this stack:

> `zalazun dobewom gruobal varuyol.`
>
> z-Alazun | [d-draft | g-1st-from-end] | v-write
>
> "Alazun writes the last draft."

A larger digit counts further back: `druodoxobewom`, with `#-2`, is *a second-to-last draft*.

**Compare with:** the digitless `#e`, which names the kind's [final form](numeric-derivation.md#limit-polarity-stage), what it is when it is finished: `drowaxonom` is *a story in its final form*. `#-1` gives a place in a run, counted from the end.

### A label below zero (`#_N`) {#label-below-zero}
<!-- Agent summary: Example of the prefix rule: a free label below zero (`#_N`, stacked marker `rue`) is a body too; before `x` = item −N, the code below zero part of the kind (`druebaxurahal` room −1, `zruebaxubewal` sample −1). `re` is the plain label (`drebadoxurahal` room-12). Pair: `zazozon druebaxurahal vayebel.` room −1 as a coded kind / `zazozon durahal gruebal vayebel.` the room numbered −1 (free label after the noun). Prefix when the code is part of what the thing is; free label when the number is only an argument of an ordinary noun. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.codeBelowZero | word | allowed
  slot: body(markers rue, digits 1.., tails none)
  reads: label | key xFamily:numeric
  accept: zruebaxezuyol vayebel.
-->

A free [label below zero](/stacked-markers#stacked-markers), `#_N` with the stacked marker `rue`, can be the body of a [numeric prefix](/numeric-derivation#numeric-derivation) too. As with a plain label, the code is [part of the kind](numeric-derivation.md#label-code-sense), and the word names the kind by that code below zero (*item −1*, *room −1*). The `rue` stands where a plain label has `re`: `drebadoxurahal` is *room-12*.

> `zazozon druebaxurahal vayebel.`
>
> z-Azozon | d-negative-label-1-x-room | v-see
>
> "Azozon sees room −1."

The free label after the noun gives a room and then its number:

> `zazozon durahal gruebal vayebel.`
>
> z-Azozon | [d-room | g-negative-label-1] | v-see
>
> "Azozon sees the room numbered −1."

Choose between the two as you do for a plain label. Use the prefix when the code is part of what the thing is, as in `zruebaxubewal`, *sample −1*. When the number is only an argument of an ordinary noun, prefer the free label after the noun.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a shopping mall

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *shop* | `awahal` |
| *ring* | `orebel` |
| *gold* | `ugulol` |
| *doughnut* | `ededel` |
| *parking* | `ebahal` |
| *cake* | `egodel` |
| *statue* | `ezahel` |
| *book* | `anal` |
| *flower* | `evelal` |
| *candle* | `agewol` |
| *see* | `vayebel` |
| *eat* | `vozedal` |
| *lift* | `velunel` |
| *steal* | `varozum` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Azozon sees a twelve-part shop.*

::: details Show answer
`zazozon drabadoxawahal vayebel.`

z-Azozon | d-twelve-x-shop | v-see
:::

**2.** *The ring is fifty-percent gold.*

::: details Show answer
`zorebel grazamoyoxugulol.`

z-ring | g-50-percent-x-gold
:::

**3.** *Alazun eats a last doughnut.*

::: details Show answer
`zalazun druobaxededel vozedal.`

z-Alazun | d-1st-from-end-x-doughnut | v-eat
:::

**4.** *Ahelan sees parking −2.*

::: details Show answer
`zahelan druedoxebahal vayebel.`

z-Ahelan | d-negative-label-2-x-parking | v-see
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zalazun dradoyezaxegodel vozedal.`

::: details Show answer
z-Alazun | d-2.5-x-cake | v-eat

*Alazun eats a cake in two and a half parts.*
:::

**2.** `zahelan drabathedomomoxezahel vayebel.`

::: details Show answer
z-Ahelan | d-1,200-x-statue | v-see

*Ahelan sees a 1,200-piece statue.*
:::

**3.** `zazozon drawageyazaxanal velunel.`

::: details Show answer
z-Azozon | d-five-e-three-x-book | v-lift

*Azozon lifts a 5,000-part book.*
:::

**4.** `zalazun drawadoxevelal varozum.`

::: details Show answer
z-Alazun | d-magnitude-two-x-flower | v-steal

*Alazun steals a flower of hundreds.* (one thing, flowers by the hundred)
:::

#### Pick one {#advanced-pick-one}

**1.** *Azozon sees the last shop.* `zazozon dawahal gruobal vayebel.` or `zazozon druobaxawahal vayebel.`

::: details Show answer
`zazozon dawahal gruobal vayebel.`

z-Azozon | [d-shop | g-1st-from-end] | v-see

*The last shop* is one shop, the last in its row, so the rank is a free number after the noun. The prefix names a kind, *a last shop*.
:::

#### What changes {#advanced-what-changes}

**1.** `zahelan drawaxagewol vayebel.` / `zahelan drawagexagewol vayebel.`

::: details Show answer
z-Ahelan | d-infinity-x-candle | v-see

z-Ahelan | d-magnitude-three-x-candle | v-see

With nothing after `wa`, the body is the essence: *the essence of candle*. With the digit `ge` after it, the body is a size: *a candle of thousands*.
:::

## See also

- The short bodies, and the shape of the word: [Numeric prefixes](/numeric-derivation)
- Exponents, sizes without a count, and the group separator: [How many and how big](/digitless-exponents)
- Percent: [Measures and percent](/measures-and-percent#percent-and-percentage-points)
- The stacked markers `ruo` and `rue`: [Stacked markers, from the end first](/stacked-markers)
