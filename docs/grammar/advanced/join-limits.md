---
band: advanced
checkpoint:
  path: 11
  status: exists
  setting: a post office
  introduces: >-
    Allowed joins by role letter; constraints; one rare-arity or reserved contrast from this stage
  notes: >-
    Named phrases are on `named-phrases.md`; scope islands on `scope-islands.md`
movedFrom:
  - from: /join-islands.html
    note: Public URL after renaming join-islands.md to join-limits.md.
  - from: /joins.html#advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #join-limits: 1 grammar row cite (src/grammar/)
- #allowed-joins-by-pos: 1 rejection, 6 grammar row cites (src/grammar/)
- #constraints: 7 grammar row cites (src/grammar/)
- #advanced-fix-it: 1 grammar row cite (src/grammar/)
- #rare-arities-and-edge-readings: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- join-limits.md
-->

# Join limits {#join-limits}

Use this page to check a join word before you write it. A join's role letter decides which endings it can take, and a short list of limits holds for every join, whatever its role. The reference table at the end lists rare readings that keep a meaning with any number of items, and how to mix two joins by nesting.

### Allowed joins by role letter {#allowed-joins-by-pos}
<a id="phrase-reserved-forms"></a>
<!-- Agent summary: a join has at most two vowels; its role letter sets its endings (table). `-r`: on a one-vowel join only (`a` / `o` / `e` / `u`; `zur`); exception: a `/th/` stance join in a question (`thuar`). `-x`: after `-r` on `/z/` `/d/` `/b/` = more than one unnamed member (`zar` something, `zarx` some of them); after any ending on `/v/` = one shared act (`zayan varx.`, `zayan valx.`). `-n` by letter: `/z/` `/d/` `/b/` names the list as one package (`dogudal dedudal dal` → `dogudal dedudal dan`); `/ɡ/` `/h/` = join-relation (`gan`, `han` + one `/b/` word), no name; `/v/` = list verb (`zazozon daledel van.`), no name; `/x/` `xan` = and then (`zazozon vowurol xan zalazun veruvol.`); a `/th/` join takes no `-n`. `/ɡ/` `/h/` joins: the restrictor vowels and endings (`zazozon vowurol herulal hanurul hal.`). `/w/` has no join; two `/w/` words go right before another letter's join word: `wubam` (respectively) before an `a` join on `-l` or `-m` (`zazozon zalazun zal dogozel dodozel wubam dal vayebel.`), and the unpicked marker `wohevem` before the tie `zoem` (`zazozon zalazun wohevem zoem gamahum.`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/joins/universals.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row stanceJoinNamed | word | open | rejects stanceJoinNamed
  slot: th {parser.JOIN_SERIES} -n
  note: Join-relations frame a noun or an event, and a stance is neither, so no reading composes.
  advice: Close a `/th/` join with `-l`, `-m` or `-r` (`thal`).
  accept: zazozon vowurol thomam thelom thal.
  reject: zazozon vowurol thomam thelom than.
-->

A join has at most two vowels. Which endings it can take depends on its role letter:

| Role | Join endings | Notes |
|-------|----------------|-------|
| `/z/` `/d/` `/b/` | `-l` / `-m` / `-n` / `-r` (`-r` only on `a` / `o` / `e` / `u`), `-rx` | phrase lists; `-n` is a named package; `-rx` is an [unnamed group](/joins#unspecified-member-r-phrase) |
| `/w/` | none | not a phrase list: two `/w/` words go before a join word. [`wubam`](/list-structure#respectively) (*respectively*) goes before an `a` join on `-l` or `-m`, and the unpicked marker [`wohevem`](/knowing#when-unsure) goes before the [tie `zoem`](/comparatives#equatives-oe-shared-scale) |
| `/ɡ/` `/h/` | same series as restrictors allow | [restrictors](/more-occasions#defined-core-full); `-n` forms are [join-relations](/join-relations#join-relations) |
| `/v/` | `-l` / `-m` / `-r` (`-r` only on `a` / `o` / `e` / `u`), each with `-x` | `-x` is one [shared act](/collectives#verbs-v); parallel `-n` forms are [list verbs](/list-verbs#list-verbs) |
| `/th/` | `-l` / `-m` / `-r` (`-r` only on `a` / `o` / `e` / `u`, or on two vowels in a question) | [stance joins](/verb-and-stance-joins#stance-joins) on stance words (*not because…*) |
| `/x/` | `-l` / `-m` / `-n` / `-r` (`-r` only on `a` / `o` / `e` / `u`) | between clauses, not after them ([clause joins](/joins#clause-joins)); forms: [Joins on verbs and stances](/verb-and-stance-joins#vp-clause-forms) |

`/w/` has no join of its own, and the two `/w/` words in its row each go right before another letter's join word. `wubam` pairs two lists by position:

> `zazozon zalazun zal dogozel dodozel wubam dal vayebel.`
>
> [z-Azozon | z-Alazun | z-and] | [d-cat | d-dog | w-respectively | d-and] | v-see
>
> "Azozon and Alazun saw a cat and a dog, respectively."

`wohevem` goes before a tie. The tie still says the two match, and how closely stays open:

> `zazozon zalazun wohevem zoem gamahum.`
>
> [z-Azozon | z-Alazun | w-UNPICKED | z-equal-rank.open | g-challenge]
>
> "Azozon is as challenging as Alazun; I'm not saying how closely."

For the other rows, check three endings.

- `-r` goes on a one-vowel join only: `zur` *something else* is a word, and a two-vowel join such as `ua` takes no `-r`. The one exception is a `/th/` stance join in a question: `thuar` is *What's your overall take?*
- `-x` goes on a join in two places. After `-r` on `/z/`, `/d/` or `/b/`, it makes the unnamed member more than one: `zar` is *something* and `zarx` is *some of them*. On a `/v/` join it follows any ending and means one shared act: `zayan varx.` is *we do something together*, and `zayan valx.` is *we do nothing together*.
- What `-n` means depends on the letter. On a `/z/`, `/d/` or `/b/` join it names the whole list as one package: `dogudal dedudal dal` is *coffee and tea*, and `dogudal dedudal dan` is the name *Coffee-and-Tea*. On `/ɡ/` and `/h/` it marks no name: `gan` and `han` are join-relations, each followed by one `/b/` word that names the extra thing. On `/v/` it marks no name either, and the word is a list verb, as in `zazozon daledel van.` *Azozon adds an apple.* On `/x/`, `xan` is *and then*: `zazozon vowurol xan zalazun veruvol.` is *Azozon walks, and then Alazun runs.* A `/th/` join takes no `-n`.

A `/ɡ/` or `/h/` join uses the vowels and endings you know from restrictors, as in `zazozon vowurol herulal hanurul hal.` *Azozon walks only when it rains and at night.*

For word shape, see [phonology](/phonotactics#phonotactics).

### Constraints
<!-- Agent summary: limits on every join (table). Building a list: two things in one role = one list; every item starts with the join's letter; a flat list has one join, after its last item (`zedudal zogudal zowulal zel`); a list inside a list closes with its own join first (`zedudal zogudal zel zowulal zal` = either tea or coffee, and water); a `bl-` word stays with the `/ɡ/`, `/h/` or `/th/` word it completes. A word right after the join = SHARED, describes every item (`zodozel zogozel zal gamahum`); a modifier for one item stays on that item (`zodozel gamahum zogozel zal`). Endings: a phrase join takes `-r` on one vowel only; `-x` after `-r` on a phrase join, after any ending on a `/v/` join. Other tools: verbs with their own words → `/v/` join, item = a verb with its words (`zazozon vowurol dahelan vayebel val.`); whole clauses → `/x/`; changing one item (*including*, *rather*, *instead*, *except*) → a hook between two phrases (`zuvayal ul zazozon`); several manner words under `/h/` `/w/` → no join, one after the other (`hadurom halozum` = hastily and quietly). No role letter (`al`, `am`) = a hook. `/h/` `/w/` words + their restrictor = one unit, not an *and*-list. Small list inside a bigger one of the same role → scope island (`zodozel gerulol { gamezem gul } gal vowurol.`). *Because* / *if* = `/th/` + `blarl`. An `/h/` or `/th/` word between items of a noun, adjective or `/b/` list doesn't end the list; in a verb list an `/h/` word between two verbs goes with the verb after it (`zazozon vowurol hadurom veruvol val.`). Each item of a clause join = a full clause. -->

These limits apply to every join.

| Limit | Pattern |
|-------|---------|
| Each role once per clause | one subject, object, plain `/b/` recipient, `/ɡ/` stack, or `/w/` / `/h/` / `/th/` unit; hosted `/b/` stays on its `/ɡ/`, `/h/`, or `/th/` |
| Matching role letter | every item head and the join share the first letter |
| One right-close per flat list | nest as [fence nesting](/list-structure#fence-nesting) |
| Shared modifiers | only immediately after each join |
| Phrase `-r` | only `…ar` / `…er` / `…or` / `…ur`, plus `-x` for a group on `/z/` `/d/` `/b/` |
| Join `-x` | after `-r` on `/z/` `/d/` `/b/` (a group); after any ending on `/v/` (one shared act) |
| Verb+object packages | verb-phrase `/v/`; full sentences use `/x/` ([forms](/verb-and-stance-joins#vp-clause-forms)) |
| Revising one item | in-clause *including* / *rather* / *instead* / *except* are [hooks](/hooks) |
| Several manners on `/h/` `/w/` | juxtaposition (`hadurom halozum`, *hastily and quietly*) |

The first four rows are about building a list. Two things in the same role go in one list: every item starts with the join's letter, and a flat list has one join, after its last item. A `bl-` word isn't an item of its own, because it stays with the `/ɡ/`, `/h/` or `/th/` word it completes. To put one list inside another, close the inner list with its own join first. `zedudal zogudal zowulal zel` is one flat list of three, and `zedudal zogudal zel zowulal zal` is *either tea or coffee, and water*.

Watch where a modifier goes. A word right after the join is SHARED, which means it describes every item, and a modifier for one item stays on that item:

> `zodozel zogozel zal gamahum`
>
> [z-dog | z-cat | z-and | g-challenge]
>
> "a challenging dog and a challenging cat."

> `zodozel gamahum zogozel zal`
>
> [[z-dog | g-challenge] | z-cat | z-and]
>
> "a challenging dog and a cat."

The two ending rows restate the [table above](#allowed-joins-by-pos): a phrase join takes `-r` on one vowel only, and `-x` goes after `-r` on a phrase join or after any ending on a `/v/` join.

The last three rows name the tool to use where a phrase join is the wrong one. To join verbs that each have their own words, use a `/v/` join, where an item is a verb with its words: `zazozon vowurol dahelan vayebel val.` is *Azozon walks and sees Ahelan.* Whole clauses take an `/x/` join between them.

To change one item where it stands, as English does with *including*, *rather*, *instead* or *except*, put a hook between two phrases: `zuvayal ul zazozon` is *the family except Azozon*. Several manner words under `/h/` or `/w/` take no join. Write them one after the other, as in `hadurom halozum` (*hastily and quietly*).

**Compare with:** a word with no role letter (`al` / `am` / …) is a [hook](/hooks). Under `/h/` and `/w/`, the listed words and their [restrictor](/restrictors) are one unit, not an *and*-list. To keep a small list inside a bigger one of the same role, wrap it in a [scope island](/scope-islands#scope-islands): in `zodozel gerulol { gamezem gul } gal vowurol.`, *a dog that is red and not small walks*, inside the braces `gul` applies only to *small*.

*Because* and *if* use `/th/` plus `/b/` [`blarl`](/dependents#hinges). An `/h/` or `/th/` word between the items of a noun, adjective, or `/b/` list does not end the list. In a verb list, an `/h/` word between two verbs goes with the verb after it, so in `zazozon vowurol hadurom veruvol val.` *hastily* is on *run* ([Verb-phrase and clause forms](/verb-and-stance-joins#vp-clause-forms)). Each item of a clause join is a full clause.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a post office

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *envelope* | `enonal` | ✉️ |
| *box* | `ubogal` | 📦 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *page* | `obonol` |
| *write* | `varuyol` |
| *see* | `vayebel` |
| *umbrella* | `omobul` |
| *clipboard* | `ugowal` |
| *calendar* | `ogorol` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Alazun writes something other than a page.*

::: details Show answer
`zalazun dobonol dur varuyol.`

z-Alazun | [d-page | d-something-else] | v-write
:::

**2.** *Ahelan sees one of the box and the envelope.* (which one is not said)

::: details Show answer
`zahelan dubogal denonal dar vayebel.`

z-Ahelan | [d-box | d-envelope | d-something] | v-see
:::

**3.** *Azozon and Alazun see the umbrella and the box.*

::: details Show answer
`zazozon zalazun zal domobul dubogal dal vayebel.`

[z-Azozon | z-Alazun | z-and] | [d-umbrella | d-box | d-and] | v-see

Each list takes its own join, with the role letter of its items.
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zenonal zubogal zur`

::: details Show answer
[z-envelope | z-box | z-something-else]

*something other than the envelope and the box*
:::

**2.** `zalazun zahelan zar domobul vayebel.`

::: details Show answer
[z-Alazun | z-Ahelan | z-something] | d-umbrella | v-see

*Alazun or Ahelan sees the umbrella* (one of them; which is not said)
:::

**3.** `zugowal zogorol zomobul zer`

::: details Show answer
[z-clipboard | z-calendar | z-umbrella | z-anything]

*any of the clipboard, the calendar, or the umbrella* (any one is fine)
:::

#### Pick one {#advanced-pick-one}

**1.** *Azozon sees something other than the box.* `zazozon dubogal dur vayebel.` or `zazozon dubogal dul vayebel.`

::: details Show answer
`zazozon dubogal dur vayebel.`

z-Azozon | [d-box | d-something-else] | v-see

**-r** on **u** is *something other than*; **…ul** denies the box.
:::

#### Fix it {#advanced-fix-it}

**1.** *Alazun sees the envelope and the box.* <!-- lint: error -->`zalazun denonal zubogal dal vayebel.`

::: details Show answer
`zalazun denonal dubogal dal vayebel.`

z-Alazun | [d-envelope | d-box | d-and] | v-see

Every item shares the join's role letter: the box is an object, so `dubogal`, not `zubogal`.
:::

## Reference tables {#reference-tables}

Lookup grids that restate forms taught above; nothing here is new.

### Any number of items, and mixing two joins {#rare-arities-and-edge-readings}
<!-- Agent summary: any join can close a list of one item, or of none (owner: joins#standalone-phrase); these keep one defined sense with any number, or mix two joins by nesting (table). Same sense at any count: a join on `u` alone (`…ul` / `…um` / `…un`) denies (standalone *no*, one item *not X*, several *none of*); an `-r` join = an unnamed member. Standalone (no items): `…oen` it's a draw, `…on` no favorite, `…an` null / void, `…ual` everything, `…uel` anything. Near forms: `zeyel` a person / `zeyel zar` some person, unknown who; `zer` any is fine / `zor` pick by ranking; `zar` some one among / `zur` some one other than / `zual` everything but; `zol` A matters more than B / `zaol` A, then B. `zedudal zogudal zowulal zer` = any of tea, coffee, or water. *Except* = hook `ul` / `um`; `zur` with a role letter = unspecified *something else*. Rare mix → nest (`zedudal zogudal zel zem` = either tea or coffee, not both (optional)). -->

Any join can close a list of one item, or of none ([how many items](/joins#standalone-phrase)). The readings in this table keep one defined sense with any number of items, or mix two joins by nesting.

| Ageben | Use | English |
|--------|-----|---------|
| `…ul` / `…um` / `…un` | deny with any number of items | standalone *no*; one item *not X*; multi *none of* |
| `…ar` / `…er` / `…or` / `…ur` | unspecified member with any number of items | [unspecified `-r`](/joins#unspecified-member-r-phrase) |
| `…oen` / `…on` / `…an` standalone | fixed empty rank / named empty | *it's a draw*; *no favorite* (fixed); *null* / *void* |
| `…ual` / `…uel` standalone | empty invert | *everything*; *anything (goes)* |
| `zeyel` vs `zeyel zar` | content `-l` vs join `-r` | *a person* vs *some person, unknown who* |
| `A B C zer` vs `… zor` | menu vs rank unspecified | any of them is fine vs pick by ranking |
| `A B zar` / `zur` / `zual` | among / leftover / invert | some one among; some one other than; *everything but* |
| `A B zol` vs `A B zaol` | rank vs [route](/rank-joins#route-ao) | A matters more than B vs A, then B |

The first two rows are the joins with no minimum. A join on `u` alone denies, and an `-r` join stands for a member you aren't naming, however many items come before it. The next two rows are joins with no items at all. The last four rows put near forms side by side, so you can check which one you mean. Here is the menu join `zer` from the sixth row with three items:

> `zedudal zogudal zowulal zer`
>
> [z-tea | z-coffee | z-water | z-anything]
>
> "any of tea, coffee, or water" (any one is fine)

**For *except*, use:** the hook `ul` or `um` ([hooks](/hooks)). `zur`, with a role letter, is the unspecified *something else*. Nest when you need a rare mix: `zedudal zogudal zel zem` is *either tea or coffee, not both (optional)*.
