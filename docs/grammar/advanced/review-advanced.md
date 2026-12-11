---
band: advanced
movedFrom:
  - from: /review.html#advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #advanced-review: 1 grammar row cite (src/grammar/)
- #advanced-pick-one: 4 grammar row cites (src/grammar/)
- #advanced-what-changes: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- review-advanced.md
-->

# Advanced review {#advanced-review}

The Advanced review covers every Advanced section, from stand-in words to numeric prefixes.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *baguette* | `ebodol` |
| *school* | `uzahal` |
| *umbrella* | `omobul` |
| *tomato* | `odedel` |
| *watermelon* | `owodel` |
| *quiet* | `ugowul` |
| *station* | `ezahol` |
| *cook* | `vuguyol` |
| *sit* | `vehohel` |
| *as-of.ledger* | `henam` |
| *REPORTED* | `thebam` |
| *MEMORY* | `thevum` |
| *walk* | `vowurol` |
| *write* | `varuyol` |
| *sleepy* | `uzemel` |
| *sleep* | `vezuvel` |
| *see* | `vayebel` |
| *child* | `ohoyol` |
| *presence* | `vuzuvem` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Alazun denies that the child is sleepy.*

::: details Show answer
`zalazun vuorn zohoyol guzemel.`

z-Alazun | v-deny | z-child | g-sleepy

**Rule:** [Lexicalized stand-ins in other roles](stand-in-roles.md#speech-act-verbs)
:::

**2.** *Alazun and Ahelan cook something other than a tomato and a watermelon.*

::: details Show answer
`zalazun zahelan zal dodedel dowodel dur vuguyol.`

[z-Alazun | z-Ahelan | z-and] | [d-tomato | d-watermelon | d-something-else] | v-cook

Each list takes its own join with its items' role letter: **`zal`** for the cooks, **`dur`** for what they cook.

**Rule:** [Constraints](join-limits.md#constraints)
:::

**3.** *As of 3 May, Azozon is sitting in a school.*

::: details Show answer
`zazozon henam bl_#3,5 vehohel al buzahal.`

z-Azozon | [h-as-of.ledger | bl-_#3,5] | v-sit | [in | b-school]

**Rule:** [As-of (whose now)](as-of.md#as-of)
:::

**4.** *Ahelan sees a station that I remember as quiet.*

::: details Show answer
`zahelan dezahol wevum gugowul vayebel.`

z-Ahelan | [d-station | [w-MEMORY | g-quiet]] | v-see

**Rule:** [Mood on one adjective](universality.md#mood-on-adjective)
:::

**5.** *Ahelan sees the ZW.* (the School-Station office)

::: details Show answer
`zahelan d@_zw vayebel.`

🔊 `zahelan drezuwan vayebel.`

z-Ahelan | d-_zw.named | v-see

**Rule:** [Initials](initials.md#initials)
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zazozon vehohel thahum blarl zalazun vowurol halam blarl zahelan vezuvel.`

::: details Show answer
z-Azozon | v-sit | [th-because | bl-that-clause] | z-Alazun | v-walk | [h-after | bl-that-clause] | z-Ahelan | v-sleep

*Azozon sits because Alazun walks after Ahelan sleeps.* (the walk comes after Ahelan's sleep)

**Rule:** [Nested dependents](nested-dependents.md#nested-dependents)
:::

**2.** `zexual blezahol vehohel.`

::: details Show answer
[z-at-x-everything | bl-station] | v-sit

*Everyone at the station sits.*

**Rule:** [Hook plus a join](hooked-joins.md#hooked-joins)
:::

**3.** `zahelan d[omobul#] varuyol.`

::: details Show answer
z-Ahelan | d-CITE[umbrella]# | v-write

*Ahelan wrote “umbrella…”*

**Rule:** [Editorial close and close-all](span-nesting.md#close-forms-complete-editorial-close-all)
:::

**4.** `zohoyol g#2e1 blazozon vezuvel.`

::: details Show answer
🔊 `zohoyol growabayadol blazozon vezuvel.`

[z-child | [g-#-2e1 | bl-Azozon]] | v-sleep

*Azozon's second child sleeps.*

**Rule:** [Counting inside one level of a family or outline](generations.md#generation-counting)
:::

**5.** `zazozon grawaxugowul.`

::: details Show answer
z-Azozon | g-infinity-x-quiet

*Azozon is the essence of quiet.*

**Rule:** [Numeric prefixes](numeric-derivation.md#numeric-derivation)
:::

**6.** `zalazun druobaxezahol vayebel.`

::: details Show answer
z-Alazun | d-1st-from-end-x-station | v-see

*Alazun sees a last station.*

**Rule:** [Rank from the end](numeric-derivation.md#rank-from-the-end)
:::

#### Pick one {#advanced-pick-one}

**1.** *Alazun cooks “Tomato and Watermelon.”* (the familiar dish) `zalazun dodedel dowodel dan vuguyol.` or `zalazun dodedel dowodel dal vuguyol.`

::: details Show answer
`zalazun dodedel dowodel dan vuguyol.`

z-Alazun | NAME[d-tomato | d-watermelon | d-and] | v-cook

**-n** on the join names the list as one set phrase; **`dal`** is just *a tomato and a watermelon*.

**Rule:** [A set phrase as one name](named-phrases.md#named-list)
:::

**2.** *Alazun is sleepier than Ahelan said.* `zalazun thebam blahelan zol guzemel.` or `zalazun zol guzemel thebam blahelan.`

::: details Show answer
`zalazun thebam blahelan zol guzemel.`

[z-Alazun | [th-REPORTED | bl-Ahelan] | z-rank/more | g-sleepy]

Before the rank join, REPORTED is the bar: what Ahelan said sets the level. After the fence it is a stance on the whole superlative: *Alazun is the sleepiest, Ahelan says*.

**Rule:** [Every bar](stance-bars.md#who-sets-the-bar)
:::

**3.** *Azozon sees a huge but finite number of baguettes.* `zazozon debodolx grawam vayebel.` or `zazozon debodolx grawal vayebel.`

::: details Show answer
`zazozon debodolx grawam vayebel.`

z-Azozon | [d-baguette-x | g-plus-infinity.about] | v-see

Open **-m** keeps the amount finite, just very large; **`grawal`** is infinitely many.

**Rule:** [Special values](special-values.md#special-values)
:::

**4.** *Azozon, whom I remember as sleepy, is sleeping.* `zazozon wevum guzemel vezuvel.` or `zazozon guzemel vezuvel thevum.`

::: details Show answer
`zazozon wevum guzemel vezuvel.`

[z-Azozon | [w-MEMORY | g-sleepy]] | v-sleep

On `/w/` right before the adjective, MEMORY covers only *sleepy*; **`thevum`** on `/th/` covers the whole sentence: *I remember sleepy Azozon sleeping*.

**Rule:** [Mood on one adjective](universality.md#mood-on-adjective)
:::

**5.** *Azozon commands that Alazun cook.* `zazozon vorn zalazun vuguyol.` or `zazozon varn zalazun vuguyol.`

::: details Show answer
`zazozon vorn zalazun vuguyol.`

z-Azozon | v-command | z-Alazun | v-cook

**`vorn`** takes the next sentence as an instruction; **`varn`** would only state that Alazun cooks.

**Rule:** [Lexicalized stand-ins in other roles](stand-in-roles.md#speech-act-verbs)
:::

**6.** *There is a second-to-last baguette.* `zebodol gruodol vuzuvem.` or `zebodol grodol vuzuvem.`

::: details Show answer
`zebodol gruodol vuzuvem.`

[z-baguette | g-2nd-from-end] | v-exist

**`ruo`** counts from the end; **`ro`** would be the second baguette from the start.

**Rule:** [From the end](stacked-markers.md#from-the-end)
:::

**7.** *Azozon usually sits.* `zazozon huam vehohel.` or `zazozon hual vehohel.`

::: details Show answer
`zazozon huam vehohel.`

z-Azozon | h-always.open | v-sit

Open **-m** leaves exceptions; closed **-l** allows none.

**Rule:** [Channels on a generalization](usually-vs-must.md#general-claims)
:::

**8.** *Ahelan sees at most five baguettes.* `zahelan debodolx gruwal uel grazal vayebel.` or `zahelan debodolx gruwal oel grazal vayebel.`

::: details Show answer
`zahelan debodolx gruwal oel grazal vayebel.`

z-Ahelan | [d-baguette-x | g-minus-infinity] | through | g-five | v-see

**`oel`** keeps the five in (*at most five*); **`uel`** would leave it out (*fewer than five*).

**Rule:** [Rays](open-ranges.md#rays)
:::

#### What changes {#advanced-what-changes}

**1.** `zazozon dezahol vowurolul.` / `zazozon dezahol vowurolum.`

::: details Show answer
z-Azozon | d-station | v-leave

z-Azozon | d-station | v-recede

With **`ul`** fused, Azozon leaves the station. With **`um`**, Azozon only recedes from it, moving away without leaving it behind.

**Rule:** [Cite plus a hook](hook-compounds.md#hook-compounds)
:::
