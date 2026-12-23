---
band: advanced
checkpoint:
  path: 104
  status: exists
  setting: a lecture hall
  introduces: Channel on a generalization; fence vs warrant
  notes: Mood on one adjective is Advanced on `mood-on-one-adjective.md`
movedFrom:
  - from: /usually-vs-must.html#universality
    to: general-claims
  - from: /usually-vs-must.html#generalization
    to: general-claims
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #usually-vs-must: 2 grammar row cites (src/grammar/)
- #general-claims: 2 pair-table rules, 22 grammar row cites (src/grammar/)
- #how-things-work: 2 pair-table rules, 21 grammar row cites (src/grammar/)
- #advanced-english-to-ageben: 3 grammar row cites (src/grammar/)
- #advanced-ageben-to-english: 2 grammar row cites (src/grammar/)
- #advanced-pick-one: 2 grammar row cites (src/grammar/)
- #advanced-what-changes: 3 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- usually-vs-must.md
-->

# Usually vs must {#usually-vs-must}

For a general claim such as *usually* or *always*, a universal fence or restrictor says how far the claim reaches, and a channel before or after that word says how you know the whole claim or each case. A cause or condition on the claim says how things work, and `thewum` on a closed fence makes a definition, which needs no channel.

### A general claim and how you know it {#general-claims}
<!-- Agent summary: general claim (*always*, *usually*, *every*, *never*) = a universal fence (`zual` / `zuam` + kind) or a restrictor (`hual` / `huam` / `hal`); no other word needed. Ending = exceptions allowed: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} none (`zazozon hual vowurol.`), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} left open ≈ *usually*, *as a rule* (`zazozon huam vowurol.`; `zuam gogozel guzemel.` = cats are sleepy); unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. How you know = a channel, optional. Channel first, before the fence or restrictor → how you know the whole generalization (a pattern, a rule, a deduction; reaches unseen cases): `thubor zazozon hual vowurol.`, `thanal zual gwozeduyol veduyol.`, `thebal blezunal zalazun hal vabuvul.` (the rules as the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} source), `thubol zual gogozel vezuvel.` Channel after the fence or restrictor → how you know each case (you checked every member; the claim is only as wide as the checking): `zual gogozel vezuvel thugel.` Near miss: *always, as far as I have checked* = closed `hual` + a weak channel first, ≠ open `huam`. Channel naming a holder → how you know the holder's view; the fence and the claim are the holder's wherever it sits (`zawan vebal hal thevumayan.`). Table: English phrasing → fence or restrictor + channel. -->

English *always*, *usually*, *every*, and *never* make a general claim. You already have the words for one. A [universal fence](/universals-domains#universals-domains-generics), `zual` or `zuam` before a kind word, says *who* the claim covers, and a [restrictor](/restrictors), `hual` or `huam` for *always* and `hal` for *never*, says *when* it holds. The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list. Open is English *usually* or *as a rule*.

> `zazozon hual vowurol.`
>
> z-Azozon | h-always | v-walk
>
> "Azozon always walks."

> `zazozon huam vowurol.`
>
> z-Azozon | h-always.open | v-walk
>
> "Azozon usually walks."

No other word is needed for the claim itself. When you aren't sure the claim has no exceptions, use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the same choice as on a list you aren't sure is complete.

A fence takes the same two endings. `zual gogozel` is *every cat*, with no exceptions, and with `zuam` you make the everyday general claim about a kind:

> `zuam gogozel guzemel.`
>
> [z-everything.open | g-cat] | g-sleepy
>
> "Cats are sleepy."

To say how you know a general claim, add a [channel](/evidentiality#evidentiality), the `/th/` stance word for how a claim reached you. Its place matters here, because the earlier of two words that are each about the whole claim covers the later ([which covers which](/clause#which-covers-which)). Put the channel first, before the universal fence or restrictor, and it says how you know the whole generalization. Its [ending](/evidentiality#evidence-strength) says how strong that evidence is: with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you could show it, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you could describe it, and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} you could only gesture at it.

> `thubor zazozon hual vowurol.`
>
> th-PATTERN.weak | z-Azozon | h-always | v-walk
>
> "From the few cases I have seen, Azozon always walks."

That isn't the same claim as *usually*. The fence or restrictor says how far the claim reaches, and the channel says what it rests on. *Always, as far as I have checked* is closed `hual` with a weak channel, because you claim no exceptions on thin evidence. Open `huam` does not claim that: it leaves the exceptions open.

A deduction or a rule goes first in the same way. A deduction whose every step you could show takes `thanal`, and a claim that rests on a set of rules takes REPORTED, here `thebal`, with the rules as its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} source:

> `thanal zual gwozeduyol veduyol.`
>
> th-DEDUCED.strong | [z-everything | g-role-agent-teach] | v-teach
>
> "It follows that every teacher teaches." (every step could be shown)

> `thebal blezunal zalazun hal vabuvul.`
>
> [th-REPORTED.strong | bl-soccer] | z-Alazun | h-never | v-punch
>
> "Per the soccer rules, Alazun never punches."

After the fence or restrictor, the channel says how you know each case instead. Here is one claim about cats, first resting on a pattern and then on checking each cat:

> `thubol zual gogozel vezuvel.`
>
> th-PATTERN.strong | [z-everything | g-cat] | v-sleep
>
> "Going by a well-established pattern, every cat sleeps."

> `zual gogozel vezuvel thugel.`
>
> [z-everything | g-cat] | v-sleep | th-LIVE.strong
>
> "Every cat, I see it sleeping." (you checked each one)

Pick the place by what the claim rests on. Put the channel after the fence when you checked every member one by one, and the claim is then only as wide as your checking. Put it first when you generalize from a pattern, a rule, or a deduction, which reaches cases you have never seen.

A channel that names a [holder](holder.md#what-the-holder-covers) is different. It says how you know the holder's view, and the rest of the clause gives that view, whether a word comes before the channel or after it. So the fence and the claim are the holder's wherever the channel sits. In `zawan vebal hal thevumayan.` the holder is you and the listener together, and the *never* is one you both remember: *from what I remember of what we both saw, you've never listened*.

The table lists common English phrasings with the fence or restrictor and the channel for each:

| English | Fence or restrictor | Channel | Example |
|---------|---------------------|---------|---------|
| *usually*, *as a rule* | `huam` / `zuam` | any, or none | `zazozon huam vowurol.` |
| *always, as far as I have checked* | `hual` / `zual` | a weak channel, first | `thubor zazozon hual vowurol.` |
| *it follows that every …* | `zual` | DEDUCED.strong `thanal`, first | `thanal zual gwozeduyol veduyol.` |
| *by definition* | `zual` + `thewum blarl` | none | `zual geyel gwozeduyol thewum blarl zeyer veduyol.` |
| *under the rules of …* | `hal` / `hual` | REPORTED.strong with the rules in `/b/`, first | `thebal blezunal zalazun hal vabuvul.` |
| *cats are sleepy* (in general) | `zuam` + kind | any, or none | `thubom zuam gogozel guzemel.` |

The last row's example is the sleepy-cats sentence with PATTERN first: *going by the pattern, cats are sleepy as a rule*. The *by definition* row takes no channel, and the next section teaches it.

### How things work, and definitions {#how-things-work}
<!-- Agent summary: cause or condition on a general claim = how things work; it holds for each member or occasion. Shape: general claim + hinge + `blarl`, condition in the next sentence; a `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume of the kind there = that same one, each member in turn. `thewom` right before the hinge → the condition is how the result is produced: `zual gogozel vezuvel thewom thohem blarl zogozer guzemel.`; without it the mechanism is unstated (`zual gogozel vezuvel thohem blarl zogozer guzemel.`). Definition = closed fence + `thewum blarl` + the defining property → both ways (`zual geyel gwozeduyol thewum blarl zeyer veduyol.`); no channel (a decision about a word). `thohem` there → one way only (`zual geyel gwozeduyol thohem blarl zeyer veduyol.`). Channel stays on the main sentence and backs everything the sentence claims, the condition included, on either side of the fence; its place before or after the fence matters as above; first, before the fence and the hinge → the whole generalization (`thubol zual gogozel vezuvel thohem blarl zogozer guzemel.`). Near misses: not today's report → FORMER (`zazozon hual vowurol helam.`); a demand → say word (`zual gogozel vezuvel hwuvom.`); *maybe* → MAY (`thomam zual gogozel vezuvel.`). -->

A [cause or condition](/causation) on a general claim says how things work. Write the general claim, then a hinge such as `thohem` *if* with the stand-in `blarl`, and put the condition in the next sentence. The condition holds for *each* member or occasion, the same way the verb does. Inside the sentence after `blarl`, resume the kind with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zogozer`) to mean *that same one*: each cat, in turn.

In this example CAUSE, `thewom`, stands right before the hinge. The hinge still names the condition, and `thewom` says that condition is how the result is produced:

> `zual gogozel vezuvel thewom thohem blarl zogozer guzemel.`
>
> [z-everything | g-cat] | v-sleep | th-CAUSE | [th-if | bl-that-clause] | z-←cat | g-sleepy
>
> "Every cat sleeps when it is sleepy; that is how it works."

Without `thewom`, `zual gogozel vezuvel thohem blarl zogozer guzemel.` is *every cat sleeps when it is sleepy*. Being sleepy is still enough for each cat's sleep, and the mechanism is left unstated.

A **definition** works both ways: whatever has the property is that kind, and every member of the kind has it. Write it on a closed fence with `thewum`, the hinge for *if and only if* ([choosing the hinge](/because-and-iff#choosing-a-hinge)). The sentence after `blarl` is the defining property. A definition needs no channel, because it is a decision about a word, not a report about the world.

> `zual geyel gwozeduyol thewum blarl zeyer veduyol.`
>
> [z-everything | g-person] | g-role-agent-teach | [th-iff | bl-that-clause] | z-←person | v-teach
>
> "By definition, a person is a teacher if and only if they teach."

Swap in `thohem` and the claim runs one way only. `zual geyel gwozeduyol thohem blarl zeyer veduyol.` says that teaching is enough to make a person a teacher, and it leaves other routes open.

The channel stays on the main sentence, and its place before or after the fence matters as in the last section. On either side of the fence it backs everything the sentence claims, the condition after `blarl` included. For the whole generalization, put it first, before the fence and the hinge, as with the [evidence clause](/evidentiality#evidence-clause): `thubol zual gogozel vezuvel thohem blarl zogozer guzemel.` is *going by a well-established pattern, every cat sleeps when it is sleepy*.

**Compare with:** a general claim you are *not* giving as today's report is [FORMER](/residue-and-former#former-climate) (`helam`): `zazozon hual vowurol helam.` is *Azozon always used to walk*, with no claim about now. *Every cat must sleep* as a rule someone sets is a [requirement](/permission-consent#say-words) (`hwuvom`): `zual gogozel vezuvel hwuvom.` states the demand and leaves open whether the cats sleep, so it doesn't say how things work. *Maybe every cat sleeps* is [MAY](/knowing#may) on the same clause, `thomam zual gogozel vezuvel.`

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a lecture hall

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *cat* | `ogozel` | 🐈 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *PATTERN* | `thubom` |
| *CAUSE* | `thewom` |
| *if* | `thohem` |
| *sleepy* | `uzemel` |
| *sit* | `vehohel` |
| *sleep* | `vezuvel` |
| *walk* | `vowurol` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Going by the pattern, cats sleep as a rule.*

::: details Show answer
`thubom zuam gogozel vezuvel.`

th-PATTERN | [z-everything.open | g-cat] | v-sleep
:::

**2.** *Going by the few cases I have seen, Azozon always sits.*

::: details Show answer
`thubor zazozon hual vehohel.`

th-PATTERN.weak | z-Azozon | h-always | v-sit
:::

**3.** *Alazun usually walks.*

::: details Show answer
`zalazun huam vowurol.`

z-Alazun | h-always.open | v-walk
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zazozon huam vehohel.`

::: details Show answer
z-Azozon | h-always.open | v-sit

*Azozon usually sits.*
:::

**2.** `zual gogozel vezuvel thewom thohem blarl zogozer guzemel.`

::: details Show answer
[z-everything | g-cat] | v-sleep | th-CAUSE | [th-if | bl-that-clause] | z-←cat | g-sleepy

*Every cat sleeps when it is sleepy; that is how it works.*
:::

**3.** `thubom zuam gogozel guzemel.`

::: details Show answer
th-PATTERN | [z-everything.open | g-cat] | g-sleepy

*Going by the pattern, cats are sleepy as a rule.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Azozon always sits.* (no exceptions) `zazozon hual vehohel.` or `zazozon huam vehohel.`

::: details Show answer
`zazozon hual vehohel.`

z-Azozon | h-always | v-sit

Closed **-l** allows none; open **-m** leaves exceptions.
:::

#### What changes {#advanced-what-changes}

**1.** `zalazun huam vowurol.` / `zalazun hual vowurol.`

::: details Show answer
z-Alazun | h-always.open | v-walk

z-Alazun | h-always | v-walk

**`huam`** is *as a rule*. **`hual`** claims no exceptions.
:::

