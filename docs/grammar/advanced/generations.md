---
band: advanced
checkpoint:
  path: 109
  status: exists
  setting: a family reunion
  introduces: >-
    Ordinal generations: digitful exponent **`eK`** / **`e-K`** on **`#`** / **`#-`**; kin cohorts (parents, siblings,
    children) with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} anchor; nested anchor for a side branch
  notes: Recycle end-relative **`#-`** from `stacked-markers.md`
movedFrom:
  - from: /generations.html#ordinal-generation
    to: generation-counting
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #generations: 1 grammar row cite (src/grammar/)
- #generation-counting: 18 grammar row cites (src/grammar/)
- #kin-generations: 17 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- generations.md
-->

# Generations {#generations}

You can name one member of a generation, such as a grandchild or a sub-sub-point, with one number word: a rank number plus an exponent that says how many generations away it is from the one in focus. The same forms name close kin (parents, siblings, children) but never side branches such as aunts or cousins, which you reach in steps through close kin.

### Counting inside one level of a family or outline {#generation-counting}
<!-- Agent summary: an exponent with digits on a rank number (`#` / `ro`{data-form=form.numberMarker.rank} from the start, `#-` / `ruo`{data-form=form.numberMarker.rankFromEnd} from the end) = a generation, not a power of ten (`g+3e2` = 300; `g#3e2` = 3rd of generation +2): how many generations from the person, version, or outline point in focus. `eK` = K steps deeper (descendants, nested deeper); `e-K` = K steps up (ancestors, enclosing layer). Mantissa = which member of that generation's cohort, counted from the start or the end among that cohort only; no mantissa = the cohort as a whole (before a digitless exponent the mantissa picks the kind of value instead: special-values.md#infinity-zero-and-hyperbole). Spoken like any exponent: `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} + exponent digits, then `ya`{data-form=form.numberWord.exponentEnd} + mantissa (`g#3e2` = `growadoyagel`, `g#3e-2` = `growudoyagel`, `g#-1e2` = `gruowadoyabal`); no mantissa → no `ya`{data-form=form.numberWord.exponentEnd} (`growadol`, `growubal`). Exponent omitted = the focus's own generation (`grogel` 3rd peer, `gruogel` 3rd from the end); `e0` names the current generation outright, usually redundant (`g#3e0`), needed in two uses: with no mantissa (`g#e0` = `growamol`, the current generation as a whole; bare `grol` = only *some rank*) and in a kin term, where the exponent names the relation (`e-1` a parent, `e0` a sibling, `e1` a child: `g#1e0 blazozon` = the eldest in Azozon's generation; plain `grobal blazozon` is not). `zeyel g#3e2 vowurol.` / `zeyel g#3e-2 vowurol.` `/x/`: levels of an outline (`x#3e2` 3rd sub-sub-point under the current point; `xrowamol` the point or points on the current level, the current point among them). `/h/`, `/v/`, `/y/` the same when the series comes in levels; plain count of occasions → `h#N`. Comma vs exponent on a rank: a comma = an absolute address, a place within a place (`g#2,3` seat 2 in row 3; digitless-exponents.md#nested-rank); an exponent = steps from the point in focus. -->

English counts inside one level of a family or an outline: *the third grandchild*, *the 3rd sub-point*. In Ageben you say that with one rank number, counted from the start (`#` / `ro`{data-form=form.numberMarker.rank}) or from the end (`#-` / `ruo`{data-form=form.numberMarker.rankFromEnd}), and you give it an exponent with digits. On a rank number the exponent is not a power of ten. It says how many generations away the level is from the person, version, or outline point in focus, so the one number word says both which level you mean and which member of it.

Compare an amount with a rank. On an amount, `e2` multiplies by a hundred, so `g+3e2` is 300. On a rank, `g#3e2` is the third member of the generation two steps deeper.

The exponent's sign gives the direction. `eK` names the generation K steps deeper: descendants in a family, or points nested deeper in an outline. `e-K` names the generation K steps up: ancestors, or the enclosing layer. The ordinary digits (the mantissa) then say which member, and the marker still counts from the start or from the end, but only among the members of that generation (its **cohort**). In this pair, watch the sign of the exponent:

> `zeyel g#3e2 vowurol.`
>
> 🔊 `zeyel growadoyagel vowurol.`
>
> [z-person | g-#3e2] | v-walk
>
> "The third person in the generation two steps down walks."

> `zeyel g#3e-2 vowurol.`
>
> 🔊 `zeyel growudoyagel vowurol.`
>
> [z-person | g-#3e-2] | v-walk
>
> "The third person in the generation two steps up walks."

In a family, the first is the 3rd in the grandchild cohort of the person in focus, and the second is the 3rd in the grandparent cohort. You say the exponent the way you say [any exponent](/digitless-exponents#exponents), before the mantissa: `wa`{data-form=form.numberWord.exponentUp} for a positive one or `wu`{data-form=form.numberWord.exponentDown} for a negative one, then the exponent's digits, then `ya`{data-form=form.numberWord.exponentEnd}, then the mantissa. That makes `growadoyagel` `g`{data-form=form.roleLetter.adjective} + `ro`{data-form=form.numberMarker.rank} + `wa`{data-form=form.numberWord.exponentUp} `do`{data-form=form.digit.two} + `ya`{data-form=form.numberWord.exponentEnd} + `ge`{data-form=form.digit.three} + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}.

Each piece of the number word has its own job:

| Piece | Job |
|-------|-----|
| Marker `#` / `#-` | Counts from the start / from the end within that generation’s cohort |
| Exponent with digits, `eK` / `e-K` | Names generation +K (descendants / nested deeper) or −K (ancestors / enclosing layer) |
| Mantissa | Says which member of that cohort (no mantissa: the generation as a whole). Before an [empty exponent](/special-values#infinity-zero-and-hyperbole) the mantissa does another job: it picks the kind of value |
| No exponent | Means the same generation as the focus (`g#3` = 3rd peer) |
| `e0` written out | Names the current generation (generation 0) outright; usually redundant, because no exponent already means current; needed with no mantissa and in kin terms |

The next table puts the pieces together, with the focus's own generation in its first four rows and the other generations after them.

<!-- cheat-sheet: numbers -->
| Form | Reading |
|------|---------|
| **`g#3`** | 3rd of the focus’s own generation (from the start) |
| **`g#-3`** | 3rd of the focus’s own generation (from the end) |
| **`g#3e0`** | 3rd of the current generation, with the exponent written out (generation 0) |
| **`g#e0`** | current generation's cohort as a whole (member unspecified) |
| **`g#3e2`** | 3rd from the start in generation +2 (e.g. 3rd in the grandchild cohort) |
| **`g#3e-2`** | 3rd from the start in generation −2 (e.g. 3rd in the grandparent cohort) |
| **`g#-1e2`** | last of generation +2 (counted from the end within that cohort) |
| **`g#e2`** | generation +2 cohort as a whole (member unspecified) |
| **`g#e-1`** | generation −1 / parent layer (member unspecified) |
| **`g#1e-1`** | 1st of generation −1 (often *the parent* when the cohort is treated as having one member) |

The table shows every form in shorthand, which is easy to scan. In a sentence, a rank is [spelled out](/number-markers#writing-style) when it has one digit or none, exponent digits included, so the paragraphs below spell those forms the way you say them.

Leave the exponent off for the focus's own generation: `grogel` is the 3rd peer, and `gruogel` the 3rd peer from the end. Writing `e0` says *current generation* outright. On `g#3e0` (said `growamoyagel`) that's usually redundant, because leaving the exponent off already means the current generation.

Two uses need a written `e0`. With no mantissa, the exponent is the only thing the number states: `growamol` is the current generation, and bare `grol` is only *some rank*. In a kin term (the next section), the exponent names the relation (`e-1` a parent, `e0` a sibling, `e1` a child), so the sibling forms keep it: `g#1e0 blazozon` is *the eldest in Azozon's generation*, and plain `grobal blazozon` is not.

Leave the mantissa off to name a whole cohort, with no member picked. `growamol` (`g#e0`) is the current generation, `growadol` (`g#e2`) the generation two steps down, and `growubal` (`g#e-1`) the layer one step up. With no mantissa there's no `ya`{data-form=form.numberWord.exponentEnd} either.

`g#-1e2` (said `gruowadoyabal`) counts from the end, so it's the last member of the generation two steps down. `g#1e-1` (said `growubayabal`) is the 1st of the generation one step up, which is often *the parent* when that cohort is treated as having one member.

On `/x/`, generations are levels of an outline: `x#3e2` is the *3rd sub-sub-point under the current point*, and `xrowamol` is *the point or points on the current level, the current point among them*. On `/h/`, `/v/`, and `/y/`, generations work the same way when the series comes in levels (*for the 3rd time at level +2*, *place 3rd at level +2*, …). For a plain count of occasions, use `h#N`.

A comma in a rank does a different job. `g#2,3` is [a place within a place](/digitless-exponents#nested-rank), seat 2 in row 3, and it names that seat wherever the focus is. An exponent counts steps from the point in focus instead: `x#3e2` is two levels below the current point, and `xrowamol` is the current level itself.

### Kin {#kin-generations}
<!-- Agent summary: generation numbers name close kin only, never a side branch (aunts, cousins, nieces): a cohort holds only the members attached at the same point of the family tree. `growubal` (`e-1`) the layer directly above the focus = parents, not aunts / uncles; `growamol` (`e0`) the others under the same parent = siblings, not cousins; as a relative of someone it never names that person; `growabal` (`e1`) / `growadol` (`e2`) the focus's own children / grandchildren, not nieces / nephews. Whose family → that person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the number: `zalazun growamol blazozon vowurol.`; `zeyelx growubal blalazun vehohel.` parents / `zeyelx growabal blalazun vehohel.` children. No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a joined subject → each member is a sibling of the others: `zazozon zalazun zal growamol.` Mantissa = birth order over everyone in that generation, the focus counted too: `g#1e0` the eldest of that generation (`zalazun g#1e0 blazozon vowurol.` = Alazun, the eldest in Azozon's generation), `g#-1e0` the youngest, `g#2e1` second child; Azozon the firstborn → Azozon's siblings start at `g#2e0`. A side branch → steps through close kin, from the person to a close relative, then on from that relative to the one meant: aunt or uncle = two steps, a sibling of a parent (`zalazun growamol bleyel g#1e-1 blazozon vowurol.`); friends, bosses and other non-kin relations → not these forms, since they are not generations. Cue: the number says how far up or down the tree; `/b/` says from whom. -->

In a family, the generation forms name close relatives, and never side branches such as aunts, cousins, or nieces. That's because generations branch the way a family tree does, and a cohort holds only the members attached at the same point of the tree:

- **`growubal`** (exponent `e-1`) is the layer directly above the focus: the parents.
- **`growamol`** (`e0`) is the others under the same parent: the siblings. As a relative of someone it never names that person, since nobody is their own sibling.
- **`growabal`** (`e1`) and **`growadol`** (`e2`) are the focus's own children and grandchildren.

An aunt or uncle isn't in `growubal`, a cousin isn't in `growamol`, and a niece or nephew isn't in `growabal`.

To say whose family it is, put that person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the number. (cue: the number says how far up or down the tree; `/b/` says from whom)

> `zalazun growamol blazozon vowurol.`
>
> [z-Alazun | [g-#-e0 | bl-Azozon]] | v-walk
>
> "Alazun, Azozon's sibling, walks."

The next two sentences name different generations of one family. Watch the syllable after `ro`{data-form=form.numberMarker.rank}: `wu`{data-form=form.numberWord.exponentDown} starts a negative [exponent](/digitless-exponents#exponents), one step up, and `wa`{data-form=form.numberWord.exponentUp} a positive one, one step down.

> `zeyelx growubal blalazun vehohel.`
>
> [z-person-x | [g-#-e-1 | bl-Alazun]] | v-sit
>
> "Alazun's parents sit."

> `zeyelx growabal blalazun vehohel.`
>
> [z-person-x | [g-#-e1 | bl-Alazun]] | v-sit
>
> "Alazun's children sit."

With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a joined subject, each member is a sibling of the others.

> `zazozon zalazun zal growamol.`
>
> [z-Azozon | z-Alazun | z-and | g-#-e0]
>
> "Azozon and Alazun are siblings."

Add a mantissa and you pick one member of the cohort by birth order. `g#1e0` is the eldest of that generation and `g#-1e0` (said `gruowamoyabal`) the youngest, and with `e1` you count the focus's children the same way. The count takes in everyone in that generation, the focus too: if Azozon is the firstborn, Azozon's siblings start at `g#2e0`.

> `zalazun g#1e0 blazozon vowurol.`
>
> 🔊 `zalazun growamoyabal blazozon vowurol.`
>
> [z-Alazun | [g-#1e0 | bl-Azozon]] | v-walk
>
> "Alazun, the eldest in Azozon's generation, walks."

> `zohoyol g#2e1 blazozon vowurol.`
>
> 🔊 `zohoyol growabayadol blazozon vowurol.`
>
> [z-child | [g-#2e1 | bl-Azozon]] | v-walk
>
> "Azozon's second child walks."

For a side branch, go in steps: first from the person to a close relative, then on from that relative to the one you mean. *Aunt or uncle* takes two steps: a sibling of a parent. Each step is a number followed by its own `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. In the sentence below, `g#1e-1 blazozon` is the first of Azozon's parents, and `bleyel` puts that person right after `growamol` as the one whose sibling Alazun is.

> `zalazun growamol bleyel g#1e-1 blazozon vowurol.`
>
> 🔊 `zalazun growamol bleyel growubayabal blazozon vowurol.`
>
> [z-Alazun | [g-#-e0 | [bl-person | [g-#1e-1 | bl-Azozon]]]] | v-walk
>
> "Alazun, Azozon's aunt or uncle, walks." (a sibling of the first of Azozon's parents)

**Compare with:** friends, bosses, and other non-kin relations are not generations, so these forms do not name them.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a family reunion

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *child* | `ohoyol` | 🧒 |
| *parent* | `abayal` | 🧑‍🧒 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *eat* | `vozedal` |
| *person* | `eyel` |
| *see* | `vayebel` |
| *sit* | `vehohel` |
| *walk* | `vowurol` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Alazun, the youngest in Azozon's generation, eats.*

::: details Show answer
`zalazun g#-1e0 blazozon vozedal.`

🔊 `zalazun gruowamoyabal blazozon vozedal.`

[z-Alazun | [g-#-1e0 | bl-Azozon]] | v-eat
:::

**2.** *Alazun's third child sits.*

::: details Show answer
`zohoyol g#3e1 blalazun vehohel.`

🔊 `zohoyol growabayagel blalazun vehohel.`

[z-child | [g-#3e1 | bl-Alazun]] | v-sit
:::

**3.** *Alazun sees Ahelan's parents.*

::: details Show answer
`zalazun dabayalx growubal blahelan vayebel.`

z-Alazun | [d-parent-x | [g-#-e-1 | bl-Ahelan]] | v-see
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zazozon g#1e0 blalazun vehohel.`

::: details Show answer
🔊 `zazozon growamoyabal blalazun vehohel.`

[z-Azozon | [g-#1e0 | bl-Alazun]] | v-sit

*Azozon, the eldest in Alazun's generation, sits.*
:::

**2.** `zohoyolx growadol blazozon vozedal.`

::: details Show answer
[z-child-x | [g-#-e2 | bl-Azozon]] | v-eat

*Azozon's grandchildren eat.*
:::

**3.** `zeyel growamol bleyel g#1e-1 blahelan vehohel.`

::: details Show answer
🔊 `zeyel growamol bleyel growubayabal blahelan vehohel.`

[z-person | [g-#-e0 | [bl-person | [g-#1e-1 | bl-Ahelan]]]] | v-sit

*Ahelan's aunt or uncle sits.* (a sibling of Ahelan's first parent)
:::

#### Pick one {#advanced-pick-one}

**1.** *Azozon's parents walk.* `zabayalx growubal blazozon vowurol.` or `zabayalx growabal blazozon vowurol.`

::: details Show answer
`zabayalx growubal blazozon vowurol.`

[z-parent-x | [g-#-e-1 | bl-Azozon]] | v-walk

**`e-1`** is one generation up (parents); **`e1`** would be one down, Azozon's children.
:::

#### What changes {#advanced-what-changes}

**1.** `zalazun g#1e0 blazozon vowurol.` / `zalazun g#-1e0 blazozon vowurol.`

::: details Show answer
[z-Alazun | [g-#1e0 | bl-Azozon]] | v-walk

🔊 `zalazun growamoyabal blazozon vowurol.`

[z-Alazun | [g-#-1e0 | bl-Azozon]] | v-walk

🔊 `zalazun gruowamoyabal blazozon vowurol.`

The first makes Alazun the eldest in Azozon's generation; the second, the youngest.
:::
