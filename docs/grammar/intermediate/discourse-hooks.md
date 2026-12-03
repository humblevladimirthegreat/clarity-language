---
band: intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
Sections named by data:
- #discourse: 1 rejection, 8 closed words, 15 grammar row cites (src/grammar/)
- #stacked-discourse: 4 closed words, 6 grammar row cites (src/grammar/)
- #discourse-placements: 1 rejection, 8 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- discourse-hooks.md
-->

# In fact and anyway {#in-fact-and-anyway}

English *In fact*, *for example*, *among other things*, and *anyway* tie a sentence to what was said before. At the front of a sentence, Ageben uses the same hook spellings as everyday *Additionally* and *Instead* ([hooks](/hooks)). The first section gives them `-m`, for one sentence among several you could say, and `-r`, to point back to an earlier stretch of talk. The second adds two-vowel hooks for *In fact* and *For example*, and the third shows the other places in a sentence where these hooks can sit.

### Opening a sentence with a hook {#discourse}
<!-- Agent summary: discourse hook = a hook at the front of a sentence that ties it to what was said before. `-l`: `al` *Additionally*, `ol` *In other words*, `el` *Instead*, `ul` *Except*. `-m` = this sentence is one of several you could say there: `am` *Among other things* (one more point among others), `om` *To put it one way* (one way to reword), `em` *Instead, for instance* (one possible replacement), `um` *Except, among other exceptions* (one exception among others). `-r` = points back to an earlier stretch of talk, not just the last sentence: `er` *Anyway* (back to the main line after a side topic), `or` *As I said* (say an earlier point again), `ar` *Going back to that* (add to an earlier point, not the last one), `ur` *Never mind that* (drop the last point). `el …` replaces the last claim; `er …` leaves the side topic standing and leaves the topic alone → full return `er xazozor …`. Back to a person or thing, not a line of talk → return to it as the topic (`xazozor`). A hook on `-n` (`an`, `on`, `en`, `un`) has no reading there. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 10 (src/grammar/hooks/discourse.ts)
form al = additionally | job add | set closed.discourseHook
form ol = in other words | job reword | set closed.discourseHook
form el = instead, actually | job replace | set closed.discourseHook
form ul = except | job except | set closed.discourseHook
form am = among other things | job addOpen | set closed.discourseHook
form om = to put it one way | job rewordOpen | set closed.discourseHook
form em = instead, for instance | job replaceOpen | set closed.discourseHook
form um = except, among other exceptions | job exceptOpen | set closed.discourseHook
form er = anyway | job backToMain | set closed.discourseHook
form or = as I said | job restate | set closed.discourseHook
form ar = going back to that | job addToEarlier | set closed.discourseHook
form ur = never mind that | job dropLast | set closed.discourseHook
form aol = in fact, what's more | job goFurther | set closed.discourseHook
form aom = in fact, and maybe more | job goFurtherOpen | set closed.discourseHook
form ael = for example | job instance | set closed.discourseHook
form aem = for example, among others | job instanceOpen | set closed.discourseHook
form a = (no English) | no job | no inventory row
form o = (no English) | no job | no inventory row
form e = (no English) | no job | no inventory row
form u = (no English) | no job | no inventory row
row hook | word | allowed | each member of closed.discourseHook
  slot: {closed.discourseHook}
  reach: none
  reads: link | edge edge:hook | job from the word's row | to by member ar:sentenceBefore, or:sentenceBefore, er:sentenceBefore
  solve: takes edge:hook | no rule of its own
  also cites: discourse-hooks.md#discourse, discourse-hooks.md#discourse, discourse-hooks.md#stacked-discourse, discourse-hooks.md#stacked-discourse, discourse-hooks.md#stacked-discourse, discourse-hooks.md#discourse, discourse-hooks.md#discourse, discourse-hooks.md#discourse
  accept: {member} zalazun vowurol.
row hook.el | word | allowed
  slot: root el {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:replace | to sentenceBefore
  solve: takes edge:hook | no rule of its own | withdraws on(@to)
  accept: el zazozon vowurol.
row hook.em | word | allowed
  slot: root em {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:replaceOpen | to sentenceBefore
  solve: takes edge:hook | no rule of its own | withdraws on(@to)
  accept: em zazozon vowurol.
row hook.ul | word | allowed
  slot: root ul {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:except | to sentenceBefore
  solve: fn excepted
  accept: ul zazozon vowurol.
row hook.um | word | allowed
  slot: root um {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:exceptOpen | to sentenceBefore
  solve: fn excepted
  accept: um zazozon vowurol.
row hook.ur | word | allowed
  slot: root ur {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:dropLast | to sentenceBefore
  solve: takes edge:hook | no rule of its own | withdraws on(@to)
  accept: ur zalazun vezuvel.
row hook.an | placement | open | rejects discourseHookCall
  slot: root a -n job discourse
  at: leftEdge, afterJoin, afterLinker
  note: A discourse hook takes `-l`, `-m` or `-r`; on `-n` it gives no guessable sentence-to-sentence glue.
  reject: an zalazun vezuvel.
row hook.on | placement | open | rejects discourseHookCall
  slot: root o -n job discourse
  at: leftEdge, afterJoin, afterLinker
  note: A discourse hook takes `-l`, `-m` or `-r`; on `-n` it gives no guessable sentence-to-sentence glue.
  reject: on zalazun vezuvel.
row hook.en | placement | open | rejects discourseHookCall
  slot: root e -n job discourse
  at: leftEdge, afterJoin, afterLinker
  note: A discourse hook takes `-l`, `-m` or `-r`; on `-n` it gives no guessable sentence-to-sentence glue.
  reject: en zalazun vezuvel.
row hook.un | placement | open | rejects discourseHookCall
  slot: root u -n job discourse
  at: leftEdge, afterJoin, afterLinker
  note: A discourse hook takes `-l`, `-m` or `-r`; on `-n` it gives no guessable sentence-to-sentence glue.
  reject: un zalazun vezuvel.
-->

Beginner opened a sentence with `al`, `ol`, `el`, or `ul` to say how it connects to what was said before. A hook in that place is a discourse hook, and this section gives it two more endings. With `-m`, it says this sentence is one of several you could say there. A hook on `-n` (`an`, `on`, `en`, `un`) has no reading in that place.

<!-- cheat-sheet: joins-hooks -->
| | `-l` | `-m` |
|--|--------|--------|
| `a` (*additionally*) | `al`: *Additionally, …* | `am`: *Among other things, …* |
| `o` (*in other words*) | `ol`: *In other words, …* | `om`: *To put it one way, …* |
| `e` (*instead*) | `el`: *Instead, …* | `em`: *Instead, for instance, …* |
| `u` (*except*) | `ul`: *Except, …* | `um`: *Except, among other exceptions, …* |

Here is *additionally* with each ending. After `al`, the sentence is a single extra point, and after `am` it is one more point among others:

> `al zazozon vowurol.`
>
> additionally | z-Azozon | v-walk
>
> "Additionally, Azozon walks."

> `am zazozon vowurol.`
>
> additionally.open | z-Azozon | v-walk
>
> "Among other things, Azozon walks."

The other three vowels take `-m` the same way. `om …` gives one way to reword the last claim, `em …` gives one possible replacement for it, and `um …` gives one exception among others.

With `-r`, a hook at the front points back to an earlier stretch of talk, not just the last sentence, the way [`-r`](in-clause-hooks.md#hook-resume) on a hook inside the clause points back to a landmark already named.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `er …` | back to the main line after a side topic | *Anyway, …* | `e` ≈ replaced (the main thread again) |
| `or …` | say an earlier point again | *As I said, …* | `o` ≈ still A (the wording again) |
| `ar …` | add to an earlier point, not the last one | *Going back to that, …* | `a` ≈ add |
| `ur …` | drop the last point | *Never mind that, …* | `u` ≈ undo |

Suppose you were saying that Azozon walks, turned to a side topic, and now want the main line back. `er …` returns to it, and `el …` in the same place would replace the last claim:

> `er zazozon vowurol.`
>
> anyway | z-Azozon | v-walk
>
> "Anyway, Azozon walks."

> `el zazozon vowurol.`
>
> instead | z-Azozon | v-walk
>
> "Instead, Azozon walks."

`or …` says an earlier point again. `ar …` adds to an earlier point, where `al …` adds a separate point next to the last one.

> `or zazozon vowurol.`
>
> as.I.said | z-Azozon | v-walk
>
> "As I said, Azozon walks."

> `ar zalazun vezuvel.`
>
> going.back.to.that | z-Alazun | v-sleep
>
> "Going back to that, Alazun sleeps."

`ur …` drops the last point:

> `ur zalazun vezuvel.`
>
> never.mind.that | z-Alazun | v-sleep
>
> "Never mind that: Alazun sleeps."

**Compare with:** `el …` *Instead* replaces the last claim, but `er …` *Anyway* leaves the side topic standing. It also leaves the [topic](topic.md#topic) alone, the one set by an `/x/` word opening a sentence, so after a side topic the full return is `er xazozor …`. To go back to a *person or thing* rather than a line of talk, return to it as the [topic](topic.md#topic-return) (`xazozor`), which also makes it the topic again.

### Opening a sentence with stacked hooks {#stacked-discourse}
<!-- Agent summary: two-vowel hook at the front of a sentence, with no `/b/` right after it: `aol …` = *In fact* / *What's more*, adds a point that goes further than what came before (cue: `ao` ≈ add, ranked upward); `ael …` = *For example*, this sentence is one case of what you just said (cue: `ae` ≈ add one sample). With `-m`: `aem …` adds *among others*, `aom …` adds *in fact, and maybe more*. No other two-vowel hook opens a sentence: *next*, *by the way*, *on the contrary* → a linker. `al …` adds a separate point next to the last one; `ael …` gives an instance of it; `aol …` goes further. Inside a clause, *such as* = `am`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 5 (src/grammar/hooks/discourse.ts)
form oe = (no English) | no job | no inventory row
form ua = (no English) | no job | no inventory row
form uo = (no English) | no job | no inventory row
form ue = (no English) | no job | no inventory row
form ao = (no English) | no job | no inventory row
form ae = (no English) | no job | no inventory row
row hookDiscourseStack | placement | allowed | rejects hookDiscourseStack
  slot: root oe job discourse ; root ua job discourse ; root uo job discourse ; root ue job discourse ; root ao -r job discourse ; root ae -r job discourse
  at: leftEdge, afterJoin, afterLinker
  accept: aol zalazun vezuvel.
  reject: oel zalazun vezuvel.
row reserved.discourseStackedR | placement | open | rejects hookDiscourseStack
  slot: root ao -r ; root ae -r ; root oe -r ; root ua -r ; root uo -r
  note: Extra-noun point-back is assigned; as sentence glue they have no guess (*For example, anyway?* *In fact, as I said?*).
  reject: aor zazozon vowurol.
row reserved.discourseZoneHooks | placement | open | rejects hookDiscourseStack
  slot: root oe -l|m|n ; root ua -l|m|n ; root ue -l|m|n ; root uo -l|m|n
  note: *Toward*, *out of*, *through* and *against* give no guessable sentence-to-sentence glue.
  reject: oel zalazun vezuvel.
row hook.aon | placement | open | rejects discourseHookCall
  slot: root ao -n job discourse
  at: leftEdge, afterJoin, afterLinker
  note: *In fact* and *for example* take `-l` or `-m`; on `-n` they give no guessable sentence-to-sentence glue.
  reject: aon zalazun vezuvel.
row hook.aen | placement | open | rejects discourseHookCall
  slot: root ae -n job discourse
  at: leftEdge, afterJoin, afterLinker
  note: *In fact* and *for example* take `-l` or `-m`; on `-n` they give no guessable sentence-to-sentence glue.
  reject: aen zalazun vezuvel.
-->

English *In fact, …* or *What's more, …* adds a point that goes further than what came before. At the front of a sentence, with no `/b/` right after it, the two-vowel hook **`aol`** does this job. (cue: `ao` ≈ add, ranked upward)

> `aol zalazun vezuvel.`
>
> in.fact | z-Alazun | v-sleep
>
> "In fact, Alazun sleeps."

Plain `al` in the same place adds a separate point next to the last one:

> `al zalazun vezuvel.`
>
> additionally | z-Alazun | v-sleep
>
> "Additionally, Alazun sleeps."

Opening with **`ael …`** gives English *For example, …*: this sentence is one case of what you just said. (cue: `ae` ≈ add one sample)

> `zuvayal vowurol. ael zalazun vowurol.`
>
> z-family | v-walk . for.example | z-Alazun | v-walk
>
> "The family walks. For example, Alazun walks."

With `-m`, `aem …` adds *among others* and `aom …` adds *in fact, and maybe more*. In the example above, `aem zalazun vowurol` would give *For example, among others, Alazun walks.* No other two-vowel hook opens a sentence: for *next*, *by the way*, and *on the contrary*, use a [linker](sentence-linkers.md#sentence-linkers).

**Compare with:** inside a clause, *such as* is `am` (*including, and maybe more*).

### Other places these hooks can sit {#discourse-placements}
<!-- Agent summary: a discourse hook keeps its spellings and vowel meanings in four placements: `HOOK BODY` before a default-statement body (implied `yal`; the Beginner placement); `HOOK yal BODY` or `yal HOOK BODY` next to a written turn marker, with vocatives and interjections before or after the hook (`yazozon al zalazun vowurol.` = `al yazozon zalazun vowurol.`; `yal al …` = `al yal …`); `… JOIN HOOK BODY` on a later clause, right after a clause `/x/` join and before that clause's body (`A xam al B` = A and additionally B); `HOOK LINKER BODY` before an `/x/` linker, applying to the linker and the rest of the sentence together (`al xahom …` = Additionally, therefore …). One connective enough → plain `al …` or plain `xahom …`. A sentence opening can take a second discourse hook after the first (`er al zalazun vowurol.` = Anyway, additionally, Alazun walks). So can a later clause, right after the join (`xam al el …`); a hook before the join has no reading. A hook right after a linker is a discourse hook (`xahom al …` = Therefore, additionally …). A hook later in the body, after a turn marker, is an in-clause hook. Packaging a list = prefixed joins (`zal` / `zam` / `val`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 4 (src/grammar/hooks/discourse.ts)
form al = additionally | job add | set closed.discourseHook
form ol = in other words | job reword | set closed.discourseHook
form el = instead, actually | job replace | set closed.discourseHook
form ul = except | job except | set closed.discourseHook
form am = among other things | job addOpen | set closed.discourseHook
form om = to put it one way | job rewordOpen | set closed.discourseHook
form em = instead, for instance | job replaceOpen | set closed.discourseHook
form um = except, among other exceptions | job exceptOpen | set closed.discourseHook
form er = anyway | job backToMain | set closed.discourseHook
form or = as I said | job restate | set closed.discourseHook
form ar = going back to that | job addToEarlier | set closed.discourseHook
form ur = never mind that | job dropLast | set closed.discourseHook
form aol = in fact, what's more | job goFurther | set closed.discourseHook
form aom = in fact, and maybe more | job goFurtherOpen | set closed.discourseHook
form ael = for example | job instance | set closed.discourseHook
form aem = for example, among others | job instanceOpen | set closed.discourseHook
row sentence.leftEdge.Hook | placement | allowed
  slot: {closed.discourseHook}
  template: [sentence] (((((call:y - act - {closed.polar}) | (detail:w* hook:{closed.discourseHook})))* (polar:{closed.polar} - root yem {closed.polar}) (((call:y - act - {closed.polar}) | (detail:w* hook:{closed.discourseHook})))*) | ((((call:y - act - {closed.polar}) | (detail:w* hook:{closed.discourseHook})))* ((act:act)){0,2} ((detailAfterAct:w* hookAfterAct:{closed.discourseHook}))*)) body:…*
  reads: link | edge edge:hook | job from the word's row
  prefer: slot hook
  same-as: HOOK yal BODY = yal HOOK BODY
  also cites: discourse-hooks.md#discourse-placements, discourse-hooks.md#discourse-placements
  accept: al zalazun vowurol.
  reject: yaol yal zalazun vowurol.
row sentence.hookUnit.Hook | placement | allowed
  slot: {closed.discourseHook}
  template: [clause] join:x hook:{closed.discourseHook} body:…*
  at: afterJoin (run), afterLinker (run; when after b [forbidden, adjacent])
  reads: link | edge hookJob:discourse | job from the word's row
  predicate: hookJob (kept as code)
  also cites: discourse-hooks.md#discourse-placements
  accept: zazozon vowurol xam al zalazun vezuvel.
row sentence.hookUnit.SecondHook | placement | allowed
  slot: {closed.discourseHook}
  template: [clause] join:x hook:{closed.discourseHook} secondHook:{closed.discourseHook} body:…*
  reads: link | edge hookJob:discourse | job from the word's row
  predicate: hookJob (kept as code)
  accept: zazozon vowurol xam al el zalazun vezuvel.
row hookBeforeJoin | placement | allowed | rejects hookBeforeJoin
  slot: !-r job clause
  template: [clause] body:…+ hook:{closed.discourseHook} join:x
  at: beforeJoin
  accept: zazozon vowurol xam al zalazun vezuvel.
  reject: zazozon vowurol al xam zalazun vezuvel.
-->

Beginner put a discourse hook at the front of a plain statement, which is the second row below. It can sit in three more places, with the same spellings and vowel meanings:

| Placement | Ageben | Notes |
|-----------|--------|-----|
| Before a written turn marker | `HOOK yal BODY` or `yal HOOK BODY` | The written `yal` / `yel` / …; vocatives and interjections may come before or after the hook |
| Before a default-statement body | `HOOK BODY` | `yal` is implied ([speech moves](/firm-soft#firm-or-soft-act)) |
| Later clause under `/x/` | `… JOIN HOOK BODY` | The hook comes right after the join, before that clause's body |
| Before an `/x/` linker | `HOOK LINKER BODY` | The hook applies to the linker and the rest of the sentence together |

A call to someone may come before the discourse hook or right after it, with the same meaning. Here the call comes first, and `al yazozon zalazun vowurol` says the same:

> `yazozon al zalazun vowurol.`
>
> y-Azozon | additionally | z-Alazun | v-walk
>
> "Azozon! Additionally, Alazun walks."

A written turn marker such as `yal` may come before or after the hook: `al yal zalazun vowurol` and `yal al zalazun vowurol` are both `al zalazun vowurol` with its `yal` written out. A hook later in the body is an in-clause hook. In `yal zazozon al zalazun vowurol`, the `al` sits between two subjects, so it is *including*: *Azozon walks, and Alazun does too.*

A sentence opening can take a second discourse hook right after the first. Each keeps its meaning:

> `er al zalazun vowurol.`
>
> anyway | additionally | z-Alazun | v-walk
>
> "Anyway, additionally, Alazun walks."

On a later clause in a [clause `/x/` join](/joins#clause-joins), the hook goes right after the join, not before it, and before that clause's body: `A xam al B` is *A and additionally B*, as in `zazozon vowurol xam al zalazun vezuvel` *Azozon walks, and additionally Alazun sleeps.* As at the front, a later clause can take a second discourse hook right after the first: `zazozon vowurol xam al el zalazun vezuvel` is *Azozon walks, and additionally, instead, Alazun sleeps.*

Before an `/x/` linker (*therefore*, *however*, …), a discourse hook applies to the linker and the rest of the sentence together: `al xahom …` is *Additionally, therefore …*, as in `al xahom zalazun vezuvel`. A hook right after the linker is a discourse hook too, inside the linker's reach: `xahom al zalazun vezuvel` is *Therefore, additionally, Alazun sleeps.* When one connective is enough, prefer plain `al …` or plain `xahom …`.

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
| *sit* | `vehohel` |
| *find* | `vumewel` |
| *write* | `varuyol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *In fact, Alazun finds the key.*

::: details Show answer
`aol zalazun degewol vumewel.`

in.fact | z-Alazun | d-key | v-find
:::

**2.** *Anyway, Ahelan finds the elevator.*

::: details Show answer
`er zahelan dulahol vumewel.`

anyway | z-Ahelan | d-elevator | v-find
:::

**3.** *Azozon writes, and additionally Alazun sits.*

::: details Show answer
`zazozon varuyol xam al zalazun vehohel.`

[z-Azozon | v-write | x-and.open | additionally | z-Alazun | v-sit]
:::

**4.** *Never mind that: Azozon finds the key.*

::: details Show answer
`ur zazozon degewol vumewel.`

never.mind.that | z-Azozon | d-key | v-find
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `yazozon al zalazun vehohel.`

::: details Show answer
y-Azozon | additionally | z-Alazun | v-sit

*Azozon! Additionally, Alazun sits.*
:::

**2.** `ael zahelan vehohel.`

::: details Show answer
for.example | z-Ahelan | v-sit

*For example, Ahelan sits.*
:::

**3.** `el zalazun varuyol.`

::: details Show answer
instead | z-Alazun | v-write

*Instead, Alazun writes.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Anyway, Alazun sits.* `er zalazun vehohel.` or `el zalazun vehohel.`

::: details Show answer
`er zalazun vehohel.`

anyway | z-Alazun | v-sit

**`er`** goes back to the main line; **`el`** would replace the last claim (*Instead*).
:::

**2.** *Among other things, Alazun writes.* `am zalazun varuyol.` or `al zalazun varuyol.`

::: details Show answer
`am zalazun varuyol.`

additionally.open | z-Alazun | v-write

Open **-m** adds one of several points; **`al`** is a single extra point (*Additionally*).
:::

#### Fix it {#intermediate-fix-it}

**1.** *In fact, Alazun sits.* <!-- lint: error -->`al zalazun vehohel.`

::: details Show answer
`aol zalazun vehohel.`

in.fact | z-Alazun | v-sit

**`al`** adds a separate point (*Additionally*); **`aol`** goes further (*In fact*).
:::

## See also

- Everyday hooks: [Hooks](/hooks)
- Hooks inside the clause: [Hooks inside the clause](/in-clause-hooks)
- Sentence linkers: [Sentence linkers](sentence-linkers.md#sentence-linkers)
- The topic pronoun: [Topic](topic.md)
