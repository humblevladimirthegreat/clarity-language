---
band: intermediate
checkpoint:
  path: 93
  status: exists
  setting: an open mic
  introduces: Vague *many* / *few* / *often* / *late* with a named PATTERN bar
  notes: >-
    Recycle = all Beginner + comparative-arity + evidentiality + sake-bars (PLAN, channel, and sake bars). Not ABIL /
    FORMER as bars
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- (page): 1 interpreter class
- #vague-amounts: 11 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- vague-amounts.md
-->

# Many and few {#many-and-few}

### Vague amounts (*many* / *few*) {#vague-amounts}
<!-- Agent summary: *many* / *few* / *often* / *late* = a comparison against a named bar: a `/th/` stance word right before the rank join, then the scale (`gral` amount, `hral` how often, `bral` when). Than usual → PATTERN `thubom`: `zogozelx thubom zol gral vuzuvem.` = there are many cats (more than usual), `zuol` = few (`zogozelx thubom zuol gral vuzuvem.`); `zazozon thubom zol hral vowurol.` = often, `zuol` = rarely; `zazozon thubom zol bral vavurol.` = late, `zuol` = early. `thubom` with no `/b/` = than usual for the same person or thing, or the usual case in the situation; `thubom` + a `/b/` word = than is usual for those people or things (`zazozon thubom bleyelx zol hral vowurol.` = more often than people usually do). Against a need or a limit → a met sake bar (`thudatham`): `zol` too much (`zedudal thudatham zol gral vuzuvem.`), `zoel` enough (`zedudal thudatham zoel gral vuzuvem.`), `zuol` not enough; with `bral`, `zol` too late, `zuol` too early (*too soon*) (`zazozon thudatham zuol bral vavurol.`). Bar rule and owner rule: bars.md#bars. The bar is never dropped: single-item `zogozelx zol gral` = the most cats (a superlative). `thubom` after the comparison = the channel of the whole claim (`zazozon zol hral vowurol thubom.` = Azozon walks the most often, going by the pattern). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #vague-amounts | rows 2a75b06daa57 | prose 7c4b31862698 | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/comparatives/arity.ts)
row reading.amountScale | partner | allowed
  slot: g family number body(markers ra, digits 0)
  partner: before {parser.RANK_SERIES} [required, adjacent]
  at: afterListJoin
  reads: detail:degree | key reading:amountScale
  prefer: slot afterHost | realizer sharedNumberLeaf
  also cites: comparative-arity.md#amount-scale, comparative-arity.md#amount-scale, comparative-arity.md#amount-scale, comparative-arity.md#amount-scale, comparative-arity.md#amount-scale, comparative-arity.md#amount-scale, comparative-arity.md#amount-scale, comparative-arity.md#amount-scale, vague-amounts.md#vague-amounts
  accept: zogozelx zodozelx zol gral vuzuvem.
  teach: zogozelx zodozelx zol gral vuzuvem. ; zogozelx zodozelx zol gral blragel vuzuvem. ; zogozelx thubom zol gral vuzuvem. ; zedudal zogudal zol gral vuzuvem. ; zogozelx zodozelx zol gram vuzuvem.
-->

English *many*, *few*, *often*, and *late* rank against an unstated baseline, and *too much* and *too late* against an unstated need or limit. Ageben always names what you measure against. That is a [bar](bars.md#bars), right before the rank join. After the join comes the scale you already know: `gral` for [amount](comparative-arity.md#amount-scale), `hral` for the [frequency scale](comparative-arity.md#frequency-scale), or `bral` for the [time scale](comparative-arity.md#time-scale). The sentence then says what *many* or *late* is measured against.

For *many*, the bar is PATTERN `thubom`, which as a bar is *than usual*:

> `zogozelx thubom zol gral vuzuvem.`
>
> [z-cat-x | th-PATTERN | z-rank/more | g-amount] | v-exist
>
> "There are many cats." (more than usual)

With `zuol` in place of `zol`, the same sentence is *few*:

> `zogozelx thubom zuol gral vuzuvem.`
>
> [z-cat-x | th-PATTERN | z-rank/less | g-amount] | v-exist
>
> "There are few cats." (fewer than usual)

The other two scales take the same bar. With `hral` the pair is *often* and *rarely*, and with `bral` it is *late* and *early*:

> `zazozon thubom zol hral vowurol.`
>
> [z-Azozon | th-PATTERN | z-rank/more | h-how-often] | v-walk
>
> "Azozon often walks." (more often than usual)

> `zazozon thubom zol bral vavurol.`
>
> [z-Azozon | th-PATTERN | z-rank/more | b-later] | v-arrival
>
> "Azozon arrives late." (later than usual)

When you measure against a need or a limit, the bar is a [met sake word](bars.md#sake-bars) such as `thudatham`, which stands for what the sake needs. Above it with `zol` is *too much*, at it with `zoel` is *enough*, and below it with `zuol` is *not enough*:

> `zedudal thudatham zol gral vuzuvem.`
>
> [z-tea | th-sake-met-for-a-while | z-rank/more | g-amount] | v-exist
>
> "There is too much tea."

> `zedudal thudatham zoel gral vuzuvem.`
>
> [z-tea | th-sake-met-for-a-while | z-equal-rank | g-amount] | v-exist
>
> "There is enough tea."

On the time scale, the same bar with `zol` is *too late*, and with `zuol` it is *too early* (English also says *too soon*):

> `zazozon thudatham zuol bral vavurol.`
>
> [z-Azozon | th-sake-met-for-a-while | z-rank/less | b-later] | v-arrival
>
> "Azozon arrives too early."

<!-- cheat-sheet: comparing -->
| English | Bar and rank |
|---------|--------------|
| *many* / *few* | PATTERN `thubom`, `zol` / `zuol` with `gral` |
| *often* / *rarely* | PATTERN `thubom`, `zol` / `zuol` with `hral` |
| *late* / *early* | PATTERN `thubom`, `zol` / `zuol` with `bral` |
| *than usual* (the same person or thing) | PATTERN `thubom` with no `/b/` |
| *too much* / *enough* / *not enough* | a met sake bar (`thudatham`), `zol` / `zoel` / `zuol` |
| *too late* / *too early* (*too soon*) | a met sake bar (`thudatham`), `zol` / `zuol` with `bral` |

To choose the bar, ask what you measure against: `thubom` for more or less than usual, and a sake bar for more or less than is needed. In the *than usual* row, `thubom` has no `/b/` word on it, and the usual is then the same person's or thing's own, or the usual case in the situation: in the *often* example, Azozon walks more often than Azozon usually does. By the [owner rule](bars.md#bars), a `/b/` word right after `thubom` names whose cases set the usual instead, the people or things you compare against: `zazozon thubom bleyelx zol hral vowurol.` is *Azozon walks more often than people usually do*.

The bar is never dropped: a single-item `zogozelx zol gral` already means *the most cats* (a [superlative](/comparatives#superlatives)), so a sentence without the bar says something else. As with [any bar](bars.md#bars), where you put it matters too: after the comparison, `thubom` is the channel of the whole claim, the way you know it:

> `zazozon zol hral vowurol thubom.`
>
> [z-Azozon | z-rank/more | h-how-often] | v-walk | th-PATTERN
>
> "Azozon walks the most often, going by the pattern."

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** an open mic

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *PATTERN* | `thubom` |
| *trumpet* | `adorol` |
| *sing* | `vozuyel` |
| *walk* | `vowurol` |
| *presence* | `vuzuvem` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *There are many trumpets.* (more than usual)

::: details Show answer
`zadorolx thubom zol gral vuzuvem.`

[z-trumpet-x | th-PATTERN | z-rank/more | g-amount] | v-exist
:::

**2.** *Alazun often sings.* (more often than usual)

::: details Show answer
`zalazun thubom zol hral vozuyel.`

[z-Alazun | th-PATTERN | z-rank/more | h-how-often] | v-sing
:::

**3.** *Azozon sings better than usual.*

::: details Show answer
`zazozon thubom zol gozuyel.`

[z-Azozon | th-PATTERN | z-rank/more | g-sing]
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan thubom zuol hral vozuyel.`

::: details Show answer
[z-Ahelan | th-PATTERN | z-rank/less | h-how-often] | v-sing

*Ahelan rarely sings.* (less often than usual)
:::

**2.** `zadorolx thubom zuol gral vuzuvem.`

::: details Show answer
[z-trumpet-x | th-PATTERN | z-rank/less | g-amount] | v-exist

*There are few trumpets.* (fewer than usual)
:::

**3.** `zazozon thubom zuol gozuyel.`

::: details Show answer
[z-Azozon | th-PATTERN | z-rank/less | g-sing]

*Azozon sings worse than usual.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon walks the most often, going by the pattern.* `zazozon zol hral vowurol thubom.` or `zazozon thubom zol hral vowurol.`

::: details Show answer
`zazozon zol hral vowurol thubom.`

[z-Azozon | z-rank/more | h-how-often] | v-walk | th-PATTERN

After the fence, PATTERN is a stance on the whole superlative; before the rank join it is the bar, *more often than usual*.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Alazun often walks.* <!-- lint: error -->`zalazun zol hral vowurol.`

::: details Show answer
`zalazun thubom zol hral vowurol.`

[z-Alazun | th-PATTERN | z-rank/more | h-how-often] | v-walk

Vague *often* names the PATTERN bar; without it the fence is a superlative.
:::
