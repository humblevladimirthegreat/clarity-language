---
band: beginner
checkpoint:
  path: 19
  status: exists
  setting: a bike rack
  introduces: >-
    Fault endings on *because* (`thahul` / `thahum` / `thahur`); act in `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, not the person
  notes: >-
    Recycle = all earlier Beginner. Not iff, only-because, following-sentence **`blarl`** inventory, or CAUSE
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #fault: 2 overlay rows, 21 grammar row cites (src/grammar/)
- #beginner-english-to-ageben: 1 grammar row cite (src/grammar/)
- #beginner-ageben-to-english: 1 grammar row cite (src/grammar/)
- #beginner-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- fault.md
-->

# Fault {#fault-sitting}

### Fault {#fault}
<!-- Agent summary: the ending on the *because* hinge says how much you claim about the reason. `thahum` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}): plain cause, no fault claimed, the ordinary case. `thahul` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}): fault = the reason broke a rule and whoever acted could have done otherwise (both needed). `thahur` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}): one share among others (*partly because*). Contrast set: `zazozon vudurul thahul blarl zalazun vezuyol.`, `zazozon vudurul thahum blarl zalazun vezuyol.`, `zazozon vudurul thahur blarl zalazun vezuyol.` The endings keep their traits (knowing#ending-traits), graded on this hinge: pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the firmest claim (fault), open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} plain cause, displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} one share (an unnamed member among other reasons). Thing or circumstance → a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun in place of `blarl` (`zazozon vudurul thahur blerulal.`), no person to blame; after `thahul` a thing noun is self-defeating (`zazozon vudurul thahul blerulal.` claims a broken rule nobody could have kept) → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. Cause is something a person did → the act goes in the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`blarl` + clause), not the person; a name right after the hinge reads as a named event or place, not the person (`zazozon vudurul thahul blalazun.` = a storm called Alazun, say); fault belongs to the act (*did a wrong thing* ≠ *is bad*). Could not have done otherwise (slipped, never told the rule) → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. Hindsight makes an outcome look avoidable → ask whether it was before `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, for your own acts too. Unsure whether there was fault → `thahum` (#when-unsure). Fault is a claim → hedge it with MAY: right before the hinge it hedges only the link, the reason and any fault, and both events stay claimed (`zazozon vudurul thomam thahul blarl zalazun vezuyol.` = Azozon left, maybe through Alazun's fault for speaking); earlier it covers the whole claim (clause#which-covers-which), both events included (`thomam zazozon vudurul thahul blarl zalazun vezuyol.`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #fault | rows c4e21e2ee378 | prose b9dd37319e51 | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/knowing/may.ts)
pair stance.may right before hinge.because: holds(Out) :- on(Id). holds(Cond) :- on(Id). { maybe(Id) } :- on(Id). holds(cause(Cond, Out)) :- maybe(Id), on(Id). holds(may(cause(Cond, Out))) :- on(Id).
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #fault | rows 300d6d4c2671 | prose b9dd37319e51 | confirmed by agent 2026-12-23, prose changed
rows: 2 (src/grammar/causation/because.ts)
form thahul = because.fault | job becauseFault | set overlay.clauseHinge
form thahur = because.share | job becauseShare | set overlay.clauseHinge
row overlay.becauseFault.stance | word | allowed
  slot: th root becauseFault {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  also cites: fault.md#fault, because-and-iff.md#closed-hinges, review.md#beginner-pick-one, fault.md#fault, fault.md#fault, fault.md#fault, fault.md#fault, fault.md#fault, fault.md#fault, fault.md#fault, fault.md#fault, fault.md#fault, fault.md#fault, because-and-iff.md#closed-hinges
  accept: zazozon vudurul thahul blarl zalazun vezuyol.
  teach: zazozon vudurul thahul blarl zalazun vezuyol. ; zazozon vudurul thomam thahul blarl zalazun vezuyol. ; thomam zazozon vudurul thahul blarl zalazun vezuyol. ; zazozon vudurul thahul blalazun. ; zazozon vudurul thahul blerulal.
row overlay.becauseShare.stance | word | allowed
  slot: th root becauseShare {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  also cites: fault.md#fault, fault.md#fault, fault.md#fault, fault.md#fault
  accept: zazozon vudurul thahur blarl zalazun vezuyol.
  teach: zazozon vudurul thahur blarl zalazun vezuyol. ; zazozon vudurul thahur blerulal.
-->

English *because* names what made something happen without saying anyone did wrong, and *it was their fault* adds the blame. In Ageben you say both with the *because* [hinge](dependents.md#hinges), the word that links a reason to the main sentence, and you change only its ending. You know `thahum`, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, as the plain cause. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you say the reason broke a rule that whoever acted could have kept (someone did wrong), and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} you say it was one cause among others.

<!-- table-source: overlay@fault.md#fault+overlay@dependents.md#hinges column=Ageben -->
<!-- cheat-sheet: why-allowed -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`thahul`** | the reason broke a norm, and whoever acted could have done otherwise | *it's their fault* / *to blame* | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ≈ locked on a broken rule |
| **`thahum`** | the reason made it happen; no fault claimed | *because* | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ≈ the ordinary case |
| **`thahur`** | the reason is one share among others | *partly because* / *played a part* | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} ≈ one wall of several holding it up |

Each ending keeps its [trait](knowing.md#ending-traits), and on this hinge the trait grades how much you claim about the reason. The pinned ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} makes the firmest claim, fault. The open ending `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} claims the plain cause. The displaced ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} makes the reason one share: an unnamed member among other reasons.

Watch the last letter of the hinge in the same sentence three ways:

> `zazozon vudurul thahul blarl zalazun vezuyol.`
>
> z-Azozon | v-departure | [th-because.fault | bl-that-clause] | z-Alazun | v-tell
>
> "Azozon left because Alazun spoke, and Alazun was wrong to."

> `zazozon vudurul thahum blarl zalazun vezuyol.`
>
> z-Azozon | v-departure | [th-because | bl-that-clause] | z-Alazun | v-tell
>
> "Azozon left because Alazun spoke." (no one is to blame)

> `zazozon vudurul thahur blarl zalazun vezuyol.`
>
> z-Azozon | v-departure | [th-because.share | bl-that-clause] | z-Alazun | v-tell
>
> "Alazun's speaking is part of why Azozon left."

The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after the hinge doesn't have to be `blarl` with a clause. A thing or a circumstance goes there as a noun:

> `zazozon vudurul thahur blerulal.`
>
> z-Azozon | v-departure | [th-because.share | bl-rain]
>
> "The rain is part of why Azozon left."

When the cause is something a person did, put the act in the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. English says *it's Alazun's fault* and names Alazun. In Ageben you name what Alazun did: `thahul blarl zalazun vezuyol` *Alazun's speaking is to blame*. The fault then belongs to the act, so you can say *Alazun did a wrong thing* without saying *Alazun is bad*.

A name right after the hinge doesn't blame the person: `zazozon vudurul thahul blalazun.` reads Alazun as a named event or place, such as a storm called Alazun. The rain can be a noun there because there's no person in it to blame.

That is also why `thahul` with a thing noun contradicts itself: `zazozon vudurul thahul blerulal.` claims that the rain broke a rule nobody could have kept, which is no fault at all. A thing or a circumstance takes `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}.

Before you choose `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, check two things: the act broke a rule, and whoever did it could have done otherwise. If they couldn't (they slipped, or nobody had told them the rule), the act is a plain cause, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, or one share among others, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. After something goes badly, people tend to believe it could have been avoided, so ask whether it really could. Ask the same about your own acts. If you still can't tell, say `thahum`, which claims the cause and leaves fault unstated, as with any ending set [when you're not sure](knowing.md#when-unsure).

Fault is still a claim, so you can hedge it. The word for it is [MAY](knowing.md#may), the stance word for *could be so*. Right before the hinge, MAY hedges only the link: the reason and any fault. You still claim that Azozon left and that Alazun spoke:

> `zazozon vudurul thomam thahul blarl zalazun vezuyol.`
>
> z-Azozon | v-departure | th-MAY | [th-because.fault | bl-that-clause] | z-Alazun | v-tell
>
> "Azozon left, and maybe it was Alazun's fault for speaking."

To hedge everything, put MAY earlier in the sentence. There it [covers the whole claim](clause.md#which-covers-which): the leaving, the speaking, and the fault.

> `thomam zazozon vudurul thahul blarl zalazun vezuyol.`
>
> th-MAY | z-Azozon | v-departure | [th-because.fault | bl-that-clause] | z-Alazun | v-tell
>
> "It may be that Azozon left because Alazun spoke, and that Alazun was wrong to."

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a bike rack

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *because* | `thahum` |
| *rain* | `erulal` |
| *departure* | `vudurul` |
| *sit* | `vehohel` |
| *pour* | `vobuvul` |
| *tell* | `vezuyol` |
| *run* | `veruvol` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Alazun ran because Azozon poured, and Azozon was wrong to.*

::: details Show answer
`zalazun veruvol thahul blarl zazozon vobuvul.`

z-Alazun | v-run | [th-because.fault | bl-that-clause] | z-Azozon | v-pour
:::

**2.** *Azozon left because Alazun spoke.* (no one is to blame)

::: details Show answer
`zazozon vudurul thahum blarl zalazun vezuyol.`

z-Azozon | v-departure | [th-because | bl-that-clause] | z-Alazun | v-tell
:::

**3.** *The rain is part of why Azozon left.*

::: details Show answer
`zazozon vudurul thahur blerulal.`

z-Azozon | v-departure | [th-because.share | bl-rain]
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zazozon vudurul thahul blarl zalazun vezuyol.`

::: details Show answer
z-Azozon | v-departure | [th-because.fault | bl-that-clause] | z-Alazun | v-tell

*Azozon left because Alazun spoke, and Alazun was wrong to.*
:::

**2.** `zazozon vudurul thahur blerulal.`

::: details Show answer
z-Azozon | v-departure | [th-because.share | bl-rain]

*The rain is part of why Azozon left.*
:::

**3.** `zazozon vehohel thahum blarl zalazun vobuvul.`

::: details Show answer
z-Azozon | v-sit | [th-because | bl-that-clause] | z-Alazun | v-pour

*Azozon sits because Alazun pours.* (no one is to blame)
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon sits because Alazun pours.* (no one is to blame) `zazozon vehohel thahum blarl zalazun vobuvul.` or `zazozon vehohel thahul blarl zalazun vobuvul.`

::: details Show answer
`zazozon vehohel thahum blarl zalazun vobuvul.`

z-Azozon | v-sit | [th-because | bl-that-clause] | z-Alazun | v-pour

**-m** is the plain cause; **-l** would say the pouring broke a rule Alazun could have kept.
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon left because Alazun spoke, and Alazun was wrong to.* <!-- lint: error -->`zazozon vudurul thahul balazun.`

::: details Show answer
`zazozon vudurul thahul blarl zalazun vezuyol.`

z-Azozon | v-departure | [th-because.fault | bl-that-clause] | z-Alazun | v-tell

Fault names the act after **`blarl`**, not the person.
:::

