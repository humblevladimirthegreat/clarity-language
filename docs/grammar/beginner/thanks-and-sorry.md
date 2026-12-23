---
band: beginner
checkpoint:
  path: 39
  status: exists
  setting: a gift table
  introduces: Thanks (lone `/th/` met) and sorry (`thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} whose)
  notes: >-
    Recycle = all earlier Beginner. Not feeling words (sake word + urge), which are Beginner on `how-you-feel.md`,
    after this sitting; not speaker attitude or say words
movedFrom:
  - from: /thanks-and-sorry.html#thanks-sorry
    to: saying-thanks
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #saying-thanks: 1 interpreter class, 5 grammar row cites (src/grammar/)
- #saying-sorry: 6 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- thanks-and-sorry.md
-->

# Thanks and sorry {#thanks-and-sorry}

You thank and apologize in Ageben by saying whose sake was served or harmed. For thanks, you say the met sake word alone: your own sake is met. For sorry, you say the unmet sake word with the other person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: their sake went unmet. Neither adds endings of its own: both use the sake word's endings.

### Saying thanks {#saying-thanks}
<!-- Agent summary: No set phrase for *thank you*. Thanks = a lone `/th/` sake word with stance vowel `a`{data-form=form.vowelSeries.open} (a met word): a whole sentence saying your sake is met, said to the one who acted. Pick the sake actually served: `thawetham.` (relatedness) vs `thuwatham.` (competence). Endings = the met sake word's own, how long the effect lasts (sakes#time-horizon-endings-on-met): `…thal` the help lasts, `…tham` *for a while* (the most common; the open ending when unsure, knowing#when-unsure), `…thar` landed right when needed; neither end is better: `thuwathal.` vs `thuwathar.` Name who you thank with a call before it: `yalazun thawetham.` -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #saying-thanks | rows 23032a449c68 | prose 71d8015a50c6 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/sakes/core.ts)
row link.sakeAct | predicate | allowed
  slot: th reading sake
  reads: link | key link:sakeAct
  predicate: sakeActLink (kept as code)
  also cites: thanks-and-sorry.md#saying-sorry, thanks-and-sorry.md#saying-sorry, thanks-and-sorry.md#saying-sorry, thanks-and-sorry.md#saying-thanks, thanks-and-sorry.md#saying-sorry
  accept: thawetham.
  teach: thawetham. ; thawethum. ; thawethum blawan. ; thawethum blalazun. ; thawetham blalazun.
-->

Ageben has no set phrase like *thank you*. To thank someone, you tell them that a sake of yours is met. The word is one you know: a [sake word on `/th/`](sakes.md#word-shape) with the stance vowel `a`{data-form=form.vowelSeries.open}, the word that says an event serves your sake. Alone, it's a whole sentence about you, and saying it to the one who acted is the thanks. (cue: thanks = *my sake is met*)

> `thawetham.`
>
> th-relatedness-met-for-a-while
>
> "Thank you, that meant a lot to me."

Pick the sake their help served, so the thanks tells them what it did for you. `thawetham.` names relatedness: the help left you feeling connected to them. If the help was about getting something to go well, name competence:

> `thuwatham.`
>
> th-competence-met-for-a-while
>
> "Thank you, that helped me get it right."

The endings are the met word's own: they say [how long the payoff lasts](sakes.md#time-horizon-endings-on-met). Here is what each says as thanks:

<!-- cheat-sheet: why-allowed -->
| Ageben | Use | English |
|--------|-----|---------|
| `…thal` | the help lasts | *that will stay with me* |
| `…tham` | the help pays off for a while, the most common case | *thank you* |
| `…thar` | the help landed right when needed | *thanks, that got me through* |

Here is thanks for competence at the two ends. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the help keeps paying off, and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} it came right when you needed it:

> `thuwathal.`
>
> th-competence-met-lasting
>
> "Thanks, that sets me up for the long run."

> `thuwathar.`
>
> th-competence-met-immediate
>
> "Thanks, that got me through."

Neither end is better, so say the one that's true. If you don't know how long the help will last, say `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, as on any sake word ([time horizon](sakes.md#time-horizon-endings-on-met)).

To say who you're thanking, call them first. A [call](speech-moves.md#vocative) is `/y/` before the person's name, and it can come before a clause, as here:

> `yalazun thawetham.`
>
> y-Alazun | th-relatedness-met-for-a-while
>
> "Alazun, thank you, that meant a lot to me."

### Saying sorry {#saying-sorry}
<!-- Agent summary: Sorry = a `/th/` sake word with stance vowel `u`{data-form=form.vowelSeries.close} (an unmet word) + a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it naming whose sake was hurt; the person you're talking to = `blawan`: `thawethum blawan.` No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → your own sake unmet: `thawethum.` (that hurt my sense of connection). Sake root = the sake that was hurt: `thuwathum blawan.` Endings = the unmet sake word's own, changeability, how long the harm lasts (sakes#sake-changeability): `…thul blawan` irreversible (*I'm deeply sorry*), `…thum blawan` can be changed (the open ending when unknown), `…thur blawan` passing (*my bad*). The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word can name anyone: `thawethum blalazun.` = a harm to Alazun, even told to someone else. Met word + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} person ≠ thanks: `thawetham blalazun.` = the act met Alazun's sake (*Alazun appreciated it*). -->

*Sorry* is about *their* sake, not yours: you say that it went unmet. The word for that is the sake word on `/th/` with the stance vowel `u`{data-form=form.vowelSeries.close}, followed right away by a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word that names the person. For the person you're talking to, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is `blawan`. (cue: sorry = *that detracted from your sake*)

> `thawethum blawan.`
>
> [th-relatedness-unmet-modifiable | bl-listener]
>
> "I'm sorry; that hurt your sense of connection."

Don't leave the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word out. You saw with [advice for a sake](ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake) that a sake word with no `/b/` is about *your* sake, and that holds here too. The lone word reports a harm to you:

> `thawethum.`
>
> th-relatedness-unmet-modifiable
>
> "That hurt my sense of connection."

As with thanks, the sake root says which sake it was. If what you did left them doubting they can do something, name competence:

> `thuwathum blawan.`
>
> [th-competence-unmet-modifiable | bl-listener]
>
> "I'm sorry; that undermined your confidence."

The endings are the unmet word's own, [changeability](sakes.md#sake-changeability): how long the harm lasts, and so how serious. Here is what each says as an apology:

<!-- cheat-sheet: why-allowed -->
| Ageben | Use | English |
|--------|-----|---------|
| `…thul blawan` | the harm is irreversible | *I'm deeply sorry* |
| `…thum blawan` | the harm can be changed | *I'm sorry* |
| `…thur blawan` | the harm is passing | *my bad* |

Here is the first apology at the two ends. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the harm can't be undone as far as you can tell, and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} it has no lasting impact:

> `thawethul blawan.`
>
> [th-relatedness-unmet-irreversible | bl-listener]
>
> "I'm deeply sorry."

> `thawethur blawan.`
>
> [th-relatedness-unmet-passing | bl-listener]
>
> "My bad."

If you don't know how lasting the harm is, say `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, as on any unmet word ([changeability](sakes.md#sake-changeability)).

The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word can name anyone. With `thawethum blalazun.` you admit a harm to Alazun's sense of connection, even when you're telling someone else.

A met word with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} person isn't your thanks. `thawetham blalazun.` says the act met Alazun's sake: *Alazun appreciated it*. Your own thanks is the lone word, `thawetham.`

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a gift table

**Review:**

| English | Ageben |
|---------|--------|
| *listener* | `awan` |
| *relatedness* | `awel` |
| *competence* | `uwal` |
| *guard* | `agayul` |
| *police* | `ebayol` |
| *basket* | `abowal` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Guard, thank you, that meant a lot to me.*

::: details Show answer
`yagayul thawetham.`

y-guard | th-relatedness-met-for-a-while
:::

**2.** *I'm sorry; that hurt your sense of connection.*

::: details Show answer
`thawethum blawan.`

[th-relatedness-unmet-modifiable | bl-listener]
:::

**3.** *Thanks, that sets me up for the long run.*

::: details Show answer
`thuwathal.`

th-competence-met-lasting
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `thawethum blebayol.`

::: details Show answer
[th-relatedness-unmet-modifiable | bl-police]

*That hurt the police officer's sense of connection.*
:::

**2.** `yabowal thawethar.`

::: details Show answer
y-basket | th-relatedness-met-immediate

*Basket, thanks, that got me through.*
:::

**3.** `thawethul blawan.`

::: details Show answer
[th-relatedness-unmet-irreversible | bl-listener]

*I'm deeply sorry.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Thank you, that meant a lot to me.* `thawetham.` or `thawethar.`

::: details Show answer
`thawetham.`

th-relatedness-met-for-a-while

**-m** is the help paying off for a while; **`thawethar.`** is thanks that landed right when needed.
:::

#### Fix it {#beginner-fix-it}

**1.** *I'm sorry; that hurt your sense of connection.* <!-- lint: error -->`thawethum.`

::: details Show answer
`thawethum blawan.`

[th-relatedness-unmet-modifiable | bl-listener]

A lone unmet word would be *your own* sake unmet; **`blawan`** names whose sake was hurt.
:::

