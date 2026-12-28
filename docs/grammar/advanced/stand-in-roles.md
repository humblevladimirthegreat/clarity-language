---
band: advanced
checkpoint:
  path: 114
  status: exists
  setting: a complaint desk
  introduces: >-
    Lexicalized stand-ins in other roles (`varn` / `vaern` / `vuorn` / `darn` / …)
  notes: Recycle Beginner **`darl`/`barl`** and Intermediate stand-ins
movedFrom:
  - from: /dependents.html#advanced
  - from: /stand-in-roles.html#stand-in-roles
    to: speech-act-verbs
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #speech-act-verbs: 3 construction homes, 3 rejections, 2 interpreter classes, 82 grammar row cites (src/grammar/)
- #sentence-as-subject: 23 grammar row cites (src/grammar/)
- #advanced-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- stand-in-roles.md
-->

# Stand-in words {#stand-in-words}

English verbs such as *confirm* and *deny* name a speech act. Ageben builds them from a stand-in with the ending `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed} on `/v/`, and the following sentence is the content you confirm or deny. English *it is … that* puts a whole sentence in the subject role, and a `/z/` stand-in does the same.

### Verbs that name a speech act {#speech-act-verbs}
<!-- Agent summary: speech-act verb (*state*, *confirm*, *deny*, *agree*) = stand-in with the ending `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed} on `/v/`; the following sentence is its content, so you make that speech act or report it. Only a stand-in takes `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed}; `zodozern` and `gragern` are not words. One vowel = the kind of content, as on a stand-in: `varn` state, `vern` question, `vorn` command, `vurn` prohibit. Two vowels accept or reject: `vaorn` confirm / `vuorn` deny a statement, `vaern` agree to / `vuern` decline a proposed action, `vuarn` dispute the premise behind a question or claim. Two-vowel verbs = the vowel pairs of the polar words `yaol` / `yuol` / `yael` / `yuel` / `yual`: each verb names the act of giving that answer. Subject `zuwen` → `varn` / `vaorn` also claim the sentence and `vuorn` claims it is false (`zuwen vuorn zalazun vehohel.` = I deny that Alazun sits, so a later `zalazun vehohel.` from you clashes); another subject, or none (`varn zalazun vehohel.` = it is stated that Alazun sits) → a reported act, nothing claimed about the sentence; the other six verbs claim nothing about it. The sentence starts right after the verb and opens with any word a sentence opens with, except a plain `/b/` or, as after `darl`, a `/y/` or `/x/` word, with or without a `/z/` (`zazozon varn varal balazun.` = Azozon states that Alazun is paid). That sentence is the verb's `/d/` → a second `/d/` beside the verb is rejected. The person told = a plain `/b/` before the verb (`zazozon balazun varn zalazun vehohel.` = Azozon states to Alazun that Alazun sits); a `/b/` right after the verb with a sentence following is rejected. Content as the next sentence → a period right after the verb, as after `darl` (`zuwen vuorn. zalazun vehohel.` = I deny that Alazun sits, the same claim as with no period). Content already said → `darth` after the verb (`zazozon vaorn darth.` = Azozon confirms it). One fixed form per content type, no locked / open pair. Another role letter (`/z/` subject, `/d/` object, `/b/` recipient) → the following sentence fills that role: one vowel `darn` a statement, `dern` a question, `dorn` a command, `durn` a prohibition (`zazozon vayebel darn zahelan vehohel.` = Azozon sees the statement that Ahelan sits); two vowels `daorn` a confirmation, `duorn` a denial, `daern` an agreement, `duern` a refusal, `duarn` a disputed premise (`zazozon vayebel daorn zahelan vehohel.` = Azozon sees the confirmation that Ahelan sits). The following sentence has its own subject when the content type requires one, as after `darl` / `derl`. Near miss: speaking verb + `darl` = the speaking is the event and the content is its object (`zazozon vezuyol balazun darl zalazun vehohel.`); the fixed word = the act (confirming, denying) is the event. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #speech-act-verbs | rows 60907663a6cf | prose 9d6c968d570c | confirmed by agent 2026-12-28, prose changed
rows: 1 (src/grammar/endings.ts)
row reserved.standInEnding | word | open | rejects standInEnding
  slot: family content|number|x -rn
  note: `-rn` on a word with a root or a number: on a stand-in it names the kind of content the next sentence is (`varn` *states that*), and a root or a number says nothing of a next sentence.
  advice: Take out one of the two letters: `zodozen` (a name) or `zodozer` (the dog again) for `zodozern`.
  accept: zazozon varn zalazun vehohel.
  reject: zodozern vowurol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #speech-act-verbs | rows 16ba354beb21 | prose 9d6c968d570c | confirmed by agent 2026-12-28, prose changed
rows: 5 (src/grammar/dependents/stand-in-vowels.ts)
form oe / a / ae / ao / e / o / u / ua / ue / uo | set parser.JOIN_SERIES
row reserved.standInNamed.oe | word | open | rejects standInNamedSeries
  slot: z|d|b|v|g|h|w|th root equalRank {parser.JOIN_SERIES} -rn
  note: The page teaches five two-vowel words in `-rn`. A sixth would follow the polar word `yoel` (*I won't answer*), but what its next sentence would be, the question passed on or the answer withheld, is not guessable.
  advice: For a speech act, use a taught word in `-rn` (`vaorn`, `vuern`); for a tie, the join word on its own ending (`voel`).
  accept: zazozon vaorn zalazun vehohel.
  teach: zazozon vaorn zalazun vehohel.
  reject: voern
row word.reading.standInNamed | word | allowed
  slot: z|d|b|v {parser.JOIN_SERIES} -rn
  reads: link | key lexReading:standInNamed
  prefer: slot standInClause | realizer speechActGloss
  solve: fn Translator.term
  also cites: stand-in-roles.md#speech-act-verbs, stand-in-roles.md#sentence-as-subject
  accept: zazozon varn zalazun vehohel.
  teach: zazozon varn zalazun vehohel. ; zazozon vayebel darn zahelan vehohel. ; zazozon vaorn darth. ; zazozon vayebel daorn zahelan vehohel. ; gagugom zarn zalazun vehohel.
row word.ending.standInNamed | word | allowed
  slot: z|d|b|v {parser.JOIN_SERIES} -rn
  reads: link | key ending:standInNamed
  solve: fn sentenceTerm
  solve: fn ownActOf | [claim] holds(T) :- on(Id). % trace Id [deny] holds(neg(T)) :- on(Id). % trace Id
  also cites: review-advanced.md#advanced-pick-one, stand-in-roles.md#speech-act-verbs, stand-in-roles.md#speech-act-verbs, stand-in-roles.md#speech-act-verbs, stand-in-roles.md#speech-act-verbs
  accept: zazozon varn zalazun vehohel.
  teach: zazozon varn zalazun vehohel. ; zazozon vurn zalazun vehohel. ; zazozon varn varal balazun. ; zuwen vuorn zalazun vehohel. ; zuwen vuorn. zalazun vehohel. ; zazozon vorn zalazun vuguyol. ; zazozon vaern zazozon vehohel. ; zazozon vuern zazozon vehohel. ; zazozon vuarn zalazun vehohel.
  reject: zazozon dodozel varn zalazun vehohel. (joinlessRun)
row sentence.vpStandIn.V | placement | allowed
  template: [clause] standIn:(v {parser.JOIN_SERIES} -rn)
  reads: structure | key slot:dependent
  also cites: stand-in-roles.md#speech-act-verbs
  accept: zazozon varn zalazun vehohel.
  teach: zazozon varn zalazun vehohel. ; zazozon varn varal balazun.
row standInVerbRecipient | partner | closed | rejects standInVerbRecipient
  slot: v
  partner: after b !bl [optional, adjacent, unless -rn]
  predicate: enforceVerbContent (kept as code)
  decision: D-100
  advice: Put the person told before the verb (`zazozon balazun varn zalazun vehohel.`).
  also cites: stand-in-roles.md#speech-act-verbs
  accept: zazozon balazun varn zalazun vehohel.
  teach: zazozon balazun varn zalazun vehohel.
  reject: zazozon varn balazun zalazun vehohel.
-->

English has verbs that name a speech act as the event: *state*, *confirm*, *deny*, *agree*, as in *Azozon confirms it* or *I deny that …*. Ageben builds them from the [stand-ins](/stand-in-vowels#stand-in), the short words such as `darl` that stand for the following sentence. A stand-in's vowel says what kind of content follows, and its first letter says which role that content fills. Both still hold here.

What's new is the ending `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed}. Only a stand-in takes it, so `zodozern` and `gragern` are not words.

On `/v/`, that ending makes a verb that takes the following sentence as its content, so you can make that speech act or report it. With one vowel, the verb says what kind of content the sentence is, with the same four vowels as on a stand-in: `a`{data-form=parser.JOIN_SERIES.and} a statement, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} a question, `o`{data-form=parser.JOIN_SERIES.rankMore} an instruction, `u`{data-form=parser.JOIN_SERIES.not} something to avoid. Watch the vowel in this pair:

> `zazozon varn zalazun vehohel.`
>
> z-Azozon | v-state | z-Alazun | v-sit
>
> "Azozon states that Alazun sits."

> `zazozon vorn zalazun vehohel.`
>
> z-Azozon | v-command | z-Alazun | v-sit
>
> "Azozon commands that Alazun sit."

With `u`{data-form=parser.JOIN_SERIES.not}, the same sentence is a prohibition: `zazozon vurn zalazun vehohel.` is *Azozon prohibits Alazun from sitting.* `vern` takes question-like content in the same way.

A stand-in comes in two forms, locked `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} when the next sentence is the whole content and open `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} when it may be only the gist, or not the only thing. These words have no such pair: each content type has one fixed form.

<!-- cheat-sheet: linking-clauses -->
| Ageben | Dependent content | English |
|--------|-------------------|---------|
| **`varn`** | statement-like (`a`{data-form=parser.JOIN_SERIES.and}) | *state…* |
| **`vern`** | question-like (`e`{data-form=parser.JOIN_SERIES.orExactlyOne}) | *question…* |
| **`vorn`** | instruction-like (`o`{data-form=parser.JOIN_SERIES.rankMore}) | *command…* |
| **`vurn`** | avoidance-like (`u`{data-form=parser.JOIN_SERIES.not}) | *prohibit…* |
| **`vaorn`** | accepts a statement | *confirm that…* |
| **`vuorn`** | rejects a statement | *deny that…* |
| **`vaern`** | accepts a proposed action | *agree to…* |
| **`vuern`** | rejects a proposed action | *decline to…* |
| **`vuarn`** | rejects the premise behind a question or claim | *dispute the premise that…* |

The five verbs with two vowels accept or reject something. Here is a pattern to learn them by: the first vowel is `a`{data-form=parser.JOIN_SERIES.and} when the verb accepts and `u`{data-form=parser.JOIN_SERIES.not} when it rejects, and the second vowel is `o`{data-form=parser.JOIN_SERIES.rankMore} for a statement, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} for a proposed action, and `a`{data-form=parser.JOIN_SERIES.and} for a premise. These are the vowel pairs of the [polar words](/polar-inventory#the-six-polar-words), so each verb names the act of giving that answer: `vaorn` goes with `yaol` (*true*), `vuorn` with `yuol` (*false*), `vaern` with `yael` (*sure*), `vuern` with `yuel` (*not that*), and `vuarn` with `yual` (*the question doesn't apply*). Watch the first vowel in this pair:

> `zazozon vaorn zalazun vehohel.`
>
> z-Azozon | v-confirm | z-Alazun | v-sit
>
> "Azozon confirms that Alazun sits."

> `zazozon vuorn zalazun vehohel.`
>
> z-Azozon | v-deny | z-Alazun | v-sit
>
> "Azozon denies that Alazun sits."

With yourself as the subject (`zuwen`), three of these verbs make the act as you say them: `varn` and `vaorn` also claim the sentence after them, and `vuorn` claims that it is false.

> `zuwen vuorn zalazun vehohel.`
>
> z-speaker | v-deny | z-Alazun | v-sit
>
> "I deny that Alazun sits."

After this, `zalazun vehohel.` from you contradicts what you said. With someone else as the subject you report their act, and you claim nothing about the sentence yourself. Without a subject, the verb leaves open who made the act: `varn zalazun vehohel.` is *It is stated that Alazun sits.* The other six verbs leave their sentence unclaimed, whoever the subject is.

`vaern` and `vuern` do the same for a proposed action:

> `zazozon vaern zazozon vehohel.`
>
> z-Azozon | v-agree | z-Azozon | v-sit
>
> "Azozon agrees to sit."

> `zazozon vuern zazozon vehohel.`
>
> z-Azozon | v-decline-to | z-Azozon | v-sit
>
> "Azozon declines to sit."

In both of these, `zazozon` appears twice where English says only *to sit*. The sentence after one of these verbs has its own subject when the chosen content type requires one, as it does after `darl` / `derl`. An instruction, something to avoid, a proposed action and a premise do not require one; the other types of content, a statement and a question, do.

That sentence starts right after the verb and opens with any word a sentence opens with, except a plain `/b/` word or, as after `darl`, a `/y/` or `/x/` word. Like any sentence, it can leave out its subject, and then it [says nothing about who does it](/no-subject#no-subject):

> `zazozon varn varal balazun.`
>
> z-Azozon | v-state | v-pay | b-Alazun
>
> "Azozon states that Alazun is paid."

`vuarn` rejects the premise behind a question or claim, the thing it takes for granted: `zazozon vuarn zalazun vehohel.` is *Azozon disputes the premise that Alazun sits.*

The content can also be your next sentence, as it can after `darl`. End the first sentence with the verb, and the sentence after the [rest](/sentence-linkers#past-a-period) is what you deny. The rest doesn't turn it into a claim that Alazun sits:

> `zuwen vuorn. zalazun vehohel.`
>
> z-speaker | v-deny . z-Alazun | v-sit
>
> "I deny this: Alazun sits."

When the content has already been said, put [`darth`](/stand-in-vowels#stand-in-back) after the verb, where English says *it*:

> `zazozon vaorn darth.`
>
> z-Azozon | v-confirm | d-that-same-claim
>
> "Azozon confirms it."

The sentence after the verb is the verb's object, the role `darth` fills here, so a second `/d/` word cannot go beside the verb.

The person told is a plain `/b/` word, and it goes before the verb, not after it. The verb ends its sentence as a [stand-in](/dependents#dependent-clauses) does, so the content starts right after the verb, and a `/b/` word cannot go there.

> `zazozon balazun varn zalazun vehohel.`
>
> z-Azozon | b-Alazun | v-state | z-Alazun | v-sit
>
> "Azozon states to Alazun that Alazun sits."

Use the same vowels with another role letter when the following sentence fills that role: a subject, an object or a recipient (`/z/`, `/d/` or `/b/`). The stand-in then becomes a fixed word for that kind of content. As objects, the four one-vowel words are **`darn`** *a statement*, **`dern`** *a question*, **`dorn`** *a command* and **`durn`** *a prohibition*. Watch the ending of the `/d/` word in this pair:

> `zazozon vayebel darl zahelan vehohel.`
>
> z-Azozon | v-see | d-that-clause | z-Ahelan | v-sit
>
> "Azozon sees that Ahelan sits."

> `zazozon vayebel darn zahelan vehohel.`
>
> z-Azozon | v-see | d-statement | z-Ahelan | v-sit
>
> "Azozon sees the statement that Ahelan sits."

The five two-vowel words move to a role letter in the same way. As objects:

| Ageben | English |
|--------|---------|
| **`daorn`** | *a confirmation* |
| **`duorn`** | *a denial* |
| **`daern`** | *an agreement* |
| **`duern`** | *a refusal* |
| **`duarn`** | *a disputed premise* |

> `zazozon vayebel daorn zahelan vehohel.`
>
> z-Azozon | v-see | d-confirmation | z-Ahelan | v-sit
>
> "Azozon sees the confirmation that Ahelan sits."

**Compare with:** a speaking verb with [`darl`](/dependents#dependent-clauses) reports the act of speaking, and the content is its object, what was said. Pick it when the speaking is the event, as in *Azozon tells Alazun that …*. Pick the fixed word when the act (confirming, denying) is the event.

> `zazozon vezuyol balazun darl zalazun vehohel.`
>
> z-Azozon | v-tell | b-Alazun | d-that-clause | z-Alazun | v-sit
>
> "Azozon tells Alazun that Alazun sits."

### A whole sentence as the subject {#sentence-as-subject}
<!-- Agent summary: `/z/` stand-in `zarl` = the whole following sentence is the subject. A `/ɡ/` word describing that sentence + `zarl` + the sentence = English *it is … that* / *it is … to* (`gamahum zarl zazozon vowurol.` = it is hard for Azozon to walk). The `/ɡ/` word comes before `zarl`, as before any stand-in on `/z/`, `/d/` or `/b/` (dependents.md#dependent-clauses), or right after it, as after any noun, with the same reading (`zarl gamahum zazozon vowurol.`); the following sentence names its own `/z/`. `zarn` in place of `zarl` = the statement itself is the subject (`gagugom zarn zalazun vehohel.` = the statement that Alazun sits is important). -->

English *it is … that* and *it is … to* say something about a whole sentence. You have used a stand-in as an object (`darl`) and after a hinge (`blarl`). With the subject letter it is **`zarl`**, and the whole following sentence is the subject. Add a `/ɡ/` word that describes that sentence, and you have the English pattern:

> `gamahum zarl zazozon vowurol.`
>
> g-challenge | z-that-clause | z-Azozon | v-walk
>
> "It is hard for Azozon to walk."

English opens with *it* and puts the sentence at the end. Here `zarl` is the subject, and the `/ɡ/` word comes before it, as before any [stand-in](/dependents#dependent-clauses) on `/z/`, `/d/` or `/b/`, or right after it, as after any noun: `zarl gamahum zazozon vowurol.` says the same thing. The sentence after `zarl` names who walks with its own `/z/` word, where English says *for Azozon*.

Change the `/ɡ/` word to say something else about the same sentence:

> `gorovom zarl zazozon vowurol.`
>
> g-ease | z-that-clause | z-Azozon | v-walk
>
> "It is easy for Azozon to walk."

The same pattern is English *it is … that*:

> `gagugom zarl zalazun vehohel.`
>
> g-importance | z-that-clause | z-Alazun | v-sit
>
> "It is important that Alazun sits."

With **`zarn`** in place of `zarl`, the subject is the statement itself, and the following sentence is what it states:

> `gagugom zarn zalazun vehohel.`
>
> g-importance | z-statement | z-Alazun | v-sit
>
> "The statement that Alazun sits is important."


### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a complaint desk

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *command* | `vorn` | **o** ≈ rank: the next sentence is an instruction |
| *state* | `varn` | **a** ≈ add: the next sentence is a claim |
| *prohibit* | `vurn` | **u** ≈ undo: the next sentence is something to avoid |
| *statement* | `darn` | **a** ≈ add: a statement as object |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *sit* | `vehohel` |
| *see* | `vayebel` |
| *ticket* | `odenol` |
| *pay* | `varal` |
| *luggage* | `elobal` |
| *challenge* | `amahum` |
| *lift* | `velunel` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Azozon commands that Alazun sit.*

::: details Show answer
`zazozon vorn zalazun vehohel.`

z-Azozon | v-command | z-Alazun | v-sit
:::

**2.** *Azozon sees the statement that Ahelan sits.*

::: details Show answer
`zazozon vayebel darn zahelan vehohel.`

z-Azozon | v-see | d-statement | z-Ahelan | v-sit
:::

**3.** *Alazun confirms that Azozon sees the ticket.*

::: details Show answer
`zalazun vaorn zazozon vayebel dodenol.`

z-Alazun | v-confirm | z-Azozon | v-see | d-ticket
:::

**4.** *Ahelan declines to pay.*

::: details Show answer
`zahelan vuern zahelan varal.`

z-Ahelan | v-decline-to | z-Ahelan | v-pay
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zazozon varn zalazun vehohel.`

::: details Show answer
z-Azozon | v-state | z-Alazun | v-sit

*Azozon states that Alazun sits.*
:::

**2.** `zazozon vurn zalazun vehohel.`

::: details Show answer
z-Azozon | v-prohibit | z-Alazun | v-sit

*Azozon prohibits Alazun from sitting.*
:::

**3.** `zahelan vuorn zazozon varal.`

::: details Show answer
z-Ahelan | v-deny | z-Azozon | v-pay

*Ahelan denies that Azozon pays.*
:::

**4.** `gamahum zarl zazozon velunel delobal.`

::: details Show answer
g-challenge | z-that-clause | z-Azozon | v-lift | d-luggage

*It is hard for Azozon to lift the luggage.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Azozon commands that Alazun sit.* `zazozon vorn zalazun vehohel.` or `zazozon varn zalazun vehohel.`

::: details Show answer
`zazozon vorn zalazun vehohel.`

z-Azozon | v-command | z-Alazun | v-sit

**`vorn`** takes the next sentence as an instruction; **`varn`** only states that Alazun sits.
:::

#### What changes {#advanced-what-changes}

**1.** `zalazun vaern zalazun varal.` / `zalazun vuern zalazun varal.`

::: details Show answer
z-Alazun | v-agree | z-Alazun | v-pay

z-Alazun | v-decline-to | z-Alazun | v-pay

The first: Alazun agrees to pay. The second: Alazun declines to pay.
:::
