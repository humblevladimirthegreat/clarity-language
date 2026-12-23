---
band: advanced
checkpoint:
  path: 108
  status: exists
  setting: a toll booth
  introduces: >-
    Rays with **`zrawal`** / **`zruwal`** (**`oel`** vs **`uel`**, soft **`oem`**); rank ends **`growal`** /
    **`growul`**; named **-n** and some-value **-r** range hooks, including a fill-ask
  notes: Recycle ranges from `ranges.md` and ±∞ from `special-values.md`
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- #open-and-named-ranges: 1 grammar row cite (src/grammar/)
- #rays: 16 grammar row cites (src/grammar/)
- #named-ranges: 10 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- open-ranges.md
-->

# Open and named ranges {#open-and-named-ranges}

A range doesn't have to run between two plain numbers. A ray gives a range only one end, for *5 or more* and *less than 5*. A named or unknown range changes the range hook's ending to name a band, such as *the teens*, or to stand for one value inside it that you do not name.

### Rays {#rays}
<a id="numeric-thresholds"></a>
<a id="greater-less-than"></a>
<!-- Agent summary: ray = a band with only one end, written as a range of numbers whose other end is infinity: `zrawal` (+∞) or `zruwal` (−∞). `oel` / `uel` as on any range: `oel` keeps both ends, `uel` leaves out the end said second. `zrazal oel zrawal` 5 or more (under `oel` the order changes nothing: `zrawal oel zrazal` is the same ray); `zrawal uel zrazal` more than 5 (5 said second → left out); `zruwal oel zrazal` 5 or less / at most 5; `zruwal uel zrazal` less than 5; `zrazal oem zrawal` about 5 or more (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} keeps the 5 in, only roughly placed). On a count: `zazozon dogozelx grazal oel grawal vayebel.`; −∞ = no lower limit (`zogozelx gruwal oel grazal` up to five cats). Ranks: ends = last place `growal` / first place `growul` (`zrodol oel zrowal` 2nd through last). Both ends the same kind of number: ±∞ is an amount, first and last place are ranks → a rank runs to the last place, not to infinity; an end with no digits is still an end, of its marker's kind (`zral oel zrazal` = from some amount, more than one, up to 5: the lower end is left unsaid, so not a ray). Not a ray: a rank join on one number (`zrazal zol` only 5 matters, `zrazal zaol` start with 5). -->

English *5 or more* and *less than 5* each describe a **ray**: a band with only one end. Write it as a [range](/ranges#number-ranges) whose other end is infinity: `zrawal` (+∞) or `zruwal` (−∞), the [digitless exponents](special-values.md#special-values). The same `oel` / `uel` rules apply, so `uel` leaves out the end said second. That gives you *at least*, *more than*, *at most*, and *less than* as one range each.

*5 or more* starts at 5 and has no upper end, so it runs from 5 to +∞, and `oel` keeps the 5 in:

> `zrazal oel zrawal`
>
> z-five | through | z-plus-infinity
>
> "5 or more"

*Less than 5* has no lower end and stops before 5. Say the 5 second, and `uel` leaves it out:

> `zruwal uel zrazal`
>
> z-minus-infinity | through-excluding | z-five
>
> "less than 5"

<!-- cheat-sheet: numbers -->
| Ageben | Use | English |
|--------|-----|---------|
| **`zrazal oel zrawal`** | 5 up to +∞ | *5 or more* (`≥ 5`) |
| **`zrawal uel zrazal`** | +∞ down to 5, 5 left out | *more than 5* (`> 5`) |
| **`zruwal oel zrazal`** | −∞ up to 5 | *5 or less* / *at most 5* (`≤ 5`) |
| **`zruwal uel zrazal`** | −∞ up to 5, 5 left out | *less than 5* (`< 5`) |
| **`zrazal oem zrawal`** | 5 up to +∞, 5 in but roughly placed | *about 5 or more* |

To build any of the four exact rays, ask two things. Is the 5 in? If it is, use `oel`; if it isn't, use `uel` and say the 5 second. Which side is open? For *more*, the other end is `zrawal`, and for *less* it's `zruwal`.

Under `oel` both ends are in, so the order changes nothing: `zrawal oel zrazal` is also *5 or more*. The table gives the lower end first, the usual order.

*More than 5* leaves the 5 out, so the 5 comes second and the range runs from +∞ down to 5. On a counted noun, both ends follow the noun as they do in any range of a count. Compare *five or more* with *more than five*:

> `zazozon dogozelx grazal oel grawal vayebel.`
>
> z-Azozon | [d-cat-x | g-five] | through | g-plus-infinity | v-see
>
> "Azozon sees five or more cats."

> `zazozon dogozelx grawal uel grazal vayebel.`
>
> z-Azozon | [d-cat-x | g-plus-infinity] | through-excluding | g-five | v-see
>
> "Azozon sees more than five cats."

The last row has `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on the hook. As on any range, the 5 stays in and only its place is rough: `zrazal oem zrawal` is *about 5 or more*.

For counts, −∞ reads as *no lower limit*: `zogozelx gruwal oel grazal` is *up to five cats*.

Ranks take the first and last place as ends. `growal` is the last place and `growul` the first, so `zrodol oel zrowal` is *2nd through last*.

Both ends of a range are the same kind of number. ±∞ is an amount, and the first and last place are ranks, so a rank runs to the last place, not to infinity: *2nd through +∞* has no reading. A number with no digits is still an end, and it is still an amount or a rank. `zral` is an amount, so `zral oel zrazal` is *from some amount, more than one, up to 5*, and `zral` cannot pair with a rank. That is not a ray: `zruwal oel zrazal` has no lower end, and `zral oel zrazal` has one you leave unsaid.

**Compare with:** a rank join on one number is not a ray: `zrazal zol` is *only 5 matters*, and `zrazal zaol` is *start with 5*.

### Named and unknown ranges {#named-ranges}
<a id="half-open-exclude-the-high-end-only"></a>
<!-- Agent summary: the range hook takes the other hook endings. `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names the band as a whole (`z+13 oen z+19`, spoken `zrabagel oen zrabanal`, *the teens*). `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stands for one value in the band that you do not name: `zragel oer zrazal` some value from 3 to 5; `zragel uer zrazal` the same with 5 left out; `zazozon dogozelx gragel oer grazal vayebel.` = sees some number of cats from 3 to 5. Under a question `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} asks for that value, as `zar` asks *who?*: the range is the fill-ask blank → it goes first, together with the noun it counts (`yel dogozelx gragel oer grazal zazozon vayebel.`); answer = the number alone or with the noun. The other range hooks take `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the same way: `zragel uor zrazal` some value strictly between 3 and 5, `zragel uar zrazal` some value outside 3–5. -->

English can name a whole band (*the teens*) or point to one value inside a band without naming it (*some number from 3 to 5*). In Ageben the range hook takes the other hook endings for this: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names the band, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stands for some value in it. With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} you can also ask which value it is.

The hooks so far ended in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: `zragel oel zrazal` is *3 to 5*, the range itself. In the table below the numbers stay as they are, and the last letter of the hook is `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}.

<!-- cheat-sheet: numbers -->
| Ageben | Use | English |
|--------|-----|---------|
| `z+13 oen z+19` | `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: a named band | *the teens* |
| `zragel oer zrazal` | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: some value in the band | *some value from 3 to 5* |
| `zragel uer zrazal` | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: some value in the band, 5 left out | *some value from 3 up to 5* |

With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the range as a whole is a name. `z+13 oel z+19` is the range *13 to 19*, and with `oen` it is the name of that band:

> `z+13 oen z+19`
>
> 🔊 `zrabagel oen zrabanal`
>
> NAME[z-13 | through | z-19]
>
> "the teens"

With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the hook stands in for one value you are not naming:

> `zazozon dogozelx gragel oer grazal vayebel.`
>
> z-Azozon | [d-cat-x | g-three] | some.through | g-five | v-see
>
> "Azozon sees some number of cats from 3 to 5."

With `oel` in the same sentence, the count is the range itself: `zazozon dogozelx gragel oel grazal vayebel.` is *Azozon sees three to five cats.* `uer` is the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} form of `uel`, so the end said second is left out, and `zragel uer zrazal` is some value from 3 up to 5, with 5 not among the values it can be.

In a [question](/questions#fill-ask-r), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} asks for that value, as `zar` asks *who?*. The range is then the [fill-ask](/questions#fill-ask) blank, so like any blank it goes first, together with the noun it counts. The answer names the value: the number alone (`yel dogozelx gragel oer grazal zazozon vayebel. yal ragel.` *"How many cats, from 3 to 5, does Azozon see?" "Three."*) or with the noun (`yel dogozelx gragel oer grazal zazozon vayebel. yal ogozelx gragel.` *"How many cats, from 3 to 5, does Azozon see?" "Three cats."*).

The other [range hooks](/ranges#ranges) take `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the same way. `uol` leaves out both ends, and `ual` keeps only what lies outside the range, so `zragel uor zrazal` is *some value strictly between 3 and 5*, and `zragel uar zrazal` *some value outside 3–5*.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a toll booth

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *car* | `ugaval` |
| *coin* | `orel` |
| *pay* | `varal` |
| *see* | `vayebel` |
| *stand* | `vuzuvel` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Five or more cars stand.*

::: details Show answer
`zugavalx grazal oel grawal vuzuvel.`

[z-car-x | g-five] | through | g-plus-infinity | v-stand
:::

**2.** *Alazun pays less than five coins.*

::: details Show answer
`zalazun dorelx gruwal uel grazal varal.`

z-Alazun | [d-coin-x | g-minus-infinity] | through-excluding | g-five | v-pay
:::

**3.** *Azozon sees the 2nd through last cars.*

::: details Show answer
`zazozon dugavalx grodol oel growal vayebel.`

z-Azozon | [d-car-x | g-2nd] | through | g-last-place | v-see
:::

**4.** *How many coins, from 3 to 5, does Azozon pay?*

::: details Show answer
`yel dorelx gragel oer grazal zazozon varal.`

y-question | [d-coin-x | g-three] | some.through | g-five | z-Azozon | v-pay
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zahelan dugavalx gruwal oel gragel vayebel.`

::: details Show answer
z-Ahelan | [d-car-x | g-minus-infinity] | through | g-three | v-see

*Ahelan sees up to three cars.*
:::

**2.** `zalazun dorelx grazal oem grawal varal.`

::: details Show answer
z-Alazun | [d-coin-x | g-five] | through.approx | g-plus-infinity | v-pay

*Alazun pays about five coins or more.*
:::

**3.** `zalazun dorelx gragel oer grazal varal.`

::: details Show answer
z-Alazun | [d-coin-x | g-three] | some.through | g-five | v-pay

*Alazun pays some number of coins from 3 to 5.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Ahelan sees more than five cars.* `zahelan dugavalx grawal uel grazal vayebel.` or `zahelan dugavalx grazal oel grawal vayebel.`

::: details Show answer
`zahelan dugavalx grawal uel grazal vayebel.`

z-Ahelan | [d-car-x | g-plus-infinity] | through-excluding | g-five | v-see

**`uel`** leaves out the 5 said second: *more than five*. With **`oel`** the 5 is in: *five or more*.
:::

#### What changes {#advanced-what-changes}

**1.** `zalazun dorelx gruwal oel grazal varal.` / `zalazun dorelx gruwal uel grazal varal.`

::: details Show answer
z-Alazun | [d-coin-x | g-minus-infinity] | through | g-five | v-pay

z-Alazun | [d-coin-x | g-minus-infinity] | through-excluding | g-five | v-pay

The first is *at most five coins* (five counts); the second is *fewer than five* (five is left out).
:::
