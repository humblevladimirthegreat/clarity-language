---
band: beginner
checkpoint:
  path: 9
  status: exists
  setting: a picnic
  introduces: >-
    Associative **-x** (`-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} / `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural}); not agreement; person-role **-x** (address set vs name…**-x**)
  notes: >-
    **`aya`** as the *not this* for inclusive *we*. **`uwe`/`awa`** only on person-role items
movedFrom:
  - from: /plurality.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #associative: 3 construction homes, 1 rejection, 1 interpreter class, 21 grammar row cites (src/grammar/)
- #person-role-x: 3 closed words, 11 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- plurality.md
-->

# Plurality

English *they* and *the Smiths* often mean a named person plus people around them, not a counted list. Ageben marks that **associative group** with optional `-x`{data-form=form.pluralMark.plural} after the [word ending](word-endings.md).


### Associative group (`-x`{data-form=form.pluralMark.plural}) {#associative}
<!-- Agent summary: no `-x`{data-form=form.pluralMark.plural} → one person or thing; `-x`{data-form=form.pluralMark.plural} after the ending = the set built on the word. On a referent (name, resume, role pointer) = the anchor + its associates; on a kind (first mention `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural}) = some of the kind. Name `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} = the anchor + nearby associates (family, coworkers, unit, household), unlisted, set by the conversation and situation: `zazozon vowurol.` = Azozon walks; `zazozonx vowurol.` = Azozon and associates walk. A group with its own name (*Team Alpha*) = one named thing → plain `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} = that group as anchor + the people around it. Resume `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} = the earlier one as anchor: a prior group, or a prior person + associates (`zazozor` Azozon alone, `zazozorx` Azozon and associates); role pointer `-x`{data-form=form.pluralMark.plural} the same (`zazozon vowurol. zwuzerx vehohel.`). Exception: a pointer `-x`{data-form=form.pluralMark.plural} over a part that held a joined list = the whole list as one group. Kind `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural} = indefinite group: a set of that kind in this situation, no anchor, no associates (`zogozel vehohel.` = a cat sits; `zogozelx vehohel.` = some cats sit; `zazozon dobevamx vayebel.` = sees some problems); never the kind in general. `-x`{data-form=form.pluralMark.plural} goes on the word whose group it is, in any role (`balazunx`). Cue: `-x`{data-form=form.pluralMark.plural} ≈ the set built on the word. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #associative | rows f00a839e563d | prose 8a7ba0b16892 | confirmed by agent 2026-12-22, prose unchanged
rows: 9 (src/grammar/plurality.ts)
row word.plural.subject | word | allowed
  slot: z
  reads: label | key word:plural
  also cites: plurality.md#associative, plurality.md#associative, plurality.md#associative, plurality.md#associative, plurality.md#associative, plurality.md#associative, plurality.md#associative, plurality.md#associative, plurality.md#associative, plurality.md#person-role-x, plurality.md#person-role-x, plurality.md#person-role-x, collectives.md#associate-set-resolution, collectives.md#associate-set-resolution, collectives.md#associate-set-resolution, collectives.md#adjectives-g, collectives.md#where-x-sits, plurality.md#person-role-x, collectives.md#associate-set-resolution, collectives.md#adjectives-g
  accept: zazozonx vowurol.
  teach: zazozonx vowurol. ; zogozelx vehohel. ; zazozorx vehohel. ; zazozon vowurol. zwuzerx vehohel. ; zuwenx vehohel. ; zayanx vowurol. ; zanalx gerulol. ; zogozelx gragel
row word.plural.object | word | allowed
  slot: d
  reads: label | key word:plural
  also cites: plurality.md#associative, plurality.md#person-role-x, plurality.md#person-role-x
  accept: zazozon dodozelx vayebel.
  teach: zazozon dodozelx vayebel. ; zazozon dobevamx vayebel. ; zazozon duwenx vayebel. ; zazozon dawanx vayebel.
row word.plural.extraNoun | word | allowed
  slot: b
  reads: label | key word:plural
  also cites: plurality.md#associative, plurality.md#associative
  accept: zazozon vezuyol balazunx.
  teach: zazozon vezuyol balazunx.
row word.plural.verb | word | allowed
  slot: v
  reads: label | key word:plural
  also cites: collectives.md#verbs-v, collectives.md#verbs-v, collectives.md#verbs-v, collectives.md#verbs-v, collectives.md#intermediate-fix-it, collectives.md#verbs-v, collectives.md#verbs-v, collectives.md#verbs-v, collectives.md#verbs-v, collectives.md#verbs-v, collectives.md#verbs-v, collectives.md#verbs-v, universals-domains.md#universals-domains-generics, universals-domains.md#universals-domains-generics
  accept: zazozonx vozuyelx.
  teach: zazozonx vozuyelx. ; zazozon vozuyelx. ; zuvayal vowurolx. ; zahelan vozuyelx. ; zazozon zalazun zal dogozelx gragel vayebel. ; zazozon zalazun zal dogozelx gragel vayebelx. ; zual gogozel vehohelx.
row word.plural.adjective | word | allowed
  slot: g
  reads: label | key word:plural
  also cites: collectives.md#adjectives-g, collectives.md#adjectives-g, collectives.md#adjectives-g, collectives.md#adjectives-g, collectives.md#adjectives-g
  accept: zavonalx garolemx.
  teach: zavonalx garolemx.
row word.plural.act | word | allowed
  slot: y
  reads: label | key word:plural
  also cites: collectives.md#vocatives-y, collectives.md#vocatives-y, collectives.md#vocatives-y, collectives.md#vocatives-y
  accept: yazozonx.
  teach: yazozonx. ; yogozenx. ; yawanx. ; yazozon. yazozorx.
row word.plural.joiner | word | allowed
  slot: x
  reads: label | key word:plural
  also cites: topic.md#topic-groups, topic.md#topic-groups
  accept: xazozonx zazozon vowurol.
  teach: xodozelx zazozon dalen vayebel.
row word.plural.stance | word | allowed
  slot: th
  reads: label | key word:plural
  also cites: holder.md#naming-a-holder
  accept: zalazun theyomazozonx vudurul.
  teach: zalazun theyomazozonx vudurul. ; zalazun theyomeyelx vudurul.
row reserved.pluralStance | word | closed | rejects pluralOnPos
  slot: th
  predicate: enforceWord (kept as code)
  decision: D-37
  advice: Put the group on the holder (`theyomazozonx`), or on the subject.
  accept: zalazun theyomazozonx vudurul.
  reject: zazozon thomamx vowurol.
-->

Without `-x`{data-form=form.pluralMark.plural}, a word means one person or thing. With `-x`{data-form=form.pluralMark.plural}, it means a **set built on the word**, and what the word names decides what the set holds:

- On a word for one person or thing, such as a name, a [resume](pronouns.md#resume-r) or a [role pointer](pronouns.md#role-pointers), the set is that one and the people around them.
- On a word for a kind, a first mention in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the set is some of that kind.

(cue: think of `-x`{data-form=form.pluralMark.plural} as the set built on the word)

Take a name first. With `-x`{data-form=form.pluralMark.plural} after the ending, it means that one, called the **anchor**, plus the **associates** around them: family, coworkers, a unit, a household, and so on. You don't list the associates, and who counts as one comes from the conversation and the situation.

> `zazozon vowurol.`
>
> z-Azozon | v-walk
>
> "Azozon walks."

> `zazozonx vowurol.`
>
> z-Azozon-x | v-walk
>
> "Azozon and associates walk."

A name already ends in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, so a name plus associates ends in `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural}. A group with its own name or title (*Team Alpha*) is one named thing and takes plain `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. With `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural}, that group is the anchor, and the set adds the people around it.

A resume, the word that repeats an earlier word's stem with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} to mean the same one again, is a word for one person or thing too. Put `-x`{data-form=form.pluralMark.plural} after the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and the earlier one is the anchor. That's how you point back to Azozon and associates in a later sentence. Plain `zazozor` is Azozon alone:

> `zazozor vehohel.`
>
> z-←Azozon | v-sit
>
> "Azozon sits."

> `zazozorx vehohel.`
>
> z-←Azozon-x | v-sit
>
> "They sit." (Azozon and associates)

The earlier word can be the group `zazozonx` or plain `zazozon`. With `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} you mean the earlier group, or the earlier person and their associates.

A role pointer works the same way. It is the short word for whoever had a given part in an earlier sentence, such as `zwuzer` for that sentence's doer. With `-x`{data-form=form.pluralMark.plural}, it means that one and associates:

> `zazozon vowurol. zwuzerx vehohel.`
>
> z-Azozon | v-walk . z-←episode-agent.same-x | v-sit
>
> "Azozon walks. They sit." (Azozon and associates)

There is one exception: if the earlier sentence had a joined list in that part, the pointer with `-x`{data-form=form.pluralMark.plural} means the whole list, taken as one group.

Now take a word for a kind. Plain `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (concrete) and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (abstract) introduce one thing of the kind. With `-x`{data-form=form.pluralMark.plural} added, they introduce an **indefinite group**: a set of that kind in this situation, with no anchor and no associates. That's how you say English *some cats*:

> `zogozel vehohel.`
>
> z-cat | v-sit
>
> "A cat sits."

> `zogozelx vehohel.`
>
> z-cat-x | v-sit
>
> "Some cats sit."

> `zazozon dodozelx vayebel.`
>
> z-Azozon | d-dog-x | v-see
>
> "Azozon sees some dogs."

An abstract word works the same way with `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural}:

> `zazozon dobevamx vayebel.`
>
> z-Azozon | d-problem-x | v-see
>
> "Azozon sees some problems."

**Compare with:** English *cats* can also mean the kind in general, as in *cats sit a lot*. `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} doesn't mean that. `zogozelx vehohel.` is about one set of cats, the ones sitting in this situation.

You put `-x`{data-form=form.pluralMark.plural} on the word whose group it is, whatever its role. So far that has been a subject or a direct object. Here it's an extra noun, the one Azozon talks to:

> `zazozon vezuyol balazunx.`
>
> z-Azozon | v-tell | b-Alazun-x
>
> "Azozon talks to Alazun and associates."

| Ageben | Use | English |
|--------|-----|---------|
| `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} | some of a kind: an indefinite group (a set in this situation), concrete | *some cats* (a set in this situation) |
| `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural} | some of a kind: an indefinite group (a set in this situation), abstract | same grouping on a `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} root |
| `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} | the named one and associates | *Azozon and associates*; *Team Alpha and associates* |
| `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} | the earlier one and associates, or the earlier group | *they* (that one and associates) |
| role pointer + `-x`{data-form=form.pluralMark.plural} (`zwuzerx`) | the one in that part and associates; the whole list if that part was a joined list | *they* (that one and associates) |

### Person-role `-x`{data-form=form.pluralMark.plural} {#person-role-x}
<a id="clusivity"></a>
<!-- Agent summary: `-x`{data-form=form.pluralMark.plural} on the speaker and listener roots; each root's place in the conversation fixes who is in the set, so the word says whether the listener is in it (clusivity). Exception to the set built on the word (#associative): `awanx` = address set, everyone you are talking to right now, speaker out, not the listener's associates (`zawan vowurol.` = you walk; `zawanx vowurol.` = you all walk). `uwenx` follows the rule = the speaker + the speaker's people, listener out (`zuwenx vehohel.`). Listener in → `ayan`, you and I, no `-x`{data-form=form.pluralMark.plural} (`zayan vowurol.`); `ayanx` = both + their shared people beyond this conversation (`zayanx vowurol.`). Role letter as usual: direct object `duwenx`, `dawanx`, `dayan`. English *we*: listener in → `ayan` / `ayanx`; listener out → `uwenx`. *You and yours* (one listener + that person's people) → `-x`{data-form=form.pluralMark.plural} on the listener's name (`zalazunx vehohel.`); `awanx` = only the address set. -->

English *we* and *you* don't say whether the listener is in the group (the split between *we including you* and *we without you* is called **clusivity**). In Ageben you put `-x`{data-form=form.pluralMark.plural} on the speaker and listener roots, `uwe` (*I*) and `awa` (*you*), and each root's place in the conversation decides who is in the set, so the word says whether the listener is in it. On the listener root, plain `awan` is the person you're talking to, and with `-x`{data-form=form.pluralMark.plural} it's the **address set**: everyone you're talking to right now, and not the speaker. This is an exception to the [set built on the word](#associative): `awanx` is the people you address, not the listener and that person's associates.

> `zawan vowurol.`
>
> z-listener | v-walk
>
> "You walk."

> `zawanx vowurol.`
>
> z-listener-x | v-walk
>
> "You all walk." (everyone I'm talking to)

The speaker root follows the rule: `uwenx` is the speaker plus that person's people, without the listener.

> `zuwenx vehohel.`
>
> z-speaker-x | v-sit
>
> "My people and I sit." (not you)

When the listener is in the group, the word is `aya` instead, the [special pronoun](pronouns.md#special-pronouns) for the speaker and the people being addressed together. It means *you and I* with no `-x`{data-form=form.pluralMark.plural}. Add `-x`{data-form=form.pluralMark.plural}, and it also means the people the two of you share.

> `zayan vowurol.`
>
> z-interlocutors | v-walk
>
> "We walk." (you and I)

> `zayanx vowurol.`
>
> z-interlocutors-x | v-walk
>
> "We all walk." (you, I and our people)

These words take the role letter of their role, like any noun. As a direct object they are `duwenx`, `dawanx` and `dayan`. In the next three sentences, watch who Azozon sees and who is left out:

> `zazozon duwenx vayebel.`
>
> z-Azozon | d-speaker-x | v-see
>
> "Azozon sees me and my people." (not you)

> `zazozon dawanx vayebel.`
>
> z-Azozon | d-listener-x | v-see
>
> "Azozon sees you all." (everyone I'm talking to)

> `zazozon dayan vayebel.`
>
> z-Azozon | d-interlocutors | v-see
>
> "Azozon sees us." (you and I)

<!-- table-source: closed.pronoun column=Ageben -->
<!-- cheat-sheet: people-pointing -->
| Ageben | Use | English |
|--------|-----|---------|
| **`uwenx`** | speaker plus that person’s people (listener not assumed); `zuwenx` as subject, `duwenx` as object | *I and my people* (not you) |
| **`awanx`** | all current addressees; `zawanx` as subject, `dawanx` as object | *you all* |
| **`ayan`** | the interlocutor set; `zayan` as subject, `dayan` as object | *we* (you and I) |
| **`ayanx`** | the interlocutor set plus associates beyond this conversation | *we all*, *us and our people* (you included) |
| name **-nx** / resume **-rx** | that person plus associates | *X and associates* |

**Compare with:** to put English *we* into Ageben, ask whether the person you're talking to is in the group. If they are, use `ayan`, or `ayanx` when you also mean the people around the two of you. If they aren't, use `uwenx`, which leaves the listener out in the same way that `awanx` leaves the speaker out.

English *you and yours* looks like a case for `awanx`, but `awanx` means only the address set, the people you're talking to. *You and yours* is one listener plus that person's people. For that, put `-x`{data-form=form.pluralMark.plural} on the listener's name, as you would for [anyone and their associates](#associative):

> `zalazunx vehohel.`
>
> z-Alazun-x | v-sit
>
> "You and your associates sit." (said to Alazun)

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a picnic

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *ant* | `enezal` | 🐜 |
| *attest* | `vugel` | 👁️‍🗨️ |
| *basket* | `abowal` | 🧺 |
| *sandwich* | `edal` | 🥪 |
| *wine* | `owudal` | 🍷 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *speaker* | `uwen` |
| *listener* | `awan` |
| *interlocutors* | `ayan` |
| *angry* | `onumul` |
| *haste* | `hadurom` |
| *run* | `veruvol` |
| *sit* | `vehohel` |
| *see* | `vayebel` |
| *drink* | `vududal` |
| *knife* | `anewul` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon and associates sit.*

::: details Show answer
`zazozonx vehohel.`

z-Azozon-x | v-sit
:::

**2.** *Some angry ants run hastily.*

::: details Show answer
`zenezalx gonumul hadurom veruvol.`

[z-ant-x | g-angry] | h-haste | v-run

**Also correct:** `zenezalx gonumul veruvol hadurom.`
:::

**3.** *Azozon sees some baskets.*

::: details Show answer
`zazozon dabowalx vayebel.`

z-Azozon | d-basket-x | v-see
:::

**4.** *We all see a sandwich.* (you, I and our people)

::: details Show answer
`zayanx dedal vayebel.`

z-interlocutors-x | d-sandwich | v-see
:::

**5.** *Azozon drinks wine. They sit.* (Azozon and associates)

::: details Show answer
`zazozon dowudal vududal. zwuzerx vehohel.`

z-Azozon | d-wine | v-drink . z-←episode-agent.same-x | v-sit

**Also correct:** `zazozon dowudal vududal. zazozorx vehohel.`
:::

**6.** *You all sit.* (everyone I'm talking to)

::: details Show answer
`zawanx vehohel.`

z-listener-x | v-sit
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zahelanx dedal vayebel.`

::: details Show answer
z-Ahelan-x | d-sandwich | v-see

*Ahelan and associates see a sandwich.*
:::

**2.** `zuwenx vugel.`

::: details Show answer
z-speaker-x | v-attest

*My people and I attest.* (not you)
:::

**3.** `zalazun vehohel. zalazurx dedal vayebel.`

::: details Show answer
z-Alazun | v-sit . z-←Alazun-x | d-sandwich | v-see

*Alazun sits. They see a sandwich.* (Alazun and associates)
:::

**4.** `zazozon danewulx vayebel.`

::: details Show answer
z-Azozon | d-knife-x | v-see

*Azozon sees some knives.*
:::

**5.** `yel zawanx vehohel.`

::: details Show answer
y-question | z-listener-x | v-sit

*Are you all sitting?*
:::

**6.** `zayan dowudal vududal.`

::: details Show answer
z-interlocutors | d-wine | v-drink

*We drink wine.* (you and I)
:::

#### Pick one {#beginner-pick-one}

**1.** *Some ants sit.* `zenezalx vehohel.` or `zenezal vehohel.`

::: details Show answer
`zenezalx vehohel.`

z-ant-x | v-sit

**-lx** introduces a group in this situation; plain **-l** is one ant.
:::

**2.** *Azozon sees Alazun and associates.* `zazozon dalazunx vayebel.` or `zazozonx dalazun vayebel.`

::: details Show answer
`zazozon dalazunx vayebel.`

z-Azozon | d-Alazun-x | v-see

**-x** goes on the word whose group it is: here the ones seen.
:::

#### Fix it {#beginner-fix-it}

**1.** *We sit.* (you and I) <!-- lint: error -->`zuwenx vehohel.`

::: details Show answer
`zayan vehohel.`

z-interlocutors | v-sit

**`uwenx`** is the speaker and their people, leaving you out; *you and I* is **`ayan`**.
:::
## See also

- Inclusive *we* `aya`: [Special pronouns](pronouns.md#special-pronouns)
- Endings before `-x`{data-form=form.pluralMark.plural}: [Word endings](word-endings.md)
