---
band: beginner
checkpoint:
  path: 24
  status: exists
  setting: a hostel desk
  introduces: >-
    somewhere / nowhere / everywhere; here and there (`em bluwen` / `em blawan` / `um blayan`)
  notes: >-
    Recycle = all earlier Beginner. Not stacked discourse, hook resume, or parallel chains
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- #place-indefinites: 4 grammar row cites (src/grammar/)
- #deixis: 12 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- here-there.md
-->

# Here, there, and somewhere {#here-there-and-somewhere}

English *somewhere*, *nowhere*, *here*, *there*, *this*, and *that* point to a place or a thing without naming it. In Ageben you say all six with a place hook: put an unnamed place after it for *somewhere* and *nowhere*, or a person in the conversation for *here*, *there*, *this*, and *that*.

Nothing on this page is a new word. Each phrase takes two choices from grids you already know. The hook comes from the [extra-noun hooks](extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m), with its vowel and its ending: `el` *at* for the exact spot, or the looser `em` *near*. The landmark is a [standalone join](joins.md#standalone-phrase) for *somewhere* and *nowhere*, or a person in the conversation for *here* and *there*. Change either choice and you get another place word.

### Somewhere, nowhere, everywhere {#place-indefinites}
<!-- Agent summary: *somewhere* / *nowhere* / *everywhere* = place hook + standalone join on `/b/`; the join keeps its meaning from other roles (`dar`, `dur`, `dal`, `dual`). `el blar` = *somewhere*, some unnamed place, as `zar` = *someone* (under `yel`: the *where?* blank); `el blur` = *somewhere else*; `el blal` = *nowhere*, also English *not … anywhere*; `el blual` = *everywhere*; `el bler` = *anywhere*, any one place will do (under `yel`: *anywhere?*). Contrast set: `zodozel vezuvel el blar.`, `zodozel vezuvel el blur.`, `zodozel vezuvel el blal.`; `zazozon vowurol el blual.`; `zazozon vehohel el bler.` -->

For English *somewhere*, *nowhere*, and *everywhere*, put a [standalone join](joins.md#standalone-phrase), a join with no items before it, as the `/b/` word after a place hook such as `el` *at*. That way you build these place words from words you already know. Outside a question, **`bar`** is some unnamed place (*somewhere*), the same way `zar` is *someone*, and under `yel` it is the *where?* blank.

| Ageben | English |
|--------|---------|
| **`el blar`** | *somewhere* (under `yel`: *where?*) |
| **`el blur`** | *somewhere else* |
| **`el blal`** | *nowhere* |
| **`el blual`** | *everywhere* |
| **`el bler`** | *anywhere* (any one place will do; under `yel`: *anywhere?*) |

These are the `/b/` forms of `dar` *something*, `dur` *something else*, `dal` *nothing*, `dual` *everything*, and `der` *anything*. After a place hook, the thing they stand for is a place. Here are the first three, each in the same sentence:

> `zodozel vezuvel el blar.`
>
> z-dog | v-sleep | [at | bl-something]
>
> "The dog sleeps somewhere."

> `zodozel vezuvel el blur.`
>
> z-dog | v-sleep | [at | bl-something-else]
>
> "The dog sleeps somewhere else."

> `zodozel vezuvel el blal.`
>
> z-dog | v-sleep | [at | bl-none]
>
> "The dog sleeps nowhere."

English more often says the last one as *The dog doesn't sleep anywhere*, and that is `el blal` too.

For *everywhere*, use `el blual`:

> `zazozon vowurol el blual.`
>
> z-Azozon | v-walk | [at | bl-everything]
>
> "Azozon walks everywhere."

For *anywhere*, where any one place will do, use `el bler`, the place form of `der` *anything*:

> `zazozon vehohel el bler.`
>
> z-Azozon | v-sit | [at | bl-anything]
>
> "Azozon will sit anywhere." (any place will do)

### Here and there, this and that {#deixis}
<!-- Agent summary: *here* / *there* / *this* / *that* = place hook + a conversation person in `/b/`; the one phrase is both the place word and the pointing word, wherever it stands (`zodozel vehohel em bluwen.` = `zodozel em bluwen vehohel.`). `em bluwen` near the speaker = *here* / *this*; `em blawan` near the listener = *there* / *that* (by you); `em blayan` near both = *here* (with us); `um blayan` away from both = *over there*. `el` in place of `em` = the exact spot (`zanal em bluwen.` vs `zanal el bluwen.`). Prefer a name as the landmark when known (`em blazozon`); speaker / listener when the conversation role matters or there is no name. vs `el blar` *somewhere*: which place is left unsaid. *Come* / *go* = plain `vavobol` + path hook + landmark: `oel` toward (*come*), `ul` from (*go away*): `zazozon vavobol oel bluwen.`, `zalazun vavobol oel blawan.`, `zazozon vavobol ul bluwen.` `vavobol` says no manner (`vowurol` / `veruvol` only when the manner matters). With an object, `vavobol` moves something else (`zazozon dehohel vavobol.`); the mover goes along → `velobal` *carry*: *bring* = `zazozon dubogal velobal oel bluwen.`, *take* = `zazozon dubogal velobal ul bluwen.` Reported speech: after `darl`, the speaker is whoever says the whole sentence (`zalazun vezuyol darl zodozel vehohel em bluwen.` = near the reporter); inside a cite span, the quoted person (`zalazun d[zodozel vehohel em bluwen] vezuyol.` = near Alazun). Near miss: *that dog* already mentioned = resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zodozer vezuvel.`), no place phrase (`zodozel em blawan vezuvel.` = the dog by you). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #deixis | rows 28ece7853f92 | prose 60e86f9658a4 | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/pronouns/resume.ts)
form uwen = I (the speaker) | job speaker | set closed.pronoun
row link.speaker | predicate | allowed
  slot: root speaker {closed.pronoun}
  reads: link | key slot:speaker
  predicate: buildHeadTerm (kept as code)
  also cites: here-there.md#deixis
  accept: zalazun vezuyol darl zodozel vehohel em bluwen.
  teach: zalazun vezuyol darl zodozel vehohel em bluwen.
-->

English *here*, *there*, *this*, and *that* point at things by their distance from the speaker. In Ageben you point from a person in the conversation instead: put a place hook before the [speaker, listener, or interlocutors](pronouns.md#special-pronouns) in `/b/`. Those are the words for the person speaking (`uwen`), the person listening (`awan`), and the two together (`ayan`), so the landmark is always someone in the conversation.

<!-- cheat-sheet: joins-hooks -->
| Ageben | Landmark | English |
|--------|----------|---------|
| `em bluwen` | near the speaker | *here* / *this* |
| `em blawan` | near the listener | *there* / *that* (by you) |
| `em blayan` | near both of you | *here* (with us) |
| `um blayan` | away from both of you | *over there* / *yonder* |

Three rows use `em` *near*, and the last uses `um` *away from*. Both are [loose `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} hooks](extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m): with them, the landmark is only the general surroundings. English has one word for the place (*here*) and another for the thing (*this*). In Ageben the one phrase is both, as the first translation below shows. Here is one sentence with each of the four phrases:

> `zodozel em bluwen vehohel.`
>
> z-dog | [near | bl-speaker] | v-sit
>
> "This dog sits here by me."

> `zodozel em blawan vehohel.`
>
> z-dog | [near | bl-listener] | v-sit
>
> "That dog sits there by you."

> `zodozel em blayan vehohel.`
>
> z-dog | [near | bl-interlocutors] | v-sit
>
> "This dog sits here with us."

> `zodozel um blayan vehohel.`
>
> z-dog | [away-from | bl-interlocutors] | v-sit
>
> "That dog sits over there."

Where the phrase stands doesn't change this: `zodozel vehohel em bluwen.` says the same as `zodozel em bluwen vehohel.` The next two have the phrase after an object and at the end of the sentence:

> `zazozon danal em blawan vayebel.`
>
> z-Azozon | d-book | [near | bl-listener] | v-see
>
> "Azozon sees that book by you."

> `zalazun vezuvel um blayan.`
>
> z-Alazun | v-sleep | [away-from | bl-interlocutors]
>
> "Alazun sleeps over there." (away from both you and me)

Use `el` in place of `em` for the exact spot (`el bluwen` *right where I am*). Watch the hook in this pair:

> `zanal em bluwen.`
>
> z-book | [near | bl-speaker]
>
> "The book is here by me."

> `zanal el bluwen.`
>
> z-book | [at | bl-speaker]
>
> "The book is right where I am."

When you know who is talking or listening, prefer their name as the landmark (`em blazozon` *near Azozon*).

> `zodozel em blazozon vehohel.`
>
> z-dog | [near | bl-Azozon] | v-sit
>
> "The dog sits near Azozon."

Use speaker and listener when the conversation role itself matters, or when you have no name to use.

**Compare with:** `el blar` *somewhere* also stands for a place, but it leaves unsaid which one. `el bluwen` says where: by the speaker.

English *come* and *go* point from a person too, but the verb doesn't say which one: in *I'm coming*, the movement is toward the listener. Ageben has one plain motion verb, **`vavobol`** (*go*), and you name the landmark after a path hook: `oel` (*toward*) for *come*, `ul` (*from*) for *go away*. The verb is the same in all three sentences below.

> `zazozon vavobol oel bluwen.`
>
> z-Azozon | v-go | [toward | bl-speaker]
>
> "Azozon comes over to me."

> `zalazun vavobol oel blawan.`
>
> z-Alazun | v-go | [toward | bl-listener]
>
> "Alazun comes over to you."

> `zazozon vavobol ul bluwen.`
>
> z-Azozon | v-go | [from | bl-speaker]
>
> "Azozon goes away from me."

`vavobol` says nothing about how someone travels. Use `vowurol` (*walk*) or `veruvol` (*run*) only when the manner matters.

With an object, `vavobol` means moving something else: `zazozon dehohel vavobol.` *Azozon moves the chair.* When the mover goes along with the thing, use **`velobal`** (*carry*). The same two hooks then give English *bring* and *take*:

> `zazozon dubogal velobal oel bluwen.`
>
> z-Azozon | d-box | v-carry | [toward | bl-speaker]
>
> "Azozon brings me the box."

> `zazozon dubogal velobal ul bluwen.`
>
> z-Azozon | d-box | v-carry | [from | bl-speaker]
>
> "Azozon takes the box away." (away from where I am)

In reported speech, the speaker is still whoever says the whole sentence. After *that* (`darl`, the [stand-in](dependents.md#dependent-clauses) that holds the object's place, so the sentence after it is what is said), `em bluwen` is near the person talking now. Inside a quoted [cite span](spans.md), the quoted person is the speaker, as in English direct quotes. Here is one remark of Alazun's, first reported and then quoted:

> `zalazun vezuyol darl zodozel vehohel em bluwen.`
>
> z-Alazun | v-tell | d-that-clause | z-dog | v-sit | [near | bl-speaker]
>
> "Alazun says that the dog sits here by me."

> `zalazun d[zodozel vehohel em bluwen] vezuyol.`
>
> z-Alazun | d-CITE[z-dog | v-sit | [near | bl-speaker]] | v-tell
>
> "Alazun says “The dog sits here by me.”"

**Compare with:** English *that dog* can also mean a dog you already mentioned, wherever it is. For that dog, use [resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](pronouns.md#resume-r), the ending for the most recent word with the same stem (`zodozer`), and no place phrase:

> `zodozer vezuvel.`
>
> z-←dog | v-sleep
>
> "That dog sleeps." (the dog already mentioned)

> `zodozel em blawan vezuvel.`
>
> z-dog | [near | bl-listener] | v-sleep
>
> "That dog by you sleeps."

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a hostel desk

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *luggage* | `elobal` | 🧳 |
| *dog* | `odozel` | 🐕 |
| *sleep* | `vezuvel` | 💤 from *sleep* |
| *anchor* | `awul` | ⚓ |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *speaker* | `uwen` |
| *listener* | `awan` |
| *interlocutors* | `ayan` |
| *key* | `egewol` |
| *sit* | `vehohel` |
| *find* | `vumewel` |
| *see* | `vayebel` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *The luggage is here.* (near me)

::: details Show answer
`zelobal em bluwen.`

z-luggage | [near | bl-speaker]
:::

**2.** *Alazun sleeps over there.* (away from both of you)

::: details Show answer
`zalazun vezuvel um blayan.`

z-Alazun | v-sleep | [away-from | bl-interlocutors]
:::

**3.** *Azozon sits here with us.*

::: details Show answer
`zazozon vehohel em blayan.`

z-Azozon | v-sit | [near | bl-interlocutors]
:::

**4.** *Ahelan sees an anchor somewhere.*

::: details Show answer
`zahelan dawul vayebel el blar.`

z-Ahelan | d-anchor | v-see | [at | bl-something]
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zalazun degewol vumewel el blal.`

::: details Show answer
z-Alazun | d-key | v-find | [at | bl-none]

*Alazun doesn't find the key anywhere.*
:::

**2.** `zahelan delobal em blawan vayebel.`

::: details Show answer
z-Ahelan | d-luggage | [near | bl-listener] | v-see

*Ahelan sees that luggage by you.*
:::

**3.** `zodozel em bluwen vehohel.`

::: details Show answer
z-dog | [near | bl-speaker] | v-sit

*This dog sits here by me.*
:::

#### Pick one {#beginner-pick-one}

**1.** *The key is right where I am.* `zegewol el bluwen.` or `zegewol em bluwen.`

::: details Show answer
`zegewol el bluwen.`

z-key | [at | bl-speaker]

**`el`** is the exact spot; **`em`** is *near* me (*here*).
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon sits everywhere.* <!-- lint: error -->`zazozon vehohel ol blor.`

::: details Show answer
`zazozon vehohel el blual.`

z-Azozon | v-sit | [at | bl-everything]

**`bual`** is *everywhere*; **`ber`** asks *anywhere?* under a question, or means *any place will do*.
:::

