---
band: intermediate
checkpoint:
  path: 81
  status: exists
  setting: a hotel lobby
  introduces: >-
    Discourse **-l** / **-m** / **-r** at the front (`am` *Among other things*, `er` *Anyway*); stacked discourse
    (`aol` / `ael` at the front); discourse placements
  notes: >-
    Top up the existing checkpoint: its point-back and parallel-chain items moved to `in-clause-hooks.md`, and two
    discourse items came here from it, so it is short of English → Ageben items and **New words** *elevator* has no
    item. Somewhere / here and there are Beginner on `here-there.md`. Recycle = all Beginner + hooks Intermediate
    (`in-clause-hooks.md`, abstract landmarks)
movedFrom:
  - from: /discourse-hooks.html#intermediate
  - from: /in-clause-hooks.html#discourse
    to: discourse
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (2): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #discourse: 1 rejection, 8 closed words, 30 grammar row cites (src/grammar/), 1 word test quote (word-test-lists.ts), 1 solver law quote (solver-laws/lists.ts)
- #stacked-discourse: 1 rejection, 4 closed words, 18 grammar row cites (src/grammar/)
- #discourse-placements: 1 rejection, 39 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- discourse-hooks.md
-->

# In fact and anyway {#in-fact-and-anyway}

English *In fact*, *for example*, *among other things*, and *anyway* tie a sentence to what was said before. At the front of a sentence, Ageben uses the same hook spellings as everyday *Additionally* and *Instead* ([hooks](/hooks)). The first section gives them `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, for one sentence among several you could say, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, to point back to an earlier stretch of talk. The second adds two-vowel hooks for *In fact* and *For example*, and the third shows the other places in a sentence where these hooks can sit.

### Opening a sentence with a hook {#discourse}
<!-- Agent summary: discourse hook = a hook at the front of a sentence that ties it to what was said before. `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: `al` *Additionally*, `ol` *In other words*, `el` *Instead*, `ul` *Except*. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = this sentence is one of several you could say there: `am` *Among other things* (one more point among others), `om` *To put it one way* (one way to reword), `em` *Instead, for instance* (one possible replacement), `um` *Except, among other exceptions* (one exception among others). `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = points back to an earlier stretch of talk, not just the last sentence (the one hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} rule, in-clause-hooks#hook-resume: no set, so it resumes what is in play, here the talk so far): `er` *Anyway* (back to the main line after a side topic), `or` *As I said* (say an earlier point again), `ar` *Going back to that* (add to an earlier point, not the last one), `ur` *Never mind that* (drop the last point). `el …` replaces the last claim; `er …` leaves the side topic standing and leaves the topic alone → full return `er xazozor …`. Back to a person or thing, not a line of talk → return to it as the topic (`xazozor`). A discourse hook in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} never stands at the front of a sentence, at the start of a joined clause, right after a linker or right after a stand-in. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #discourse | rows 2fe8b1ea1dc0 | prose eef07cddecd2 | confirmed by agent 2027-01-02, prose changed
rows: 1 (src/grammar/hooks/discourse.ts)
row discourseHookCall | placement | open | rejects discourseHookCall
  slot: hook -n job discourse
  at: leftEdge, afterJoin, afterLinker, afterStandIn
  note: A discourse hook takes `-l`, `-m` or `-r` (*in fact* and *for example* take `-l` or `-m`); on `-n` it gives no guessable sentence-to-sentence glue.
  also cites: discourse-hooks.md#stacked-discourse
  reject: an zalazun vezuvel.
-->

Beginner opened a sentence with `al`, `ol`, `el`, or `ul` to say how it connects to what was said before. A hook in that place is a discourse hook, and this section gives it two more endings. With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the open ending of the [ending traits](knowing.md#ending-traits), it says this sentence is one of several you could say there. With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, a hook on `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`an`, `on`, `en`, `un`) has no reading in that place.

<!-- table-source: closed@hooks.md#discourse-hooks column=2 complete -->
<!-- cheat-sheet: joins-hooks -->
| | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} |
|--|--------|--------|
| `a`{data-form=form.vowelSeries.open} (*additionally*) | `al`: *Additionally, …* | `am`: *Among other things, …* |
| `o`{data-form=form.vowelSeries.back} (*in other words*) | `ol`: *In other words, …* | `om`: *To put it one way, …* |
| `e`{data-form=form.vowelSeries.front} (*instead*) | `el`: *Instead, …* | `em`: *Instead, for instance, …* |
| `u`{data-form=form.vowelSeries.close} (*except*) | `ul`: *Except, …* | `um`: *Except, among other exceptions, …* |

Here is *additionally* with each ending. After `al`, the sentence is a single extra point, and after `am` it is one more point among others:

> `zalazun vezuvel. al zazozon vowurol.`
>
> z-Alazun | v-sleep . additionally | z-Azozon | v-walk
>
> "Alazun sleeps. Additionally, Azozon walks."

> `zalazun vezuvel. am zazozon vowurol.`
>
> z-Alazun | v-sleep . additionally.open | z-Azozon | v-walk
>
> "Alazun sleeps. Among other things, Azozon walks."

The other three vowels take `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} the same way. `om …` gives one way to reword the last claim, `em …` gives one possible replacement for it, and `um …` gives one exception among others.

> `zalazun vezuvel. em zazozon vowurol.`
>
> z-Alazun | v-sleep . instead.open | z-Azozon | v-walk
>
> "Alazun sleeps. Instead, for instance, Azozon walks."

> `zuvayal vowurol. ul zalazun vowurol vul.`
>
> z-family | v-walk . except | z-Alazun | [v-walk | v-not]
>
> "The family walks. Except, Alazun doesn't walk."

> `zuvayal vowurol. um zalazun vowurol vul.`
>
> z-family | v-walk . except.open | z-Alazun | [v-walk | v-not]
>
> "The family walks. Except, among other exceptions, Alazun doesn't walk."

With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, a hook at the front points back to an earlier stretch of talk, not just the last sentence. This is the one [hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} rule](in-clause-hooks.md#hook-resume): when there's nothing listed to pick a member from, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes what is in play, and at the front of a sentence what is in play is the talk so far.

<!-- table-source: closed@discourse-hooks.md#discourse -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `er …` | back to the main line after a side topic | *Anyway, …* | `e`{data-form=form.vowelSeries.front} ≈ replaced (the main thread again) |
| `or …` | say an earlier point again | *As I said, …* | `o`{data-form=form.vowelSeries.back} ≈ still A (the wording again) |
| `ar …` | add to an earlier point, not the last one | *Going back to that, …* | `a`{data-form=form.vowelSeries.open} ≈ add |
| `ur …` | drop the last point | *Never mind that, …* | `u`{data-form=form.vowelSeries.close} ≈ undo |

Suppose you were saying that Azozon walks, turned to a side topic (*Alazun sleeps*), and now want the main line back. `er …` returns to it, and `el …` in the same place would replace the last claim:

> `zalazun vezuvel. er zazozon vowurol.`
>
> z-Alazun | v-sleep . anyway | z-Azozon | v-walk
>
> "Alazun sleeps. Anyway, Azozon walks."

> `zalazun vezuvel. el zazozon vowurol.`
>
> z-Alazun | v-sleep . instead | z-Azozon | v-walk
>
> "Alazun sleeps. Instead, Azozon walks."

`or …` says an earlier point again. `ar …` adds to an earlier point, where `al …` adds a separate point next to the last one.

> `zalazun vezuvel. or zazozon vowurol.`
>
> z-Alazun | v-sleep . as.I.said | z-Azozon | v-walk
>
> "Alazun sleeps. As I said, Azozon walks."

> `zazozon vowurol. ar zalazun vezuvel.`
>
> z-Azozon | v-walk . going.back.to.that | z-Alazun | v-sleep
>
> "Azozon walks. Going back to that, Alazun sleeps."

`ur …` drops the last point:

> `zazozon vowurol. ur zalazun vezuvel.`
>
> z-Azozon | v-walk . never.mind.that | z-Alazun | v-sleep
>
> "Azozon walks. Never mind that: Alazun sleeps."

**Compare with:** `el …` *Instead* replaces the last claim, but `er …` *Anyway* leaves the side topic standing. It also leaves the [topic](topic.md#topic) alone, the one set by an `/x/` word opening a sentence, so after a side topic the full return is `er xazozor …`. To go back to a *person or thing* rather than a line of talk, return to it as the [topic](topic.md#topic-return) (`xazozor`), which also makes it the topic again.

### Opening a sentence with stacked hooks {#stacked-discourse}
<!-- Agent summary: two-vowel hook at the front of a sentence, with no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it: `aol …` = *In fact* / *What's more*, adds a point that goes further than what came before; `ael …` = *For example*, this sentence is one case of what you just said. With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: `aem …` adds *among others*, `aom …` adds *in fact, and maybe more*. No other two-vowel hook opens a sentence: *next*, *by the way*, *on the contrary* → a linker. `al …` adds a separate point next to the last one; `ael …` gives an instance of it; `aol …` goes further. *Such as* inside a clause → `am`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stacked-discourse | rows 3dd7c6841578 | prose 7d471e63cc2f | confirmed by agent 2027-01-02, prose unchanged
rows: 3 (src/grammar/hooks/discourse.ts)
row hookDiscourseStack | placement | allowed | rejects hookDiscourseStack
  slot: vowels backFront job discourse ; vowels closeOpen job discourse ; vowels closeBack job discourse ; vowels closeFront job discourse ; vowels openBack -r job discourse ; vowels openFront -r job discourse
  at: leftEdge, afterJoin, afterLinker, afterStandIn
  accept: zazozon vezuvel. aol zalazun vezuvel.
  teach: zazozon vezuvel. aol zalazun vezuvel. ; zuvayal vowurol. ael zalazun vowurol. ; aem zalazun vowurol
  reject: oel zalazun vezuvel.
row reserved.discourseStackedR | placement | open | rejects hookDiscourseStack
  slot: vowels openBack -r ; vowels openFront -r ; vowels backFront -r ; vowels closeOpen -r ; vowels closeBack -r ; vowels closeFront -r
  note: Extra-noun point-back is assigned; as sentence glue they have no guess (*For example, anyway?* *In fact, as I said?*).
  reject: aor zazozon vowurol.
row reserved.discourseZoneHooks | placement | open | rejects hookDiscourseStack
  slot: vowels backFront -l|m|n ; vowels closeOpen -l|m|n ; vowels closeFront -l|m|n ; vowels closeBack -l|m|n
  note: *Toward*, *out of*, *through* and *against* give no guessable sentence-to-sentence glue.
  reject: oel zalazun vezuvel.
-->

English *In fact, …* or *What's more, …* adds a point that goes further than what came before. At the front of a sentence, with no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, the two-vowel hook **`aol`** does this job. (cue: `ao`{data-form=form.vowelSeries.openBack} ≈ add, ranked upward)

> `zazozon vezuvel. aol zalazun vezuvel.`
>
> z-Azozon | v-sleep . in.fact | z-Alazun | v-sleep
>
> "Azozon sleeps. In fact, Alazun sleeps."

Plain `al` in the same place adds a separate point next to the last one:

> `zazozon vezuvel. al zalazun vezuvel.`
>
> z-Azozon | v-sleep . additionally | z-Alazun | v-sleep
>
> "Azozon sleeps. Additionally, Alazun sleeps."

Opening with **`ael …`** gives English *For example, …*: this sentence is one case of what you just said. (cue: `ae`{data-form=form.vowelSeries.openFront} ≈ add one sample)

> `zuvayal vowurol. ael zalazun vowurol.`
>
> z-family | v-walk . for.example | z-Alazun | v-walk
>
> "The family walks. For example, Alazun walks."

With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `aem …` adds *among others* and `aom …` adds *in fact, and maybe more*. In the example above, `aem zalazun vowurol` would give *For example, among others, Alazun walks.* No other two-vowel hook opens a sentence: for *next*, *by the way*, and *on the contrary*, use a [linker](sentence-linkers.md#sentence-linkers).

**Compare with:** inside a clause, *such as* is `am` (*including, and maybe more*).

### Other places these hooks can sit {#discourse-placements}
<!-- Agent summary: a discourse hook keeps its spellings and vowel meanings in five placements: `HOOK BODY` before a default-statement body (implied `yal`; the Beginner placement); `HOOK yal BODY` or `yal HOOK BODY` next to a written turn marker, with vocatives and interjections before or after the hook (`yazozon al zalazun vowurol` = `al yazozon zalazun vowurol`; `yal al …` = `al yal …`); `… JOIN HOOK BODY` on a later clause, right after a clause `/x/` join and before that clause's body (`A xam al B` = A and additionally B); `… darl HOOK BODY` at the start of a stand-in's sentence, right after the stand-in, as part of that sentence, so it takes nothing back from the main one (`zazozon vezuyol darl el …` = Azozon says that instead …), a run of hooks too; `HOOK LINKER BODY` before an `/x/` linker, applying to the linker and the rest of the sentence together (`al xahom …` = Additionally, therefore …). One connective is enough → plain `al …` or plain `xahom …`. A sentence opening can take a run of discourse hooks of any length, each keeping its meaning (`er al zalazun vowurol` = Anyway, additionally, Alazun walks). So can a later clause, right after the join (`xam al el …`), and the clause after a linker (`xahom al el …`); a hook before the join has no reading. A hook right after a linker is a discourse hook (`xahom al …` = Therefore, additionally …). A hook later in the body, after a turn marker, is an in-clause hook. Packaging a list → prefixed joins (`zal` / `zam` / `val`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #discourse-placements | rows e8d7000af13d | prose 580deaee0dcc | confirmed by agent 2027-01-02, prose changed
rows: 1 (src/grammar/hooks/discourse.ts)
row hookBeforeJoin | placement | allowed | rejects hookBeforeJoin
  slot: !-r job clause
  template: [clause] body:…+ hook:{closed.discourseHook} join:x
  at: beforeJoin, clauseEnd
  also cites: hooks.md#including
  accept: zazozon vowurol xam al zalazun vezuvel.
  teach: zazozon vowurol xam al zalazun vezuvel.
  reject: zazozon vowurol al xam zalazun vezuvel.
-->

Beginner put a discourse hook at the front of a plain statement, which is the second row below. It can sit in four more places, with the same spellings and vowel meanings:

| Placement | Ageben | Notes |
|-----------|--------|-----|
| Before a written turn marker | `HOOK yal BODY` or `yal HOOK BODY` | The written `yal` / `yel` / …; vocatives and interjections may come before or after the hook |
| Before a default-statement body | `HOOK BODY` | `yal` is implied ([speech moves](/firm-soft#firm-or-soft-act)) |
| Later clause under `/x/` | `… JOIN HOOK BODY` | The hook comes right after the join, before that clause's body |
| At the start of a stand-in's sentence | `… darl HOOK BODY` | The hook comes right after the stand-in, and it's part of the stand-in's sentence |
| Before an `/x/` linker | `HOOK LINKER BODY` | The hook applies to the linker and the rest of the sentence together |

A call to someone may come before the discourse hook or right after it, with the same meaning. Here the call comes first, and `al yazozon zalazun vowurol` says the same:

> `zahelan vowurol. yazozon al zalazun vowurol.`
>
> z-Ahelan | v-walk . y-Azozon | additionally | z-Alazun | v-walk
>
> "Ahelan walks. Azozon! Additionally, Alazun walks."

A written turn marker such as `yal` may come before or after the hook: `al yal zalazun vowurol` and `yal al zalazun vowurol` are both `al zalazun vowurol` with its `yal` written out. A hook later in the body is an in-clause hook. In `yal zazozon al zalazun vowurol`, the `al` sits between two subjects, so it is *including*: *Azozon walks, and Alazun does too.*

A sentence opening can take a run of discourse hooks, each right after the one before, as many as you need. Each keeps its meaning:

> `zazozon vezuvel. er al zalazun vowurol.`
>
> z-Azozon | v-sleep . anyway | additionally | z-Alazun | v-walk
>
> "Azozon sleeps. Anyway, additionally, Alazun walks."

On a later clause in a [clause `/x/` join](/joins#clause-joins), the hook goes right after the join, not before it, and before that clause's body: `A xam al B` is *A and additionally B*, as in `zazozon vowurol xam al zalazun vezuvel` *Azozon walks, and additionally Alazun sleeps.* As at the front, a later clause can take a run of discourse hooks right after the join, each keeping its meaning: `zazozon vowurol xam al el zalazun vezuvel` is *Azozon walks, and additionally, instead, Alazun sleeps.*

Before an `/x/` linker (*therefore*, *however*, …), a discourse hook applies to the linker and the rest of the sentence together: `al xahom …` is *Additionally, therefore …*, as in `al xahom zalazun vezuvel`. A hook right after the linker is a discourse hook too, inside the linker's reach: `xahom al zalazun vezuvel` is *Therefore, additionally, Alazun sleeps.* A run of hooks may follow the linker the same way: `xahom al el zalazun vezuvel` is *Therefore, additionally, instead, Alazun sleeps.* When one connective is enough, prefer plain `al …` or plain `xahom …`.

The sentence a [stand-in](/dependents#dependent-clauses) points to opens like any other sentence, so a hook right after the stand-in is a discourse hook too, and a run of hooks may stand there the same way. The hook is part of that sentence, so it takes nothing back from yours. Here the *instead* is Azozon's, and you still say that Ahelan walks:

> `zahelan vowurol. zazozon vezuyol darl el zalazun vowurol.`
>
> z-Ahelan | v-walk . z-Azozon | v-tell | d-that-clause | instead | z-Alazun | v-walk
>
> "Ahelan walks. Azozon says that instead, Alazun walks."

**Compare with:** to join items into a list, use prefixed [joins](/joins#join-series-ending-shared) (`zal` / `zam` / `val` …).

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a hotel lobby

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *elevator* | `ulahol` | 🛗 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *key* | `egewol` |
| *family* | `uvayal` |
| *sit* | `vehohel` |
| *find* | `vumewel` |
| *write* | `varuyol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon finds the key. In fact, Alazun finds the key.*

::: details Show answer
`zazozon degewol vumewel. aol zalazun degewol vumewel.`

z-Azozon | d-key | v-find . in.fact | z-Alazun | d-key | v-find
:::

**2.** *Azozon finds the key. Anyway, Ahelan finds the elevator.*

::: details Show answer
`zazozon degewol vumewel. er zahelan dulahol vumewel.`

z-Azozon | d-key | v-find . anyway | z-Ahelan | d-elevator | v-find
:::

**3.** *Azozon writes, and additionally Alazun sits.*

::: details Show answer
`zazozon varuyol xam al zalazun vehohel.`

[z-Azozon | v-write | x-and.open | additionally | z-Alazun | v-sit]
:::

**4.** *Alazun sits. Never mind that: Azozon finds the key.*

::: details Show answer
`zalazun vehohel. ur zazozon degewol vumewel.`

z-Alazun | v-sit . never.mind.that | z-Azozon | d-key | v-find
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan vehohel. yazozon al zalazun vehohel.`

::: details Show answer
z-Ahelan | v-sit . y-Azozon | additionally | z-Alazun | v-sit

*Ahelan sits. Azozon! Additionally, Alazun sits.*
:::

**2.** `zuvayal vehohel. ael zahelan vehohel.`

::: details Show answer
z-family | v-sit . for.example | z-Ahelan | v-sit

*The family sits. For example, Ahelan sits.*
:::

**3.** `zazozon varuyol. el zalazun varuyol.`

::: details Show answer
z-Azozon | v-write . instead | z-Alazun | v-write

*Azozon writes. Instead, Alazun writes.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon writes. Anyway, Alazun sits.* `zazozon varuyol. er zalazun vehohel.` or `zazozon varuyol. el zalazun vehohel.`

::: details Show answer
`zazozon varuyol. er zalazun vehohel.`

z-Azozon | v-write . anyway | z-Alazun | v-sit

**`er`** goes back to the main line; **`el`** would replace the last claim (*Instead*).
:::

**2.** *Azozon sits. Among other things, Alazun writes.* `zazozon vehohel. am zalazun varuyol.` or `zazozon vehohel. al zalazun varuyol.`

::: details Show answer
`zazozon vehohel. am zalazun varuyol.`

z-Azozon | v-sit . additionally.open | z-Alazun | v-write

Open **-m** adds one of several points; **`al`** is a single extra point (*Additionally*).
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon sits. In fact, Alazun sits.* <!-- lint: error -->`zazozon vehohel. al zalazun vehohel.`

::: details Show answer
`zazozon vehohel. aol zalazun vehohel.`

z-Azozon | v-sit . in.fact | z-Alazun | v-sit

**`al`** adds a separate point (*Additionally*); **`aol`** goes further (*In fact*).
:::

## See also

- Everyday hooks: [Hooks](/hooks)
- Hooks inside the clause: [Hooks inside the clause](/in-clause-hooks)
- Sentence linkers: [Sentence linkers](sentence-linkers.md#sentence-linkers)
- The topic pronoun: [Topic](topic.md)
