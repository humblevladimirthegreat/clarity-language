---
band: intermediate
checkpoint:
  path: 53
  status: exists
  setting: a nightclub
  introduces: >-
    Result **`hahom blarl`** (vs **`thovam blarl`** *so that*); time hinges on a noun (`/ɡ/` **`gerom`** / **`gabam`**
    / **`galam`** / **`garum`** / **`guvahum`** + `/b/`)
  notes: >-
    Split off `sentence-linkers.md`: pick a new setting. Recycle `/x/` linkers from `sentence-linkers.md` and Beginner
    hinges from `dependents.md`
movedFrom:
  - from: /sentence-linkers.html#result-hinge
    to: result-hinge
  - from: /sentence-linkers.html#time-hinge-on-noun
    to: time-hinge-on-noun
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #result-hinge: 1 overlay row, 10 grammar row cites (src/grammar/)
- #time-hinge-on-noun: 7 overlay rows, 14 grammar row cites (src/grammar/)
- #intermediate-fix-it: 1 grammar row cite (src/grammar/)
- #intermediate-what-changes: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- more-hinges.md
-->

# Hinges on a degree or a noun {#hinges-on-a-degree-or-a-noun}

In Beginner a hinge word tied a dependent clause to the whole main sentence. This page adds two more uses. The first section teaches *so … that*, a hinge that ties a result to how much of a quality there is (*so tired that they sleep*). The second attaches a hinge to a single noun: it shows how to place one thing in time (*the walk after the thunderstorm*) rather than the whole event, and how to put *despite* and *so that* on a noun the same way.

### Result (*so … that*) {#result-hinge}
<!-- Agent summary: *so … that* (a result tied to how much of a quality there is, in one sentence) = hinge `hahom` + stand-in `blarl`, same pair shape as *because*, last because the result follows (dependents.md#dependent-clauses); the main sentence says how much (`welazem` on an adjective or an adverb) and the result is the sentence after `blarl`: `zazozon welazem hadurom vowurol hahom blarl zalazun veruvol.` = Azozon walks so hastily that Alazun runs. The result really happened. No degree word needed: without one `hahom` = a plain result in the same sentence (`zazozon vowurol hahom blarl zalazun veruvol.` = Azozon walks, so that Alazun runs; the running is claimed). A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun in place of `blarl` names the result as one event (`zazozon welazem gadamul hahom blezuvel.` = so tired that sleep follows). `hahom` result = part of one claim, so a front stance word covers it (`thevemem … hahom blarl …` doubts the link); after `xahom` the result is its own claim and the stance stays on the first sentence. Near misses: `thovam` *so that* = only your aim, outcome not claimed (`zazozon welazem hadurom vowurol thovam blarl zalazun veruvol.`); `xahom` *therefore* = same root, a linker that starts a new sentence after a finished one (`zazozon welazem hadurom vowurol. xahom zalazun veruvol.`). Other hinges from Beginner: `thezem` although, `herom` while, `thezem blalazun` = despite Alazun. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #result-hinge | rows 74bd653bc598 | prose cab8c92ba175 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/dependents/hinges.ts)
form hahom = so-result | job soResult | set overlay.clauseHinge
row overlay.soResult.adverb | word | allowed
  slot: h root soResult {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:adverb
  solve: fn soResult
  also cites: more-hinges.md#result-hinge, more-hinges.md#result-hinge, more-hinges.md#result-hinge, more-hinges.md#result-hinge, more-hinges.md#result-hinge
  accept: zazozon welazem gadamul hahom blarl zazozor vezuvel.
  teach: zazozon welazem gadamul hahom blarl zazozor vezuvel. ; zazozon welazem hadurom vowurol hahom blarl zalazun veruvol. ; zazozon vowurol hahom blarl zalazun veruvol. ; zazozon welazem gadamul hahom blezuvel.
-->

English *so … that* ties a result to how much of something there is (*so tired that they sleep*), all in one sentence. In Ageben the main sentence says how much, and in the examples here it does that with the degree word `welazem` *very*. Then come the hinge **`hahom`** and the stand-in `blarl`, a pair like *because* and its `blarl`. The result is the sentence after `blarl`, so the pair goes last, as [any stand-in](/dependents#dependent-clauses) does. (cue: same root as `ahol` *east*: east is the way things move on, and the result is what the first event led to)

> `zazozon welazem gadamul hahom blarl zazozor vezuvel.`
>
> z-Azozon | [w-very | g-tired] | [h-so-result | bl-that-clause] | z-←Azozon | v-sleep
>
> "Azozon is so tired that they sleep."

> `zazozon welazem hadurom vowurol hahom blarl zalazun veruvol.`
>
> z-Azozon | [w-very | h-haste] | v-walk | [h-so-result | bl-that-clause] | z-Alazun | v-run
>
> "Azozon walks so hastily that Alazun runs."

In the first example `welazem` is on an adjective, and in the second it's on an adverb.

The degree word isn't required. Without one, `hahom` is a plain result in the same sentence: the first event led to the second, and the degree word, when you add it, says only that it did so by being *so much*.

> `zazozon vowurol hahom blarl zalazun veruvol.`
>
> z-Azozon | v-walk | [h-so-result | bl-that-clause] | z-Alazun | v-run
>
> "Azozon walks, so that Alazun runs." (the running is claimed)

A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun in place of `blarl` names the result as one event, with no second clause, the way `thezem blalazun` names the obstacle:

> `zazozon welazem gadamul hahom blezuvel.`
>
> z-Azozon | [w-very | g-tired] | [h-so-result | bl-sleep]
>
> "Azozon is so tired that sleep follows."

With `hahom`, the result really happened: in the second example, Alazun runs. English *so that* looks similar and is a different hinge, `thovam`, which names only your aim. Here is the second example again with `thovam`:

> `zazozon welazem hadurom vowurol thovam blarl zalazun veruvol.`
>
> z-Azozon | [w-very | h-haste] | v-walk | [th-so-that | bl-that-clause] | z-Alazun | v-run
>
> "Azozon walks very hastily, and my aim is for Alazun to run."

This sentence doesn't claim that Alazun runs.

`hahom` has the same root as the linker `xahom` *therefore*. `xahom` starts a new sentence after a finished one, so with it the same two events take two sentences:

> `zazozon welazem hadurom vowurol. xahom zalazun veruvol.`
>
> z-Azozon | [w-very | h-haste] | v-walk . x-therefore | z-Alazun | v-run
>
> "Azozon walks very hastily. Therefore Alazun runs."

The two differ in more than length. With `hahom` the result is part of one claim, so a stance word at the front covers it too: `thevemem zazozon welazem hadurom vowurol hahom blarl zalazun veruvol.` doubts that the walking led to the running. After `xahom` the result is a claim of its own, and the stance stays on the first sentence.

**Compare with:** other words that tie two clauses together. The first three rows are hinges from Beginner, and the last row is three sentence linkers:

| English | Ageben | How it attaches |
|---------|--------|-----------------|
| *although* / *while* | `thezem blarl`, `herom blarl` | A dependent after `blarl` (see [dependent clauses](/dependents#dependent-clauses)) |
| *despite Alazun* | `thezem blalazun` | The same hinge with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun |
| *so that Alazun sits* | `thovam blarl` | Names only your aim |
| *however* / *meanwhile* / *therefore* | `xezem` / `xugorom` / `xahom` | Discourse words that connect a finished sentence to the next one |

### Time hinges on a noun {#time-hinge-on-noun}
<!-- Agent summary: a time hinge with `g`{data-form=form.roleLetter.adjective} in place of `h`{data-form=form.roleLetter.adverb}, right after a noun, + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} event or period = places that one thing in time (says which thing), not the main event: `gerom` during, `gabam` before, `galam` after, `garum` until (lasts up to the endpoint), `guvahum` by (done at the endpoint or sooner). `zalazun dowurol galam blozulul vayebel.` = sees the walk after the thunderstorm (which walk) ≠ `zalazun dowurol halam blozulul vayebel.` = after the thunderstorm, sees the walk (when). Same shape with `g`{data-form=form.roleLetter.adjective} in place of `th`{data-form=form.roleLetter.stance}: `gezem` despite (obstacle in the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word), `govam` for (goal in the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word; `zalazun dowurol govam bluvodal vayebel.` = sees the walk for fruit; the thing's own purpose, held by no one's mind, vs `thovam` = your aim); both describe the noun, and an obstacle to the main event stays `thezem`. `gabam` has the root of `abal` backpack; `zabal` still = a backpack. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #time-hinge-on-noun | rows 32548625c1cd | prose 7002b4289685 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/dependents/hinges.ts)
form gezem = although | job although | set overlay.clauseHinge
form govam = so-that | job soThat | set overlay.clauseHinge
row overlay.although.adjective | word | allowed
  slot: g root although {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach noun | key overlay:clause_hinge:adjective
  also cites: more-hinges.md#time-hinge-on-noun, more-hinges.md#time-hinge-on-noun
  accept: zalazun dowurol gezem blozulul vayebel.
  teach: zalazun dowurol gezem blozulul vayebel.
row overlay.soThat.adjective | word | allowed
  slot: g root soThat {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach noun | key overlay:clause_hinge:adjective
  also cites: more-hinges.md#time-hinge-on-noun
  accept: zalazun dowurol govam bluvodal vayebel.
  teach: zalazun dowurol govam bluvodal vayebel.
-->

English can place one thing in time rather than the whole event (*the walk after the thunderstorm*). To do this, take the [time hinge](/dependents#time-hinges) you'd use for the whole event, give it `g`{data-form=form.roleLetter.adjective} as its first letter in place of `h`{data-form=form.roleLetter.adverb}, and put it right after the noun for that thing. `g`{data-form=form.roleLetter.adjective} is the letter adjectives start with, and like an adjective the hinge now describes the noun right before it: the time phrase says which thing you mean, not when the main event happens. The event or period still goes in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the hinge, as with the `/h/` hinge.

<!-- table-source: overlay@more-hinges.md#time-hinge-on-noun column=Ageben -->
| English | Ageben |
|---------|--------|
| *during* | **`gerom`** |
| *before* | **`gabam`** |
| *after* | **`galam`** |
| *until* | **`garum`** |
| *by* | **`guvahum`** |

The roots are the ones you learned with `h`{data-form=form.roleLetter.adverb}. *Before*, for example, is `gabam` (cue: same root as `abal` *backpack*: you pack it ahead of time), and as an ordinary noun `zabal` still means *a backpack*.

The next two sentences have the same words, apart from the hinge's first letter. Watch what *after the thunderstorm* describes:

> `zalazun dowurol galam blozulul vayebel.`
>
> z-Alazun | [d-walk | [g-after | bl-storm]] | v-see
>
> "Alazun sees the walk after the thunderstorm." (*after the thunderstorm* says which walk)

> `zalazun dowurol halam blozulul vayebel.`
>
> z-Alazun | d-walk | [h-after | bl-storm] | v-see
>
> "After the thunderstorm, Alazun sees the walk." (*after the thunderstorm* says when Alazun sees it)

The other time hinges work the same way:

| Ageben | English |
|--------|---------|
| `zalazun dowurol gerom blozulul vayebel.` | *Alazun sees the walk during the thunderstorm.* |
| `zalazun dowurol gabam blozulul vayebel.` | *Alazun sees the walk before the thunderstorm.* |
| `zalazun dowurol garum blozulul vayebel.` | *Alazun sees the walk that lasts until the thunderstorm.* |
| `zalazun dowurol guvahum blozulul vayebel.` | *Alazun sees the walk that is done by the time of the thunderstorm.* |

`garum` and `guvahum` keep their Beginner difference: with `garum` the walk lasts up to the thunderstorm, and with `guvahum` it's done at the thunderstorm or sooner.

Two more Beginner hinges go after a noun the same way, with `g`{data-form=form.roleLetter.adjective} in place of `th`{data-form=form.roleLetter.stance}. `thezem` with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun was [*despite*](/dependents#hinges), and `thovam` named the aim in [*so that*](/dependents#so-that). After a noun, **`gezem`** puts the obstacle in the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, and **`govam`** puts the goal there.

| Ageben | English |
|--------|---------|
| `zalazun dowurol gezem blozulul vayebel.` | *Alazun sees the walk despite the thunderstorm.* |
| `zalazun dowurol govam bluvodal vayebel.` | *Alazun sees the walk for fruit.* (the fruit is what the walk is for) |

Both phrases describe the walk, as the time phrases do: the thunderstorm is an obstacle to the walk. For an obstacle to the seeing itself, use `thezem` as in Beginner.

`govam` names what the walk is for, and no one's mind holds that aim: *the walk for fruit* says what kind of walk it is, much as *the fruit walk* would. That is the difference from `thovam`, which names your own aim. What Alazun wants from the walk is a separate claim about Alazun, not part of this phrase.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a nightclub

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *cocktail* | `agudal` | 🍸 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *dance* | `vudurol` |
| *drink* | `vududal` |
| *very* | `welazem` |
| *slow* | `uzezam` |
| *haste* | `hadurom` |
| *angry* | `onumul` |
| *cry* | `vagamul` |
| *throw* | `vobovol` |
| *sit* | `vehohel` |
| *however* | `xezem` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon drinks the cocktail after the dance.* (*after the dance* says which cocktail)

::: details Show answer
`zazozon dagudal galam bludurol vududal.`

z-Azozon | [d-cocktail | [g-after | bl-dance]] | v-drink
:::

**2.** *Azozon is so slow that Ahelan sits down.*

::: details Show answer
`zazozon welazem guzezam hahom blarl zahelan vehohel.`

z-Azozon | [w-very | g-slow] | [h-so-result | bl-that-clause] | z-Ahelan | v-sit
:::

**3.** *Alazun dances so hastily that Ahelan cries.*

::: details Show answer
`zalazun welazem hadurom vudurol hahom blarl zahelan vagamul.`

z-Alazun | [w-very | h-haste] | v-dance | [h-so-result | bl-that-clause] | z-Ahelan | v-cry
:::

**4.** *Azozon dances, and as a result Alazun drinks a cocktail.*

::: details Show answer
`zazozon vudurol hahom blarl zalazun dagudal vududal.`

z-Azozon | v-dance | [h-so-result | bl-that-clause] | z-Alazun | d-cocktail | v-drink
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan dagudal gabam bludurol vududal vul.`

::: details Show answer
z-Ahelan | [d-cocktail | [g-before | bl-dance]] | [v-drink | v-not]

*Ahelan does not drink the cocktail from before the dance.*
:::

**2.** `zahelan welazem gonumul hahom blarl zahelar dagudal vobovol.`

::: details Show answer
z-Ahelan | [w-very | g-angry] | [h-so-result | bl-that-clause] | z-←Ahelan | d-cocktail | v-throw

*Ahelan is so angry that she throws the cocktail.*
:::

**3.** `zalazun vudurol. xezem zazozon welazem guzezam hahom blarl zazozor vehohel.`

::: details Show answer
z-Alazun | v-dance . x-however | z-Azozon | [w-very | g-slow] | [h-so-result | bl-that-clause] | z-←Azozon | v-sit

*Alazun dances. However, Azozon is so slow that they sit down.*
:::

**4.** `zazozon welazem gonumul hahom blagamul.`

::: details Show answer
z-Azozon | [w-very | g-angry] | [h-so-result | bl-cry]

*Azozon is so angry that crying follows.*
:::

#### Fix it {#intermediate-fix-it}

**1.** *Ahelan dances so hastily that Azozon sits down.* <!-- lint: error -->`zahelan welazem hadurom vudurol thovam blarl zazozon vehohel.`

::: details Show answer
`zahelan welazem hadurom vudurol hahom blarl zazozon vehohel.`

z-Ahelan | [w-very | h-haste] | v-dance | [h-so-result | bl-that-clause] | z-Azozon | v-sit

English *so … that* is not *so that*: **`thovam`** makes the sitting only the speaker's aim, while **`hahom`** says Azozon really sits as a result of the haste.
:::

#### What changes {#intermediate-what-changes}

**1.** `zalazun dagudal galam bludurol vududal.` / `zalazun dagudal halam bludurol vududal.`

::: details Show answer
z-Alazun | [d-cocktail | [g-after | bl-dance]] | v-drink

z-Alazun | d-cocktail | [h-after | bl-dance] | v-drink

With **`galam`**, *after the dance* says which cocktail: Alazun drinks the one from after the dance. With **`halam`**, it says when Alazun drinks.
:::

**2.** `zahelan vudurol hahom blarl zalazun vagamul.` / `zahelan vudurol thovam blarl zalazun vagamul.`

::: details Show answer
z-Ahelan | v-dance | [h-so-result | bl-that-clause] | z-Alazun | v-cry

z-Ahelan | v-dance | [th-so-that | bl-that-clause] | z-Alazun | v-cry

With **`hahom`**, Ahelan dances and Alazun really cries because of it. With **`thovam`**, the crying is only the speaker's aim, and nobody says Alazun cries.
:::
