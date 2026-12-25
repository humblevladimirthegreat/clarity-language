---
band: beginner
checkpoint:
  path: 25
  status: exists
  setting: a train platform
  introduces: >-
    already / still / not yet / no longer (`havem` / `hawum` / `thelom` / `huvum`); ever / never with **`har`** /
    **`hal`**
  notes: >-
    Recycle = all earlier Beginner. Not MIRATIVE / RESIDUE / FORMER / NOTIONAL
movedFrom:
  - from: /already-still-yet.html#phasal
    to: stage-of-change
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (2): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #already-still-not-yet-no-longer: 2 grammar row cites (src/grammar/)
- #stage-of-change: 1 rejection, 24 overlay rows, 3 interpreter classes, 3 frame keys, 8 pair-table rules, 56 grammar row cites (src/grammar/)
- #ever-never: 11 grammar row cites (src/grammar/)
- #beginner-english-to-ageben: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- already-still-yet.md
-->

# Already and still {#already-still-not-yet-no-longer}

You say how far a change has come by now with four words, for *already*, *still*, *not yet*, and *no longer*. For *has ever*, you pair *already* with *sometimes*; for *has never*, *never* alone is enough.

### How far a change has come {#stage-of-change}
<!-- Agent summary: four words compare now with a change; no tense. `/h/`: `havem` *already* (the change has happened), `hawum` *still* (the state goes on), `huvum` *no longer* (the state has stopped). `/th/` stance word, like MAY: `thelom` *not yet* (the change is expected but has not come). Contrast set: `zazozon havem vowurol.`, `zazozon hawum vowurol.`, `zazozon thelom vowurol.` Ending = how settled the stage is, on the settled-to-passing scale: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, or you do not know (default); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} not expected to change back (`havel`, `hawul`, `huvul` *never again*); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only for now, likely to change back soon (`haver`, `hawur`, `huvur` *paused*). On *not yet* the ending = how firmly you expect the change: `thelom` expected, or firmness unsaid; `thelol` sure to come; `thelor` may never come. MAY in front of *not yet* = not sure the change has still not come (`zalazun thomam thelom vudurul.`). Only one `/ɡ/` adjective is still / no longer so → the same word on `/w/` immediately before it, `w`{data-form=form.roleLetter.nextDescriber} in place of the word's own role letter; this is the general rule for mood words (how things stand, how you know): on their own letter they cover the clause, on `/w/` only the next adjective: `wavem`, `wawum`, `welom`, `wuvum` (`zazozon dogozel wawum guzemel vayebel.` = a cat that is still sleepy; `zazozon hawum dogozel guzemel vayebel.` = still sees a sleepy cat). The same act commanded again with `huvum` ends a standing order (`yol huvum vowurol.` after `yol vowurol hual.`). Nothing goes in `/b/` right after any of the four: a noun or a name there (*five dogs*, *Alazun*) = not a sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stage-of-change | rows 52e52a5cadf4 | prose 4b2a1b0877cb | confirmed by agent 2026-12-25, prose unchanged
rows: 15 (src/grammar/residue/phase.ts)
form havel / wavel = already.lasting | job alreadyLasting | set overlay.phasal
form havem / wavem = already | job already | set overlay.phasal
form haver / waver = already.for-now | job alreadyForNow | set overlay.phasal
form hawul / wawul = still.lasting | job stillLasting | set overlay.phasal
form hawum / wawum = still | job still | set overlay.phasal
form hawur / wawur = still.for-now | job stillForNow | set overlay.phasal
form huvul / wuvul = no-longer.lasting | job noLongerLasting | set overlay.phasal
form huvum / wuvum = no-longer | job noLonger | set overlay.phasal
form huvur / wuvur = no-longer.for-now | job noLongerForNow | set overlay.phasal
form thelol / welol = not-yet.sure | job notYetSure | set overlay.phasal
form thelom / welom = not-yet | job notYet | set overlay.phasal
form thelor / welor = not-yet.maybe-never | job notYetMaybeNever | set overlay.phasal
form elo
family phase | seat body | order text | forms overlay:phasal:adverb/clause, overlay:phasal:nextDescriber/adjective, overlay:phasal:stance/clause
  in a short reply: carried
  boundary: outerFrames
row overlay.alreadyLasting.adverb | word | allowed
  slot: h root alreadyLasting {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:adverb
  also cites: already-still-yet.md#stage-of-change
  accept: zazozon havel vowurol.
  teach: zalazun havel vudurul.
row overlay.already.adverb | word | allowed
  slot: h root already {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:adverb
  solve: fn phaseOf | [already] holds(already(T)) :- on(Id). % trace Id [still] holds(still(T)) :- on(Id). % trace Id [nolonger] holds(nolonger(T)) :- on(Id). % trace Id [notyet] holds(notyet(T)) :- on(Id). % trace Id [goesOn] holds(still(T)) :- always(T). % trace stage [neverWas] clash(never(T)) :- never(T), holds(nolonger(T)). % trace stage [neverWas] clash(never(P)) :- never(P), holds(nolonger(T)), fits(P, T). % trace stage [neverWas] clash(never(T)) :- never(T), holds(former(T)). % trace stage [neverWas] clash(never(P)) :- never(P), holds(former(T)), fits(P, T). % trace stage [stopped] stopped(Id, T) :- on(Id). [lapse] ended(P, J) :- stopped(J, P), holds(P). [lapse] ended(P, J) :- stopped(J, Q), holds(P), fits(Q, P). [lapse] restated(P, J) :- ended(P, J), fired(I, P), turn(I, N), turn(J, M), N >= M. [lapse] outdated(P, J) :- ended(P, J), not restated(P, J). [lapse] lapsed(P) :- outdated(P, J). [lapse] denied(Q, J) :- stopped(J, T), fired(I, neg(Q)), turn(I, N), turn(J, M), N < M. [lapse] apart(P, P) :- outdated(P, J), not denied(P, J). [lapse] apart(Q, P) :- outdated(P, J), holds(neg(Q)), fits(Q, P), not denied(Q, J).
  also cites: already-still-yet.md#stage-of-change, already-still-yet.md#ever-never, already-still-yet.md#ever-never
  accept: zazozon havem vowurol.
  teach: zazozon havem vowurol. ; zalazun havem vudurul. ; zazozon havem vazuvol har. ; zazozon havem vazuvol hal.
row overlay.alreadyForNow.adverb | word | allowed
  slot: h root alreadyForNow {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:adverb
  also cites: already-still-yet.md#stage-of-change
  accept: zazozon haver vowurol.
  teach: zalazun haver vudurul.
row overlay.stillLasting.adverb | word | allowed
  slot: h root stillLasting {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:adverb
  also cites: already-still-yet.md#stage-of-change
  accept: zazozon hawul vowurol.
  teach: zazozon hawul vowurol.
row overlay.still.adverb | word | allowed
  slot: h root still {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:adverb
  accept: zazozon hawum vowurol.
  teach: zazozon hawum vowurol. ; zazozon hawum dogozel guzemel vayebel.
row overlay.stillForNow.adverb | word | allowed
  slot: h root stillForNow {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:adverb
  also cites: already-still-yet.md#stage-of-change
  accept: zazozon hawur vowurol.
  teach: zazozon hawur vowurol.
row overlay.noLongerLasting.adverb | word | allowed
  slot: h root noLongerLasting {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:adverb
  also cites: already-still-yet.md#stage-of-change
  accept: zazozon huvul vowurol.
  teach: zazozon huvul vowurol.
row overlay.noLonger.adverb | word | allowed
  slot: h root noLonger {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:adverb
  accept: zazozon huvum vowurol.
  teach: zazozon huvum vowurol el blohahal.
row overlay.noLongerForNow.adverb | word | allowed
  slot: h root noLongerForNow {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:adverb
  also cites: already-still-yet.md#stage-of-change
  accept: zazozon huvur vowurol.
  teach: zazozon huvur vowurol.
row overlay.notYetSure.stance | word | allowed
  slot: th root notYetSure {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:stance
  also cites: already-still-yet.md#stage-of-change
  accept: zazozon thelol vowurol.
  teach: zalazun thelol vudurul.
row overlay.notYet.stance | word | allowed
  slot: th root notYet {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:stance
  also cites: already-still-yet.md#stage-of-change
  accept: zazozon thelom vowurol.
  teach: zazozon thelom vowurol. ; zalazun thomam thelom vudurul.
row overlay.notYetMaybeNever.stance | word | allowed
  slot: th root notYetMaybeNever {overlay.phasal}
  its /b/: none
  reads: frame:phase | family phase | reach clause | key overlay:phasal:stance
  also cites: already-still-yet.md#stage-of-change
  accept: zazozon thelor vowurol.
  teach: zazozon thelor vowurol.
row overlay.phasal.nextDescriber | word | allowed | each member of overlay.phasal
  slot: w {overlay.phasal}
  reads: frame:phase | family phase | reach adjective | key overlay:phasal:nextDescriber
  also cites: already-still-yet.md#stage-of-change, already-still-yet.md#stage-of-change
  accept: zazozon dogozel w{member} guzemel vayebel.
  teach: zazozon dogozel wawum guzemel vayebel.
row retiredNotYet | word | closed | rejects retiredNotYet
  slot: h root elo !-n
  decision: D-76
  advice: NOT YET is `/th/`: `thelom` (`zazozon thelom vowurol.`).
  accept: zazozon thelom vowurol.
  teach: zazozon thelom vowurol.
  reject: zazozon helom vowurol.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*[Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

English *already*, *still*, *not yet*, and *no longer* don't place an event in time: each compares what is true *now* with a change that has or hasn't come. Ageben uses four words for them, not a tense, so you can say how things stand now without saying when anything happened. Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched. *Not yet* is a `/th/` [stance](clause.md#stance-th) word, like MAY: with it, the change is one that someone expects, and an expectation is in a mind. (cue: each root pictures the stage the change is at)

<!-- table-source: overlay@already-still-yet.md#stage-of-change column=Ageben -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`havem`** | the change has happened | *already* | `avel` *hatch* | 🐣: the chick is already out |
| **`hawum`** | the state goes on | *still* | `awul` *anchor* | ⚓: the ship is held where it was |
| **`thelom`** | the change is expected but has not come | *not yet* | `elol` *seedling* | 🌱: not grown yet |
| **`huvum`** | the state has stopped | *no longer* / *not anymore* | `uvul` *wilt* | 🥀: no longer fresh |

Here are the four with Azozon's walking:

> `zazozon havem vowurol.`
>
> z-Azozon | h-already | v-walk
>
> "Azozon has already walked."

> `zazozon hawum vowurol.`
>
> z-Azozon | h-still | v-walk
>
> "Azozon is still walking."

> `zazozon thelom vowurol.`
>
> z-Azozon | th-not-yet | v-walk
>
> "Azozon hasn't walked yet."

> `zazozon huvum vowurol el blohahal.`
>
> z-Azozon | h-no-longer | v-walk | [at | bl-house]
>
> "Azozon doesn't walk at the house anymore."

The word `huvum` can also end a standing order, a command with `hual` or with listed occasions that stays in force after the turn that gives it ([restrictors](restrictors.md)). Command the same act again with `huvum` in it, and the order ends. After `yol vowurol hual.`, this command ends the standing order to walk:

> `yol huvum vowurol.`
>
> y-command | h-no-longer | v-walk
>
> "Walk no longer."

This command ends the order and leaves walking allowed. The prohibition `yul vowurol.` (*don't walk*) [ends the order too](restrictors.md), but it forbids walking from then on as well.

The ending on these four words is the [settled-to-passing scale](knowing.md#settled-to-passing), read as how settled the current stage is. `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon. On *not yet*, the scale reads as how firmly you expect the change instead: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is sure to come, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is expected, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} may never come. [When you're not sure](knowing.md#when-unsure), use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}.

<!-- table-source: overlay@already-still-yet.md#stage-of-change column=3 -->
<!-- cheat-sheet: knowing-intending -->
| Word | Graded on | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing |
|------|-----------|--------------|-------------|--------------|
| *already* | how settled the stage is | `havel` *already, for good* | `havem` *already* | `haver` *already, for now* |
| *still* | how settled the stage is | `hawul` *still, and it will keep on* | `hawum` *still* | `hawur` *still, for now*: about to end |
| *not yet* | how firmly you expect the change | `thelol` *not yet, but it will* | `thelom` *not yet* | `thelor` *not yet, maybe never* |
| *no longer* | how settled the stage is | `huvul` *never again* | `huvum` *no longer* | `huvur` *paused* / *not for now*: expected to resume |

Here is *already* with all three endings, with Alazun's leaving as the change:

> `zalazun havem vudurul.`
>
> z-Alazun | h-already | v-departure
>
> "Alazun has already left."

> `zalazun havel vudurul.`
>
> z-Alazun | h-already.lasting | v-departure
>
> "Alazun has already left, for good."

> `zalazun haver vudurul.`
>
> z-Alazun | h-already.for-now | v-departure
>
> "Alazun has already left, for now."

*Still* and *no longer* take `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the same way:

> `zazozon hawul vowurol.`
>
> z-Azozon | h-still.lasting | v-walk
>
> "Azozon is still walking, and will keep on."

> `zazozon hawur vowurol.`
>
> z-Azozon | h-still.for-now | v-walk
>
> "Azozon is still walking, for now."

> `zazozon huvul vowurol.`
>
> z-Azozon | h-no-longer.lasting | v-walk
>
> "Azozon has stopped walking for good."

> `zazozon huvur vowurol.`
>
> z-Azozon | h-no-longer.for-now | v-walk
>
> "Azozon has stopped walking for now." (expected to start again)

Here is *not yet* with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and then with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}:

> `zalazun thelol vudurul.`
>
> z-Alazun | th-not-yet.sure | v-departure
>
> "Alazun hasn't left yet, but will."

> `zazozon thelor vowurol.`
>
> z-Azozon | th-not-yet.maybe-never | v-walk
>
> "Azozon hasn't walked yet, and may never."

Like any stance, *not yet* can take MAY in front of it, when you are not sure the change has still not come.

> `zalazun thomam thelom vudurul.`
>
> z-Alazun | th-MAY | th-not-yet | v-departure
>
> "Alazun may not have left yet."

Nothing goes in `/b/` right after any of these four words, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence.

When only one `/ɡ/` adjective is still or no longer so, write the same word under `/w/` immediately before that adjective. In this pair, watch where *still* goes: first as the `/h/` word, then as a `/w/` word right before `guzemel`:

> `zazozon hawum dogozel guzemel vayebel.`
>
> z-Azozon | h-still | [d-cat | g-sleepy] | v-see
>
> "Azozon still sees a sleepy cat."

> `zazozon dogozel wawum guzemel vayebel.`
>
> z-Azozon | [d-cat | [w-still | g-sleepy]] | v-see
>
> "Azozon sees a cat that is still sleepy."

The other three words, *already*, *not yet*, and *no longer*, work the same way. The `w`{data-form=form.roleLetter.nextDescriber} replaces the word's own role letter, so *not yet* is `welom`:

| Ageben | English |
|--------|---------|
| `zazozon dogozel wavem guzemel vayebel.` | *Azozon sees a cat that is already sleepy.* |
| `zazozon dogozel welom guzemel vayebel.` | *Azozon sees a cat that is not sleepy yet.* |
| `zazozon dogozel welol guzemel vayebel.` | *Azozon sees a cat that is not sleepy yet, but will be.* |
| `zazozon dogozel welor guzemel vayebel.` | *Azozon sees a cat that is not sleepy yet, and may never be.* |
| `zazozon dogozel wuvum guzemel vayebel.` | *Azozon sees a cat that is no longer sleepy.* |

This is one case of a general rule for **mood words**, the words that say how things stand or how you know. On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective.

### Ever and never {#ever-never}
<!-- Agent summary: *has ever* = `havem` *already* + `har` *sometimes*: the change has come, on some unnamed occasion (`zazozon havem vazuvol har.`). *Has never* → bare `hal` *never* alone, the plain form (`zazozon vazuvol hal.`). `havem` + `hal` also works and adds *so far*: no occasion has come by now (`zazozon havem vazuvol hal.`). Without `havem`, `har` = plain *sometimes* (`zazozon vazuvol har.`). vs `huvul` *never again* (`zazozon huvul vowurol.` = walked until a change and won't again) against `hal` *never* (`zazozon vowurol hal.` = no time, before or after). -->

English *has ever* and *has never* are about whether something happened at least once, at no particular time. For *has ever*, use *already* `havem` with *sometimes* `har`, the [restrictor](restrictors.md) for some occasion you aren't naming: the change has come, on some unnamed occasion. For *has never*, `hal` (*never*) alone is the plain form.

> `zazozon havem vazuvol har.`
>
> z-Azozon | h-already | v-swim | h-sometimes
>
> "Azozon has swum at some point."

> `zazozon vazuvol hal.`
>
> z-Azozon | v-swim | h-never
>
> "Azozon has never swum."

`havem` with `hal` also works, and adds *so far*: by now it hasn't happened on any occasion, and it still might.

> `zazozon havem vazuvol hal.`
>
> z-Azozon | h-already | v-swim | h-never
>
> "Azozon has never swum so far."

Leave `havem` out of the first sentence, and `har` is plain *sometimes*:

> `zazozon vazuvol har.`
>
> z-Azozon | v-swim | h-sometimes
>
> "Azozon swims sometimes."

**Compare with:** [`huvul`](#stage-of-change) *never again*. `zazozon huvul vowurol.` says Azozon walked until a change and won't again; `zazozon vowurol hal.` (*never*) says there's no time Azozon walks, before or after.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a train platform

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *already* | `havem` | 🐣 from *hatch* |
| *still* | `hawum` | ⚓ from *anchor* |
| *no longer* | `huvum` | 🥀 from *wilt* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *walk* | `vowurol` |
| *sing* | `vozuyel` |
| *see* | `vayebel` |
| *departure* | `vudurul` |
| *school* | `uzahal` |
| *not yet* | `thelom` |
| *sleepy* | `uzemel` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon is still walking.*

::: details Show answer
`zazozon hawum vowurol.`

z-Azozon | h-still | v-walk
:::

**2.** *Azozon has sung at some point.*

::: details Show answer
`zazozon havem vozuyel har.`

z-Azozon | h-already | v-sing | h-sometimes
:::

**3.** *Azozon doesn't walk at the school anymore.*

::: details Show answer
`zazozon huvum vowurol el bluzahal.`

z-Azozon | h-no-longer | v-walk | [at | bl-school]
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zalazun thelol vudurul.`

::: details Show answer
z-Alazun | th-not-yet.sure | v-departure

*Alazun hasn't left yet, but will.*
:::

**2.** `zalazun havel vudurul.`

::: details Show answer
z-Alazun | h-already.lasting | v-departure

*Alazun has already left, for good.*
:::

**3.** `zazozon dahelan wawum guzemel vayebel.`

::: details Show answer
z-Azozon | [d-Ahelan | [w-still | g-sleepy]] | v-see

*Azozon sees an Ahelan who is still sleepy.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon is still singing.* `zazozon hawum vozuyel.` or `zazozon hawur vozuyel.`

::: details Show answer
`zazozon hawum vozuyel.`

z-Azozon | h-still | v-sing

**-m** says the singing goes on and could change; **`hawur`** would say it is about to end.
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon hasn't walked yet.* <!-- lint: error -->`zazozon hawum vowurol.`

::: details Show answer
`zazozon thelom vowurol.`

z-Azozon | th-not-yet | v-walk

**`thelom`** is *not yet*; **`hawum`** is *still*.
:::

