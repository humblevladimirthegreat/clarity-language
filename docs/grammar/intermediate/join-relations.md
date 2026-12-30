---
band: intermediate
checkpoint:
  path: 65
  status: exists
  setting: a team bench
  introduces: Join-relations `gan` / `han` / … (unary `/b/`)
  notes: >-
    Stance joins are Intermediate on `verb-and-stance-joins.md`. List verbs are Intermediate on `list-verbs.md`
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #join-relations: 6 construction homes, 1 rejection, 20 overlay rows, 3 interpreter classes, 45 grammar row cites (src/grammar/), 1 truth check reach quote (truth-check/reach.ts)
Inbound links: npm run page-refs -- join-relations.md
-->

# With and without {#with-and-without}

### Join-relations {#join-relations}
<!-- Agent summary: join-relation = adjective `g`{data-form=form.roleLetter.adjective} or adverb `h`{data-form=form.roleLetter.adverb} + join vowel (same ten as the list verbs) + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, then right away one `/b/` word (a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word) naming the extra thing; keep the pair together. `gan` + `/b/` describes a noun (`zugedal gan bluwedal.`); `han` + `/b/` = one adverb (`zazozon han blalazun vowurol.`), placed wherever an adverb goes, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `han` (`zazozon vowurol han blalazun.` = the same). Any join-relation can stand with no `/b/` word; the extra thing is then left unstated (`zugedal gan`; `zazozon han vowurol.`). One of the ten fits → the pair; unsure → leave the pair out. `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = one fixed unit of the join (joins#join-endings), here a relation word, no name; associative group → noun `-x`{data-form=form.pluralMark.plural} on the `/b/` word. Several members → a phrase join inside the `/b/` phrase (`zazozon han blalazun blahelan bal vowurol`), read as in a role (`zazozon han blalazun blual vowurol` = with everyone but Alazun); unnamed member or none → a standalone `/b/` join as the only `/b/` word (`gan blar` including something, `guan blal` excluding nothing). A plain `/ɡ/` right after that join = each member's (`zazozon han blalazun blahelan bal guzemel vowurol` = with Alazun and Ahelan, both sleepy), not the clause's and not the noun's before the relation word. Ten pairs: `gan` / `han` including, with; `gen` / `hen` exclusive for; `gaen` / `haen` open to, among options; `gun` / `hun` against, refusing; `guan` / `huan` without; `guen` / `huen` anything but; `gon` / `hon` prioritizing; `gaon` / `haon` starting with; `goen` / `hoen` on a par with, tying; `guon` / `huon` deprioritizing. Close pairs: `zugedal gun blumudel` / `zugedal guan blumudel`; `zugedal guan bluwedal` / `zugedal guen bluwedal`; `zuhunam gen blazozon` / `zuhunam gaen blazozon`; `zobeval gon blurewem` / `zobeval gaon blurewem`. Near misses: a tool = hook `aol` + `/b/` (`zazozon vuruyel aol blohowel.`), not `han`; *on behalf of* = proxy `hanem`, not `hen`; *against* a party = hook `uol`, not `hun`; adjective joins `gal` / `gam` / `gar` close a list and take no `/b/` word; *including* as an afterthought = hook `al` between same-role phrases (`zuhunam al zazozon`); *like* = `gewem` / `hewem`, not `goen` / `hoen`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #join-relations | rows f1f852cc9b33 | prose c5a509d1090e | confirmed by agent 2026-12-23, prose changed
rows: 4 (src/grammar/joins/relations.ts)
form gan / han = including | job include | set overlay.joinRelation
form gon / hon = prioritizing | job prioritize | set overlay.joinRelation
form gaon / haon = starting-with | job startWith | set overlay.joinRelation
form gun = against | job against | set overlay.joinRelation
form guan / huan = without | job without | set overlay.joinRelation
form guon / huon = deprioritizing | job deprioritize | set overlay.joinRelation
form gen / hen = exclusive-for | job soleFor | set overlay.joinRelation
form gaen / haen = open-to | job openTo | set overlay.joinRelation
form goen / hoen = on-a-par | job onAPar | set overlay.joinRelation
form guen / huen = anything-but | job anythingBut | set overlay.joinRelation
form hun = refusing | job against | set overlay.joinRelation
row token.joinRelationG | word | allowed
  slot: g {overlay.joinRelation} -n
  partner: after b [optional, adjacent, max 1]
  reads: detail:relation | edge lexReading:joinRelation | job from the word's row | attaches to the noun | -n / -ln marks no name
  compare: bySpelling
  prefer: realizer joinRelationWord
  solve: takes lexReading:joinRelation | no rule of its own
  accept: zugedal gan bluwedal.
  teach: zugedal gan bluwedal. ; zugedal gan. ; zuhunam gan blazozonx. ; zobeval gon blurewem. ; zobeval gaon blurewem. ; zugedal gun blumudel. ; zugedal guan blumudel. ; zugedal guon blugedam. ; zuhunam gen blazozon. ; zuhunam gaen blazozon. ; zedudal goen blogudal. ; zowulal guen bluwedal.
  reject: zugedal gin bluwedal.
row token.joinRelationH | word | allowed
  slot: h {overlay.joinRelation} -n
  partner: after b [optional, adjacent, max 1]
  reads: detail:relation | edge lexReading:joinRelation | job from the word's row | attaches to the clause | -n / -ln marks no name
  compare: bySpelling
  prefer: slot detailsBefore
  solve: takes lexReading:joinRelation | no rule of its own
  accept: zazozon han blalazun vowurol.
  teach: zazozon han blalazun vowurol. ; zazozon han vowurol. ; zazozon vowurol han blalazun. ; zazozon hon blabezul vuruyel. ; zazozon haon blabezul vuruyel. ; zazozon hun blumudel vuguyol. ; zazozon huan blumudel vuguyol. ; zazozon huon blabezul vuruyel. ; zalazun hen blazozon vuguyol. ; zazozon haen bluwedal vuguyol. ; zazozon hoen blalazun vozuyel. ; zazozon huen blumudel vuguyol.
  reject: zazozon han vowurol blalazun. (blNoHost)
row overlay.joinRelation.adjective | word | allowed | each member of overlay.joinRelation
  slot: g {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job from the word's row | key overlay:join_relation:adjective | attaches to the noun | -n / -ln marks no name
  accept: zugedal g{member} bluwedal.
  teach: zugedal gan bluwedal
row overlay.joinRelation.adverb | word | allowed | each member of overlay.joinRelation
  slot: h {overlay.joinRelation}
  its /b/: partner
  reads: detail:relation | edge lexReading:joinRelation | job from the word's row | key overlay:join_relation:adverb | attaches to the clause | -n / -ln marks no name
  accept: zazozon h{member} blalazun vowurol.
  teach: zazozon han blalazun vowurol.
-->

English ties one extra thing to a noun or an action with words like *with*, *without*, and *prioritizing*: *a cupcake with peanuts*, *walk without meat*, *work prioritizing the bug*. Ageben writes each of these as an adjective (first letter `g`{data-form=form.roleLetter.adjective}) or an adverb (first letter `h`{data-form=form.roleLetter.adverb}), with the same join vowel as [list verbs](list-verbs.md#list-verbs) and the ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`gan` / `han`, …), followed right away by one `/b/` word that names the extra thing. The `g`{data-form=form.roleLetter.adjective} or `h`{data-form=form.roleLetter.adverb} word is called a **join-relation**. With these you can say *including*, *without*, or *prioritizing* without building a new list.

> `zugedal gan bluwedal`
>
> z-cupcake | [g-including | bl-peanut]
>
> "A cupcake with peanuts."

The `/b/` word is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, the spelling for the second person or thing of a relation word. Keep the pair together: `gan` + `/b/` describes a noun, and `han` + `/b/` works as one adverb. Here the adverb pair names the company on a walk:

> `zazozon han blalazun vowurol.`
>
> z-Azozon | [h-including | bl-Alazun] | v-walk
>
> "Azozon walks with Alazun."

The pair goes wherever an adverb goes, with the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `han`: `zazozon vowurol han blalazun.` says the same as `zazozon han blalazun vowurol.`

After a join-relation you can leave the `/b/` word out. The extra thing is then left unstated:

> `zugedal gan`
>
> z-cupcake | g-including
>
> "A cupcake with something in it." (what it includes is left unstated)

The adverbs work the same way: `zazozon han vowurol.` is *Azozon walks with someone or something left unstated*.

On a join, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes [one fixed unit](/joins#join-endings), and under `g`{data-form=form.roleLetter.adjective} and `h`{data-form=form.roleLetter.adverb} that unit is a relation word, not a name. An associative group on the `/b/` word takes noun `-x`{data-form=form.pluralMark.plural} as usual (`zuhunam gan blazozonx`, *a team including Azozon and company*).

**Compare with:** *repairs with a hammer* is an extra-noun [hook](/hooks#extra-noun) (`aol` + `/b/`), not `han`. `han` means company or *including*, and the hook names the tool. The same verb takes one or the other:

> `zazozon han blalazun vuruyel.`
>
> z-Azozon | [h-including | bl-Alazun] | v-repair
>
> "Azozon repairs with Alazun."

> `zazozon vuruyel aol blohowel.`
>
> z-Azozon | v-repair | [using | bl-hammer]
>
> "Azozon repairs with a hammer."

*Tells on behalf of Alazun* is [proxy](/relations#proxy) (`hanem`), not `hen` *exclusively for*. With `hanem` Azozon acts as Alazun's agent: `zazozon hanem blalazun vuguyol` is *Azozon cooks on behalf of Alazun*, and `zazozon hen blalazun vuguyol` is *Azozon cooks exclusively for Alazun*. *Against* a party is `uol`, not `hun` *refusing*: `uol blalazun` names Alazun as the opponent, and `hun blumudel` names meat as what is refused.

**Not the same job as:** adjective [joins](/joins) (`gal` / `gam` / `gar`). An adjective join closes a row of adjectives as one list, as in `zodozel gonumul gelazem gal vowurol` (*the angry and big dog walks*). A join-relation takes `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} and is followed by one `/b/` word.

**For *including* as an afterthought, use:** a [hook](/hooks) (`al`, …). `zuhunam gan blazozon` is *a team including Azozon*; `zuhunam al zazozon` is *the team, including Azozon*. The hook goes between two phrases in the same role, so there Azozon is a `/z/` word like the team. After `gan`, Azozon is the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word of the pair.

For several members, put a [phrase join](/joins) inside the `/b/` phrase: the members, then one join word after the last of them (`gan bluwedal blugedam bal`; `zazozon han blalazun blahelan bal vowurol`, *Azozon walks with Alazun and Ahelan*). The list means what it means in a role, so `zazozon han blalazun blual vowurol` is *Azozon walks with everyone but Alazun*. An adjective right after the join word is [SHARED](list-structure.md#a-word-for-the-whole-list) there too, so it describes each member: `zazozon han blalazun blahelan bal guzemel vowurol` is *Azozon walks with Alazun and Ahelan, who are both sleepy*. For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*).

The ten vowels are the ones the list verbs have, and each gives one adjective and one adverb:

<!-- table-source: overlay@join-relations.md#join-relations complete -->
| Ageben | Use | English | Cue | Example |
|--------|-----|---------|-----|---------|
| **`gan` / `han`** | `/ɡ/` noun or `/h/` event toward `/b/` | *including / with* | `a`{data-form=parser.JOIN_SERIES.and} ≈ add (hold the extra member) | `zugedal gan bluwedal`; `zazozon han blalazun vowurol` |
| **`gen` / `hen`** | `/ɡ/` or `/h/` toward `/b/` | `/ɡ/` *exclusive for* (sole pick); `/h/` *exclusively for / as the one* | `e`{data-form=parser.JOIN_SERIES.orExactlyOne} ≈ choice (lock that pick) | `zuhunam gen blazozon`; `… hen blazozon vowurol` |
| **`gaen` / `haen`** | `/ɡ/` or `/h/` toward `/b/` | `/ɡ/` *open to* (more may follow); `/h/` *among options* | `ae`{data-form=parser.JOIN_SERIES.andOr} ≈ add + choice, and more may follow | `zugedal gaen bluwedal`; `… haen bluwedal vowurol` |
| **`gun` / `hun`** | `/ɡ/` or `/h/` toward `/b/` | `/ɡ/` *against / anti-*; `/h/` *refusing* | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo (reject that member) | `zugedal gun bluwedal`; `… hun blumudel vowurol` |
| **`guan` / `huan`** | `/ɡ/` or `/h/` toward `/b/` | *without / excluding* | `ua`{data-form=parser.JOIN_SERIES.everythingBut} ≈ undo + add (leave that member out) | `zugedal guan bluwedal`; `… huan bluwedal vowurol` |
| **`guen` / `huen`** | `/ɡ/` or `/h/` toward `/b/` | `/ɡ/` *open to anything but*; `/h/` *barring / anything but* | `ue`{data-form=parser.JOIN_SERIES.anythingBut} ≈ undo + choice (bar that one; rest free) | `zowulal guen bluwedal`; `… huen bluwedal vowurol` |
| **`gon` / `hon`** | `/ɡ/` or `/h/` toward `/b/` | `/ɡ/` *prioritizing / headed by*; `/h/` *prioritizing* | `o`{data-form=parser.JOIN_SERIES.rankMore} ≈ rank (put this first) | `zobeval gon blabezul`; `… hon blabezul vurewem` |
| **`gaon` / `haon`** | `/ɡ/` or `/h/` toward `/b/` | `/ɡ/` *starting with*; `/h/` *starting with* | `ao`{data-form=parser.JOIN_SERIES.inOrder} ≈ add + rank (begin here) | `zobeval gaon blurewem`; `… haon blurewem vowurol` |
| **`goen` / `hoen`** | `/ɡ/` or `/h/` toward `/b/` | `/ɡ/` *on a par with*; `/h/` *equating / tying* | `oe`{data-form=parser.JOIN_SERIES.equalRank} ≈ rank then choice (same height) | `zedudal goen blogudal`; `… hoen blalazun vowurol` |
| **`guon` / `huon`** | `/ɡ/` or `/h/` toward `/b/` | `/ɡ/` *deprioritizing / trailing*; `/h/` *deprioritizing* | `uo`{data-form=parser.JOIN_SERIES.rankLess} ≈ undo + rank (drop this rank) | `zugedal guon blugedam`; `… huon blugedam vowurol` |

Learn them in the same groups as the list verbs. Four have one vowel: `gan` / `han` *including*, `gen` / `hen` for the sole pick, `gun` / `hun` for what is rejected, and `gon` / `hon` *prioritizing*. Three start with `u`{data-form=parser.JOIN_SERIES.not}, and their cues read them as undo plus the second move: `guan` / `huan` *without*, `guen` / `huen` *anything but*, and `guon` / `huon` *deprioritizing*. The last three are `gaen` / `haen` for a pick that more may follow, `gaon` / `haon` *starting with*, and `goen` / `hoen` for the same rank.

Four pairs are close in meaning; compare them side by side:

| One side | The other side | Ageben |
|----------|----------------|--------|
| *anti-* | *without* | `gun blumudel` / `guan blumudel` |
| *without X* | *anything but X* | `guan bluwedal` / `guen bluwedal` |
| sole pick | among options | `gen blazozon` / `gaen blazozon` |
| workaround as top priority | workaround as first step | `gon blurewem` / `gaon blurewem` |

Here is the first pair on a cupcake. With `gun` the cupcake is against meat, and with `guan` meat is left out of it:

> `zugedal gun blumudel`
>
> z-cupcake | [g-against | bl-meat]
>
> "An anti-meat cupcake."

> `zugedal guan blumudel`
>
> z-cupcake | [g-without | bl-meat]
>
> "A cupcake without meat."

The second pair is about what else is allowed. `zugedal guan bluwedal` (*a cupcake without peanuts*) leaves the peanuts out, and `zugedal guen bluwedal` (*a cupcake open to anything but peanuts*) bars the peanuts and leaves the rest free. The third pair is on a team:

> `zuhunam gen blazozon`
>
> z-teamwork | [g-exclusive-for | bl-Azozon]
>
> "A team exclusively for Azozon."

> `zuhunam gaen blazozon`
>
> z-teamwork | [g-open-to | bl-Azozon]
>
> "A team open to Azozon."

In the fourth pair, `zobeval gon blurewem` is a puzzle with the workaround as top priority, and `zobeval gaon blurewem` is a puzzle with the workaround as first step.

Here are the `/h/` forms in whole sentences:

| Ageben | English |
|--------|---------|
| `zalazun hen blazozon vuguyol.` | *Alazun cooks exclusively for Azozon.* |
| `zazozon haen bluwedal vuguyol.` | *Azozon cooks, with peanuts among the options.* |
| `zazozon hun blumudel vuguyol.` | *Azozon cooks, refusing meat.* |
| `zazozon huan blumudel vuguyol.` | *Azozon cooks without meat.* |
| `zazozon huen blumudel vuguyol.` | *Azozon cooks anything but meat.* |
| `zazozon hon blabezul vuruyel.` | *Azozon repairs, prioritizing the bug.* |
| `zazozon haon blabezul vuruyel.` | *Azozon repairs, starting with the bug.* |
| `zazozon huon blabezul vuruyel.` | *Azozon repairs, deprioritizing the bug.* |
| `zazozon hoen blalazun vozuyel.` | *Azozon sings, tying with Alazun.* |

The three rows with meat are one sentence with `hun`, `huan` and `huen`, and the three rows with the bug are one sentence with `hon`, `haon` and `huon`. Read each group together to compare the close pairs as adverbs.

A join-relation pair is optional. If you can't tell which one fits, leave the pair out, and the sentence says nothing on that point ([when you're not sure](/knowing#when-unsure)).

**Compare with:** *a house like Azozon’s* / *walks like a duck* is resemblance ([like](/relations#likeness) `gewem` / `hewem`), not `goen` / `hoen` *on a par with* / *equating*. After `hewem` the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word only names what the act is compared to: `zazozon hewem blalazun vozuyel` is *Azozon sings like Alazun*, and the last row of the table has the same sentence with `hoen`.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a team bench

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *finish-line* | `uvahul` | 🏁 |
| *teamwork* | `uhunam` | 🤾 from *handball* |
| *group* | `egayal` | 👥 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *trophy* | `odoral` |
| *run* | `veruvol` |
| *drink* | `vududal` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Alazun runs with Ahelan and Azozon.*

::: details Show answer
`zalazun han blahelan blazozon bal veruvol.`

z-Alazun | [h-including | [bl-Ahelan | bl-Azozon | b-and]] | v-run
:::

**2.** *A team open to Azozon.*

::: details Show answer
`zuhunam gaen blazozon`

z-teamwork | [g-open-to | bl-Azozon]
:::

**3.** *Alazun runs, refusing the drink.*

::: details Show answer
`zalazun hun blududal veruvol.`

z-Alazun | [h-refusing | bl-drink] | v-run
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zuvahul guan blodoral`

::: details Show answer
z-finish-line | [g-without | bl-trophy]

*The finish line without the trophy.*
:::

**2.** `zegayal gan blazozon`

::: details Show answer
z-group | [g-including | bl-Azozon]

*A group including Azozon.*
:::

**3.** `zazozon han blalazun veruvol.`

::: details Show answer
z-Azozon | [h-including | bl-Alazun] | v-run

*Azozon runs with Alazun.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Alazun runs with the trophy.* `zalazun han blodoral veruvol.` or `zalazun hun blodoral veruvol.`

::: details Show answer
`zalazun han blodoral veruvol.`

z-Alazun | [h-including | bl-trophy] | v-run

**`han`** is company / including; **`hun`** would refuse the trophy.
:::

#### Fix it {#intermediate-fix-it}

**1.** *a group including Ahelan* <!-- lint: error -->`zegayal al blahelan.`

::: details Show answer
`zegayal gan blahelan`

z-group | [g-including | bl-Ahelan]

Before a `/b/` noun, the hook **`al`** means *in*; *including* an extra member is the join-relation **`gan`**.
:::

## See also

- List verbs: [List verbs](/list-verbs)
- List joins (right-close fence): [Joins](/joins)
- Causal readings of open / without: [Causation](/causation)
- Prefix-less *including* / *instead*: [Hooks](/hooks)
- *Using* a tool: [Extra noun (`/b/` after the hook)](/hooks#extra-noun)

