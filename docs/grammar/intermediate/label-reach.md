---
band: intermediate
checkpoint:
  path: 47
  status: exists
  setting: a museum gallery
  introduces: How firmly a kind holds; **IDENTITY** endings / open **-m**
  notes: >-
    Top up the existing checkpoint: its *be ADJ!* items moved with the H3 to `more-turn-words.md`, so it is short of
    English → Ageben and Ageben → English items. Label reach seams are Beginner on `label-seams.md`
movedFrom:
  - from: /label-scope.html
    note: Public URL after renaming label-scope.md to label-reach.md.
  - from: /predication.html#intermediate
  - from: /label-reach.html#how-a-kind-holds
    to: how-a-label-holds
  - from: /label-reach.html#classification-packaging
    to: how-firmly-a-kind-holds
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (4): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #how-a-label-holds: 1 grammar row cite (src/grammar/)
- #how-firmly-a-kind-holds: 22 grammar row cites (src/grammar/)
- #identity-endings: 1 construction home, 35 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 2 grammar row cites (src/grammar/)
- #intermediate-ageben-to-english: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- label-reach.md
-->

# How a label holds {#how-a-label-holds}

This page adds two choices about how firmly a label fits. In the first section, one added word softens a kind, holds it at every time, or denies it, and the kind word doesn't change. In the second, you use the ending of the *is the same as* word to claim a match outright or leave it open.

### How firmly a kind holds {#how-firmly-a-kind-holds}
<!-- Agent summary: the kind word stays on `/ɡ/` after the name, unchanged (`zazozon godozel.` = Azozon is a dog); one more word says how firmly the kind holds. Softening `/w/` word right before the kind word = soft / hedged class (`zazozon waburom godozel.` = something of a dog / a dog, sort of); any `/w/` degree word grades how well the kind fits (`welazem godozel` = very much a dog). `hual` after the kind word = the kind holds at every time (`zazozon godozel hual.` = always a dog). `gul` after the kind word = the kind is denied (`zazozon godozel gul.` = not a dog). Placement follows attachment (clause.md#role-letters): `/w/` binds right (just before the kind word), `gul` is `/ɡ/` and binds left (right after the kind word), `hual` is a free `/h/` word (`zazozon hual godozel.` = `zazozon godozel hual.`). `gul` has operand reach (clause.md#which-covers-which), so `hual` covers it wherever it sits: `zazozon godozel gul hual.` = `zazozon hual godozel gul.` = never a dog, a second way to say `hal`. English can put all three before *a dog*; here the `/w/` word goes before the kind word, `gul` right after it, `hual` on either side. -->

You already say what kind something is by putting the kind on `/ɡ/` after the name. English can also say how firmly that kind holds: *sort of a dog*, *always a dog*, *not a dog*. In Ageben the kind word stays on `/ɡ/` unchanged, and one more word softens the label, holds it at every time, or denies it. Start from the plain sentence:

> `zazozon godozel.`
>
> z-Azozon | g-dog
>
> "Azozon is a dog."

To soften the kind (*sort of*), add a softening `/w/` word right before the kind word. The one in this page's examples is `waburom` (*sort of*), the [degree word](/very-and-slightly#grading-a-quality) that says a quality fits in part. Any `/w/` degree word can go there, and it grades how well the kind fits: `welazem godozel` is *very much a dog*.

> `zazozon waburom godozel.`
>
> z-Azozon | [w-sort-of | g-dog]
>
> "Azozon is something of a dog."

To say the kind holds at every time, add `hual` (*always*) after the kind word:

> `zazozon godozel hual.`
>
> z-Azozon | g-dog | h-always
>
> "Azozon is always a dog."

To deny the kind, add `gul` (*not*) after the kind word:

> `zazozon godozel gul.`
>
> z-Azozon | [g-dog | g-not]
>
> "Azozon is not a dog."

Each word sits where its [attachment](/clause#role-letters) puts it. The `/w/` word binds right, so it goes just before the kind word. `gul` is a `/ɡ/` word, so it binds left, right after the kind word it denies. `hual` is an `/h/` word, free like any other, so it can also go before the kind word: `zazozon hual godozel.` says the same as `zazozon godozel hual.`

`gul` is about the kind word alone, with [operand reach](/clause#which-covers-which), so `hual` covers it wherever `hual` sits. Either order says the kind is denied at every time, a second way to say `hal` (*never*):

> `zazozon godozel gul hual.`
>
> z-Azozon | [g-dog | g-not] | h-always
>
> "Azozon is never a dog."

> `zazozon hual godozel gul.`
>
> z-Azozon | h-always | [g-dog | g-not]
>
> "Azozon is never a dog."

In English, *sort of*, *always* and *not* can all come before *a dog*. In Ageben the `/w/` word goes before the kind word, `gul` right after it, and `hual` on either side:

<!-- cheat-sheet: word-shape-clause -->
| Ageben | Use | English |
|--------|-----|---------|
| `/w/` hedge before the classifying `/ɡ/` | soft / hedged class | *Azozon is something of a dog* / *a dog, sort of* |
| `zazozon godozel hual` | characterizing / habitual | *Azozon is always a dog* |
| `zazozon godozel gul` | negation | *Azozon is not a dog* |
| `zazozon godozel gul hual` | negation at every time | *Azozon is never a dog* |

**Related form:** habitual *always* uses [`hual`](/restrictors), the restrictor that says a claim holds at every time.

**Related form:** *not a dog* uses [negation `u`{data-form=parser.JOIN_SERIES.not}](/joins#negation-u) (`gul`): a join with the vowel `u`{data-form=parser.JOIN_SERIES.not} after one item denies that item, and here the item is the kind.

### The same, or basically the same {#identity-endings}
<!-- Agent summary: identity = first label + `gorel` + the other label on `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} right after it; the ending of that word says how firmly the match is claimed, by its ending trait (knowing.md#ending-traits: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} pinned, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} open). `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`gorel`) = stand behind the match, closed (`zalazun gorel blazozon.` = Alazun is Azozon, the same person). `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`gorem`) = leave the match open: basically the same, the same for practical purposes (`zalazun gorem blazozon.` = Alazun is basically Azozon). You claim the match outright → `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}; only *basically* → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Deny the match = `gorel` pair + `gul` after it (`zalazun gorel blazozon gul.` = not the same person); `gorem` is not a denial; `gorem` pair + `gul` = not basically the same. No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → `gorem` after a noun = basically the same one already mentioned, as hostless `gorel` (`danal gorem` = basically the same book). Inside a noun phrase the pair describes the noun (`zeyel gorel blazozon` = the person who is Azozon). Ordinary noun `zorel` = a coin; identity = `gorel` / `gorem` + a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #identity-endings | rows ea5c8d465f1e | prose c1ba49f29c0c | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/predication/core.ts)
form ore
row reading.looseIdentityHostless | word | allowed
  slot: g root ore -m
  accept: zalazun danal gorem varuyol.
  teach: zahelan danal gorem varuyol.
-->

To say two names pick out the same person, Beginner used `gorel` (*is the same as*) with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it for the other label. The ending of the *is the same as* word says how firmly you claim the match. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you stand behind it: the two names pick out one person. With the ending `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} instead, **`gorem`** says they are basically the same, the same for practical purposes, and leaves the match open.

| Ageben | Use | English |
|--------|-----|---------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | stand behind the match (closed) | *is* (the same as) |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | leave the match open | *same for our purposes* / *basically* |

The two endings keep their [ending traits](/knowing#ending-traits): pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is fixed and exact, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is loose, the match approximate.

These two sentences use the same two names. Watch the ending of the middle word:

> `zalazun gorel blazozon.`
>
> z-Alazun | [g-IDENTITY | bl-Azozon]
>
> "Alazun is Azozon."

> `zalazun gorem blazozon.`
>
> z-Alazun | [g-same | bl-Azozon]
>
> "Alazun is basically Azozon."

Use `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} when you claim the match outright, and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} when you mean only *basically*.

With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorem` points back the way `gorel` does: *basically the same one already mentioned*. Put it after the noun, as you put [`gorel`](/predication#identity).

> `zahelan danal gorem varuyol.`
>
> z-Ahelan | [d-book | g-same] | v-write
>
> "Ahelan is writing basically the same book." (much like the book already mentioned)

`gorem` is not a denial: it still says the two are basically the same. `gul` after a `gorem` pair denies only the loose match (*not basically the same*). To deny the match outright, keep `gorel` and add `gul` (*not*) after the pair:

> `zalazun gorel blazozon gul.`
>
> z-Alazun | [[g-IDENTITY | bl-Azozon] | g-not]
>
> "Alazun is not Azozon."

After a noun inside a longer sentence, the pair describes that noun, as any adjective does. Here it says which person sits down:

> `zeyel gorel blazozon vehohel.`
>
> [z-person | [g-IDENTITY | bl-Azozon]] | v-sit
>
> "The person who is Azozon sits down."

<!-- cheat-sheet: word-shape-clause -->
| Ageben | English |
|---------|---------|
| `zalazun gorel blazozon` | *Alazun is Azozon* (the same person) |
| `zalazun gorem blazozon` | *Alazun is basically Azozon* |
| `danal gorem` | *basically the same book* (the one already mentioned) |
| `zalazun gorel blazozon gul` | *Alazun is not Azozon* (not the same person) |
| `zeyel gorel blazozon` | inside a noun phrase: *the person who is Azozon* |

**Compare with:** ordinary *coin* as a noun is `zorel`. Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a museum gallery

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *statue* | `ezahel` | 🗽 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| **IDENTITY** | `orel` |
| *guard* | `agayul` |
| *kind of* | `waburom` |
| *very* | `welazem` |
| *see* | `ayebel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon is not a guard.*

::: details Show answer
`zazozon gagayul gul.`

z-Azozon | [g-guard | g-not]
:::

**2.** *Alazun is basically Azozon.*

::: details Show answer
`zalazun gorem blazozon.`

z-Alazun | [g-same | bl-Azozon]
:::

**3.** *Ahelan is kind of a statue.*

::: details Show answer
`zahelan waburom gezahel.`

z-Ahelan | [w-sort-of | g-statue]
:::

**4.** *The guard is not Alazun.* (not the same person)

::: details Show answer
`zagayul gorel blalazun gul.`

z-guard | [[g-IDENTITY | bl-Alazun] | g-not]
:::

**5.** *The statue is never a guard.*

::: details Show answer
`zezahel gagayul gul hual.`

z-statue | [g-guard | g-not] | h-always
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun gagayul hual.`

::: details Show answer
z-Alazun | g-guard | h-always

*Alazun is always a guard.*
:::

**2.** `zalazun dezahel vayebel. zahelan dezahel gorem vayebel.`

::: details Show answer
z-Alazun | d-statue | v-see . z-Ahelan | [d-statue | g-same] | v-see

*Alazun sees a statue. Ahelan sees basically the same statue.*
:::

**3.** `zezahel waburom gagayul.`

::: details Show answer
z-statue | [w-sort-of | g-guard]

*The statue is kind of a guard.*
:::

**4.** `zahelan gorel blagayul.`

::: details Show answer
z-Ahelan | [g-IDENTITY | bl-guard]

*Ahelan is the guard.* (the same person)
:::

**5.** `zalazun welazem gagayul.`

::: details Show answer
z-Alazun | [w-very | g-guard]

*Alazun is very much a guard.*
:::

**6.** `zahelan gorem blazozon gul.`

::: details Show answer
z-Ahelan | [[g-same | bl-Azozon] | g-not]

*Ahelan is not basically Azozon.* (not even the same for practical purposes)
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon is not the same person as Alazun.* `zazozon gorel blalazun gul.` or `zazozon gorem blalazun.`

::: details Show answer
`zazozon gorel blalazun gul.`

z-Azozon | [[g-IDENTITY | bl-Alazun] | g-not]

**`gul`** denies the match; **`gorem`** says they are basically the same.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Ahelan is basically the guard.* <!-- lint: error -->`zahelan gorem zagayul.`

::: details Show answer
`zahelan gorem blagayul.`

z-Ahelan | [g-same | bl-guard]

The other label goes on **`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}** right after **`gorem`**: a **`/z/`** word there would be a second subject.
:::

#### What changes {#intermediate-what-changes}

**1.** `zalazun gorel blazozon.` / `zalazun gorem blazozon.`

::: details Show answer
z-Alazun | [g-IDENTITY | bl-Azozon]

z-Alazun | [g-same | bl-Azozon]

**-l** stands behind the match. **-m** leaves it open: they are *the same for our purposes*.
:::

