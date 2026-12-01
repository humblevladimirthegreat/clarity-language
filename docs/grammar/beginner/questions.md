---
band: beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
Sections named by data:
- #question: 2 construction homes, 1 closed word, 3 interpreter rows, 3 interpreter classes, 2 frame keys
- #fill-ask: 1 construction home, 3 rejections, 3 interpreter rows, 3 interpreter classes, 1 frame key, 8 discourse slot cells, 3 canonical choices
- #question-tone: 3 construction homes
- #polar-particle: 3 construction homes, 1 rejection, 6 closed words, 1 interpreter row, 1 interpreter class, 1 discourse slot cell, 1 canonical choice
Inbound links: npm run page-refs -- questions.md
-->

# Questions

This page teaches how to ask a question and how to answer one.

You can ask for *yes* or *no*, or you can leave a blank for *who* / *what* (a fill-ask). After a *yes* / *no* question, you can answer with a short *yes* / *no* / *sure* word (a polar particle). The same words answer a command or a request.


### Ask (`yel` / `yem`) {#question}

A **question** asks for a reply instead of stating a fact, and English marks it by moving words around (*Azozon walks* → *Does Azozon walk?*). Ageben puts the act word **`yel`** at the start of the turn, followed by the body (subject, verb, and so on), and every word keeps the form it would have in a statement. Only the default order changes: the verb comes [second](speech-moves.md#act-word-order), right after the subject. When every person and action in the clause is already named, the expected reply is *yes* or *no*. (cue: `e` ≈ choice: collapse to an answer.)

> `yel zazozon vowurol.`
>
> y-question | z-Azozon | v-walk
>
> "Does Azozon walk?"

Soft **`yem`** asks the same question more gently (wondering rather than pressing). End a written question with a period, like any sentence.

> `yem zalazun vezuvel.`
>
> y-soft-question | z-Alazun | v-sleep
>
> "Is Alazun sleeping, I wonder?"

> `yel zazozon vayebel dogozel.`
>
> y-question | z-Azozon | v-see | d-cat
>
> "Does Azozon see a cat?"

With no body at all, the question asks about what was just said: *Huh?* / *What?* Soft `yem.` is gentler (*Hm?*).

> `yel.`
>
> y-question
>
> "Huh?"

A question whose subject is *nobody* (`zal`), or whose whole clause is *nothing happened* (`xal`), still asks for *yes* or *no*, not *who*.

> `yel zal vowurol.`
>
> y-question | z-none | v-walk
>
> "Does nobody walk?"

### Fill-ask
<a id="fill-ask-r"></a>

Sometimes you do not want *yes* or *no*: you want the other person to name someone or something (*who?*, *what?*, *do what?*, *what happened?*). That kind of question is a **fill-ask**. Keep `yel` or `yem` at the start, and in the role you want filled, put a join word that ends in `-r` (`zar`, `var`, `xar`, …). That `-r` is the blank ([unspecified-member `-r`](joins.md#unspecified-member-r-phrase)), and the reply names what fills it. (cue: `-r` names this member; `a` ≈ add for *who/what*, `u` ≈ undo for *who/what else*.)

> `yel zar vowurol.`
>
> y-question | z-wh | v-walk
>
> "Who walks?"

Put the blank first in the body, and the other words in their statement order after it. The listener hears what you are asking before anything else, and the blank itself marks the turn as a question even if `yel` is missed.

> `yel dar zazozon vayebel.`
>
> y-question | d-wh | z-Azozon | v-see
>
> "What does Azozon see?"

A blank that completes another word comes first together with that word: *like whom?* is `hewem blar`, so `yel hewem blar zazozon vowurol.` asks *Whom does Azozon walk like?*

In the word-by-word line under an example, a fill-ask blank shows as *wh*, short for whichever question word fits the role (*who*, *what*, *where*, and so on).

If the reply is just one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): root + ending, no role letter, with any adjectives that describe it. Leave no join `-r` in the answer; that `-r` was the blank. A full-sentence answer uses ordinary role letters.

> `azozon.`
>
> "Azozon."

Written after the question, the reply is a new [turn](speech-moves.md#turn-y), so it opens with a statement word. Use `yal` to give the answer outright: `yel zar vowurol. yal azozon.` To hedge it, open with the soft statement word `yam` (*Azozon, I think*) or the for-now statement word `yar` (*Azozon, as things stand*); *Firm and soft* teaches both. Either reply still answers the question.

> `yel zar vowurol. yam azozon.`
>
> y-question | z-wh | v-walk . y-soft-statement | Azozon
>
> "Who walks?" "Azozon, I think."

A turn of one citation can also open with the question word. After a fill-ask, `yel azozon.` offers a guess and asks whether it is right, so the blank stays open until the asker confirms it. After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently.

> `yel zar vowurol. yel azozon.`
>
> y-question | z-wh | v-walk . y-question | Azozon
>
> "Who walks?" "Azozon?"

> `zalazun veruvol. yel alazun.`
>
> z-Alazun | v-run . y-question | Alazun
>
> "Alazun runs." "Alazun?"

The prohibition word `yul` before a citation rules that one out. After a fill-ask, it says who or what should not fill the blank. That is a wish about what happens, not a claim, so it fills nothing. Anywhere else, it bans the thing: whatever someone would do with it, they should not.

> `yel zar vowurol. yul azozon.`
>
> y-question | z-wh | v-walk . y-prohibition | Azozon
>
> "Who walks?" "Not Azozon!"

> `yul odozel.`
>
> y-prohibition | dog
>
> "No dogs!"

A call can open the turn too, with no act word after it: `yalazun azozon.` is a reply addressed to Alazun, read like `yalazun yal azozon.`

> `yel zar vowurol. yalazun azozon.`
>
> y-question | z-wh | v-walk . y-Alazun | Azozon
>
> "Who walks?" "Alazun: Azozon."

The command word `yol` does not open a turn of one citation. A command needs a verb, because a noun alone does not say what to do: *coffee* could mean *bring me coffee*, *make coffee* or *I want coffee*.

Only the sentence right after the question fills the blank, whoever says it. Once another sentence or a new question comes between, the blank is closed. A [goodbye](word-endings.md#greeting) ends the conversation, so no sentence after a goodbye fills a blank. A reply that opens with a sentence linker, such as *by the way*, is a new remark, not the answer, and a name inside a quote is the quoted person's words, not your answer.

A reply of more than one noun keeps its letters. It is a short reply: a sentence that only fills the blank. It reaches back to the question right before it, and each word fills the blank with its letter.

> `yel zar vowurol. zazozon zahelan zal.`
>
> y-question | z-wh | v-walk . [z-Azozon | z-Ahelan | z-and]
>
> "Who walks?" "Azozon and Ahelan."

> `yel dar zazozon vayebel. dodozel dalazun dal.`
>
> y-question | d-wh | z-Azozon | v-see . [d-dog | d-Alazun | d-and]
>
> "What does Azozon see?" "A dog and Alazun."

A `/b/` blank takes a reply on `/b/` the same way.

> `yel bar zazozon vezuyol. balazun bahelan bal.`
>
> y-question | b-wh | z-Azozon | v-tell . [b-Alazun | b-Ahelan | b-and]
>
> "Whom does Azozon tell?" "Alazun and Ahelan."

A `var` blank asks what someone does, so its reply is the verb alone.

> `yel var zazozon. vowurol.`
>
> y-question | v-wh | z-Azozon . v-walk
>
> "What does Azozon do?" "Walks."

Without the letters, two bare words could be a list, a name, or two separate answers.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `a` (`zar` · `var` · `xar`) | ask for who or what | *Who/what?* / *What happened?* | `a` ≈ add |
| `u` (`zur` · `vur` · `xur`) | ask for who or what else | *Who else?* / *What else?* | `u` ≈ undo |

> `yel zur vezuvel.`
>
> y-question | z-wh-else | v-sleep
>
> "Who else sleeps?"

> `alazun.`
>
> "Alazun."

**Compare with:** pointing back at someone already named uses resume `-r` on a whole stem or a role pointer ([pronouns](pronouns.md)). A fill-ask uses only the join `-r`. The spelling tells them apart: a resume spells a whole stem, and a role pointer has `w`, a reach vowel, a part consonant, and a pointer vowel. A join word has no stem, only its role letter, its join vowel or vowels, and its ending.

### Question tone (`?`) {#question-tone}

The tone mark `?` shows the raised voice of a question in writing. The act word `yel` / `yem` already makes the sentence a question, so `?` is never required. It is still recommended, because the reader then knows where your voice rises. Where it goes depends on the kind of question:

| Question | Where `?` goes |
|----------|----------------|
| Yes/no | free-standing, right after the `/y/` words, so it applies to the whole rest of the sentence |
| Fill-ask | on the front of each fill-ask word (the join `-r` blank), so the raised voice falls on what you want filled |

> `yel ? zazozon vowurol.`
>
> y-question | ? | z-Azozon | v-walk
>
> "Does Azozon walk?" (with the raised voice)

> `yel ?zar vowurol.`
>
> y-question | ?z-wh | v-walk
>
> "Who walks?" (with the raised voice on *who*)

The sentence still ends in a period.

### Fill-all {#fill-all}

To ask *who sees what?*, put join `-r` in every role you want filled, and put all the blanks first. Each of those `-r` words is a blank, and the answer is expected to **fill all** of them, in the order the question gave them. Each filler keeps its blank's letter, and the answer is a short reply that fills every blank of the question before it.

> `yel zar dar vayebel. zazozon dodozel.`
>
> y-question | z-wh | d-wh | v-see . z-Azozon | d-dog
>
> "Who sees what?" "Azozon, a dog."

To ask for several members of one role (*who all?*), put [`-x`](joins.md#unspecified-member-r-phrase) after the blank. The answer lists them with a join.

> `yel zarx vowurol. zazozon zalazun zam.`
>
> y-question | z-wh-x | v-walk . [z-Azozon | z-Alazun | z-and.open]
>
> "Who all walks?" "Azozon and Alazun, among others."

To ask only about people, put the kind before the blank: `yel zeyel zarx vowurol.` is *Which people walk?*

If only one role is unknown, put join `-r` only there. Write the known thing as an ordinary word (`-l` / `-m`).

> `yel zar dodozel vayebel.`
>
> y-question | z-wh | d-dog | v-see
>
> "Who sees a dog?"

> `azozon.`
>
> "Azozon."

### Polar particle (*yes* / *no* / *sure*) {#polar-particle}
<a id="answers"></a>

After a *yes* / *no* question, you often answer with a short word that means *yes*, *no*, or *I’ll take that*. That answer is a **polar particle**. Write `y`, then two vowels, then `-l` (firm) or `-m` (softer). It can stand alone as a whole turn, or it can sit at the start of a turn before a sentence body.

<!-- cheat-sheet: talking -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`yaol`** / soft **`yaom`** | the claim matches, or *got it* | *yes* / *true* · *I think so* / *yeah* | `a` ≈ add + `o` ≈ command (the claim lines up) |
| **`yuol`** / soft **`yuom`** | the claim does not match | *no* / *false* · *I don’t think so* / *nah* | `u` ≈ not + `o` ≈ command (the claim does not line up) |
| **`yael`** / soft **`yaem`** | take up an offered option | *sure* / *I’ll take that* · *okay* / *sure, I guess* | `a` ≈ add + `e` ≈ question (this option) |

When a sentence body follows *yes*, write `yaol` then the body. You do not also write the statement word `yal`.

A turn holds one polar word. Do not stack two, and do not put one before an act word: an answer followed by a question is two turns.

> `yaol.`
>
> "Yes." / "True." / "Got it."

> `yaom.`
>
> y-yes-soft
>
> "I think so." / "Yeah."

> `yuol.`
>
> "No." / "False."

> `yuom.`
>
> y-no-soft
>
> "I don’t think so." / "Nah."

> `yael.`
>
> "Sure." / "I’ll take that."

> `yaem.`
>
> y-sure-soft
>
> "Okay." / "Sure, I guess."

To back up your own statement with *yes*, give `yaol` a turn of its own: finish the statement with a period, then write `yaol.`

> `zazozon vowurol. yaol.`
>
> z-Azozon | v-walk . y-yes
>
> "Azozon walks. Yes."

To ask the listener to confirm instead (*…, right?*), put the question word `yel` before it: `yel yaol.` A short question like this after a statement is a **check-back**. Soft `yem yaol.` is *…, isn't it?*

> `zazozon vowurol. yel yaol.`
>
> z-Azozon | v-walk . y-question | y-yes
>
> "Azozon walks, right?"

**Compare with:** a command *Don’t walk* uses `yul`. `yuol` answers whether a claim is true.

Inside the clause, *not X* is the join `zul` / `vul`, not a polar word.

### Embedded *whether* {#embedded-whether}

English *whether* reports a yes/no question inside a statement (*Azozon sees whether Alazun walks*). Write the stand-in [`derl`](dependents.md#dependent-clauses) as the object, with the inner question right after it. The whole sentence is still a statement, so do not write `yel` at its start.

> `zazozon vayebel derl zalazun vowurol.`
>
> z-Azozon | v-see | d-whether-clause | z-Alazun | v-walk
>
> "Azozon sees whether Alazun walks."

**Compare with:** a direct question (*Does Azozon walk?*) puts `yel` at the start of the turn.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a lost-and-found

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *umbrella* | `omobul` | ☂️ |
| *coat* | `ogobal` | 🧥 |
| *key* | `egewol` | 🔑 |
| *write* | `varuyol` | ✍️ |
| *misstate* | `venumul` | 🤥 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *find* | `vumewel` |
| *see* | `vayebel` |
| *eraser* | `erewul` |
| *book* | `anal` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Does Azozon find the key?* (with the raised voice)

::: details Show answer
`yel ? zazozon vumewel degewol.`

y-question | ? | z-Azozon | v-find | d-key

**Also correct:** `yel ? zazozon degewol vumewel.`
:::

**2.** *Who sees the umbrella?* *Azozon.* (the reply is said to Alazun)

::: details Show answer
`yel ?zar domobul vayebel. yalazun azozon.`

y-question | ?z-wh | d-umbrella | v-see . y-Alazun | Azozon

The call opens the reply turn; no act word follows it.

**Also correct:** `yel ?zar vayebel domobul. yalazun azozon.`
:::

**3.** *Is Alazun saying something untrue, I wonder?*

::: details Show answer
`yem zalazun venumul.`

y-soft-question | z-Alazun | v-misstate
:::

**4.** *Who finds what?*

::: details Show answer
`yel zar dar vumewel.`

y-question | z-wh | d-wh | v-find

**Also correct:** `yel zar vumewel dar.`
:::

**5.** *Ahelan writes, right?*

::: details Show answer
`zahelan varuyol. yel yaol.`

z-Ahelan | v-write . y-question | y-yes
:::

**6.** *Who finds the coat?* *Ahelan?* (a guess, waiting to be confirmed)

::: details Show answer
`yel zar dogobal vumewel. yel ahelan.`

y-question | z-wh | d-coat | v-find . y-question | Ahelan

**Also correct:** `yel zar vumewel dogobal. yel ahelan.`
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `yem zahelan vayebel dogobal.`

::: details Show answer
y-soft-question | z-Ahelan | v-see | d-coat

*Is Ahelan seeing the coat, I wonder?*
:::

**2.** `yel zur derewul vumewel. zahelan zalazun zal.`

::: details Show answer
y-question | z-wh-else | d-eraser | v-find . [z-Ahelan | z-Alazun | z-and]

*Who else finds an eraser?* *Ahelan and Alazun.*
:::

**3.** `yel zal vumewel danal.`

::: details Show answer
y-question | z-none | v-find | d-book

*Does nobody find a book?*
:::

**4.** `zazozon vayebel derl zalazun degewol vumewel. yem alazun.`

::: details Show answer
z-Azozon | v-see | d-whether-clause | z-Alazun | d-key | v-find . y-soft-question | Alazun

*Azozon sees whether Alazun finds the key.* *Alazun, did you say?* (a gentle check on the name just heard)
:::

**5.** `yaem.`

::: details Show answer
y-sure-soft

*Okay.* / *Sure, I guess.*
:::

**6.** `yel zar varuyol. yul alazun.`

::: details Show answer
y-question | z-wh | v-write . y-prohibition | Alazun

*Who writes?* *Not Alazun!* (Alazun should not be the one; the blank is still open)
:::

#### Pick one {#beginner-pick-one}

**1.** *Who writes?* `yel ?zar varuyol.` or `yel ?zur varuyol.`

::: details Show answer
`yel ?zar varuyol.`

y-question | ?z-wh | v-write

**`zar`** asks *who*; **`zur`** asks *who else*.
:::

**2.** *No.* (answering *Does Alazun misstate things?*) `yuol.` or `yul.`

::: details Show answer
`yuol.`

y-no

**`yuol`** says the claim does not match; **`yul`** forbids, *don't*.
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon finds the coat, right?* <!-- lint: error -->`yol zazozon vumewel dogobal. yael.`

::: details Show answer
`zazozon dogobal vumewel. yel yaol.`

z-Azozon | d-coat | v-find . y-question | y-yes

The statement stays a statement; the check-back **`yel yaol.`** is its own short question after it.
:::
## See also

- [Speech moves](speech-moves.md#turn-y): turn; speech act; [continue](speech-moves.md#continue-x)
- [Dependent clauses](dependents.md#dependent-clauses): *that* / *whether* after `darl` / `derl`
- [Joins](joins.md): join fences; statement readings of `-r` / single-item / standalone
- [Pronouns](pronouns.md): content resume `-r` (fill-ask is join `-r`)
- Fill-ask roles: [Who, which, and any](/fill-ask-roles)
