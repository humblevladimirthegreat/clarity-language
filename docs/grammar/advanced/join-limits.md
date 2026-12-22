---
band: advanced
checkpoint:
  path: 116
  status: exists
  setting: a post office
  introduces: >-
    Allowed joins by role letter; constraints; one rare-arity or reserved contrast from this stage
  notes: >-
    Named phrases are on `set-joins.md`; scope islands on `scope-islands.md`
movedFrom:
  - from: /join-islands.html
    note: Public URL after renaming join-islands.md to join-limits.md.
  - from: /joins.html#advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- generated tables (1): each table between this marker and its closing `/generated` marker is written from the source the marker names by `npm run cheat-sheet-blocks -- --write`, so it is edited only through that source (scripts/cheat-sheet-blocks.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #join-limits: 1 grammar row cite (src/grammar/)
- #allowed-joins-by-pos: 1 rejection, 14 grammar row cites (src/grammar/)
- #constraints: 18 grammar row cites (src/grammar/)
- #advanced-fix-it: 1 grammar row cite (src/grammar/)
- #rare-arities-and-edge-readings: 8 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- join-limits.md
-->

# Join limits {#join-limits}

Use this page to check a join word before you write it. A join's role letter decides which endings it can take, and a short list of limits holds for every join, whatever its role. The reference table at the end lists rare readings that keep a meaning with any number of items, and how to mix two joins by nesting.

### Allowed joins by role letter {#allowed-joins-by-pos}
<a id="phrase-reserved-forms"></a>
<!-- Agent summary: a join has at most two vowels; its role letter sets its endings (table). `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: on a one-vowel join only (joins#join-endings); exception: a `/th/` stance join in a question (`thuar`). `-x`{data-form=form.pluralMark.plural}: after `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on `/z/` `/d/` `/b/` = more than one unnamed member (`zar` something, `zarx` some of them); after any ending on `/v/` = one shared act (`zayan varx.`, `zayan valx.`). `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} stated here once (other pages gloss and link): a fixed unit of its letter's kind: `/z/` `/d/` `/b/` a name for the package (`dogudal dedudal dal` → `dogudal dedudal dan`; standalone `zan` null); `/v/` a verb that performs the operation = list verb (`zazozon daledel van.`); `/ɡ/` `/h/` a relation word = join-relation (`gan`, `han` + one `/b/` word); the one override `/x/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = sequence on five vowels (`xan`, `xen`, `xun`, `xaen`, `xuon`; `zazozon vowurol xan zalazun veruvol.`); a `/th/` join takes no `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; standalone `zon` / `zoen` = fixed twins of `zol` no favorite / `zoel` a draw. `/ɡ/` `/h/` joins: the restrictor vowels and endings (`zazozon vowurol herulal hanurul hal.`). `/w/` has no join; its words fill another letter's `/w/` slot right before the join word (list-structure#respectively). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #allowed-joins-by-pos | rows 88afb834d539 | prose de6f89f04e5b | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/joins/universals.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row stanceJoinNamed | word | open | rejects stanceJoinNamed
  slot: th {parser.JOIN_SERIES} -n
  note: Join-relations frame a noun or an event, and a stance is neither, so no reading composes.
  advice: Close a `/th/` join with `-l`, `-m` or `-r` (`thal`).
  also cites: join-limits.md#allowed-joins-by-pos, join-limits.md#allowed-joins-by-pos
  accept: zazozon vowurol thomam thelom thal.
  reject: zazozon vowurol thomam thelom than.
-->

A join has at most two vowels. Which endings it can take depends on its role letter:

| Role | Join endings | Notes |
|-------|----------------|-------|
| `/z/` `/d/` `/b/` | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} | phrase lists; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is a named package; `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} is an [unnamed group](/joins#unspecified-member-r-phrase) |
| `/w/` | none | not a phrase list: a `/w/` word goes in the [`/w/` slot](/list-structure#respectively) of another letter's join |
| `/ɡ/` `/h/` | same series as restrictors allow | [restrictors](/more-occasions#defined-core-full); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} forms are [join-relations](/join-relations#join-relations) |
| `/v/` | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, each with `-x`{data-form=form.pluralMark.plural} | `-x`{data-form=form.pluralMark.plural} is one [shared act](/collectives#verbs-v); parallel `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} forms are [list verbs](/list-verbs#list-verbs) |
| `/th/` | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on two vowels too, in a question) | [stance joins](/verb-and-stance-joins#stance-joins) on stance words (*not because…*) |
| `/x/` | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | between clauses, not after them ([clause joins](/joins#clause-joins)); forms: [Joins on verbs and stances](/verb-and-stance-joins#vp-clause-forms) |

`/w/` has no join of its own. A `/w/` word goes in the [`/w/` slot](/list-structure#respectively) of another letter's join, right before the join word.

For the other rows, check three endings.

- `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} goes on a one-vowel join ([endings on a join](/joins#join-endings)). The one exception is a `/th/` stance join in a question: `thuar` is *What's your overall take?*
- `-x`{data-form=form.pluralMark.plural} goes on a join in two places. After `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on `/z/`, `/d/` or `/b/`, it makes the unnamed member more than one: `zar` is *something* and `zarx` is *some of them*. On a `/v/` join it follows any ending and means one shared act: `zayan varx.` is *we do something together*, and `zayan valx.` is *we do nothing together*.
- `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} turns the join into one fixed unit, and the role letter decides what kind of unit. On a `/z/`, `/d/` or `/b/` join that's a name for the whole list as one package: `dogudal dedudal dal` is *coffee and tea*, and `dogudal dedudal dan` is the name *Coffee-and-Tea*. With nothing before it, `zan` is *null*. On `/v/` it's a verb that performs the operation, a [list verb](/list-verbs#list-verbs), as in `zazozon daledel van.` *Azozon adds an apple.* On `/ɡ/` and `/h/` it's a relation word: `gan` and `han` are [join-relations](/join-relations#join-relations), each followed by one `/b/` word that names the extra thing. `/x/` is the one exception: there `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes a [sequence](/clause-sequence#clause-sequence) on five vowels, `xan`, `xen`, `xun`, `xaen` and `xuon`, as in `zazozon vowurol xan zalazun veruvol.` *Azozon walks, and then Alazun runs.* A `/th/` join takes no `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. On a rank join with nothing before it, `zon` and `zoen` are the fixed twins of `zol` *no favorite* and `zoel` *it's a draw*.

A `/ɡ/` or `/h/` join uses the vowels and endings you know from restrictors, as in `zazozon vowurol herulal hanurul hal.` *Azozon walks only when it rains and at night.*

For word shape, see [phonology](/phonotactics#phonotactics).

### Constraints
<!-- Agent summary: limits on every join = a trait legend (table) + the exceptions no trait predicts (list). Traits: grouping (a join takes every item back to the last fence; a closed fence counts as one item; groups sit on the left; a flat list has one join, after its last item; a list inside a list closes with its own join first; to group on the right, box the group: a scope island for phrases, `zodozel gerulol { gamezem gul } gal vowurol.`, a new sentence for clauses); role-filling `/z/` `/d/` `/b/` `/v/` (one list per role, join required, every item starts with the join's letter, an `/h/` or `/th/` word between items doesn't end the list, `zazozon hadurom zalazun zal vowurol.`) vs stacking `/ɡ/` `/h/` `/th/` (no join needed, a run must be adjacent; a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word stays with the `/ɡ/`, `/h/` or `/th/` word it completes); head side (an item's words go after a noun, before a verb: a modifier for one noun stays on it; an `/h/`, `/d/` or `/b/` word between two joined verbs goes with the later); SHARED (any word that could go with one item, written once after the join); reach and order (word-reach: a join reaches its own list, a `/th/` join its stance run; a binder join to the end of the sentence, the earlier covering the later). Exceptions: the clause join goes between its clauses; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on one vowel only, except a stance join in a question (`thuar`); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on `/x/` = sequence (`xan`); plain `zem` = optional and standalone `zuem` = anything offered; the SHARED exceptions (scale `/h/` after rank joins only, `/ɡ/` + `/b/` only for legal ownership, nothing after an adjective row); `wubam` only on an `a`{data-form=parser.JOIN_SERIES.and} join (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}), `wohevem` only on `zoem` or a hooked join on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}; no single-item clause join; the `e`{data-form=parser.JOIN_SERIES.or-exactly-one} clause joins (`xel`, `xem`, `xer`, `xen`) and `xaen` never start a sentence; standalone idioms `zael` all set, `zaol` any order, `zun` No, `zan` null; one scope island per clause, none nested. Other tools: verbs with their own words → `/v/` join; whole clauses → `/x/`; changing one item (*including*, *rather*, *instead*, *except*) → a hook between two phrases (`zuvayal ul zazozon`); several manner words under `/h/` `/w/` → no join, one after the other (`hadurom halozum`). No role letter (`al`, `am`) = a hook. *Because* / *if* = `/th/` + `blarl`. -->

These limits apply to every join. Most of them follow from a few traits of the join's letter, and each trait is taught on the page its row links to. The table gathers them, and the list after it names what no trait predicts.

| Trait | What follows from it |
|-------|----------------------|
| [Grouping](/joins#right-close) | A join takes every item back to the last fence: the start of its list, or an earlier join of its role. A fence already closed counts as one item, so a group sits on the left. A flat list has one join, after its last item, and a list inside a list closes with its own join first ([fence nesting](/list-structure#fence-nesting)). To group on the right, put the group in a [scope island](/scope-islands#scope-islands) (phrases) or in a new sentence (clauses). |
| [Role-filling](/joins#right-close) (`/z/` `/d/` `/b/` `/v/`) | One list per role in a clause, so the join is required and every item starts with the join's letter. An `/h/` or `/th/` word between two items doesn't end the list. |
| [Stacking](/joins#right-close) (`/ɡ/` `/h/` `/th/`) | A row needs no join, and any other word between two of its words ends it. A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word isn't an item: it stays with the `/ɡ/`, `/h/` or `/th/` word it completes. |
| Head side ([nouns](/joins#right-close), [verbs](/verb-and-stance-joins#vp-clause-forms)) | An item's own words go after a noun and before a verb. A modifier for one noun stays on that noun, and an `/h/`, `/d/` or `/b/` word between two joined verbs goes with the later verb. |
| [SHARED](/list-structure#a-word-for-the-whole-list) | Any word that could go with one item is written once, after the join, for every item. |
| [Reach](/word-reach#reach-sizes) and [order](/word-reach#earlier-covers-later) | A join reaches its own list, and a `/th/` join the stance words right before it ([stance joins](/verb-and-stance-joins#stance-join-reach)). A binder join such as `zual` reaches to the end of its sentence, and the earlier covers the later. |

By the role-filling row, `zazozon hadurom zalazun zal vowurol.` is one list of two, *Azozon and Alazun walk hastily*: the `/h/` word between the two names doesn't end the list. In `zodozel gerulol { gamezem gul } gal vowurol.`, *a dog that is red and not small walks*, the scope island, in braces, holds *not small*, so `gul` applies only to *small*.

These limits don't follow from any trait, so learn them as they are:

1. The clause join goes between its clauses, not after them ([clause joins](/joins#clause-joins)).
2. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} goes on a one-vowel join only. The one exception is a `/th/` stance join in a question: `thuar` is *What's your overall take?* ([table above](#allowed-joins-by-pos)).
3. `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on an `/x/` join is a sequence, as in `xan` *and then* ([sequence](/clause-sequence#clause-sequence)).
4. Two `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} words don't mean *(and possibly more)* ([endings on a join](/joins#join-endings)): plain `zem` is *optional*, the pick you may decline ([choice](/joins#choice-e)), and standalone `zuem` is *anything offered* ([set joins with one item or none](/set-joins#set-joins-with-one-item-or-none)).
5. After nouns, an `/h/` is SHARED only as the scale of a rank join, the tie or `ao`{data-form=parser.JOIN_SERIES.in-order}; a `/ɡ/` with a `/b/` is SHARED only for legal ownership; and nothing is SHARED after a row of adjectives ([a word for the whole list](/list-structure#a-word-for-the-whole-list)).
6. `wubam` goes only on an `a`{data-form=parser.JOIN_SERIES.and} join on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, and `wohevem` only on the tie `zoem` or a hooked join on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ([the `/w/` slot](/list-structure#respectively)).
7. A clause join never sits on one clause alone inside a sentence ([clause joins](/joins#clause-joins)).
8. The `e`{data-form=parser.JOIN_SERIES.or-exactly-one} clause joins (`xel`, `xem`, `xer`, `xen`) and `xaen` never start a sentence ([continue](/sentence-linkers#continue-x)).
9. Some standalone joins are fixed phrases: `zael` *all set*, `zaol` *any order*, `zun` *No*, `zan` *null* ([set joins](/set-joins#set-joins-with-one-item-or-none), [rank](/rank-joins#rank-single-standalone)).
10. A clause has at most one scope island, and islands do not nest ([scope islands](/scope-islands#scope-islands)).

For some jobs a phrase join is the wrong word. To join verbs that each have their own words, use a `/v/` join, where an item is a verb with its words: `zazozon vowurol dahelan vayebel val.` is *Azozon walks and sees Ahelan.* Whole clauses take an `/x/` join between them.

To change one item where it stands, as English does with *including*, *rather*, *instead* or *except*, put a hook between two phrases: `zuvayal ul zazozon` is *the family except Azozon*. Several manner words under `/h/` or `/w/` take no join. Write them one after the other, as in `hadurom halozum` (*hastily and quietly*).

**Compare with:** a word with no role letter (`al` / `am` / …) is a [hook](/hooks). Under `/h/` and `/w/`, the listed words and their [restrictor](/restrictors) are one unit, not an *and*-list. *Because* and *if* use `/th/` plus `/b/` [`blarl`](/dependents#hinges).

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
<!-- Agent summary: any join can close a list of one item, or of none (owner: joins#standalone-phrase); the whole arity grid, generated from the arity rows: every join word with one item and with none, *(idiom)* on `zan`, `zael`, `zaol`, standalone `zun`. Same sense at any count: a join on `u`{data-form=parser.JOIN_SERIES.not} alone (`…ul` / `…um` / `…un`) denies (standalone *no*, one item *not X*, several *none of*); an `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} join = an unnamed member. Standalone (no items): `…oen` it's a draw, `…on` no favorite, `…an` null / void, `…ual` everything, `…uel` anything. Near forms: `zeyel` a person / `zeyel zar` some person, unknown who; `zer` any is fine / `zor` pick by ranking; `zar` some one among / `zur` some one other than / `zual` everything but; `zol` A matters more than B / `zaol` A, then B. `zedudal zogudal zowulal zer` = any of tea, coffee, or water. *Except* = hook `ul` / `um`; `zur` with a role letter = unspecified *something else*. Rare mix → nest (`zedudal zogudal zel zem` = either tea or coffee, not both (optional)). -->

Any join can close a list of one item, or of none ([how many items](/joins#standalone-phrase)). The grid gives each join word's reading with one item and with none, as the set and rank pages give them. A reading marked *(idiom)* is one of the four standalone fixed phrases in [the limits above](#constraints).

<!-- generated: join-arity layout=grid -->
| Ageben | One item | No items |
|--------|----------|----------|
| `zal` | *just X* / *only X* | *nothing* / *nobody* |
| `zam` | *X, for one* / *X (and possibly more)* | *nothing, as far as I know* |
| `zel` | *the only option is X* | *no options* / *we're stuck* |
| `zem` | *X (optional)* | *no pick, as far as I know* |
| `zual` | *everything but X* | *everything* / *everyone* |
| `zuam` | *everything but X (and possibly more)* | *everything, as far as I know* |
| `zuel` | *anything but X* | *anything (goes)* |
| `zuem` | *anything but X (and possibly more)* | *anything offered* |
| `zael` | *X is enough* / *X'll do* | *all set* / *nothing more needed* (idiom) |
| `zaem` | *at least X* / *X would work* | *nothing needed, as far as I know* |
| `zar` | *some (unknown) X* | *something* / *someone* |
| `zer` | *any X* | *anything* / *anyone* |
| `zul` | *not X* | *no* |
| `zum` | *not X (and possibly more)* | *no, as far as I know* |
| `zun` | *not X* (fixed / conventional) | *No* (fixed phrase) (idiom) |
| `zur` | *something other than X* | *something else* / *someone else* |
| `zan` | — | *null* / *void* (with items, `-n` instead names the bundle) (idiom) |
| `zuan` | — | *everyone* / *everything* (fixed phrase); + SHARED kind → the kind itself |
| `zol` | *only X matters* / *X, period*; + SHARED scale → superlative ([comparatives](/comparatives)) | *no favorite* / *nobody's first*; + SHARED scale → *there is no biggest* |
| `zom` | *X first* / *mainly X*; + SHARED scale → open superlative | *no favorite, as far as I know*; + SHARED scale → *no biggest comes to mind* |
| `zoel` | *X tied for* / equal priority to X | *it's a draw* / *tie* |
| `zoem` | *X about tied for* / soft equal priority | *probably a tie* / *looks even* |
| `zoen` | *X tied for* (a fixed, conventional draw label) | *it's a draw* (fixed phrase) |
| `zaom` | *maybe start with X* | *not sure where to start* |
| `zaol` | *start with X* / *from X on* | *in no particular order* / *any order* (idiom) |
| `zuol` | *X last*; + SHARED scale → least | *no least-favorite* / *nobody's last*; + SHARED scale → *there is no smallest* |
| `zuom` | *mainly leave X for last* | *no objection* (not naming a veto) |
| `zon` | *X first* (fixed phrase) / *X, as usual* | *no favorite* (fixed phrase) |
| `zor` | *preferably some X* / *X as a priority* | *whatever's most important* |
<!-- /generated -->

Two kinds of join keep one sense with any number of items. A join on `u`{data-form=parser.JOIN_SERIES.not} alone denies: standalone it's *no*, with one item *not X*, and with several *none of*. An `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} join stands for a member you aren't naming ([unspecified `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/joins#unspecified-member-r-phrase)), however many items come before it.

The table below puts near forms side by side, so you can check which one you mean.

| Ageben | Use | English |
|--------|-----|---------|
| `zeyel` vs `zeyel zar` | content `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} vs join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | *a person* vs *some person, unknown who* |
| `A B C zer` vs `… zor` | menu vs rank unspecified | any of them is fine vs pick by ranking |
| `A B zar` / `zur` / `zual` | among / leftover / invert | some one among; some one other than; *everything but* |
| `A B zol` vs `A B zaol` | rank vs [route](/rank-joins#route-ao) | A matters more than B vs A, then B |

Here is the menu join `zer` from the second row with three items:

> `zedudal zogudal zowulal zer`
>
> [z-tea | z-coffee | z-water | z-anything]
>
> "any of tea, coffee, or water" (any one is fine)

**For *except*, use:** the hook `ul` or `um` ([hooks](/hooks)). `zur`, with a role letter, is the unspecified *something else*. Nest when you need a rare mix: `zedudal zogudal zel zem` is *either tea or coffee, not both (optional)*.
