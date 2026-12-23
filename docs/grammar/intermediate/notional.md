---
band: intermediate
checkpoint:
  path: 98
  status: exists
  setting: an acting class
  introduces: "**NOTIONAL** **`eyu`** + play follow-up endings"
  notes: >-
    Recycle = all Beginner + earlier Intermediate including knowing Intermediate (channels, holder)
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #as-if: 1 grammar row cite (src/grammar/)
- #notional-as-if-framing: 2 construction homes, 1 overlay row, 3 interpreter classes, 1 frame key, 4 discourse slot cells, 19 grammar row cites (src/grammar/)
- #follow-up-endings-notional: 2 overlay rows, 2 pair-table rules, 2 discourse slot cells, 19 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- notional.md
-->

# As if {#as-if}

English *as if*, *imagine*, and *suppose* talk about a scene that is only imagined. In Ageben you keep the ordinary verb and add NOTIONAL. Its ending says what the imagining is for: a rehearsal, a plain picture, or a passing *what if*.

### Imagining a scene (*as if*) {#notional-as-if-framing}
<a id="notional"></a>
<a id="notional-mood"></a>
<!-- Agent summary: NOTIONAL = root `eyu` + ending as a `/th/` word (default `theyum`) beside the ordinary verb: the sentence describes an imagined scene and makes no claim that it happens (*imagine*, *as if*, *for the sake of argument*): `zazozon theyum vowurol.` vs plain `zazozon vowurol.` (a claim). *Could be* → MAY, a guess (`zazozon thomam vowurol.`). Carries forward as a world frame (vs the ground frame of a channel or holder, evidentiality#carry-forward, which a question skips): later claims stay in the scene, a question enters it by repeating `theyum`; so a made-up story or a supposition runs over several sentences (`zazozon theyum vowurol. zazozon vehohel. zazozon vozuyel.`); *once upon a time* = NOTIONAL on the first sentence; it ends a channel carried from an earlier sentence. Either speaker can ask inside a supposition, with NOTIONAL on the question, until the frame that carries it ends (`zazozon theyum vowurol. yel theyum vozuyel zazozon.` = imagine Azozon walking; in that scene, is Azozon singing?; without `theyum`, `yel vozuyel zazozon.` asks whether Azozon really sings); a question inside a quote is the quoted speaker's. A legend passed on as true → REPORTED (often + hand count), never NOTIONAL. ≠ likeness `hewem` (a real walk whose manner matches the model: `zazozon hewem bladozal vowurol.`); ≠ proxy `hanem` (a real telling, Azozon still the teller: `zazozon hanem blalazun vezuyol.`). A counted noun (*five dogs*) in `/b/` right after NOTIONAL = not a sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #notional-as-if-framing | rows 3385428484e3 | prose f76074f14e3b | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/residue/core.ts)
form theyum = NOTIONAL | job notional | set overlay.notional
form theyur = NOTIONAL-suppose | job notionalSuppose | set overlay.notional
form theyul = NOTIONAL-rehearse | job notionalRehearse | set overlay.notional
family notional | seat body | order text | forms overlay:notional:stance/clause, overlay:notional:nextDescriber/adjective
  covers: view (premises wrapped)
  carries: supposition
  in a short reply: dropped
  asks: changes what a question asks
  boundary: outerFrames
row resolve.carry.notional | binding | allowed
  slot: th {overlay.notional}
  depends on: priorSentence
  reads: link | key carry:notional
  also cites: notional.md#notional-as-if-framing, notional.md#follow-up-endings-notional, notional.md#follow-up-endings-notional
  accept: zazozon theyum vowurol. zazozon vehohel.
  teach: zazozon theyum vowurol. zazozon vehohel. ; zazozon theyum vowurol. zazozon vehohel. zazozon vozuyel. ; zazozon theyur gwozeduyol. xahol zazozon veduyol. zazozon veduyol thanam thohem blarl zazozon gwozeduyol.
row resolve.supposition | binding | allowed
  slot: th {overlay.notional}
  depends on: priorSentence
  reads: link | key link:supposition
  also cites: notional.md#notional-as-if-framing
  accept: zazozon theyum vowurol. yel theyum vozuyel zazozon.
  teach: zazozon theyum vowurol. yel theyum vozuyel zazozon.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Backs or frames the claim](/clause#which-covers-which) · Carry: [your later statements, until you write out the statement word](evidentiality.md#carry-forward)*
<!-- /trait-badge -->

English *imagine …*, *as if …*, and *for the sake of argument* introduce a scene that is only imagined. Say the sentence as you would for a real scene, with its ordinary verb, and add **`eyu`** plus an ending on `/th/`. This word is called **NOTIONAL**, and its default form is `theyum`. The sentence now describes an imagined scene and makes no claim that it happens, so a pretend walk still uses the ordinary verb *walk*. (cue: same root as `eyul` *theater*: a scene on a stage is acted, and nobody claims it happens)

> `zazozon theyum vowurol.`
>
> z-Azozon | th-NOTIONAL | v-walk
>
> "Imagine Azozon walking."

Without `theyum`, `zazozon vowurol.` claims that Azozon is walking.

**For *could be*, use:** [MAY](/knowing#may). `zazozon thomam vowurol.` is the guess *Azozon may be walking*. `zazozon theyum vowurol.` is no guess: the walk is only imagined.

A counted noun such as *five dogs* has no job in `/b/` right after NOTIONAL, so it isn't a sentence there.

NOTIONAL carries forward like a channel or a holder, but not as a [ground frame](evidentiality.md#carry-forward), which a question skips. It is a **world frame**: your later claims with no channel stay in the imagined scene, and a question enters the scene when it repeats `theyum`. So a story you make up, or a supposition you reason through, runs over several sentences. *Once upon a time* is NOTIONAL on the first sentence.

> `zazozon theyum vowurol. zazozon vehohel. zazozon vozuyel.`
>
> z-Azozon | th-NOTIONAL | v-walk . z-Azozon | v-sit . z-Azozon | v-sing
>
> "Imagine Azozon walking. Azozon sits down. Azozon sings."

NOTIONAL also ends a channel carried from an earlier sentence: from there on, the imagined scene carries. Either speaker can ask inside a supposition, with NOTIONAL on the question, until the supposition ends.

> `zazozon theyum vowurol. yel theyum vozuyel zazozon.`
>
> z-Azozon | th-NOTIONAL | v-walk . y-question | th-NOTIONAL | v-sing | z-Azozon
>
> "Imagine Azozon walking. In that scene, is Azozon singing?"

Without `theyum`, `yel vozuyel zazozon.` asks whether Azozon really sings. A question inside a [quote](/spans#writing) is the quoted speaker's, so it doesn't ask inside your supposition.

A legend that people pass on as true is not NOTIONAL. It is REPORTED, the channel for what someone said or wrote, often with a [hand count](evidentiality.md#hand-depth), the number that says how far the report is from the event.

**Compare with:** likeness and proxy, where the event is real. `zazozon hewem bladozal vowurol.`, *Azozon walks like a duck*, is a real walk; only its manner matches the model ([likeness](/relations#likeness) `hewem`). *As if they walk*, with NOTIONAL, makes no claim that the walk is real. `zazozon hanem blalazun vezuyol.`, *Azozon speaks on behalf of Alazun*, is a real telling, and Azozon is still the teller ([proxy](/relations#proxy) `hanem`).

### Follow-up endings (NOTIONAL) {#follow-up-endings-notional}
<!-- Agent summary: ending on NOTIONAL = what the imagining is for, on the settled-to-passing scale (as on MAY and PLAN): `theyul` rehearse a possible scene to prepare for action (`zahelan theyul vozuyel.` = practices singing); `theyum` picture it with no further purpose, the default and the one to use when unsure (`zahelan theyum vozuyel.`); `theyur` try out a *what if* for the moment (`zahelan theyur vozuyel.`, `zazozon theyur varuyol.`). `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → an ordinary name. Reasoning from a premise you do not grant: suppose it with `theyur`; the supposition carries, so every later step stays supposed; to keep what you found, state the link with its own channel, which ends the supposition (`zazozon theyur gwozeduyol. xahol zazozon veduyol. zazozon veduyol thanam thohem blarl zazozon gwozeduyol.`). Beside a holder word, in either order, the holder's view covers the scene, so the imagining is the holder's: `zalazun theyomazozon theyum vudurul.` = going by clues, Azozon pictures Alazun leaving; no claim that Alazun left or that Azozon thinks so. Beside a feeling word on the clause, the earlier covers the later: `zalazun theyum vudurul thawethumam.` = the feeling is part of the imagined scene, not claimed; `thawethumam zalazun theyum vudurul.` = a feeling you have now, about the scene you imagine; a feeling word on `/w/` before `goyom` is covered in either order (`zalazun theyum wawethumam goyom.`). Under a NOTIONAL carried from an earlier sentence, a feeling word is inside the scene (`zalazun theyum vudurul. zazozon vowurol thawethumam.`); a feeling felt now goes before a `theyum` of its own (`zalazun theyum vudurul. thawethumam zazozon theyum vowurol.`). As a comparison bar NOTIONAL ranks against the imagined case (*than imagined*); never after `uom`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #follow-up-endings-notional | rows 75ad22831d9c | prose 67ccb6241dd7 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/knowing/holder.ts)
pair holder over notional: holds(view(H, view(S, T))) :- on(Id). % trace Id
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #follow-up-endings-notional | rows bcdc88c0079f | prose 67ccb6241dd7 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/residue/core.ts)
form theyum = NOTIONAL | job notional | set overlay.notional
form theyur = NOTIONAL-suppose | job notionalSuppose | set overlay.notional
form theyul = NOTIONAL-rehearse | job notionalRehearse | set overlay.notional
row overlay.notional.stance | word | allowed | each member of overlay.notional
  slot: th {overlay.notional}
  reads: frame:notional | family notional | reach clause | key overlay:notional:stance
  prefer: implied when absent: carried
  solve: fn wrapOf
  also cites: notional.md#follow-up-endings-notional, notional.md#notional-as-if-framing, notional.md#follow-up-endings-notional, review-intermediate.md#intermediate-pick-one, notional.md#notional-as-if-framing, notional.md#follow-up-endings-notional, notional.md#follow-up-endings-notional, notional.md#follow-up-endings-notional, notional.md#follow-up-endings-notional, notional.md#follow-up-endings-notional
  accept: zahelan th{member} vozuyel.
  teach: zalazun theyum vowurol. ; zazozon theyum vowurol. ; zahelan theyul vozuyel. ; zalazun theyomazozon theyum vudurul.
  reject: zazozon vowurol uom th{member}. (zoneKind)
-->

English *let's practice …*, *imagine …*, and *what if …* differ in what the imagining is for. The ending on NOTIONAL says it. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you rehearse a scene to prepare for doing it, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you picture it with no further purpose, and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} you try out a *what if* for the moment. The three are the [settled-to-passing scale](/knowing#settled-to-passing), as on MAY and [PLAN](/intention#plan-predict), read as what the imagining is for. With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the word is an ordinary [name](proper-names.md#proper-name--n).

<!-- table-source: overlay@notional.md#follow-up-endings-notional column=3 -->
| Word | Graded on | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing |
|------|-----------|--------------|-------------|--------------|
| NOTIONAL | what the imagining is for | `theyul` rehearse a possible scene to prepare for action: *let's practice …* / *try acting as if …* | `theyum` picture a scene with no further purpose: *imagine …* / *as if …* | `theyur` try out a possibility or assumption, for now: *suppose …* / *what if …?* |

[When you're not sure](/knowing#when-unsure), use `theyum`. Here's the same scene with each ending:

> `zahelan theyul vozuyel.`
>
> z-Ahelan | th-NOTIONAL-rehearse | v-sing
>
> "Ahelan practices singing." (an imagined run-through, to prepare)

> `zahelan theyum vozuyel.`
>
> z-Ahelan | th-NOTIONAL | v-sing
>
> "Imagine Ahelan singing."

> `zahelan theyur vozuyel.`
>
> z-Ahelan | th-NOTIONAL-suppose | v-sing
>
> "Suppose Ahelan sings."

To reason from a premise you do not grant, suppose it with `theyur`:

> `zazozon theyur varuyol.`
>
> z-Azozon | th-NOTIONAL-suppose | v-write
>
> "Suppose Azozon writes."

The supposition carries, so every step after it stays supposed. To keep what you found, state the *if … then* link as a claim with its own [channel](evidentiality.md#deduction), which ends the supposition. Below, the first two sentences are supposed, and the third states the link with `thanam`, DEDUCED:

> `zazozon theyur gwozeduyol. xahol zazozon veduyol. zazozon veduyol thanam thohem blarl zazozon gwozeduyol.`
>
> z-Azozon | th-NOTIONAL-suppose | g-role-agent-teach . x-it-follows | z-Azozon | v-teach . z-Azozon | v-teach | th-DEDUCED | [th-if | bl-that-clause] | z-Azozon | g-role-agent-teach
>
> "Suppose Azozon is a teacher. Then Azozon teaches. So if Azozon is a teacher, it follows that Azozon teaches."

NOTIONAL can sit in a clause that names a [holder](holder.md#naming-a-holder), before the holder word or after it. The holder's view covers the imagined scene, so the imagining is theirs:

> `zalazun theyomazozon theyum vudurul.`
>
> z-Alazun | th-CLUES-Azozon | th-NOTIONAL | v-departure
>
> "Going by clues, Azozon pictures Alazun leaving."

The sentence doesn't say that Alazun left, or that Azozon thinks so.

A [feeling word](how-you-feel.md#feeling-no-object) on the clause and NOTIONAL follow the usual rule for order: [the earlier word covers the later](/clause#which-covers-which). With NOTIONAL first, the feeling is part of the imagined scene, and you don't claim to feel it:

> `zalazun theyum vudurul thawethumam.`
>
> z-Alazun | th-NOTIONAL | v-departure | th-relatedness-unmet-modifiable-STAYING-LINGERING
>
> "Imagine Alazun leaving, and me missing the connection and sitting with that."

With the feeling word first, you have the feeling now, and it is about the scene you imagine:

> `thawethumam zalazun theyum vudurul.`
>
> th-relatedness-unmet-modifiable-STAYING-LINGERING | z-Alazun | th-NOTIONAL | v-departure
>
> "Picturing Alazun leaving costs me connection, and I'm sitting with it." (the leaving is imagined; the feeling is real)

A feeling word on `/w/` before [`goyom`](how-you-feel.md#feeling-about-a-thing) is part of what the sentence says about its noun, so NOTIONAL covers it wherever it sits: `zalazun theyum wawethumam goyom.` and `zalazun wawethumam goyom theyum.` both mean *imagine Alazun costing you connection*.

A NOTIONAL carried from an earlier sentence comes before everything in the later one, so it covers a feeling word there too. The feeling is part of the imagined scene, as with NOTIONAL first in one sentence. A rehearsal can run over several sentences, and its feelings stay imagined:

> `zalazun theyum vudurul. zazozon vowurol thawethumam.`
>
> z-Alazun | th-NOTIONAL | v-departure . z-Azozon | v-walk | th-relatedness-unmet-modifiable-STAYING-LINGERING
>
> "Imagine Alazun leaving. Azozon walks, and I miss the connection and sit with that." (the feeling is imagined too)

For a feeling you have now inside such a scene, put the feeling word before a `theyum` of its own, as in one sentence:

> `zalazun theyum vudurul. thawethumam zazozon theyum vowurol.`
>
> z-Alazun | th-NOTIONAL | v-departure . th-relatedness-unmet-modifiable-STAYING-LINGERING | z-Azozon | th-NOTIONAL | v-walk
>
> "Imagine Alazun leaving. Picturing Azozon walking costs me connection, and I'm sitting with it." (the feeling is real)

NOTIONAL can be a comparison [bar](bars.md#bars), the value you rank against. There it ranks against the imagined case: `theyum zol` is *than imagined*. It doesn't follow [`uom`](contrary-to.md#contrary-to-stance) *contrary to*: an imagined scene is not something the event could go against.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** an acting class

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *juggle* | `vahuval` | 🤹 from *juggle* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *walk* | `vowurol` |
| *sing* | `vozuyel` |
| *write* | `varuyol` |
| *departure* | `vudurul` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Imagine Azozon juggling.*

::: details Show answer
`zazozon theyum vahuval.`

z-Azozon | th-NOTIONAL | v-juggle
:::

**2.** *Ahelan practices singing.*

::: details Show answer
`zahelan theyul vozuyel.`

z-Ahelan | th-NOTIONAL-rehearse | v-sing
:::

**3.** *Suppose Azozon writes.*

::: details Show answer
`zazozon theyur varuyol.`

z-Azozon | th-NOTIONAL-suppose | v-write
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun theyum vahuval.`

::: details Show answer
z-Alazun | th-NOTIONAL | v-juggle

*Imagine Alazun juggling.*
:::

**2.** `zahelan theyul vahuval.`

::: details Show answer
z-Ahelan | th-NOTIONAL-rehearse | v-juggle

*Ahelan practices juggling.*
:::

**3.** `zalazun theyum vowurol.`

::: details Show answer
z-Alazun | th-NOTIONAL | v-walk

*Imagine Alazun walking.*
:::

**4.** `zalazun theyum vahuval. zalazun vozuyel.`

::: details Show answer
z-Alazun | th-NOTIONAL | v-juggle . z-Alazun | v-sing

*Imagine Alazun juggling. Alazun sings.* (the singing is imagined too)
:::

**5.** `zahelan theyum vowurol. yel theyum vahuval zahelan.`

::: details Show answer
z-Ahelan | th-NOTIONAL | v-walk . y-question | th-NOTIONAL | v-juggle | z-Ahelan

*Imagine Ahelan walking. In that scene, is Ahelan juggling?*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Ahelan practices singing.* `zahelan theyul vozuyel.` or `zahelan theyum vozuyel.`

::: details Show answer
`zahelan theyul vozuyel.`

z-Ahelan | th-NOTIONAL-rehearse | v-sing

NOTIONAL with **-l** is a rehearsal; **-m** only imagines the singing.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Imagine Ahelan leaving.* <!-- lint: error -->`zahelan thomam vudurul.`

::: details Show answer
`zahelan theyum vudurul.`

z-Ahelan | th-NOTIONAL | v-departure

**`thomam`** is *could be*; an imagined scene is **`theyum`**.
:::
