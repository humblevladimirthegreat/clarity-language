---
band: intermediate
checkpoint:
  path: 11
  status: exists
  setting: a garden party
  introduces: >-
    *and/or* **`ae`**; denying a whole list (`val vul`) vs each item (`vul`); set joins with one item or none (`zael`
    *X is enough*, `zaem` *at least X*, `zuel` *anything but X*, `zun`, `zar` / `zer` / `zur`, …)
  notes: >-
    Split off `rank-joins.md`: pick a new setting. Its wedding items (*not both kiss and walk*, `zahelan zaem`,
    *neither kiss nor punch*) were dropped with the split. Recycle Beginner joins and negation, `rank-joins.md` invert
    **`ue`**
movedFrom:
  - from: /rank-joins.html#exclusivity-and-denying-a-whole-list
    to: and-or-and-denying-a-whole-list
  - from: /rank-joins.html#full-single-item-and-standalone-inventories
    to: set-joins-with-one-item-or-none
  - from: /set-joins.html#and-or-and-the-full-set-map
    to: set-joins
  - from: /set-joins.html#exclusivity-and-denying-a-whole-list
    to: and-or-and-denying-a-whole-list
  - from: /set-joins.html#full-single-item-and-standalone-inventories
    to: set-joins-with-one-item-or-none
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (5): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #and-or-and-denying-a-whole-list: 1 construction home, 1 grammar row cite (src/grammar/)
- #set-joins-with-one-item-or-none: 1 interpreter class, 9 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- set-joins.md
-->

# Set joins {#set-joins}

A set join says which listed items count: *and/or*, a denial of the whole list, and the set readings with one item or none.

### And/or, and denying a whole list {#and-or-and-denying-a-whole-list}
<!-- Agent summary: *and/or* (several listed items at once) = stack `a` then `e`: `ae` (`zazozon vowurol veruvol vael.`): at least one is true, without saying how many. `e` alone = at most one: closed `-l` = pick one (`zazozon vowurol veruvol vel.` = either walks or runs, not both); open `-m` = *(optional)* (`zedudal zogudal zem`: tea, coffee, or neither). On `ae`, open `-m` leaves the list open, as on an and-list: `zedudal zogudal zaem` = *tea and/or coffee (and possibly more)*; at least one of the listed items still holds. Deny a list as a whole (*not both*) = close the list with its own join, then a `u` join after it; the inner list is the one item before the `u` join, so this is single-item *not X* with the whole list as X: `vowurol veruvol val vul.` = not both; `vowurol veruvol vel vul.` = not exactly one (both, or neither). Deny each item (*neither A nor B*) = the items straight before the `u` join: `vowurol veruvol vul.` -->

When English would allow several listed items at once (*and/or*), stack `a` then `e` (**`ae`**). It says that at least one of them is true, without saying how many.

> `zazozon vowurol veruvol vael.`
>
> z-Azozon | [v-walk | v-run | v-and/or]
>
> "Azozon walks and/or runs."

`e` alone is still at most one, and closed `-l` is pick one. Put `vel` in place of `vael` and both at once is ruled out:

> `zazozon vowurol veruvol vel.`
>
> z-Azozon | [v-walk | v-run | v-or-exactly-one]
>
> "Azozon either walks or runs, not both."

The open endings differ too. On plain `e`, open `-m` is *(optional)*: `zedudal zogudal zem` offers tea, coffee, or neither. On `ae`, open `-m` leaves the list open, as it does on an and-list. `zedudal zogudal zaem` is *tea and/or coffee (and possibly more)*: at least one of the two listed items still holds, and other items may be added.

When English would deny a list as a whole (*not both*), close the list with its own join, then add a `u` join after it. The inner list is the one item before the `u` join, so this is single-item *not X* with the whole list as X. To deny each item instead (*neither A nor B*), put the items straight before the `u` join, as in Beginner [negation](/joins#negation-u).

Watch whether the verbs' own list is closed before `vul`. When the verbs come straight before it, `vul` denies each verb:

> `vowurol veruvol vul.`
>
> [v-walk | v-run | v-not]
>
> "neither walk nor run."

When their own `val` or `vel` closes them first, `vul` denies what that inner list says:

> `vowurol veruvol val vul.`
>
> [[v-walk | v-run | v-and] | v-not]
>
> "not both walk and run."

> `vowurol veruvol vel vul.`
>
> [[v-walk | v-run | v-or-exactly-one] | v-not]
>
> "not exactly one of walk and run." (both, or neither)

| Ageben | English |
|--------|---------|
| `vowurol veruvol vul` | *neither walk nor run* |
| `vowurol veruvol val vul` | *not both walk and run* |
| `vowurol veruvol vel vul` | *not exactly one of walk and run* |

### Set joins with one item or none {#set-joins-with-one-item-or-none}
<!-- Agent summary: the rest of the set readings with one item or none; clause `/x/` joins have standalone and stand-in readings but no single-item one. Six vowel groups: `a` add, `e` menu, `ua` invert-add, `ue` invert-menu, `ae` inclusive, `u` deny; endings `-l` closed, `-m` open, `-r` unspecified, `-n` fixed phrase (named on `zan`); unsure between `-l` and `-m` → `-m`. One item: `zal` *just X*, `zam` *X, for one*; `zel` *the only option is X*, `zem` *X (optional)*; `zual` *everything but X*, `zuel` *anything but X*; `zael` *X is enough* vs `zaem` *at least X* (`zedudal zael`, `zedudal zaem`); `zul` / `zum` *not X*, `zun` = fixed, conventional *not X* (ordinary denials: `zul` / `zum`); `zar` *some (unknown) X*, `zer` *any X*, `zur` *something other than X* (`zazozon dalazun dur vayebel.`; `zazozon dalazun dual vayebel.` = everyone but Alazun). Open `-m` = *(and possibly more)* on `am`, `uam`, `uem`, `um`. Standalone: `zal` *nothing* vs `zual` *everything* (`zazozon dal vayebel.`, `zazozon dual vayebel.`); `zel` *no options* vs `zuel` *anything (goes)*; `zael` *all set*; `zul` *no*; open `-m` = *as far as I know*, except `zuem` *anything offered*; `zar` *something*, `zer` *anything*, `zur` *something else* (`zazozon dur vayebel.`); `-n`: `zan` *null* / *void* (with items, `-n` instead names the bundle), `zuan` *everyone* / *everything* (fixed phrase), `zun` *No* (fixed phrase). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/joins/structure.ts)
form ae | set parser.JOIN_SERIES
row joinSeries.ae | word | allowed
  slot: root ae {parser.JOIN_SERIES}
  reads: structure | key joinSeries:ae
  also cites: set-joins.md#and-or-and-denying-a-whole-list
  accept: zazozon vowurol veruvol vael.
-->

You already know single-item *just X* and standalone *nothing* / *everything*. The tables below are the rest of the set readings with one item or none. Clause `/x/` joins have standalone and stand-in readings but no single-item one ([clause joins](/joins#clause-joins)).

Both tables are built from six vowel groups and four endings, and that's the way to learn them. The groups are `a` (add), `e` (menu), `ua` and `ue` (the same two with a leading `u`), `ae` (inclusive, the *and/or* join) and `u` (deny). The endings are closed `-l`, open `-m`, `-r` for a member you aren't naming, and `-n` for a fixed phrase or, on `zan`, a name. Between closed `-l` and open `-m`, use `-m` when you can't tell which fits ([when you're not sure](/knowing#when-unsure)). To know which table a join word is in, count the items before it.

**Set: single-item**

| Ageben | Use | English |
|--------|-----|---------|
| `…al` (`zal` / …) | closed add of one | *just X* / *only X* |
| `…am` (`zam` / …) | open add of one | *X, for one* / *X (and possibly more)* |
| `…el` (`zel` / …) | closed menu of one | *the only option is X* |
| `…em` (`zem` / …) | open menu of one | *X (optional)* |
| `…ual` (`zual` / …) | closed invert-add of one | *everything but X* |
| `…uam` (`zuam` / …) | open invert-add of one | *everything but X (and possibly more)* |
| `…uel` (`zuel` / …) | closed invert-menu of one | *anything but X* |
| `…uem` (`zuem` / …) | open invert-menu of one | *anything but X (and possibly more)* |
| `…ael` (`zael` / …) | closed inclusive of one | *X is enough* / *X'll do* |
| `…aem` (`zaem` / …) | open inclusive of one | *at least X* / *X would work* |
| `…ar` (`zar` / …) | unspecified add | *some (unknown) X* |
| `…er` (`zer` / …) | unspecified menu | *any X* |
| `…ul` (`zul` / …) | closed deny of one | *not X* |
| `…um` (`zum` / …) | open deny of one | *not X (and possibly more)* |
| `…un` (`zun` / …) | fixed denial of one | *not X* (fixed / conventional) |
| `…ur` (`zur` / …) | unspecified leftover | *something other than X* |

The two inclusive forms are easy to mix up. Closed `zael` says the item is enough, and open `zaem` says *at least* that item:

> `zedudal zael`
>
> [z-tea | z-and/or]
>
> "tea is enough"

> `zedudal zaem`
>
> [z-tea | z-and/or.open]
>
> "at least tea"

On `am`, `uam`, `uem` and `um`, open `-m` leaves the list open: *(and possibly more)*. On plain `e` it's *(optional)*, as in Beginner, so `zedudal zem` is *tea (optional)* next to `zedudal zel`, *the only option is tea*.

With `-r`, the join stands for a member you aren't naming: `zar` is *some X*, `zer` is *any X*, and `zur` is *something other than X*. Compare `dur` with `dual` after the same name:

> `zazozon dalazun dur vayebel.`
>
> z-Azozon | [d-Alazun | d-something-else] | v-see
>
> "Azozon sees someone other than Alazun."

> `zazozon dalazun dual vayebel.`
>
> z-Azozon | [d-Alazun | d-everything-but] | v-see
>
> "Azozon sees everyone but Alazun."

`…un` is the fixed denial: a conventional *not X* (a set phrase). Ordinary denials use `…ul` / `…um`.

**Set: standalone**

| Ageben | Use | English |
|--------|-----|---------|
| `…al` (`zal` / …) | closed empty add | *nothing* / *nobody* |
| `…am` (`zam` / …) | open empty add | *nothing, as far as I know* |
| `…an` (`zan` / …) | named empty add | *null* / *void* (with items, `-n` instead names the bundle) |
| `…el` (`zel` / …) | closed empty menu | *no options* / *we're stuck* |
| `…em` (`zem` / …) | open empty menu | *no pick, as far as I know* |
| `…ual` (`zual` / …) | closed empty invert-add | *everything* / *everyone* |
| `…uam` (`zuam` / …) | open empty invert-add | *everything, as far as I know* |
| `…uan` (`zuan` / …) | fixed empty invert-add | *everyone* / *everything* (fixed phrase); + SHARED kind → the kind itself |
| `…uel` (`zuel` / …) | closed empty invert-menu | *anything (goes)* |
| `…uem` (`zuem` / …) | open empty invert-menu | *anything offered* |
| `…ael` (`zael` / …) | closed empty inclusive | *all set* / *nothing more needed* |
| `…aem` (`zaem` / …) | open empty inclusive | *nothing needed, as far as I know* |
| `…ul` (`zul` / …) | closed empty deny | *no* |
| `…um` (`zum` / …) | open empty deny | *no, as far as I know* |
| `…un` (`zun` / …) | fixed empty deny | *No* (fixed phrase) |
| `…ar` (`zar` / …) | unspecified empty add | *something* / *someone* |
| `…er` (`zer` / …) | unspecified empty menu | *anything* / *anyone* |
| `…ur` (`zur` / …) | unspecified empty leftover | *something else* / *someone else* |

A memory aid for this table: in the add and menu groups, the join with a leading `u` is the opposite of the join without it. `zal` is *nothing* and `zual` is *everything*; `zel` is *no options* and `zuel` is *anything goes*.

> `zazozon dal vayebel.`
>
> z-Azozon | d-none | v-see
>
> "Azozon sees nothing."

> `zazozon dual vayebel.`
>
> z-Azozon | d-everything | v-see
>
> "Azozon sees everything."

Open `-m` adds *as far as I know* in every group but `ue`, where `zuem` is *anything offered*. `zael` alone is *all set*: nothing more is needed. `zul` alone is *no*.

Put a kind right after `zuel` on `/ɡ/`, as after `zual`, and `zuel gogozel` is *any cat (goes)*: a free choice over the kind, where every cat is an acceptable pick. The kind word takes no `-x`, because *any cat* offers the cats one pick at a time, so the kind stays singular.

> `yol duel gogozel vohurol.`
>
> y-command | [d-anything-goes | g-cat] | v-hold
>
> "Hold any cat."

The `-r` forms have the same readings as with one item, without the X: `zar` is *something*, `zer` is *anything*, and `zur` is *something else*.

> `zazozon dur vayebel.`
>
> z-Azozon | d-something-else | v-see
>
> "Azozon sees something else."

Three rows end in `-n`. `zun` is *No* as a fixed phrase, and `zuan` is *everyone* or *everything* as a fixed phrase. `zan` is *null* or *void*, and with items before it, `-n` instead names the bundle.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a garden party

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *cheese* | `ehedel` | 🧀 |
| *bee* | `ubezal` | 🐝 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *bread* | `obodel` |
| *sandwich* | `edal` |
| *eat* | `vozedal` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon eats cheese and/or bread.*

::: details Show answer
`zazozon dehedel dobodel dael vozedal.`

z-Azozon | [d-cheese | d-bread | d-and/or] | v-eat
:::

**2.** *Alazun doesn't eat both the sandwich and the cheese.*

::: details Show answer
`zalazun dedal dehedel dal dul vozedal.`

z-Alazun | [[d-sandwich | d-cheese | d-and] | d-not] | v-eat
:::

**3.** *What does Azozon eat? A sandwich is enough.*

::: details Show answer
`yel zazozon dar vozedal. dedal dael.`

y-question | z-Azozon | d-wh | v-eat . [d-sandwich | d-and/or]
:::

**4.** *Something other than a bee is eating the cheese.*

::: details Show answer
`zubezal zur dehedel vozedal.`

[z-bee | z-something-else] | d-cheese | v-eat
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon dedal dobodel dul vozedal.`

::: details Show answer
z-Azozon | [d-sandwich | d-bread | d-not] | v-eat

*Azozon eats neither the sandwich nor the bread.*
:::

**2.** `zobodel zehedel zel zul`

::: details Show answer
[[z-bread | z-cheese | z-or-exactly-one] | z-not]

*not exactly one of the bread and the cheese* (both, or neither)
:::

**3.** `zahelan der vozedal.`

::: details Show answer
z-Ahelan | d-anything | v-eat

*Ahelan eats anything.*
:::

**4.** `zalazun dobodel duel vozedal.`

::: details Show answer
z-Alazun | [d-bread | d-anything-but] | v-eat

*Alazun eats anything but the bread.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Not both the cheese and the bread.* (one of them is fine) `zehedel zobodel zal zul` or `zehedel zobodel zul`

::: details Show answer
`zehedel zobodel zal zul`

[[z-cheese | z-bread | z-and] | z-not]

The inner **`zal`** closes the list first, so **`zul`** denies the pair as a whole. Without it, **`zul`** denies each item: *neither cheese nor bread*.
:::

**2.** *At least a sandwich.* (more would be welcome) `zedal zaem` or `zedal zael`

::: details Show answer
`zedal zaem`

[z-sandwich | z-and/or.open]

Open **`zaem`** sets a floor; closed **`zael`** says the sandwich is enough.
:::
