---
band: beginner
checkpoint:
  path: 37
  status: exists
  setting: a concert warmup
  introduces: >-
    **`yam`/`yem`/`yom`/`yum`**; **-r** acts **`yar`/`yer`/`yor`/`yur`**; *let's* with **`aya`**
  notes: >-
    Sidebar currently last Beginner (Phase 5 will cluster). Recycle = all earlier Beginner sittings. Not tone marks,
    stacking, or manner
movedFrom:
  - from: /firm-soft.html#speech-act
    to: firm-or-soft-act
  - from: /firm-soft.html#act-r
    to: act-for-now
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (2): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #firm-or-soft-act: 3 closed words, 28 grammar row cites (src/grammar/), 3 word test quotes (word-test-lists.ts)
- #act-for-now: 4 closed words, 20 grammar row cites (src/grammar/), 2 word test quotes (word-test-lists.ts)
- #beginner-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- firm-soft.md
-->

# Firm and soft {#speech-act-firm-and-soft}

In Ageben you change one ending to say how firmly you hold a statement, question, or request: with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you stand behind it, and with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you offer it softly. With a third ending, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, you hold it for now and expect to revisit it.

### Standing behind or offering softly {#firm-or-soft-act}
<!-- Agent summary: Act word = `y`{data-form=form.roleLetter.act} + act vowel + ending; the ending says how firmly you hold the act. `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} → you stand behind it; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} → you offer it, and the other person is free to take it up or not. Vowel picks the act as before (`a`{data-form=parser.JOIN_SERIES.and} statement, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} question, `o`{data-form=parser.JOIN_SERIES.rankMore} command, `u`{data-form=parser.JOIN_SERIES.not} prohibition) → four pairs: `yal` / `yam` (*for what it's worth*), `yel` / `yem` (wonder, gentle ask), `yol` / `yom` (request, *please*), `yul` / `yum` (*please don't*). Write the act word whenever the turn is not a plain statement; a period still lets you omit `yal`, so `zazozon vowurol.` is the firm statement and `yam zazozon vowurol.` the soft one. Each soft word takes its vowel's default word order (speech-moves.md#act-word-order): `yem zalazun vowurol.` verb second, `yom vowurol.` verb first. Unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. `yam` ≠ MAY: `yam` still states the claim; `thomam` says only *could be* (`zazozon thomam vowurol.`); the two combine (`yam zazozon thomam vowurol.` = for what it's worth, Azozon may walk). *Let's* → `yom` with subject `zayan` (`yom vowurol zayan.`); *let's not* → `yum` (`yum zayan vezuvel.`). `yael` takes up a request or offer, after `yom` or `yem` (`yom vowurol zayan. yael.`). Endings split: act and polar words are closed vowel words, their ending grades how you hold the word (ending traits: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} pinned, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} open); a reaction is a root word and keeps its root's endings, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a `/y/` root makes a call (the `/y/` exceptions). A hook (`al` / `am` / …) adds a slot to the turn's opening (speech-moves#turn-edge), right before the act word (`zazozon vowurol. al yom vowurol zayan.`), or before a body that defaults to a statement (`zalazun vowurol. al zazozon vowurol.`). -->

Every turn with a body states, asks, commands, or forbids, and its [act word](speech-moves.md#speech-act-beginner) says which: so far, `y`{data-form=form.roleLetter.act}, a vowel for the act, and `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. English softens any of these with extra words (*please*, *perhaps*, *for what it's worth*), and Ageben does it by changing the act word's ending. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you stand behind the act, and with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you offer it and leave the other person free to take it up or not.

Watch the ending of the first word, which makes this turn an order:

> `yol vowurol.`
>
> y-command | v-walk
>
> "Walk!"

With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, you ask for the same thing:

> `yom vowurol.`
>
> y-request | v-walk
>
> "Please walk."

You soften a statement the same way, which lets you put forward a view without insisting on it. Write the act word whenever the turn isn't a plain statement. You still leave `yal` out of a plain statement, because its period already marks it: `zazozon vowurol.` (*Azozon walks.*) The soft statement isn't plain, so you write its `yam`:

> `yam zazozon vowurol.`
>
> y-soft-statement | z-Azozon | v-walk
>
> "For what it's worth, Azozon walks."

The vowel marks the act as before (`a`{data-form=parser.JOIN_SERIES.and} statement, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} question, `o`{data-form=parser.JOIN_SERIES.rankMore} command, `u`{data-form=parser.JOIN_SERIES.not} prohibition), and the ending says how firmly you hold it. That makes four pairs, and you already know the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} word of each:

<!-- table-source: closed@speech-moves.md#speech-act-statement-question-command+closed@firm-soft.md#firm-or-soft-act+closed@questions.md#question column=Ageben complete -->
<!-- cheat-sheet: talking -->
| Ageben | Use | Cue |
|--------|-----|-----|
| **`yal`** | **statement**: claim or description | `a`{data-form=parser.JOIN_SERIES.and} add + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: stand behind |
| **`yam`** | **soft statement**: offered, not insisted (*for what it's worth*) | `a`{data-form=parser.JOIN_SERIES.and} add + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: hold, but leave it open |
| **`yel`** | **question**: yes/no and fill-in ask | `e`{data-form=parser.JOIN_SERIES.orExactlyOne} choice + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: collapse to an answer |
| **`yem`** | **soft question**: wonder, gentle ask, offer-like | `e`{data-form=parser.JOIN_SERIES.orExactlyOne} choice + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: ask without pinning |
| **`yol`** | **command**: instruction | `o`{data-form=parser.JOIN_SERIES.rankMore} rank + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: this is what to do |
| **`yom`** | **request**: soft directive (*please…*) | `o`{data-form=parser.JOIN_SERIES.rankMore} rank + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: ask, don’t command |
| **`yul`** | **prohibition**: *don’t…* (firm) | `u`{data-form=parser.JOIN_SERIES.not} undo + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: take the action back |
| **`yum`** | **soft prohibition**: *please don’t…* / *I’d rather you not…* | `u`{data-form=parser.JOIN_SERIES.not} undo + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: prefer they don’t |

Act words and the polar words of a reply are closed vowel words: a fixed set of words built from `y`{data-form=form.roleLetter.act}, vowels and an ending, not from a root. On them the ending says how you hold the word, as the [ending traits](knowing.md#ending-traits) predict: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is pinned and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is open. A reaction is built on a root instead, so it keeps its root's own endings, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a `/y/` root makes a call. Those two are the `/y/` words whose endings don't follow the traits.

The firm question `yel zalazun vowurol.` (*Does Alazun walk?*) asks for an answer. With `yem` you wonder about it, or ask gently:

> `yem zalazun vowurol.`
>
> y-soft-question | z-Alazun | v-walk
>
> "Does Alazun walk, I wonder?"

In the same way, `yul vowurol.` (*Don't walk.*) forbids the walking, and `yum` says you'd prefer that the other person didn't:

> `yum vowurol.`
>
> y-soft-prohibition | v-walk
>
> "Please don't walk."

A soft act word takes the [default word order](speech-moves.md#act-word-order) of its vowel's act: `yem zalazun vowurol.` puts the verb second, as a question does, and `yom vowurol.` puts it first, as a command does. When you aren't sure how firmly to hold an act, [use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}](knowing.md#when-unsure) and offer it. The other person can still take it up, and you haven't insisted on more than you meant.

**Compare with:** English *perhaps* can soften a claim or mark a guess, and Ageben has a different word for each. [MAY](knowing.md#may), the stance word `thomam`, says the scene could be so: `zazozon thomam vowurol.` is *Azozon may walk*, and it doesn't claim that Azozon walks. `yam zazozon vowurol.` is still a statement that Azozon walks. You put it forward without insisting that the other person take it up. The two combine in `yam zazozon thomam vowurol.`, *For what it's worth, Azozon may walk*: you offer, without insisting, that it could be so.

For *let's*, make a soft request whose subject is inclusive *we*: `aya`, the [special pronoun](pronouns.md#special-pronouns) for you and the people you're talking to, together. *Let's not* is the soft prohibition with the same subject.

> `yom vowurol zayan.`
>
> y-request | v-walk | z-interlocutors
>
> "Let's walk."

The other person takes up a request or an offer with the polar word `yael` (*sure*), which so far you have seen after a question:

> `yom vowurol zayan. yael.`
>
> y-request | v-walk | z-interlocutors . y-sure
>
> "Let's walk." "Sure."

An offer made with `yem` takes it as well: `yem zayan vowurol. yael.` is *"Shall we walk, I wonder?" "Sure."*

> `yum zayan vezuvel.`
>
> y-soft-prohibition | z-interlocutors | v-sleep
>
> "Let's not sleep."

A [hook](hooks.md#discourse-hooks) that connects the sentence to what was said before (`al` / `am` / …) has its own slot in the [opening of a turn](speech-moves.md#turn-edge), right before the act word:

> `zazozon vowurol. al yom vowurol zayan.`
>
> z-Azozon | v-walk . additionally | y-request | v-walk | z-interlocutors
>
> "Azozon walks. Additionally, let's walk."

When there's no act word because the body defaults to a statement, the hook goes before the body: `zalazun vowurol. al zazozon vowurol.` (*Alazun walks. Additionally, Azozon walks.*)

### For now (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) {#act-for-now}
<!-- Agent summary: Third act-word ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = you hold the act for now and expect to revisit it; goes on all four act vowels. `yar` provisional statement (*as things stand*): still a statement, held until something better comes. `yer` working question (*just checking*): asked to proceed, expect to re-ask; with no body, `yer.` = *Just checking?* / *Wait, really?* about what was just said. `yor` command for now: do this until told otherwise. `yur` hold off (*don't … yet*). Contrast: `yul vowurol.` forbids outright; `yur vowurol.` forbids for now. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is not the soft ending: `yor vowurol.` is still a command; `yom vowurol.` leaves the other person free not to. Each `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} word takes its vowel's default word order: `yar` / `yur` verb late, `yer` verb second, `yor` verb first. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #act-for-now | rows 8e55e912770e | prose 5ee9976dcccb | first stamp by agent 2026-12-12
rows: 1 (src/grammar/speech/turns.ts)
row actFillAsk | word | closed
  slot: act
  decision: design-decisions.md#closed-root-endings
  advice: Ask with `yel` and give both bodies, or use a for-now act word (`yar`, `yer`, `yor`, `yur`).
  no spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness
-->

English marks a claim, question, or instruction as provisional with *for now*, *as things stand*, or *hold off*. In Ageben you put the third ending, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, on the act word: you hold the act for now, and you expect to revisit it. The firm prohibition forbids outright:

> `yul vowurol.`
>
> y-prohibition | v-walk
>
> "Don't walk."

With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, you forbid it for now:

> `yur vowurol.`
>
> y-hold-off | v-walk
>
> "Hold off on walking for now."

`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} goes on all four act vowels:

<!-- table-source: closed@firm-soft.md#act-for-now column=Ageben complete -->
<!-- cheat-sheet: talking -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`yar`** | **provisional statement**: held until something better comes | *as things stand* / *for now, I take it that…* | `a`{data-form=parser.JOIN_SERIES.and} add + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: a claim held for now |
| **`yer`** | **working question**: asked to proceed, expect to re-ask | *just checking, …?* / *for now, is it…?* | `e`{data-form=parser.JOIN_SERIES.orExactlyOne} choice + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: an ask for now |
| **`yor`** | **command for now**: do this until told otherwise | *for now, …* / *go ahead and … for now* | `o`{data-form=parser.JOIN_SERIES.rankMore} rank + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: an instruction you expect to revisit |
| **`yur`** | **hold off**: don't, for now | *hold off on …* / *don't … yet* | `u`{data-form=parser.JOIN_SERIES.not} undo + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: take the action back, for now |

A provisional statement is still a statement. You say that Azozon walks, and you hold that until something better comes:

> `yar zazozon vowurol.`
>
> y-provisional-statement | z-Azozon | v-walk
>
> "As things stand, Azozon walks."

Use `yer` for a question you ask so that you can proceed, when you expect to ask it again later:

> `yer zazozon vowurol.`
>
> y-working-question | z-Azozon | v-walk
>
> "Just checking, does Azozon walk?"

With no body, `yer.` asks about what was just said, as `yel.` does: *Just checking?* or *Wait, really?*

> `yer.`
>
> y-working-question
>
> "Just checking?"

*For now* can sound gentle in English, but `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} isn't the soft ending. A command for now is still a command, and the other person is to do it until you tell them otherwise:

> `yor vowurol.`
>
> y-command-for-now | v-walk
>
> "For now, walk."

The request `yom vowurol.` (*Please walk.*) leaves them free not to.

A for-now act word takes the default word order of its vowel's act, as a soft one does: `yar` and `yur` put the verb late, `yer` puts it second, and `yor` puts it first.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a concert warmup

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *interlocutors* | `ayan` |
| *sing* | `vozuyel` |
| *stop* | `vezohul` |
| *quiet* | `ugowul` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *For what it's worth, Ahelan sings.*

::: details Show answer
`yam zahelan vozuyel.`

y-soft-statement | z-Ahelan | v-sing
:::

**2.** *Let's sing.*

::: details Show answer
`yom vozuyel zayan.`

y-request | v-sing | z-interlocutors
:::

**3.** *As things stand, Ahelan sings quietly.*

::: details Show answer
`yar zahelan hugowul vozuyel.`

y-provisional-statement | z-Ahelan | h-quiet | v-sing
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `yor vozuyel zazozon.`

::: details Show answer
y-command-for-now | v-sing | z-Azozon

*For now, Azozon is to sing.*
:::

**2.** `yum zayan vezohul.`

::: details Show answer
y-soft-prohibition | z-interlocutors | v-stop

*Let's not stop.*
:::

**3.** `yem zalazun vozuyel.`

::: details Show answer
y-soft-question | z-Alazun | v-sing

*Does Alazun sing, I wonder?*
:::

#### Pick one {#beginner-pick-one}

**1.** *Please sing.* `yom vozuyel.` or `yol vozuyel.`

::: details Show answer
`yom vozuyel.`

y-request | v-sing

Soft **-m** asks; firm **`yol`** commands.
:::

**2.** *Hold off on singing for now.* `yur vozuyel.` or `yul vozuyel.`

::: details Show answer
`yur vozuyel.`

y-hold-off | v-sing

**-r** holds the *don't* only for now; **`yul`** forbids outright.
:::
