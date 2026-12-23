---
band: intermediate
checkpoint:
  path: 45
  status: exists
  setting: a street corner
  introduces: >-
    Greeting bid name **`x`{data-form=form.wordMark.compoundSeam}** **`a`{data-form=form.letter.openVowel}/`o`{data-form=form.letter.backVowel}/`e`{data-form=form.letter.frontVowel}/`u`{data-form=form.letter.closeVowel}** + **-n** on a citation or vocative (presence / minutes / one ask /
    passing)
  notes: >-
    Recycle [greeting](/word-endings#greeting) and [vocative](/speech-moves#vocative). Not ability (`vozuyexol`). Not
    values
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- #conversation-length: 2 construction homes, 22 grammar row cites (src/grammar/)
- #intermediate-ageben-to-english: 1 grammar row cite (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- conversation-length.md
-->

# Conversation length {#how-long-to-talk}

### Saying how long you can talk {#conversation-length}
<!-- Agent summary: bid = `x`{data-form=form.wordMark.compoundSeam} + one vowel before `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a greeting (your own name + period) or a call (their name under `/y/`): your offer of how much time you have; about the conversation, not a grade of the person. The four follow the size series (label-seams#size-series), most time at `a`{data-form=form.letter.openVowel}, none at `u`{data-form=form.letter.closeVowel}. At arrival the vowel sets how long you expect the conversation to last: `a`{data-form=form.letter.openVowel} open-ended (`SELFxan.` we can stay), `o`{data-form=form.letter.backVowel} a few minutes (`yalazuxon.`), `e`{data-form=form.letter.frontVowel} one slot, one ask or comment (`alazuxen.`), `u`{data-form=form.letter.closeVowel} passing, just acknowledging and not opening a talk (`yalazuxun.`). At departure, your own name with the reduced level says how soon you are leaving: `SELFxon.` leaving soon, `SELFxen.` about to leave, `SELFxun.` leaving right now; `a`{data-form=form.letter.openVowel} has no departure reading. In a text, a name's first bid = arrival; a bid from a name that already greeted = departure, on `o`{data-form=form.letter.backVowel}, `e`{data-form=form.letter.frontVowel} or `u`{data-form=form.letter.closeVowel}. The other person can answer with their own bid; the lesser bid sets the shared limit, `a`{data-form=form.letter.openVowel} > `o`{data-form=form.letter.backVowel} > `e`{data-form=form.letter.frontVowel} > `u`{data-form=form.letter.closeVowel}. One scale throughout a conversation: a smaller level narrows the remaining time. Only one of these vowels per name; on a full name the vowel goes on the given name (`aloxon golowon.`), and a family name takes no bid (`x`{data-form=form.wordMark.compoundSeam} + vowel on a `/ɡ/` word is ability). `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is still the named ending; without the vowel, `SELFn.` is the basic hello. Near misses: on a verb or adjective `x`{data-form=form.wordMark.compoundSeam} + vowel is ability; a sake word takes `th`{data-form=form.wordMark.reachSeam} + vowel (`guwathal`); a bid sits only on a named citation or a `/y/` call with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; in a clause body, a name with `x`{data-form=form.wordMark.compoundSeam}, a vowel and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is not a word. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #conversation-length | rows 3cd96bb2908f | prose 4344fb070e13 | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/compounds.ts)
row token.greeting | word | allowed
  slot: -n
  reads: frame:force
  solve: fn bidRow | holds(bid(Who, V, N)) :- on(Id). % trace Id
  solve: fn bidRow | holds(narrowed(N)) :- holds(bid(W, V, N)), holds(bid(X, U, M)), M < N, on(Id). % trace Id holds(limit(V)) :- holds(bid(W, V, N)), not holds(narrowed(N)), on(Id). % trace Id
  also cites: conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, conversation-length.md#conversation-length, compound-families.md#families-by-shape, compound-families.md#which-family-is-this, compound-families.md#families-by-shape, compound-families.md#which-family-is-this
  accept: alazuxen.
  teach: alazuxen. ; yalazuxon. ; yalazuxun. ; aloxon golowon.
  reject: alazuxexon.
-->

English *I can stay a while* or *I only have a minute* tells the other person how long you can talk. In Ageben, add `x`{data-form=form.wordMark.compoundSeam} and one vowel before `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a [greeting](/word-endings#greeting) (your own name with a period, `SELFn.`) or a [call](/speech-moves#vocative) (their name under `/y/`, `yalazun.`). A name with this vowel is a **bid**: your offer of how much time you have. The vowel is about the conversation, not a grade of the person.

Put `xa`{data-form=form.wordMark.compoundSeam+form.letter.openVowel} before the `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} of your own name, and your greeting also says you have open-ended time:

> `SELFxan.`
>
> SELF-presence
>
> "I have time; we can stay."

On a call, the vowel goes in the same place in the other person’s name:

> `yalazuxon.`
>
> y-Alazun-minutes
>
> "Alazun, I have a few minutes."

The four vowels follow the [size series](/label-seams#size-series), from the most time at `a`{data-form=form.letter.openVowel}, open-ended, down to none at `u`{data-form=form.letter.closeVowel}, a passing word, as the table shows. At arrival, the vowel sets how long you expect the conversation to last. At departure, the same form says how soon you are leaving.

<!-- cheat-sheet: word-shape-clause -->
| Form | At arrival | At departure | Cue |
|------|------------|--------------|-----|
| `SELFxan` | open-ended: *we can stay* | none | `a`{data-form=form.letter.openVowel} ≈ open-ended |
| `SELFxon` | a few minutes: *I have a little time* | leaving soon | `o`{data-form=form.letter.backVowel} ≈ a few minutes |
| `SELFxen` | one slot: *one ask or comment* | about to leave | `e`{data-form=form.letter.frontVowel} ≈ one slot |
| `SELFxun` | passing: *just acknowledging; not opening a talk* | leaving right now | `u`{data-form=form.letter.closeVowel} ≈ passing |

The `u`{data-form=form.letter.closeVowel} bid is for when you won’t stop to talk. `yalazuxun.` calls Alazun in passing: you’re acknowledging Alazun and not opening a talk.

A name takes only one of these vowels. On a [full name](proper-names.md#multipart-names), a given name with the family name after it as a `/ɡ/` word, the vowel goes on the given name (`aloxon golowon.`). A family name takes no bid, since `x`{data-form=form.wordMark.compoundSeam} + vowel on a `/ɡ/` word is ability. `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is still the [named](/word-endings#named-n-beginner) ending.

At arrival, the other person can answer with their own bid. The lesser bid sets the shared limit: `a`{data-form=form.letter.openVowel} (open-ended) is more than `o`{data-form=form.letter.backVowel} (a few minutes), `o`{data-form=form.letter.backVowel} is more than `e`{data-form=form.letter.frontVowel} (one slot), and `e`{data-form=form.letter.frontVowel} is more than `u`{data-form=form.letter.closeVowel} (passing). If you offer open-ended time and Alazun offers one slot, you have one slot.

> `SELFxan.`
>
> SELF-presence
>
> "I have time; we can stay."

> `alazuxen.`
>
> Alazun-ask
>
> "Alazun here. I only have time for one thing."

**Compare with:** on a verb or adjective, the same `x`{data-form=form.wordMark.compoundSeam} + vowel shape is [ability](/can-and-cant#ability) (*can’t sing right now*), a separate construction: a bid offers your time, and ability says what someone can do. A [sake](/sakes) word takes `th`{data-form=form.wordMark.reachSeam} + vowel instead (`guwathal`). A bid goes only on a named citation or a `/y/` call, with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. In a clause body, a name with `x`{data-form=form.wordMark.compoundSeam}, a vowel, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is not a word.

**Compare with:** without the vowel, a named citation with a period is the basic hello (`SELFn.`). The bid adds how much conversation the person is open to.

These forms use the same scale throughout a conversation: a vowel lower on the scale narrows the remaining time. At departure, use your own name with that lower vowel. The table gives `a`{data-form=form.letter.openVowel} no departure reading, so there are three forms for leaving:

> `SELFxon.`
>
> SELF-minutes
>
> "I’m leaving soon."

> `SELFxen.`
>
> SELF-ask
>
> "I’m about to leave."

> `SELFxun.`
>
> SELF-passing
>
> "I’m leaving now."

In a written text, a name's first bid is its arrival. A bid on `o`{data-form=form.letter.backVowel}, `e`{data-form=form.letter.frontVowel} or `u`{data-form=form.letter.closeVowel} from a name that has already greeted is its departure.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a street corner

**Review:**

| English | Ageben |
|---------|--------|
| *your name* | `SELFn` |
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *doorbell* | `oheleboral` |
| *flower* | `evelal` |
| *see* | `vayebel` |
| *scream* | `vozumul` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *I have time; we can stay.* (hello, with your own name)

::: details Show answer
`SELFxan.`

SELF-presence
:::

**2.** *Alazun, I have a few minutes.* (calling)

::: details Show answer
`yalazuxon.`

y-Alazun-minutes
:::

**3.** *Ahelan, I'm just passing by.* (calling)

::: details Show answer
`yahelaxun.`

y-Ahelan-passing
:::

**4.** *Azozon, I have a few minutes. Alazun sees the doorbell.*

::: details Show answer
`yazozoxon zalazun doheleboral vayebel.`

y-Azozon-minutes | z-Alazun | d-doorbell | v-see
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `SELFxen.`

::: details Show answer
SELF-ask

*I only have time for one thing.* / *I'm about to leave.* (arriving / leaving)
:::

**2.** `yazozoxun zalazun vozumul.`

::: details Show answer
y-Azozon-passing | z-Alazun | v-scream

*Azozon, I'm just passing by. Alazun screams.*
:::

**3.** `yahelaxon zazozon develal vayebel.`

::: details Show answer
y-Ahelan-minutes | z-Azozon | d-flower | v-see

*Ahelan, I have a few minutes. Azozon sees a flower.*
:::

**4.** `SELFxon.` (said when leaving)

::: details Show answer
SELF-minutes

*I'm leaving soon.*
:::

**5.** `yalazuxan.`

::: details Show answer
y-Alazun-presence

*Alazun, I have time.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Ahelan, I have time for just one thing.* (calling) `yahelaxen.` or `yahelaxon.`

::: details Show answer
`yahelaxen.`

y-Ahelan-ask

**`e`{data-form=form.letter.frontVowel}** is one slot; **`o`{data-form=form.letter.backVowel}** offers a few minutes.
:::

**2.** *Azozon, I'm just passing by.* (calling) `yazozoxun.` or `yazozoxan.`

::: details Show answer
`yazozoxun.`

y-Azozon-passing

**`u`{data-form=form.letter.closeVowel}** says there is no time to talk; **`a`{data-form=form.letter.openVowel}** would say you have time to stay.
:::
