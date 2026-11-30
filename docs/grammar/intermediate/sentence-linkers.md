---
band: intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
Sections named by data:
- #past-a-period: 6 discourse slot cells
- #sentence-linkers: 2 rejections, 9 closed words, 1 interpreter row, 1 interpreter class, 3 discourse slot cells
Inbound links: npm run page-refs -- sentence-linkers.md
-->

# Linking sentences {#linking-sentences}

This page shows how one sentence connects to the next. The first section lists what the ending on a continue word does: link two sentences, introduce or return to a topic, or chain clauses. The second says what a period closes, and which speech act the next sentence has. The third teaches the six sentence linkers, words like *therefore* and *however* that connect a finished sentence to the one after it.

### Continue (`/x/`): overview
<a id="continue-x"></a>

Beginner used the ending to say how to take a content word’s meaning. On an `/x/` continue word, the ending instead picks what the word does, so the last letter tells you whether the word links two sentences, changes the topic, or chains clauses:

| Ageben | Use | English |
|--------|-----|---------|
| one of six linkers + `-m` (firm `-l` on three) | glue one finished sentence to the next | *but*, *therefore*, … |
| other `/x/` root + `-l` / `-m` / `-n` | introduce a topic | *now, about X*; *let’s now talk about X* |
| `/x/` root + `-r` | return to a topic | *back to X* |
| clause join + `-n` | sequence | *and then* `xan`, … ([joins](/joins)) |

[Discourse hooks](/hooks#discourse-hooks), which have no first letter, use hook endings. Hook `-n` titles a [proper-name phrase](/proper-names#titled-phrases).

### What carries past a period {#past-a-period}

When you say several sentences in a row, the listener needs to hear where each one ends and whether the next is still the same statement, question, or command. A **period** closes the sentence body in writing, whatever the speech act. Speech matches that edge with a **rest**: one silent beat.

The act word, not the punctuation, sets question or command. `?` and `!` are [tone marks](tone-marks.md#showing-your-tone) that go before the words they color. Whether a rest comes, and which word follows it, tells the listener if the speech act goes on or a new one starts. After a rest, a new `/y/` turn word (*yes*, *no*, a call, or an act word) starts a new act, a bare body is a statement whatever came before it, and only a sentence linker keeps the prior act. With no rest, as after an `/x/` continue, the same sentence goes on.

A call, a *yes* / *no*, or an interjection closed by a period is a whole move and reaches only its own turn. The next body is its own statement: it is not said to that person because of the call, and the *yes* / *no* or interjection does not reach it either. Whether you are still talking to that person is up to the conversation.

A sentence linker (below), a [discourse hook](/hooks#discourse-hooks), a [polar word](/questions#polar-particle), and a [short reply](/fill-ask-jobs#short-replies) read the sentence right before them, whoever said it: a reply can open with *however* (`xezem`), `yaol` agrees with the other person's claim, and `har` (*sometimes*) answers their question. A written statement word before a linker does not change that, and *by the way* is itself a linker that reads the sentence before. A [goodbye](/word-endings#greeting) ends the conversation, so the sentence after a goodbye has no sentence before it to read. The goodbye sentence itself still reads the one before it, so `yaol` with a goodbye agrees and leaves at once. Inside a [quote](/spans#writing), the sentence before is one of the quoted sentences; the first sentence in a quote has none.

| Writing | Speech | Use | Cue |
|---------|--------|-----|-----|
| `.` | Rest: one silent beat | Closes the prior body. Next stretch still defaults to `yal` unless a new `/y/` turn, a written act word, or *yes* / *no* particle sets otherwise | Rest = the claim is done |
| Next `/y/` turn (*yes* / *no*, a call, written act word) | The period's rest, then the `/y/` word | New turn; firm `-l` / soft `-m` imply `yal` / `yam` | The `/y/` word = a new act |
| Bare body or hook + body after `.` | The period's rest only | Implied `yal` (or `yam` only if a written `yam` said so); a call, *yes* / *no*, or interjection alone before the `.` does not reach it | No `/y/` word, so same statement |
| Soft statement / soft *yes* / *no* `-m` | Nothing extra: the `-m` is heard | `yam` (implied or written) | `-m` leaves the hold open |
| `/x/` continue (clause join) | No rest: the sentence goes on | Keep opener speech act; period after the whole joined stretch | No rest = still going |
| `/x/` linker after `.` (`xahom …`) | The period's rest, then the linker | Keep prior speech act; may start a new written sentence under that speech act | Linker glues; still the same act |
| Stand-in hang | No rest until the last dependent | Next sentence fills the stand-in's role; period after the whole stretch | Same hang as `/x/` continue |

`-l` vs `-m` on the act word / *yes* / *no* is how firmly you stand behind it (closed vs soft / open).

### Sentence linkers {#sentence-linkers}

English connects one finished sentence to the next with words like *therefore*, *however*, and *but*. Ageben has six **sentence linkers** for this job: `/x/` words that connect a finished sentence to the one after it, including the *therefore* you used in Beginner. Each one uses its root's abstract sense, so it ends in `-m`. The linker you pick tells the listener how the next claim relates to the last one.

<!-- cheat-sheet: linking-clauses -->
| English | Ageben | Abstract of | Cue | Example |
|---------|--------|-------------|-----|---------|
| *therefore* | **`xahom`** | `ahom` *progress* | ➡️: the sun’s path, so the talk moves on | `xahom` |
| *however* | **`xezem`** | `ezem` *contrast* | 🦓: two stripes, still one animal | `xezem` |
| *meanwhile* | **`xugorom`** | `ugorom` *passage* | 🕰️: time passing beside the last claim | `xugorom` |
| *next* | **`xevewom`** | `evewom` *sequence* | 🎞️: the following frame | `xevewom` |
| *but* | **`xugohum`** | `ugohum` *blockage* | 🚧: the expected path is blocked | `xugohum` |
| *by the way* | **`xavedam`** | `avedam` *accessory* | 🍟: a side dish, not the main course | `xavedam` |

What each linker says about the next claim:

| Linker | The next claim |
|--------|----------------|
| *therefore* | moves forward from the last claim, and the last claim is why it holds, as with *because* |
| *however* | contrasts with the last claim |
| *meanwhile* | holds at the same time as the last claim |
| *next* | is the next frame |
| *but* | goes against the continuation the last claim led you to expect: harder push-back than *however* |

Those same roots keep their ordinary content readings under other role letters.

A linker reaches back to one sentence: the one that ends at the period before it. To link back to several claims at once, join them into that sentence with a [clause join](/joins#clause-joins).

Three linkers also take `-l` for a **firm** link: use it when the link holds with no room for doubt. This is the same [settled-to-passing scale](/knowing#settled-to-passing) as the endings on MAY. (cue: `-l` ≈ lasting: the link holds)

<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English |
|--------|-----|---------|
| **`xahol`** | the next claim must hold if the last sentence does: a deduction | *it follows that* / *necessarily, then* |
| **`xezel`** | the contrast stands whatever the last claim said | *nevertheless* / *even so* |
| **`xugohul`** | the last claim is blocked outright; the next claim replaces it | *on the contrary* |

> `zalazun vezuvel vul. xugohul zalazun veruvol.`
>
> z-Alazun | [v-sleep | v-not] . x-on-the-contrary | z-Alazun | v-run
>
> "Alazun isn't sleeping. On the contrary, Alazun is running."

No other root makes a linker. Any other `/x/` content word sets the topic: `-l` / `-m` / `-n` introduce it (`xazozon` *now, about Azozon*) and `-r` returns to it. `-r` on a linker is still a [resume](/pronouns#resume-r) (the same linker again, *likewise*).

All of these `/x/` words, and the topic words, come only at the start of a sentence: only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them. They never follow a [clause join](/joins#clause-joins), and they never open the sentence after a [stand-in](/dependents#dependent-clauses), because that sentence belongs to the dependent.

A linker and a topic word do not share a sentence. To change the topic and also use a linker, write the topic word as its own sentence, then start the next sentence with the linker (*Now, about Azozon. However, Alazun runs.*):

> `xazozon. xezem zalazun veruvol.`
>
> x-Azozon . x-however | z-Alazun | v-run
>
> "Now, about Azozon. However, Alazun runs."

`xevewom` also opens a new frame, like English *so, …* at the start of a turn: the talk moves on and the topic is cleared.

> `zodozel vowurol. xevewom zazozon veruvol.`
>
> z-dog | v-walk . x-next | z-Azozon | v-run
>
> "The dog walks. So, Azozon runs."

`xavedam` opens a side topic, like English *by the way, …*, and clears the topic too.

In a new turn with its own act word, the act word comes first and the linker starts the body:

> `yem xevewom zawan vowurol.`
>
> y-soft-question | x-next | z-listener | v-walk
>
> "So, do you want to walk?"

> `yel xavedam zawan vebal.`
>
> y-question | x-by-the-way | z-listener | v-hear
>
> "By the way, did you hear?"

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a departure board

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *sneak* | `vozuyul` | 🥷 |
| *meanwhile* | `xugorom` | 🕰️ from *clock*: time passing beside the last claim |
| *next* | `xevewom` | 🎞️ from *film*: the following frame |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *however* | `xezem` |
| *luggage* | `elobal` |
| *train* | `edavol` |
| *coat* | `ogobal` |
| *key* | `egewol` |
| *sit* | `vehohel` |
| *see* | `vayebel` |
| *find* | `vumewel` |
| *run* | `veruvol` |
| *tell* | `vezuyol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon sees the train. However, Alazun runs.*

::: details Show answer
`zazozon dedavol vayebel. xezem zalazun veruvol.`

z-Azozon | d-train | v-see . x-however | z-Alazun | v-run
:::

**2.** *Ahelan sits. Meanwhile, Alazun sneaks.*

::: details Show answer
`zahelan vehohel. xugorom zalazun vozuyul.`

z-Ahelan | v-sit . x-meanwhile | z-Alazun | v-sneak
:::

**3.** *Now, about Ahelan. Azozon finds the luggage.*

::: details Show answer
`xahelan. zazozon delobal vumewel.`

x-Ahelan . z-Azozon | d-luggage | v-find
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun vezuyol. xugorom zahelan dogobal vumewel.`

::: details Show answer
z-Alazun | v-tell . x-meanwhile | z-Ahelan | d-coat | v-find

*Alazun talks. Meanwhile, Ahelan finds a coat.*
:::

**2.** `zahelan degewol vumewel vul. xezel zahelan vehohel.`

::: details Show answer
z-Ahelan | d-key | [v-find | v-not] . x-nevertheless | z-Ahelan | v-sit

*Ahelan does not find the key. Nevertheless, Ahelan sits.*
:::

**3.** `zazozon delobal vayebel. xevewom zalazun veruvol.`

::: details Show answer
z-Azozon | d-luggage | v-see . x-next | z-Alazun | v-run

*Azozon sees the luggage. Next, Alazun runs.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Ahelan runs. Even so, Alazun sits.* (the contrast holds no matter what) `zahelan veruvol. xezel zalazun vehohel.` or `zahelan veruvol. xezem zalazun vehohel.`

::: details Show answer
`zahelan veruvol. xezel zalazun vehohel.`

z-Ahelan | v-run . x-nevertheless | z-Alazun | v-sit

Firm **-l** says the contrast holds no matter what; **`xezem`** is plain *however*.
:::

#### What changes {#intermediate-what-changes}

**1.** `xedavol. zahelan vehohel.` / `xedavor. zahelan vehohel.`

::: details Show answer
x-train . z-Ahelan | v-sit

x-←train . z-Ahelan | v-sit

The first brings up the train as a new topic (*Now, about the train*); the second goes back to it after the talk moved on (*Back to the train*). Either way, Ahelan sits.
:::
