---
band: intermediate
checkpoint:
  path: 71
  status: exists
  setting: a board meeting
  introduces: "**ATTEMPT** **`owa`** commitment; fallback **`xen`**"
  notes: >-
    Top up the existing checkpoint: its DECISION items moved with the H3 to `want-and-decide.md`, so it is short of
    English → Ageben, Ageben → English, and decision items, and `review-intermediate.md` has no item for this page
    (its DECISION item now links `want-and-decide.md`): add one for ATTEMPT. Ability **`xa`{data-form=form.wordMark.compoundSeam+form.vowelSeries.open}/`xe`{data-form=form.wordMark.compoundSeam+form.vowelSeries.front}/`xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back}/`xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close}** is
    Beginner on `can-and-cant.md`. Recycle Beginner PLAN. WANT and DECISION are Intermediate on `want-and-decide.md`,
    after this sitting. List verb **`ven`** only if already taught in this stage
movedFrom:
  - from: /ability.html
    note: Public URL after renaming ability.md to try.md.
  - from: /try.html#try
    to: trying
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #try-sitting: 1 grammar row cite (src/grammar/)
- #trying: 3 overlay rows, 1 interpreter class, 1 frame key, 17 grammar row cites (src/grammar/)
- #fallback: 10 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- try.md
-->

# Try {#try-sitting}

English *try to* says that someone attempts an act, and *failing that* says what comes next if the attempt fails. In Ageben, an `/h/` word before the verb marks the attempt and how committed it is. A clause join then adds a backup that is used only if the attempt fails.

### Saying someone tries {#trying}
<!-- Agent summary: attempt = `howa` + ending, an `/h/` word before the ordinary verb: `zazozon howam varuyol.` = Azozon tries to write. Says the attempt happens, not whether it works; without it the act itself is reported (`zazozon varuyol.`). Intention adverb: about the whole clause; next to another such word, the earlier covers the later (`zazozon thomam howam varuyol.` = Azozon may be trying to write). Not a stance, no holder, since others can watch an attempt: `zazozon howam vowurol.` = Azozon tries to walk, where PLAN is the speaker's (`zazozon thagom vowurol.` = I plan for Azozon to walk). The root never goes on `/v/` in front of the verb: two verbs in one clause is not a sentence. As a plain noun the root keeps its meaning (`zowal` a tube). Endings = commitment, on the settled-to-passing scale (knowing.md#settled-to-passing; `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} kept up until the question is settled, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} made right now, as a sample): `howal` committed (keeps trying until it works or is ruled out); `howam` a real go (proper effort, dropped if a fair try fails; the middle, the form when unsure, knowing.md#when-unsure); `howar` trial run (low-stakes probe, failing is useful to know; use it to lower the stakes); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary name. Nothing goes in `/b/` right after `howal`, `howam` or `howar`: a noun, a name, an offset from now or a date there = not a sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #trying | rows 2901066987bd | prose d40f060d65d0 | confirmed by agent 2026-12-23, prose changed
rows: 1 (src/grammar/intention/core.ts)
form howal = ATTEMPT-committed | job attemptCommitted | set overlay.attempt
form howam = ATTEMPT-real-go | job attemptRealGo | set overlay.attempt
form howar = ATTEMPT-trial | job attemptTrial | set overlay.attempt
row overlay.attempt.adverb | word | allowed | each member of overlay.attempt
  slot: h {overlay.attempt}
  its /b/: none
  reads: frame:intention | family intention | reach clause | key overlay:attempt:adverb
  prefer: slot late
  also cites: try.md#fallback
  accept: zazozon h{member} varuyol.
  teach: zazozon howar vowurol xen zazozor vozuyel. ; zazozon howam varuyol. ; zazozon thomam howam varuyol.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which) · Doubling: [with another of its kind, the earlier covers the later](/clause#which-covers-which)*
<!-- /trait-badge -->

To say that someone is trying to do something (*Azozon tries to write*), keep the ordinary verb and put **`howa`** plus an ending before it, as an `/h/` word. The ending says how committed the attempt is. The sentence says that the attempt happens and doesn't say whether it works, so you can report an attempt without claiming how it turned out. (cue: same root as `owal` *tube*: you try a sample in a tube to see what happens)

> `zazozon howam varuyol.`
>
> z-Azozon | h-ATTEMPT-real-go | v-write
>
> "Azozon tries to write."

Take `howam` out, and the same words report the writing itself:

> `zazozon varuyol.`
>
> z-Azozon | v-write
>
> "Azozon writes."

English *tries to write* looks like one verb in front of another. In Ageben the attempt is the `/h/` word, and `varuyol` is still the only verb. Don't put the root on `/v/` in front of it: `vowal` right before `varuyol` makes two verbs in one clause, and that is not a sentence. As a plain noun, the root keeps its own meaning (`zowal` *a tube*).

`howam` is an [intention adverb](/can-and-cant#intention-adverbs). An ordinary adverb such as `hadurom` *hastily* tells how the action happens, and an intention adverb is about the whole clause. So next to another word about the whole clause, the earlier of the two covers the later ([which word covers which](/clause#which-covers-which)). Here MAY comes first, and the guess is about the attempt:

> `zazozon thomam howam varuyol.`
>
> z-Azozon | th-MAY | h-ATTEMPT-real-go | v-write
>
> "Azozon may be trying to write."

[PLAN](/intention#plan-predict) goes before the verb too, but it is a stance: the plan is the speaker's, even when someone else does the act. An attempt is something others can watch, so it isn't a stance and needs no holder (no one named whose view it gives). Compare the same sentence with each word:

> `zazozon thagom vowurol.`
>
> z-Azozon | th-plan-itinerary | v-walk
>
> "I plan for Azozon to walk."

> `zazozon howam vowurol.`
>
> z-Azozon | h-ATTEMPT-real-go | v-walk
>
> "Azozon tries to walk."

Nothing goes in `/b/` right after `howam`, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence.

#### Endings: commitment
<a id="attempt-commitment"></a>

English *keeps trying*, *gives it a real go*, and *gives it a shot* say how far an attempt will go. On `owa`, the endings say the same: they are the [settled-to-passing scale](/knowing#settled-to-passing), read as commitment.

`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is an attempt kept up until the question is settled, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is one made right now, as a sample. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the middle: a proper effort, dropped if a fair try fails. When you're unsure how committed an attempt is, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the best guess ([when unsure](/knowing#when-unsure)). With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the word is an ordinary [name](proper-names.md#proper-name--n).

<!-- table-source: overlay@try.md#trying column=3 -->
| Word | Graded on | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing |
|------|-----------|--------------|-------------|--------------|
| ATTEMPT | commitment | **`howal`** committed: *keeps trying to …* until it works or is ruled out | **`howam`** a real go: *tries to …*, a proper effort, dropped if a fair try fails | **`howar`** trial run: *tries out …* / *gives … a shot*, a low-stakes probe, and failing is useful to know |

The first example on this page used `howam`. Here is the same sentence with the other two endings:

> `zazozon howal varuyol.`
>
> z-Azozon | h-ATTEMPT-committed | v-write
>
> "Azozon keeps trying to write."

> `zazozon howar varuyol.`
>
> z-Azozon | h-ATTEMPT-trial | v-write
>
> "Azozon gives writing a try."

Use the trial run (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) when you want to lower the stakes, for yourself or for someone else, because a trial that fails still tells you something.

> `zalazun howar vozuyel.`
>
> z-Alazun | h-ATTEMPT-trial | v-sing
>
> "Alazun gives singing a try."

Use `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for an attempt that goes on until the act works or is ruled out:

> `zalazun howal vowurol.`
>
> z-Alazun | h-ATTEMPT-committed | v-walk
>
> "Alazun keeps trying to walk."

### Failing that: a backup {#fallback}
<a id="or-else"></a>
<!-- Agent summary: *try A; failing that, B* = clause join `xen` between the attempt and the backup: `zazozon howar vowurol xen zazozor vozuyel.`; as with any `xen`, the backup is used only if the attempt before it fails, so exactly one of them holds. An intention adverb covers only its own clause: the backup is plain unless it takes its own (`zazozon howar vowurol xen zazozor howal vozuyel.` = probe the first, commit to the backup). A fully prepared PLAN (`thagol`) already has backups; to name them, chain the clauses with `xen`, first choice first, PLAN on each: `zuwen thagol vowurol xen zuwen thagol vozuyel xen zuwen thagol vezuvel.` Near misses: plain *or* `xel` has no first choice and no backup (`zazozon howar vowurol xel zazozor vozuyel.`); ability (`zazozon varuyoxal.`) says whether someone can, an attempt makes no claim either way; PLAN = intention before acting, attempt = acting with the outcome open. -->

For *try A; failing that, B*, put the clause join `xen` ([clause sequence](/clause-sequence#clause-sequence)) between the attempt and the backup. As with any `xen`, the backup applies only if the attempt before it fails, so exactly one of them holds.

> `zazozon howar vowurol xen zazozor vozuyel.`
>
> [z-Azozon | h-ATTEMPT-trial | v-walk | x-or-else | z-←Azozon | v-sing]
>
> "Azozon gives walking a try; failing that, Azozon sings."

An intention adverb covers only its own clause, so the backup above is a plain *Azozon sings*. Each clause takes its own, so you can probe the first option and commit to the backup:

> `zazozon howar vowurol xen zazozor howal vozuyel.`
>
> [z-Azozon | h-ATTEMPT-trial | v-walk | x-or-else | z-←Azozon | h-ATTEMPT-committed | v-sing]
>
> "Azozon gives walking a try; failing that, Azozon keeps trying to sing."

A fully prepared [PLAN](/intention#plan-predict) (`thagol`) already has backups. To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:

> `zuwen thagol vowurol xen zuwen thagol vozuyel xen zuwen thagol vezuvel.`
>
> [z-speaker | th-plan-atlas | v-walk | x-or-else | z-speaker | th-plan-atlas | v-sing | x-or-else | z-speaker | th-plan-atlas | v-sleep]
>
> "My plan is to walk; failing that, to sing; failing that, to sleep."

**Compare with:** [ability](/can-and-cant#ability) says whether someone *can* do something, as in `zazozon varuyoxal.` (*Azozon can write*); an attempt makes no claim either way. [PLAN](/intention#plan-predict) is intention before acting, and an attempt is acting with the outcome open.

**Not the same job as:** plain *or*, `xel` ([clause joins](/joins#clause-joins)), which has no first choice and no backup. Here it is in the first example, in place of `xen`:

> `zazozon howar vowurol xel zazozor vozuyel.`
>
> [z-Azozon | h-ATTEMPT-trial | v-walk | x-or-exactly-one | z-←Azozon | v-sing]
>
> "Azozon gives walking a try, or Azozon sings: exactly one of the two."

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a board meeting

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *attempt-real-go* | `howam` | 🧪 from *tube*: try a sample |

**Review:**

| English | Ageben |
|---------|--------|
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *write* | `varuyol` |
| *tell* | `vezuyol` |
| *sing* | `vozuyel` |
| *pencil* | `obewol` |
| *pay* | `varal` |
| *wait* | `vabahom` |
| *stand* | `vuzuvel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Ahelan gives speaking a try.*

::: details Show answer
`zahelan howar vezuyol.`

z-Ahelan | h-ATTEMPT-trial | v-tell
:::

**2.** *Ahelan commits to trying to pay.*

::: details Show answer
`zahelan howal varal.`

z-Ahelan | h-ATTEMPT-committed | v-pay
:::

**3.** *Alazun tries out writing with a pencil.*

::: details Show answer
`zalazun howar varuyol aol blobewol.`

z-Alazun | h-ATTEMPT-trial | v-write | [using | bl-pencil]
:::

**4.** *Alazun tries to wait; failing that, Alazun stands.*

::: details Show answer
`zalazun howam vabahom xen zalazur vuzuvel.`

[z-Alazun | h-ATTEMPT-real-go | v-wait | x-or-else | z-←Alazun | v-stand]
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun howar vozuyel xen zalazur varuyol.`

::: details Show answer
[z-Alazun | h-ATTEMPT-trial | v-sing | x-or-else | z-←Alazun | v-write]

*Alazun gives singing a try; failing that, Alazun writes.*
:::

**2.** `zahelan howal varuyol xen zahelar varal.`

::: details Show answer
[z-Ahelan | h-ATTEMPT-committed | v-write | x-or-else | z-←Ahelan | v-pay]

*Ahelan keeps trying to write; failing that, Ahelan pays.*
:::

**3.** `zahelan thagol varal xen zahelan thagol vabahom.`

::: details Show answer
[z-Ahelan | th-plan-atlas | v-pay | x-or-else | z-Ahelan | th-plan-atlas | v-wait]

*Ahelan's plan is to pay; failing that, to wait.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Alazun keeps trying to write.* `zalazun howal varuyol.` or `zalazun howar varuyol.`

::: details Show answer
`zalazun howal varuyol.`

z-Alazun | h-ATTEMPT-committed | v-write

**-l** commits to the attempt; **-r** is only a trial run.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Ahelan gives paying a shot.* <!-- lint: error -->`zahelan howal varal.`

::: details Show answer
`zahelan howar varal.`

z-Ahelan | h-ATTEMPT-trial | v-pay

*Gives … a shot* is a trial run, **-r**; **-l** would commit to the attempt.
:::

**2.** *Alazun tries to write.* <!-- lint: error -->`zalazun vowal varuyol.`

::: details Show answer
`zalazun howam varuyol.`

z-Alazun | h-ATTEMPT-real-go | v-write

The attempt is the `/h/` word **`howam`**; the root on `/v/` in front of **`varuyol`** puts two verbs in one clause.
:::
