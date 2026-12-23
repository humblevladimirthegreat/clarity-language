---
band: intermediate
checkpoint:
  path: 64
  status: exists
  setting: a roster desk
  introduces: List verbs `van` / `ven` / …
  notes: Stance joins are Intermediate on `verb-and-stance-joins.md`
movedFrom:
  - from: /join-acts.html
    note: Public URL after renaming join-acts.md to list-verbs.md.
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #list-verbs: 1 construction home, 10 overlay rows, 2 interpreter classes, 21 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- list-verbs.md
-->

# List verbs {#list-verbs-sitting}

### List verbs {#list-verbs}
<!-- Agent summary: list verb = `v`{data-form=form.roleLetter.verb} + join vowel + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: the act a join does to a list, done to its object = one `/d/` phrase, one thing or a group closed with a phrase join (`zazozon daledel van.`; `zazozon dalazun dahelan dal voen.`). `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = one fixed unit of the join (joins#join-endings), here a verb that performs the move, no name. Associative group → noun `-x`{data-form=form.pluralMark.plural} on the object (`zazozon dalazunx van`); `-x`{data-form=form.pluralMark.plural} on the verb = collective. Ten verbs: `van` includes, `ven` chooses as the one choice, `vaen` picks (more may follow), `vun` refuses, `vuan` excludes, `vuen` bars, `von` prioritizes, `vaon` starts with, `voen` ties, `vuon` deprioritizes. Shape: one vowel `a`{data-form=parser.JOIN_SERIES.and} add, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} choice, `u`{data-form=parser.JOIN_SERIES.not} undo, `o`{data-form=parser.JOIN_SERIES.rank/more} rank; `ua`{data-form=parser.JOIN_SERIES.everything-but} / `ue`{data-form=parser.JOIN_SERIES.anything-but} / `uo`{data-form=parser.JOIN_SERIES.rank/less} = undo + the second move; then `ae`{data-form=parser.JOIN_SERIES.and/or}, `ao`{data-form=parser.JOIN_SERIES.in-order}, `oe`{data-form=parser.JOIN_SERIES.equal-rank}. Contrasts: `zazozon dumudel vun.` / `zazozon dumudel vuan.`; `zazozon duwedal ven.` / `zazozon duwedal vaen.`; `zazozon durewem von.` (first by importance) / `zazozon durewem vaon.` (first in order). Near misses: two acts joined = a verb join (`zazozon vowurol veruvol val`), not `van`; *and then* = clause sequence (`zazozon vehohel xan zazozor vowurol`): `/x/` forms connect clauses and keep one speech act, `/v/` forms take an object and name an act. Clause sequence exists for `xan`, `xen`, `xun`, `xaen`, `xuon` only. Sentence-initial `xuon` = *before that*; `xaen` can't start a sentence, and neither can an `e`{data-form=parser.JOIN_SERIES.or-exactly-one} clause join such as `xen`. Ten different acts, so no fallback among them when unsure: pick by what was done. Ordinary content verbs with no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume: the stem is only the join vowel, and that vowel + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` = *does something*); refer back by saying the verb again in full (`zazozon daledel van. zalazun daleder van.` = Alazun adds it too). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #list-verbs | rows 8db2059bfbad | prose 3e6ec510d389 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/joins/list-verbs.ts)
form van = includes | job includes | set overlay.listVerb
form von = prioritizes | job prioritizes | set overlay.listVerb
form vaon = starts-with | job startsWith | set overlay.listVerb
form vun = denies | job denies | set overlay.listVerb
form vuan = excludes | job excludes | set overlay.listVerb
form vuon = deprioritizes | job deprioritizes | set overlay.listVerb
form ven = choose | job chooses | set overlay.listVerb
form vaen = picks | job picks | set overlay.listVerb
form voen = equates | job equates | set overlay.listVerb
form vuen = bars | job bars | set overlay.listVerb
row token.listVerb | word | allowed
  slot: v {overlay.listVerb} -n
  reads: structure | key lexReading:listVerb | -n / -ln marks no name
  prefer: realizer verbWord
  also cites: list-verbs.md#list-verbs, list-verbs.md#list-verbs, list-verbs.md#list-verbs, list-verbs.md#list-verbs, list-verbs.md#list-verbs, list-verbs.md#list-verbs, list-verbs.md#list-verbs
  accept: zazozon daledel van.
  teach: zazozon daledel van. ; zazozon dalazun dahelan dal voen. ; zazozon dalazunx van. ; zazozon daledel van. zalazun daleder van.
  reject: zazozon daledel vin.
row overlay.listVerb.verb | word | allowed | each member of overlay.listVerb
  slot: v {overlay.listVerb}
  reads: structure | key overlay:list_verb:verb
  also cites: list-verbs.md#list-verbs, list-verbs.md#list-verbs, list-verbs.md#list-verbs, list-verbs.md#list-verbs, list-verbs.md#list-verbs
  accept: zazozon duwedal v{member}.
  teach: zazozon daledel van.
-->

English has verbs for what a join does to a list: *includes*, *chooses*, *leaves out*. Ageben makes each of these moves a verb: first letter `v`{data-form=form.roleLetter.verb}, the join vowel for that move, and the ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`van`, `ven`, …). With one of these verbs you name the act itself instead of only joining a list. What the act is done to is the verb's object, one `/d/` phrase:

> `zazozon daledel van.`
>
> z-Azozon | d-apple | v-includes
>
> "Azozon adds an apple."

On a join, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes [one fixed unit](/joins#join-endings), and under `v`{data-form=form.roleLetter.verb} that unit is a verb that performs the move, not a [name](proper-names.md#proper-name--n) as on `azozon`.

The object is one thing, as above, or a group joined with a [phrase join](/joins): the members, then one join word after the last of them. `voen` puts its objects at the same rank, and here the object is a group of two:

> `zazozon dalazun dahelan dal voen.`
>
> z-Azozon | [d-Alazun | d-Ahelan | d-and] | v-equates
>
> "Azozon puts Alazun and Ahelan at the same rank."

For an associative group (*Alazun and company*), put noun `-x`{data-form=form.pluralMark.plural} on the object as usual: `zazozon dalazunx van` is *Azozon adds Alazun and company*. `-x`{data-form=form.pluralMark.plural} on the verb itself is [collective](collectives.md#verbs-v): one shared act.

**Compare with:** joining two acts uses a [verb join](verb-and-stance-joins.md#vp-clause-forms): `zazozon vowurol veruvol val` is *Azozon walks and runs*. There `val` closes a list of two verbs. `van` is itself an act, done to its object.

**Compare with:** *and then* between sentences uses clause [sequence](/clause-sequence#sequence) (`xan`, …), not `van`. `xan` goes between two clauses and says they happened in the order you tell them: `zazozon vehohel xan zazozor vowurol` is *Azozon sits, and then they walk*. The two sets of words share their vowels:

<!-- cheat-sheet: joins-hooks -->
| Clause sequence | List verb | Shared vowel move |
|-------------|---------------|-------------------|
| `xan` | `van` | add / include |
| `xen` | `ven` | one / choose |
| `xun` | `vun` | undo / refuse |

The `/x/` forms connect clauses and keep one speech act. Their `/v/` counterparts take an object and name an act on it. Not every list verb has a clause sequence to match: prioritizing (`von`) has none, and of the two-vowel forms only `xaen` and `xuon` have one. The table further down has all ten `/v/` forms.

`xaen` can't start a sentence, and neither can an `e`{data-form=parser.JOIN_SERIES.or-exactly-one} clause join such as `xen`. At the start of a sentence, `xuon` links its clause to the sentence before (*before that*):

> `zazozon vehohel. xuon zazozor vowurol.`
>
> z-Azozon | v-sit . x-and-before-that | z-←Azozon | v-walk
>
> "Azozon sits. Before that, Azozon walks."

List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume. A list verb's stem is only its join vowel, and that vowel with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word, so `var` is *does something*, not *adds it too*. To refer back to an act you named with one, say the verb again in full: `zazozon daledel van. zalazun daleder van.` (*Azozon adds an apple. Alazun adds it too.*)

The four single vowels are the four join vowels, and the cues below read each as a move: `a`{data-form=parser.JOIN_SERIES.and} add, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} choice, `u`{data-form=parser.JOIN_SERIES.not} undo, `o`{data-form=parser.JOIN_SERIES.rank/more} rank. Stacked vowels combine the same four moves (`a`{data-form=parser.JOIN_SERIES.and} / `o`{data-form=parser.JOIN_SERIES.rank/more} / `e`{data-form=parser.JOIN_SERIES.or-exactly-one} / `u`{data-form=parser.JOIN_SERIES.not}):

<!-- table-source: overlay@list-verbs.md#list-verbs complete -->
| Ageben | Use | English | Cue | Example |
|--------|-----|---------|-----|---------|
| **`van`** | hold the object in the set | *includes / adds* | `a`{data-form=parser.JOIN_SERIES.and} ≈ add (hold / inventory) | `zazozon daledel van` |
| **`ven`** | lock the object as the sole pick | *chooses (as the one choice)* | `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice (single pick) | `zazozon dedudal ven` |
| **`vaen`** | admit the object; more may follow | *picks (more picks may follow)* | `ae`{data-form=parser.JOIN_SERIES.and/or} ≈ add one, more may follow (open pick) | `zazozon dugedam vaen` |
| **`vun`** | reject the object | *denies / refuses* | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo (take that member back) | `zazozon denumul vun` |
| **`vuan`** | leave the object out of the set | *excludes* | `ua`{data-form=parser.JOIN_SERIES.everything-but} ≈ undo + add (cut that member) | `zazozon duwedal vuan` |
| **`vuen`** | bar that one; the rest stay free | *bars (anything but)* | `ue`{data-form=parser.JOIN_SERIES.anything-but} ≈ undo + choice (forbid that pick) | `zazozon dogudal vuen` |
| **`von`** | rank the object first | *prioritizes* | `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank (put this first) | `zazozon dabezul von` |
| **`vaon`** | put the object first in order | *starts with* | `ao`{data-form=parser.JOIN_SERIES.in-order} ≈ add + rank (begin here) | `zazozon durewem vaon` |
| **`voen`** | put the objects at the same rank | *equates / ties* | `oe`{data-form=parser.JOIN_SERIES.equal-rank} ≈ rank then choice (same height) | `zazozon dalazun dahelan dal voen` |
| **`vuon`** | rank the object lower | *deprioritizes* | `uo`{data-form=parser.JOIN_SERIES.rank/less} ≈ undo + rank (drop this rank) | `zazozon dugedam vuon` |

To learn the ten, start with the four one-vowel verbs: `van` adds, `ven` chooses, `vun` refuses, and `von` ranks first. The other six stack two of those vowels. Three of them start with `u`{data-form=parser.JOIN_SERIES.not}, and their cues read them as undo plus the second move: `vuan` leaves the object out, `vuen` bars it, and `vuon` ranks it lower. The last three are `vaen` for an open pick, `vaon` for where you start, and `voen` for a tie.

Three pairs are close in English, and in each pair the two verbs differ by one vowel. *Refuse* and *leave out* are `vun` and `vuan`. With `vun` Azozon rejects the meat, and with `vuan` Azozon leaves it out of the set:

> `zazozon dumudel vun.`
>
> z-Azozon | d-meat | v-denies
>
> "Azozon refuses meat."

> `zazozon dumudel vuan.`
>
> z-Azozon | d-meat | v-excludes
>
> "Azozon excludes meat."

`ven` and `vaen` both choose, and they differ in whether the choice is closed. After `ven` the peanuts are the only pick. After `vaen` more picks may follow:

> `zazozon duwedal ven.`
>
> z-Azozon | d-peanut | v-choose
>
> "Azozon chooses peanuts as the one choice."

> `zazozon duwedal vaen.`
>
> z-Azozon | d-peanut | v-picks
>
> "Azozon picks peanuts, and more picks may follow."

`von` and `vaon` both put the workaround first: `von` first by importance, and `vaon` first in order.

> `zazozon durewem von.`
>
> z-Azozon | d-workaround | v-prioritizes
>
> "Azozon prioritizes the workaround."

> `zazozon durewem vaon.`
>
> z-Azozon | d-workaround | v-starts-with
>
> "Azozon starts with the workaround."

These ten are ten different acts, so there is no fallback among them: pick by what was done.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a roster desk

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *trophy* | `odoral` | 🏆: its abstract is *score* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *sandwich* | `edal` |
| *drink* | `vududal` |
| *table* | `edohel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon adds the trophy.*

::: details Show answer
`zazozon dodoral van.`

z-Azozon | d-trophy | v-includes
:::

**2.** *Alazun chooses the drink.*

::: details Show answer
`zalazun dududal ven.`

z-Alazun | d-drink | v-choose
:::

**3.** *Ahelan excludes the sandwich.*

::: details Show answer
`zahelan dedal vuan.`

z-Ahelan | d-sandwich | v-excludes
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun dodoral ven.`

::: details Show answer
z-Alazun | d-trophy | v-choose

*Alazun chooses the trophy.* (as the one choice)
:::

**2.** `zazozon dududal vun.`

::: details Show answer
z-Azozon | d-drink | v-denies

*Azozon refuses the drink.*
:::

**3.** `zahelan dedohel von.`

::: details Show answer
z-Ahelan | d-table | v-prioritizes

*Ahelan prioritizes the table.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Ahelan prioritizes the table.* `zahelan dedohel von.` or `zahelan dedohel van.`

::: details Show answer
`zahelan dedohel von.`

z-Ahelan | d-table | v-prioritizes

**`von`** ranks it first; **`van`** only adds it to the set.
:::

#### What changes {#intermediate-what-changes}

**1.** `zazozon dodoral vun.` / `zazozon dodoral vuan.`

::: details Show answer
z-Azozon | d-trophy | v-denies

z-Azozon | d-trophy | v-excludes

**`vun`** refuses it; **`vuan`** leaves it out of the set.
:::

## See also

- List joins (right-close fence): [Joins](/joins)
- *And then* between sentences: [Sequence (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, clause only)](/clause-sequence#sequence)
- Collective `-x`{data-form=form.pluralMark.plural} on a verb: [Verbs (`/v/`): collective](/collectives#verbs-v)

