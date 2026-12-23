---
band: beginner
checkpoint:
  path: 17
  status: exists
  setting: a greenhouse
  introduces: >-
    Two-place hinges: outcome host + `/b/` condition; `/th/` event vs `/ɡ/` noun; *if* **`ohe`** vs *only if*
    **`ebe`** vs *if and only if* **`ewu`**; **`blarl`** conditions; *if* on a command; *if* vs *whether* **`derl`**;
    no cause-arrow word
  notes: >-
    **Needs:** core extra nouns + dependents **`darl`** / **`blarl`**. *Because* / **CAUSE** are Intermediate — do not
    use
movedFrom:
  - from: /causation.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #causation: 1 grammar row cite (src/grammar/)
- #if: 2 overlay rows, 2 interpreter classes, 2 frame keys, 1 pair-table rule, 28 grammar row cites (src/grammar/)
- #only-if: 3 overlay rows, 1 pair-table rule, 20 grammar row cites (src/grammar/)
- #beginner-english-to-ageben: 5 grammar row cites (src/grammar/)
- #beginner-ageben-to-english: 6 grammar row cites (src/grammar/)
- #beginner-fix-it: 4 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- causation.md
-->

# Causation {#causation}

English *if*, *only if*, and *if and only if* each tie a condition to an outcome. Ageben has a hinge word for each, because they answer two different questions: is the condition *enough* for the outcome, and does the outcome *need* it? None of the three claims that the condition is a fact.


### If {#if}
<!-- Agent summary: *if* = hinge root `ohe`: usually outcome first, then the hinge + its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (the condition), kept together; a pair with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun may also come first, same reading (`thohem blerulal zazozon vowurol.`); only `thohem blarl` stays last, its sentence following. Condition is enough for the outcome; not claimed true; no claim how it leads there; other routes stay open. Hinge letter follows the outcome: `/th/` `thohem` after a verb (`zazozon vowurol thohem blerulal.`); `/ɡ/` `gohem` when the outcome is a noun (as with no verb) = a claim about that noun, *there is X if there is Y* (`zerulal gohem blugalal.`). Whole-sentence condition → `thohem blarl` + the next sentence (`zalazun vehohel thohem blarl zazozon vowurol.`). MAY first covers the whole sentence, since the *if* pair stays last (clause#which-covers-which): neither part claimed, only that the outcome could follow (`thomam zalazun vehohel thohem blarl zazozon vowurol.`); MAY inside the condition = the outcome holds whenever the condition could be so. Command or request + *if* limits the instruction to that case; the pair stays last (`yol vowurol thohem blarl zalazun vehohel.`). Question + *if* asks whether the condition is enough, not whether either part holds (`yel zazozon vowurol thohem blerulal.`). Noun `zohel` = a door. Near misses: *if* meaning *whether* → `derl` (`zalazun vayebel derl zazozon vowurol.`); test: swap *whether* for *if*, same meaning → `derl`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #if | rows 2a869bee842f | prose ed6e0a668a7e | confirmed by agent 2026-12-23, prose changed
rows: 2 (src/grammar/hinge.ts)
family hinge | seat body | order text | forms overlay:clause_hinge:stance/clause, overlay:clause_hinge:adjective/noun, overlay:clause_hinge:adverb/clause, overlay:cause:stance/clause, overlay:cause:nextDescriber/adjective
  composes with: holder, stance.may
  in a short reply: dropped
  boundary: outerFrames
pair hinge.if over stance.may: holds(if(may(c(Id)), o(Id))) :- on(Id). holds(may(P)) :- fits(c(Id), P), holds(P), on(Id). holds(Out) :- holds(if(may(c(Id)), o(Id))), fits(c(Id), P), holds(may(P)), on(Id).
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #if | rows 3df665508a1f | prose ed6e0a668a7e | confirmed by agent 2026-12-23, prose changed
rows: 2 (src/grammar/causation/core.ts)
form thohem / gohem = if | job if | set overlay.clauseHinge
row overlay.if.stance | word | allowed
  slot: th root if {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  prefer: slot hinges | realizer hingeGloss
  solve: fn hinge | holds(if(c(Id), o(Id))) :- on(Id). holds(Out) :- holds(if(c(Id), o(Id))), fits(c(Id), P), holds(P), on(Id). holds(neg(Cond)) :- holds(if(c(Id), o(Id))), fits(P, o(Id)), holds(neg(P)), on(Id).
  solve: fn hinge | holds(T[X]) :- holds(T), holds(isa(X, K)), on(Id).
  also cites: causation.md#if, causation.md#if, causation.md#if, causation.md#if, universals-domains.md#not-every, because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge, because-and-iff.md#unless-and-even-if, usually-vs-must.md#how-things-work, usually-vs-must.md#how-things-work, usually-vs-must.md#how-things-work, usually-vs-must.md#how-things-work, universals-domains.md#not-every, because-and-iff.md#unless-and-even-if, because-and-iff.md#choosing-a-hinge, usually-vs-must.md#how-things-work, usually-vs-must.md#how-things-work
  accept: zazozon vowurol thohem blerulal.
  teach: zazozon vowurol thohem blerulal. ; thohem blerulal zazozon vowurol. ; zalazun vehohel thohem blarl zazozon vowurol. ; thomam zalazun vehohel thohem blarl zazozon vowurol. ; zalazun vehohel thohem blarl zazozon thomam vowurol. ; yol vowurol thohem blarl zalazun vehohel. ; yel zazozon vowurol thohem blerulal. ; thohem ; zual gogozel vezuvel thohem blarl zogozer guzemel. ; zazozon vowurol thohem blarl zalazun vezuvel. ; zazozon vowurol thohem blurl zalazun vezuvel. ; zual geyel gwozeduyol thohem blarl zeyer veduyol. ; thubol zual gogozel vezuvel thohem blarl zogozer guzemel.
row overlay.if.adjective | word | allowed
  slot: g root if {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach noun | key overlay:clause_hinge:adjective
  solve: fn nounHinge
  accept: zerulal gohem blugalal.
  teach: zerulal gohem blugalal.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*[Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

English *if* says a condition is enough for an outcome: whenever the condition holds, the outcome holds too (*Azozon walks if it rains*). The usual order is the outcome first, then the *if* [hinge](dependents.md#hinges) (root **`ohe`**), then the condition as the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, the same pair you wrote for *despite Alazun* (`thezem blalazun`). The sentence doesn't claim that it's raining, and it doesn't say how rain leads to the walk. (cue: same root as `ohel` *door*: open it and you're through)

> `zazozon vowurol thohem blerulal.`
>
> z-Azozon | v-walk | [th-if | bl-rain]
>
> "Azozon walks if it rains."

*If* doesn't say the condition is the only case where the outcome holds, so Azozon may walk on dry days too.

The hinge's role letter follows the outcome. Here the outcome is an event, so the hinge comes after the verb and takes `/th/`: **`thohem`**. When the outcome is a noun, as in a sentence with no verb, the hinge takes `/ɡ/`: **`gohem`**. A noun with a `/ɡ/` word after it is a claim about that noun, as with a [property](predication.md#classification-property) such as `zazozon gamahum.` (*Azozon is challenging*). In the next example the noun names rain and the hinge says when there is rain, so a noun outcome reads *there is X if there is Y*.

> `zerulal gohem blugalal.`
>
> z-rain | [g-if | bl-cloud]
>
> "There is rain if there are clouds."

The condition is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun in both sentences, so it doesn't help you choose the hinge. Either way, keep the hinge and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word together. A pair with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun may also come first, before the outcome, and the sentence means the same (`thohem blerulal zazozon vowurol.`).

When the condition is a whole sentence, put the stand-in `blarl` as the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, as with [*because*](dependents.md#hinges). The main sentence ends at `thohem blarl`, so this pair comes last, and the next sentence is the condition:

> `zalazun vehohel thohem blarl zazozon vowurol.`
>
> z-Alazun | v-sit | [th-if | bl-that-clause] | z-Azozon | v-walk
>
> "Alazun sits if Azozon walks."

You can add [MAY](knowing.md#may), the stance word `thomam` that says something could be so, and what it covers depends on where you put it. Put it first to make the outcome only a guess (*if Azozon walks, maybe Alazun sits*). The *if* pair [stays last](clause.md#which-covers-which), so MAY covers the whole sentence: you claim neither the walking nor the sitting, only that the sitting could follow from the walking.

> `thomam zalazun vehohel thohem blarl zazozon vowurol.`
>
> th-MAY | z-Alazun | v-sit | [th-if | bl-that-clause] | z-Azozon | v-walk
>
> "If Azozon walks, maybe Alazun sits."

MAY inside the condition makes the condition a chance: the outcome holds whenever the walking could be so, whether or not it happens.

> `zalazun vehohel thohem blarl zazozon thomam vowurol.`
>
> z-Alazun | v-sit | [th-if | bl-that-clause] | z-Azozon | th-MAY | v-walk
>
> "Alazun sits if there's a chance Azozon walks."

A command or request makes no claim, so an *if* hinge on it limits the instruction instead: do this only in that case. English often puts the condition first (*if X, do Y*). In Ageben the order doesn't change: the command comes first, and `thohem blarl` is still last.

> `yol vowurol thohem blarl zalazun vehohel.`
>
> y-command | v-walk | [th-if | bl-that-clause] | z-Alazun | v-sit
>
> "If Alazun sits, walk."

The listener checks the condition once, when they carry out the command. If Alazun is sitting then, the listener walks. If Alazun isn't, or the listener can't tell, there's nothing to do: the listener doesn't walk, and doesn't wait for Alazun to sit down later.

A yes-or-no question with an *if* hinge asks whether the condition is enough for the outcome:

> `yel zazozon vowurol thohem blerulal.`
>
> y-question | z-Azozon | v-walk | [th-if | bl-rain]
>
> "Does Azozon walk if it rains?"

It doesn't ask whether it's raining, or whether Azozon is walking.

As a plain noun, the same root is `zohel` *a door*.

**Compare with:** English also says *if* where it means *whether*, as in *Alazun sees if Azozon walks*. That sentence sets no condition on the seeing. It says what Alazun sees, a yes-or-no question left open, and that's [`derl`](dependents.md#dependent-clauses), the stand-in for *whether*:

> `zalazun vayebel derl zazozon vowurol.`
>
> z-Alazun | v-see | d-whether-clause | z-Azozon | v-walk
>
> "Alazun sees whether Azozon walks."

To check which one you mean, put *whether* in place of *if*, the test from [dependent clauses](dependents.md#dependent-clauses). When the meaning stays the same, use `derl`. With `thohem blarl`, the same words set a condition on the seeing:

> `zalazun vayebel thohem blarl zazozon vowurol.`
>
> z-Alazun | v-see | [th-if | bl-that-clause] | z-Azozon | v-walk
>
> "Alazun sees, in the case that Azozon walks."

### Only if, and if and only if {#only-if}
<!-- Agent summary: *only if* / *needs* = hinge root `ebe`, same shape as *if*: `thebem` after a verb, `gebem` after a noun (`zerulal gebem blugalal.` = there is rain only if there are clouds), `thebem blarl` + the next sentence for a whole-sentence condition. The outcome cannot hold without the condition; other things may also be required; condition not claimed true. Contrast, hinge alone changed: `zazozon vowurol thohem blerulal.` (rain is enough; other routes open) vs `zazozon vowurol thebem blerulal.` (no walk without rain; rain alone may not be enough) vs `zazozon vowurol thewum blerulal.` (both). *If and only if* = `thewum` (root `ewu`), or `thewum blarl` + the next sentence; condition not claimed true. Command + `thebem blarl` reads as `thohem blarl` does: the condition is checked once, when the command is carried out, and nothing is done if it doesn't hold or can't be told; the two give the same instruction there, so either may be used (`yol vowurol thebem blarl zalazun vehohel.`). Choose by two questions: is the condition enough, and does the outcome need it. Noun `zebel` = a paper-roll. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #only-if | rows cc631fcabfcd | prose 70873ba82a19 | confirmed by agent 2026-12-23, prose changed
rows: 3 (src/grammar/causation/core.ts)
form thebem / gebem = only-if | job onlyIf | set overlay.clauseHinge
form thewum = iff | job iff | set overlay.clauseHinge
row overlay.onlyIf.stance | word | allowed
  slot: th root onlyIf {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  solve: fn hinge | holds(onlyif(c(Id), o(Id))) :- on(Id). holds(neg(Out)) :- holds(onlyif(c(Id), o(Id))), fits(P, c(Id)), holds(neg(P)), on(Id). holds(Cond) :- holds(onlyif(c(Id), o(Id))), fits(o(Id), P), holds(P), on(Id).
  also cites: because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge
  accept: zazozon vowurol thebem blerulal.
  teach: zazozon vowurol thebem blerulal.
row overlay.onlyIf.adjective | word | allowed
  slot: g root onlyIf {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach noun | key overlay:clause_hinge:adjective
  also cites: causation.md#only-if
  accept: zerulal gebem blugalal.
  teach: zerulal gebem blugalal.
row overlay.iff.stance | word | allowed
  slot: th root iff {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  solve: fn hinge | holds(iff(c(Id), o(Id))) :- on(Id). holds(Out) :- holds(iff(c(Id), o(Id))), fits(c(Id), P), holds(P), on(Id). holds(neg(Cond)) :- holds(iff(c(Id), o(Id))), fits(P, o(Id)), holds(neg(P)), on(Id). holds(neg(Out)) :- holds(iff(c(Id), o(Id))), fits(P, c(Id)), holds(neg(P)), on(Id). holds(Cond) :- holds(iff(c(Id), o(Id))), fits(o(Id), P), holds(P), on(Id).
  also cites: because-and-iff.md#choosing-a-hinge, usually-vs-must.md#how-things-work, because-and-iff.md#choosing-a-hinge, usually-vs-must.md#how-things-work
  accept: zazozon vowurol thewum blerulal.
  teach: zazozon vowurol thewum blerulal. ; zazozon vowurol thewum blarl zalazun vezuvel. ; zual geyel gwozeduyol thewum blarl zeyer veduyol.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](clause.md#which-covers-which) · Order: [the earlier covers the later](clause.md#which-covers-which) · [Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

English *only if* (or *needs*) says the outcome can't hold without the condition. The shape is the same as for *if*, with the *only if* hinge (root **`ebe`**): **`thebem`** after a verb, **`gebem`** after a noun. (cue: same root as `ebel` *paper-roll*: without it the situation does not run)

Take `zazozon vowurol thohem blerulal.` (*Azozon walks if it rains*) and change the hinge, and the same two parts say what the walk needs:

> `zazozon vowurol thebem blerulal.`
>
> z-Azozon | v-walk | [th-only-if | bl-rain]
>
> "Azozon walks only if it rains."

With `thohem`, rain is enough for the walk, and Azozon may walk on dry days too. With `thebem`, there's no walk without rain, but rain alone may not be enough, because other things may also be required. Neither sentence claims that it's raining.

After a noun with no verb, the hinge is `gebem`:

> `zerulal gebem blugalal.`
>
> z-rain | [g-only-if | bl-cloud]
>
> "There is rain only if there are clouds."

With a whole sentence as the condition, write `thebem blarl` and say the condition as the next sentence, as you do after `thohem blarl`. As a plain noun, the same root is `zebel` *a paper-roll*.

On a command, `thebem blarl` reads as [`thohem blarl` does](#if): the listener checks the condition once, when they carry out the command, and does nothing if it doesn't hold or they can't tell. So on a command the two hinges give the same instruction, and you can use either one.

> `yol vowurol thebem blarl zalazun vehohel.`
>
> y-command | v-walk | [th-only-if | bl-that-clause] | z-Alazun | v-sit
>
> "Walk only if Alazun sits."

English *if and only if* says both at once: the condition is enough, and the outcome needs it. Use the hinge **`thewum`** (root **`ewu`**) in the same place. (cue: same root as `ewul` *lock-and-key*: each works only with the other)

> `zazozon vowurol thewum blerulal.`
>
> z-Azozon | v-walk | [th-iff | bl-rain]
>
> "Azozon walks if and only if it rains."

That rules out a walk on a dry day, and it rules out a rainy day with no walk. Again, you don't claim that it's raining. With a whole sentence as the condition, write `thewum blarl`, with the condition as the next sentence.

To choose among the three hinges, ask the two questions in turn: is the condition enough for the outcome, and does the outcome need it?

<!-- table-source: overlay@causation.md#if+overlay@causation.md#only-if column=Ageben complete -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`thohem` / `gohem` / `thohem blarl`** | enough for the outcome; condition not asserted | *if* | `ohel` *door* | 🚪: open it and you're through |
| **`thebem` / `gebem` / `thebem blarl`** | the outcome needs this; condition not asserted | *only if* / *needs* | `ebel` *paper-roll* | 🧻: without it the situation does not run |
| **`thewum` / `thewum blarl`** | both ways; condition not asserted | *if and only if* | `ewul` *lock-and-key* | 🔐: each works only with the other |

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a greenhouse

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *sing* | `vozuyel` | 🧑‍🎤 |
| *seedling* | `elol` | 🌱 |
| *flower* | `evelal` | 💮 |
| *sun* | `ezalol` | ☀️ |
| *bucket* | `obowal` | 🪣 |
| *if* | `thohem` | 🚪 from *door*: open it and you're through |
| *only if* | `thebem` | 🧻 from *paper-roll*: without it the situation does not run |
| *iff* | `thewum` | 🔐 from *lock-and-key*: each works only with the other |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *whether-clause* | `derl` |
| *haste* | `hadurom` |
| *rain* | `erulal` |
| *see* | `vayebel` |
| *find* | `vumewel` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Ahelan sees a flower if there is sun.*

::: details Show answer
`zahelan develal vayebel thohem blezalol.`

z-Ahelan | d-flower | v-see | [th-if | bl-sun]
:::

**2.** *Ahelan sees a flower only if there is sun.*

::: details Show answer
`zahelan develal vayebel thebem blezalol.`

z-Ahelan | d-flower | v-see | [th-only-if | bl-sun]

The same two clauses as item 1. With **`thohem`**, sun is enough for the seeing; with **`thebem`**, the seeing needs sun, and sun alone may not be enough.
:::

**3.** *There is a flower only if there is a seedling.*

::: details Show answer
`zevelal gebem blelol.`

z-flower | [g-only-if | bl-seedling]
:::

**4.** *There are seedlings if there is rain.*

::: details Show answer
`zelolx gohem blerulal.`

z-seedling-x | [g-if | bl-rain]
:::

**5.** *Alazun finds a bucket if Azozon sings.*

::: details Show answer
`zalazun dobowal vumewel thohem blarl zazozon vozuyel.`

z-Alazun | d-bucket | v-find | [th-if | bl-that-clause] | z-Azozon | v-sing
:::

**6.** *Azozon sings if and only if Ahelan sees a flower.*

::: details Show answer
`zazozon vozuyel thewum blarl zahelan develal vayebel.`

z-Azozon | v-sing | [th-iff | bl-that-clause] | z-Ahelan | d-flower | v-see
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zevelalx gohem blezalol.`

::: details Show answer
z-flower-x | [g-if | bl-sun]

*There are flowers if there is sun.*
:::

**2.** `zahelan dobowal vumewel thebem blerulal.`

::: details Show answer
z-Ahelan | d-bucket | v-find | [th-only-if | bl-rain]

*Ahelan finds a bucket only if it rains.*
:::

**3.** `zelol gebem blobowal.`

::: details Show answer
z-seedling | [g-only-if | bl-bucket]

*There is a seedling only if there is a bucket.*
:::

**4.** `zalazun vozuyel thebem blarl zahelan develal vayebel.`

::: details Show answer
z-Alazun | v-sing | [th-only-if | bl-that-clause] | z-Ahelan | d-flower | v-see

*Alazun sings only if Ahelan sees a flower.*
:::

**5.** `zalazun vozuyel thohem blarl zahelan develal vayebel.`

::: details Show answer
z-Alazun | v-sing | [th-if | bl-that-clause] | z-Ahelan | d-flower | v-see

*Alazun sings if Ahelan sees a flower.*

The same two clauses as item 4: Ahelan seeing a flower is now enough for the singing, not needed for it.
:::

**6.** `yol vumewel dobowal hadurom thohem blerulal.`

::: details Show answer
y-command | v-find | d-bucket | h-haste | [th-if | bl-rain]

*If it rains, find a bucket hastily.*
:::

#### Fix it {#beginner-fix-it}

**1.** *Ahelan sings only if there is sun.* <!-- lint: error -->`zahelan vozuyel gebem blezalol.`

::: details Show answer
`zahelan vozuyel thebem blezalol.`

z-Ahelan | v-sing | [th-only-if | bl-sun]

The outcome is the singing, an event, so the hinge is **`thebem`**. **`gebem`** hangs the condition on a noun, here Ahelan, so the wrong sentence makes the sun a condition on Ahelan and leaves the singing without one.
:::

**2.** *Alazun sees whether Azozon sings.* <!-- lint: error -->`zalazun vayebel thohem blarl zazozon vozuyel.`

::: details Show answer
`zalazun vayebel derl zazozon vozuyel.`

z-Alazun | v-see | d-whether-clause | z-Azozon | v-sing

*Whether* leaves a yes-or-no open as what Alazun sees, so it is **`derl`**. **`thohem blarl`** sets a condition instead: *Alazun sees, in the case that Azozon sings*.
:::

**3.** *There is a flower if there is rain.* <!-- lint: error -->`zevelal thohem blerulal.`

::: details Show answer
`zevelal gohem blerulal.`

z-flower | [g-if | bl-rain]

The outcome is a noun (there is a flower), so the hinge is **`gohem`**; **`thohem`** hangs it on an event, and this sentence has no verb.
:::

## See also

- Restrictors **`hal` / `hual`**: [Restrictors](restrictors.md)
- Dependent clauses / **`blarl`**: [Dependent clauses](dependents.md#dependent-clauses)
