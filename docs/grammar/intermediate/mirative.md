---
band: intermediate
checkpoint:
  path: 97
  status: exists
  setting: a card table
  introduces: "**MIRATIVE**"
  notes: >-
    Recycle = all Beginner + earlier Intermediate including knowing Intermediate (channels, holder)
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #mirative: 1 rejection, 3 overlay rows, 1 interpreter class, 1 frame key, 7 pair-table rules, 23 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 1 grammar row cite (src/grammar/)
- #intermediate-ageben-to-english: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- mirative.md
-->

# It turns out {#it-turns-out}

### *It turns out* (`themem`) {#mirative}
<!-- Agent summary: MIRATIVE = `/th/` stance word `themem` on the clause: the news ran against what you expected (*it turns out*, *to my surprise*): `zalazun themem vudurul.` vs plain `zalazun vudurul.` Ending = how firm the overturned expectation was, on the settled-to-passing scale: `themel` firm, locked in (`zalazun themel vudurul.` = I never expected that); `themem` ordinary, the middle and the one to use when unsure; `themer` a loose guess (`zalazun themer vudurul.` = as it happens). Not a channel: says nothing about how you know, so add a channel beside it (`zalazun thugem themel vowurol.`). In a question the surprise stays the speaker's and the question asks only about the claim (`yel themem vowurol zazozon.`); to ask whether the listener is surprised → the surprise as the verb (`yel zawan vemem darl zazozon vowurol.`). Does not end a carried channel: the news is still what you heard, and the surprise is yours (`zalazun thebam vudurul. zazozon themem vowurol.` = Alazun left, so they say; and Azozon walked, it turns out). Says unexpected, never good or bad: add a feeling word; MIRATIVE after `goyom` = the stimulus was unexpected (`zewal wawethamar goyom themem.`). With a holder the surprise is the holder's (`zalazun themem theyomazozon vudurul.`). ≠ *even* (`wemem` before the hook `al`: the one unexpected member of a set, `zalazun wemem al zazozon vowurol.`); *surprisingly* on one adjective → `wemem` on `/w/` right before it (`zazozon wemem gadamul vowurol.`), a degree word (tired to an unexpected degree), not MIRATIVE on the adjective; *tired, which I didn't expect* → `themem` on the clause. Never a comparison bar; never after `uom`; never on a command, request or prohibition. Against expectation, one table of three: MIRATIVE `themem` (you are surprised by the news: `zazozon themem vowurol.`), `uom` + stance (the event goes against that plan, source or rule, surprised or not: `zazozon vowurol uom thabem.`), `thezem` (against the expectation that what the hinge names would stop it: `zazozon vowurol thezem blerulal.`). A counted noun (*five dogs*) in `/b/` right after MIRATIVE = not a sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #mirative | rows 6b6cfa9080a5 | prose ccdae3285071 | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/residue/contrary.ts)
form themem = MIRATIVE | job mirative | set overlay.mirative
form themel = MIRATIVE.firm | job mirativeFirm | set overlay.mirative
form themer = MIRATIVE.mild | job mirativeMild | set overlay.mirative
family mirative | seat body | order text | forms overlay:mirative:stance/clause
  composes with: force, stance.channel, attitude, sake
  in a short reply: dropped
  boundary: outerFrames
row overlay.mirative.stance | word | allowed | each member of overlay.mirative
  slot: th {overlay.mirative}
  reads: frame:mirative | family mirative | reach clause | key overlay:mirative:stance
  solve: takes overlay:mirative:stance, carry:channel | no rule of its own
  also cites: mirative.md#mirative, mirative.md#mirative, mirative.md#mirative, mirative.md#mirative, mirative.md#mirative, mirative.md#mirative, mirative.md#mirative, mirative.md#mirative, mirative.md#mirative, mirative.md#mirative
  accept: zalazun th{member} vudurul.
  teach: zalazun themem vudurul. ; zalazun thebam vudurul. zazozon themem vowurol. ; zewal wawethamar goyom themem.
  reject: zazozon th{member} zol bral vavurol. (barKind)
row directiveMirative | predicate | allowed | rejects directiveMirative
  predicate: enforceDirectiveRemarks (kept as code)
  also cites: mirative.md#mirative
  accept: yel themem vowurol zazozon.
  teach: yel themem vowurol zazozon. ; zalazun themem vudurul.
  reject: yol themem vowurol.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Your own comment, outside what a question asks](/clause#which-covers-which) · Doubling: [with another of its kind, either order says the same](/clause#which-covers-which)*
<!-- /trait-badge -->

English *it turns out*, *to my surprise*, and *so … after all* say the news ran against what you expected. Put the `/th/` word **`themem`**, called **MIRATIVE**, on the clause. Add it to the plain `zalazun vudurul.`, *Alazun left*, and you also say the leaving was news you didn't expect. (cue: same root as `emel` *surprise*: news you didn't expect surprises you)

> `zalazun themem vudurul.`
>
> z-Alazun | th-MIRATIVE | v-departure
>
> "Alazun left, it turns out."

The ending says how firm the expectation was that the news overturned. The three endings are the [settled-to-passing scale](/knowing#settled-to-passing), read as how firm that expectation was: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is a firm expectation, locked in, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a loose guess. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the middle: the news overturns an ordinary expectation. That is the likeliest case, so use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} when you're unsure how firm the expectation was ([when unsure](/knowing#when-unsure)).

<!-- table-source: overlay@mirative.md#mirative column=3 -->
| Word | Graded on | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing |
|------|-----------|--------------|-------------|--------------|
| MIRATIVE | how firm the overturned expectation was | `themel` a firm expectation: *astonishingly*, *I never expected that* | `themem` an ordinary expectation: *it turns out*, *surprisingly* | `themer` a loose expectation: *oh*, *as it happens* |

The first example has `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Here's the same news on the other two endings:

> `zalazun themel vudurul.`
>
> z-Alazun | th-MIRATIVE.firm | v-departure
>
> "Alazun left, and I never expected that."

> `zalazun themer vudurul.`
>
> z-Alazun | th-MIRATIVE.mild | v-departure
>
> "Alazun left, as it happens."

MIRATIVE isn't a channel, a word that says how you know. It says nothing about that, so add a [channel](evidentiality.md#evidentiality) beside it when you want to say that too. Here `thugem` says you see the walk, and `themel` says you never expected it:

> `zalazun thugem themel vowurol.`
>
> z-Alazun | th-LIVE | th-MIRATIVE.firm | v-walk
>
> "Alazun is walking, I see it, and I never expected that."

In a question, the surprise is still yours. It's one of the words that [stay yours even in a question](/clause#which-covers-which), so the question asks only about the claim.

> `yel themem vowurol zazozon.`
>
> y-question | th-MIRATIVE | v-walk | z-Azozon
>
> "Is Azozon walking, of all things?"

To ask whether the news surprised the listener, make the surprise the verb: `yel zawan vemem darl zazozon vowurol.` is *Are you amazed that Azozon walks?*

A channel you gave in an earlier sentence [carries forward](evidentiality.md#carry-forward): your later claims with no channel keep it. MIRATIVE doesn't end it: the news is still what you heard, and the surprise is yours.

> `zalazun thebam vudurul. zazozon themem vowurol.`
>
> z-Alazun | th-REPORTED | v-departure . z-Azozon | th-MIRATIVE | v-walk
>
> "Alazun left, so they say. And Azozon walked, it turns out." (the walking is still what you heard; the surprise is yours)

MIRATIVE says that the news was unexpected. It doesn't say whether the news is good or bad. To say how you feel about it, add a [feeling word](how-you-feel.md#feeling-word), which says what you need and what the feeling makes you want to do. The adjective `goyom`, *as stimulus*, marks a noun as the thing you react to, and MIRATIVE after `goyom` says the stimulus was unexpected.

> `zewal wawethamar goyom themem.`
>
> z-present | [w-relatedness-met-for-a-while-STAYING-FLEETING | g-stimulus] | th-MIRATIVE
>
> "To my surprise, the present gives me a moment of warmth, and I savor it."

A [holder](holder.md#naming-a-holder) says whose view the sentence gives: their name is joined onto a word such as a channel. With a holder, the surprise is the holder's:

> `zalazun themem theyomazozon vudurul.`
>
> z-Alazun | th-MIRATIVE | th-CLUES-Azozon | v-departure
>
> "I gather Alazun's leaving surprised Azozon." (the surprise is Azozon's)

**Compare with:** *even*. `themem` says the whole claim was unexpected. *Even* singles out the one unexpected member of a set, and you say it with `wemem` on the including hook ([`wemem al`](in-clause-hooks.md#hook-w)): `zalazun wemem al zazozon vowurol.` is *Alazun walks, and even Azozon does*. For *surprisingly* on one adjective (*surprisingly tired*), put the ordinary word `wemem` (*amazement*) on `/w/` right before the adjective. It's the same word that grades the hook in *even*:

> `zazozon wemem gadamul vowurol.`
>
> [z-Azozon | [w-amazement | g-tired]] | v-walk
>
> "Azozon walks, surprisingly tired."

Here `wemem` says how tired Azozon is: tired to an unexpected degree. It is not MIRATIVE on the adjective, so to say that Azozon being tired at all surprised you, put `themem` on the clause.

MIRATIVE can't be a comparison [bar](bars.md#bars), the value you rank against, because it gives no expected value to rank against. It doesn't follow [`uom`](contrary-to.md#contrary-to-stance) *contrary to* either: it already says the claim ran against what you expected. And leave it off a [command, request, or prohibition](/speech-moves#speech-act-beginner): an order is not news, so it cannot run against what you expected.

A counted noun such as *five dogs* has no job in `/b/` right after MIRATIVE, so it isn't a sentence there.

**Compare with:** three forms say that an event went against an expectation, and each names a different expectation:

| Form | What the event goes against | Example |
|------|-----------------------------|---------|
| MIRATIVE `themem` | what you expected: the news surprises you | `zazozon themem vowurol.` *Azozon walks, it turns out.* |
| [`uom` + a stance](contrary-to.md#contrary-to-stance) | the plan, source, or rule the stance names, whether or not you are surprised | `zazozon vowurol uom thabem.` *Azozon walks, against my gut.* |
| [`thezem`](/dependents#hinges) *although* / *despite* | the expectation that what the hinge names would stop it | `zazozon vowurol thezem blerulal.` *Azozon walks despite the rain.* |

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a card table

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *card* | `agevel` | 🎴 |
| *tired* | `adamul` | 😫 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *departure* | `vudurul` |
| *sing* | `vozuyel` |
| *walk* | `vowurol` |
| *see* | `vayebel` |
| *CLUES* | `theyom` |
| *amazement* | `wemem` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *I gather Alazun's singing surprised Azozon.* (the surprise is Azozon's)

::: details Show answer
`zalazun themem theyomazozon vozuyel.`

z-Alazun | th-MIRATIVE | th-CLUES-Azozon | v-sing
:::

**2.** *The card left, it turns out.*

::: details Show answer
`zagevel themem vudurul.`

z-card | th-MIRATIVE | v-departure
:::

**3.** *Ahelan is walking, I see it, and I never expected that.*

::: details Show answer
`zahelan thugem themel vowurol.`

z-Ahelan | th-LIVE | th-MIRATIVE.firm | v-walk
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon dagevel themem vayebel.`

::: details Show answer
z-Azozon | d-card | th-MIRATIVE | v-see

*Azozon sees a card, it turns out.*
:::

**2.** `zalazun themer vozuyel.`

::: details Show answer
z-Alazun | th-MIRATIVE.mild | v-sing

*Alazun sings, as it happens.*
:::

**3.** `zagevel thugem themel vudurul.`

::: details Show answer
z-card | th-LIVE | th-MIRATIVE.firm | v-departure

*The card left, I see it, and I never expected that.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Alazun left, it turns out.* `zalazun themem vudurul.` or `zalazun themel vudurul.`

::: details Show answer
`zalazun themem vudurul.`

z-Alazun | th-MIRATIVE | v-departure

**-m** is the ordinary *it turns out*; **-l** overturns a firm expectation.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon walks, surprisingly tired.* <!-- lint: error -->`zazozon themem gadamul vowurol.`

::: details Show answer
`zazozon wemem gadamul vowurol.`

[z-Azozon | [w-amazement | g-tired]] | v-walk

**`themem`** marks the whole claim as unexpected; *surprisingly* on one adjective is **`wemem`** on `/w/`.
:::
