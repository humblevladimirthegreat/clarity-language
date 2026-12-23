---
band: intermediate
checkpoint:
  path: 61
  status: exists
  setting: a garden party
  introduces: >-
    *and/or* **`ae`{data-form=parser.JOIN_SERIES.and/or}**; denying a whole list (`val vul`) vs each item (`vul`); set joins with one item or none (`zael`
    *X is enough*, `zaem` *at least X*, `zuel` *anything but X*, `zun`, `zar` / `zer` / `zur`, …); a set phrase as one
    name with **`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}** (`zobodel zubudal zan`)
  notes: >-
    Split off `rank-joins.md`: pick a new setting. Its wedding items (*not both kiss and walk*, `zahelan zaem`,
    *neither kiss nor punch*) were dropped with the split. Recycle Beginner joins and negation, `rank-joins.md` invert
    **`ue`{data-form=parser.JOIN_SERIES.anything-but}**
movedFrom:
  - from: /named-phrases.html
    note: Named phrases merged into set-joins.md, after the set joins with one item or none.
  - from: /join-limits.html#named-phrase-n
    to: named-phrase-n
  - from: /join-limits.html#named-list
    to: named-list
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
  - from: /named-phrases.html#named-phrase-n
    to: named-phrase-n
  - from: /named-phrases.html#named-list
    to: named-list
  - from: /named-phrases.html#advanced-practice
    to: intermediate-practice
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- generated tables (2): each table between this marker and its closing `/generated` marker is written from the source the marker names by `npm run cheat-sheet-blocks -- --write`, so it is edited only through that source (scripts/cheat-sheet-blocks.ts)
- movedFrom entries (11): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #and-or-and-denying-a-whole-list: 1 construction home, 7 grammar row cites (src/grammar/)
- #set-joins-with-one-item-or-none: 1 interpreter class, 15 grammar row cites (src/grammar/)
- #named-phrase-n: 1 interpreter class, 5 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- set-joins.md
-->

# Set joins {#set-joins}

A set join says which listed items count: *and/or*, a denial of the whole list, and the set readings with one item or none. With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, a set join also names a familiar set phrase, such as *bread and butter*, as one unit.

### And/or, and denying a whole list {#and-or-and-denying-a-whole-list}
<!-- Agent summary: *and/or* (several listed items at once) = stack `a`{data-form=parser.JOIN_SERIES.and} then `e`{data-form=parser.JOIN_SERIES.or-exactly-one}: `ae`{data-form=parser.JOIN_SERIES.and/or} (`zazozon vowurol veruvol vael.`): at least one is true, without saying how many. `e`{data-form=parser.JOIN_SERIES.or-exactly-one} alone = at most one: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = pick one (`zazozon vowurol veruvol vel.` = either walks or runs, not both); open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = *(optional)* (`zedudal zogudal zem`: tea, coffee, or neither). On `ae`{data-form=parser.JOIN_SERIES.and/or}, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the list open, as on an and-list: `zedudal zogudal zaem` = *tea and/or coffee (and possibly more)*; at least one of the listed items still holds. Deny a list as a whole (*not both*) = close the list with its own join, then a `u`{data-form=parser.JOIN_SERIES.not} join after it; the inner list is the one item before the `u`{data-form=parser.JOIN_SERIES.not} join, so this is single-item *not X* with the whole list as X: `vowurol veruvol val vul.` = not both; `vowurol veruvol vel vul.` = not exactly one (both, or neither). Deny each item (*neither A nor B*) = the items straight before the `u`{data-form=parser.JOIN_SERIES.not} join: `vowurol veruvol vul.` A landmark list after a hook is denied as a whole by `blul` right after its `bal` (`zazozon el blohahal blezahol bal blul.` = not at both); a lone `vul` reply after a landmark list says the same (`zazozon el blohahal blezahol bal. vul.`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #and-or-and-denying-a-whole-list | rows 7f80d1329c30 | prose df343d5c3625 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/joins/lists.ts)
form u | set parser.JOIN_SERIES
row landmarkListDenial | word | allowed
  slot: b root not {parser.JOIN_SERIES} bl
  reads: structure | key wordFamily:joinMarker
  predicate: enforceLocks (kept as code)
  also cites: set-joins.md#and-or-and-denying-a-whole-list
  accept: zazozon el blohahal blezahol bal blul.
  teach: zazozon el blohahal blezahol bal blul.
-->

When English would allow several listed items at once (*and/or*), stack `a`{data-form=parser.JOIN_SERIES.and} then `e`{data-form=parser.JOIN_SERIES.or-exactly-one} (**`ae`{data-form=parser.JOIN_SERIES.and/or}**). It says that at least one of them is true, without saying how many.

> `zazozon vowurol veruvol vael.`
>
> z-Azozon | [v-walk | v-run | v-and/or]
>
> "Azozon walks and/or runs."

`e`{data-form=parser.JOIN_SERIES.or-exactly-one} alone is still at most one, and closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is pick one. Put `vel` in place of `vael` and both at once is ruled out:

> `zazozon vowurol veruvol vel.`
>
> z-Azozon | [v-walk | v-run | v-or-exactly-one]
>
> "Azozon either walks or runs, not both."

The open endings differ too. On plain `e`{data-form=parser.JOIN_SERIES.or-exactly-one}, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is *(optional)*: `zedudal zogudal zem` offers tea, coffee, or neither. On `ae`{data-form=parser.JOIN_SERIES.and/or}, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the list open, as it does on an and-list. `zedudal zogudal zaem` is *tea and/or coffee (and possibly more)*: at least one of the two listed items still holds, and other items may be added.

When English would deny a list as a whole (*not both*), close the list with its own join, then add a `u`{data-form=parser.JOIN_SERIES.not} join after it. The inner list is the one item before the `u`{data-form=parser.JOIN_SERIES.not} join, so this is single-item *not X* with the whole list as X. To deny each item instead (*neither A nor B*), put the items straight before the `u`{data-form=parser.JOIN_SERIES.not} join, as in Beginner [negation](/joins#negation-u).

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

A landmark list after a hook is denied the same way. A place claim is denied with `blul` on its landmark ([extra noun](/hooks#extra-noun)), and `blul` right after the landmark list's own `bal` denies the list as a whole:

> `zazozon el blohahal blezahol bal blul.`
>
> z-Azozon | [at | [[bl-house | bl-station | b-and] | bl-not]]
>
> "Azozon isn't at both the house and the station."

A lone `vul` reply after a landmark list ([short replies](/fill-ask-jobs#short-replies)) denies the list as a whole too. It says the same as `blul` after `bal`:

> `zazozon el blohahal blezahol bal. vul.`
>
> z-Azozon | [at | [bl-house | bl-station | b-and]] . v-no
>
> "Azozon is at the house and the station." "No." (Azozon isn't at both.)

### Set joins with one item or none {#set-joins-with-one-item-or-none}
<!-- Agent summary: the rest of the set readings with one item or none; clause `/x/` joins have standalone and stand-in readings but no single-item one. Six vowel groups: `a`{data-form=parser.JOIN_SERIES.and} add, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} menu, `ua`{data-form=parser.JOIN_SERIES.everything-but} invert-add, `ue`{data-form=parser.JOIN_SERIES.anything-but} invert-menu, `ae`{data-form=parser.JOIN_SERIES.and/or} inclusive, `u`{data-form=parser.JOIN_SERIES.not} deny; endings: the four of joins#join-endings (link, not restated), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} here a fixed phrase (named on `zan`). Both tables are generated from the arity rows. One item: `zal` *just X*, `zam` *X, for one*; `zel` *the only option is X*, `zem` *X (optional)*; `zual` *everything but X*, `zuel` *anything but X*; `zael` *X is enough* vs `zaem` *at least X* (`zedudal zael`, `zedudal zaem`); `zul` / `zum` *not X*, `zun` = fixed, conventional *not X* (ordinary denials: `zul` / `zum`); `zar` *some (unknown) X*, `zer` *any X*, `zur` *something other than X* (`zazozon dalazun dur vayebel.`; `zazozon dalazun dual vayebel.` = everyone but Alazun). Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = *(and possibly more)* on `am`, `uam`, `uem`, `um`. Standalone: `zal` *nothing* vs `zual` *everything* (`zazozon dal vayebel.`, `zazozon dual vayebel.`); `zel` *no options* vs `zuel` *anything (goes)*; `zael` *all set*; `zul` *no*; open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = *as far as I know*, except `zuem` *anything offered*, named as the box's second `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} exception after plain `zem`; `zar` *something*, `zer` *anything*, `zur` *something else* (`zazozon dur vayebel.`); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: `zan` *null* / *void* (with items, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} instead names the bundle), `zuan` *everyone* / *everything* (fixed phrase), `zun` *No* (fixed phrase). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #set-joins-with-one-item-or-none | rows 667092182c5e | prose 25ebde1156f0 | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/joins/structure.ts)
form ae | set parser.JOIN_SERIES
row joinSeries.andOr | word | allowed
  slot: root andOr {parser.JOIN_SERIES}
  reads: structure | key joinSeries:andOr
  also cites: set-joins.md#and-or-and-denying-a-whole-list, set-joins.md#and-or-and-denying-a-whole-list, set-joins.md#and-or-and-denying-a-whole-list, set-joins.md#set-joins-with-one-item-or-none
  accept: zazozon vowurol veruvol vael.
  teach: zazozon vowurol veruvol vael. ; zedudal zogudal zaem ; zedudal zael ; zedudal zaem
-->

You already know single-item *just X* and standalone *nothing* / *everything*. The tables below are the rest of the set readings with one item or none. Clause `/x/` joins have standalone and stand-in readings but no single-item one ([clause joins](/joins#clause-joins)).

Both tables are built from six vowel groups and four endings, and that's the way to learn them. The groups are `a`{data-form=parser.JOIN_SERIES.and} (add), `e`{data-form=parser.JOIN_SERIES.or-exactly-one} (menu), `ua`{data-form=parser.JOIN_SERIES.everything-but} and `ue`{data-form=parser.JOIN_SERIES.anything-but} (the same two with a leading `u`{data-form=parser.JOIN_SERIES.not}), `ae`{data-form=parser.JOIN_SERIES.and/or} (inclusive, the *and/or* join) and `u`{data-form=parser.JOIN_SERIES.not} (deny). The endings are the four [endings on a join](/joins#join-endings). Here `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes a fixed phrase, or a name on `zan`. To know which table a join word is in, count the items before it.

**Set: single-item**

<!-- generated: join-arity series=a|e|ua|ue|ae|u items=1 -->
| Ageben | Use | English |
|--------|-----|---------|
| `zal` | closed add of one | *just X* / *only X* |
| `zam` | open add of one | *X, for one* / *X (and possibly more)* |
| `zel` | closed menu of one | *the only option is X* |
| `zem` | open menu of one | *X (optional)* |
| `zual` | closed invert-add of one | *everything but X* |
| `zuam` | open invert-add of one | *everything but X (and possibly more)* |
| `zuel` | closed invert-menu of one | *anything but X* |
| `zuem` | open invert-menu of one | *anything but X (and possibly more)* |
| `zael` | closed inclusive of one | *X is enough* / *X'll do* |
| `zaem` | open inclusive of one | *at least X* / *X would work* |
| `zar` | unspecified add | *some (unknown) X* |
| `zer` | unspecified menu | *any X* |
| `zul` | closed deny of one | *not X* |
| `zum` | open deny of one | *not X (and possibly more)* |
| `zun` | fixed denial of one | *not X* (fixed / conventional) |
| `zur` | unspecified leftover | *something other than X* |
<!-- /generated -->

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

On `am`, `uam`, `uem` and `um`, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the list open: *(and possibly more)*. On plain `e`{data-form=parser.JOIN_SERIES.or-exactly-one} it's *(optional)*, as in Beginner, so `zedudal zem` is *tea (optional)* next to `zedudal zel`, *the only option is tea*.

With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the join stands for a member you aren't naming: `zar` is *some X*, `zer` is *any X*, and `zur` is *something other than X*. Compare `dur` with `dual` after the same name:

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

<!-- generated: join-arity series=a|e|ua|ue|ae|u items=0 -->
| Ageben | Use | English |
|--------|-----|---------|
| `zal` | closed empty add | *nothing* / *nobody* |
| `zam` | open empty add | *nothing, as far as I know* |
| `zan` | named empty add | *null* / *void* (with items, `-n` instead names the bundle) |
| `zel` | closed empty menu | *no options* / *we're stuck* |
| `zem` | open empty menu | *no pick, as far as I know* |
| `zual` | closed empty invert-add | *everything* / *everyone* |
| `zuam` | open empty invert-add | *everything, as far as I know* |
| `zuan` | fixed empty invert-add | *everyone* / *everything* (fixed phrase); + SHARED kind → the kind itself |
| `zuel` | closed empty invert-menu | *anything (goes)* |
| `zuem` | open empty invert-menu | *anything offered* |
| `zael` | closed empty inclusive | *all set* / *nothing more needed* |
| `zaem` | open empty inclusive | *nothing needed, as far as I know* |
| `zul` | closed empty deny | *no* |
| `zum` | open empty deny | *no, as far as I know* |
| `zun` | fixed empty deny | *No* (fixed phrase) |
| `zar` | unspecified empty add | *something* / *someone* |
| `zer` | unspecified empty menu | *anything* / *anyone* |
| `zur` | unspecified empty leftover | *something else* / *someone else* |
<!-- /generated -->

A memory aid for this table: in the add and menu groups, the join with a leading `u`{data-form=parser.JOIN_SERIES.not} is the opposite of the join without it. `zal` is *nothing* and `zual` is *everything*; `zel` is *no options* and `zuel` is *anything goes*.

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

Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} adds *as far as I know* in every group but `ue`{data-form=parser.JOIN_SERIES.anything-but}, where `zuem` is *anything offered*. That makes standalone `zuem` the second exception to the open ending, after plain `zem` ([endings on a join](/joins#join-endings)). `zael` alone is *all set*: nothing more is needed. `zul` alone is *no*.

Put a kind right after `zuel` on `/ɡ/`, as after `zual`, and `zuel gogozel` is *any cat (goes)*: a free choice over the kind, where every cat is an acceptable pick. The kind word takes no `-x`{data-form=form.pluralMark.plural}, because *any cat* offers the cats one pick at a time, so the kind stays singular.

> `yol duel gogozel vohurol.`
>
> y-command | [d-anything-goes | g-cat] | v-hold
>
> "Hold any cat."

The `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} forms have the same readings as with one item, without the X: `zar` is *something*, `zer` is *anything*, and `zur` is *something else*.

> `zazozon dur vayebel.`
>
> z-Azozon | d-something-else | v-see
>
> "Azozon sees something else."

Three rows end in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. `zun` is *No* as a fixed phrase, and `zuan` is *everyone* or *everything* as a fixed phrase. `zan` is *null* or *void*, and with items before it, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} instead names the bundle.

### A set phrase as one name (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}) {#named-phrase-n}
<a id="named-list"></a>
<!-- Agent summary: a familiar set phrase said as one unit (*bread and butter*) = `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on the join of the list, under `/z/`, `/d/` or `/b/`; the `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names the whole list as one title, as it names a person. Contrast: `zobodel zubudal zal` = bread and butter, an ordinary list of two things; `zobodel zubudal zan` = the familiar bundle. A list that is no set phrase keeps its usual join ending. Members keep their usual endings unless a member is itself a name (`zalazun zahelan zan`). Near misses: a titled phrase = the same `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a hook, join or span as a proper name (`dogudal dedudal dan` Coffee-and-Tea); clause `xan` = *and then* (`zazozon vowurol xan zalazun veruvol.`), not a named list. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #named-phrase-n | rows 229ff0884481 | prose 1d21080d37b9 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/joins/structure.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row reading.namedList | word | allowed
  slot: z|d|b {parser.JOIN_SERIES} -n
  reads: structure | key reading:namedList
  also cites: set-joins.md#named-phrase-n, set-joins.md#named-phrase-n, proper-names.md#titled-phrases, proper-names.md#titled-phrases, proper-names.md#titled-phrases, set-joins.md#named-phrase-n
  accept: zobodel zubudal zan
  teach: zobodel zubudal zan ; zalazun zahelan zan ; zalazun dogudal dedudal dan vayebel.
-->

Some English lists are familiar set phrases, said as one unit: *Stop–Drop–Roll*, *bread and butter*. In Ageben, end the join of such a list with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (under `/z/`, `/d/`, or `/b/`). With items before it, the `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes the whole list one name, the way it names a person. Here are the same two items closed with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and then with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}:

> `zobodel zubudal zal`
>
> [z-bread | z-butter | z-and]
>
> "bread and butter" (two things, an ordinary list)

> `zobodel zubudal zan`
>
> NAME[z-bread | z-butter | z-and]
>
> "bread and butter" (the familiar bundle)

A list that isn't a set phrase keeps its usual join ending. Each item keeps its usual ending unless it is itself a name: in `zalazun zahelan zan`, the familiar pair *"Alazun and Ahelan"*, both items are names and end in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} already.

**Compare with:** a [titled phrase](/proper-names#titled-phrases) puts the same `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a hook, join, or span to make a proper name (a store, a title), such as `dogudal dedudal dan` *Coffee-and-Tea*; here the list is a familiar set phrase. Clause `xan` is *and then*, not a named list: `zazozon vowurol xan zalazun veruvol.` is *Azozon walks, and then Alazun runs.*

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

**5.** *Alazun eats bread and cheese.* (the party's familiar dish, said as one)

::: details Show answer
`zalazun dobodel dehedel dan vozedal.`

z-Alazun | NAME[d-bread | d-cheese | d-and] | v-eat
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

**5.** `zalazun zahelan zan dedal vozedal.`

::: details Show answer
NAME[z-Alazun | z-Ahelan | z-and] | d-sandwich | v-eat

*"Alazun and Ahelan" eat the sandwich.* (the familiar pair, named as one)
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

**3.** *Ahelan eats a sandwich and some bread.* (two things on the table, not a set phrase) `zahelan dedal dobodel dan vozedal.` or `zahelan dedal dobodel dal vozedal.`

::: details Show answer
`zahelan dedal dobodel dal vozedal.`

z-Ahelan | [d-sandwich | d-bread | d-and] | v-eat

**`dal`** is an ordinary list; **`dan`** would name the pair as one set phrase.
:::
