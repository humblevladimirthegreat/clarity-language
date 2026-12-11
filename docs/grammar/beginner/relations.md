---
band: beginner
checkpoint:
  path: 13
  status: exists
  setting: a tool crib
  introduces: >-
    Hosted pair for likeness **`hewem`**, exactly like **`hewel`** / **`gewel`**, exchange **`heham`**, proxy **`hanem`**
  notes: >-
    Recycle clause hosted `/b/` and hooks extra-noun. No *between*, no of-relations, **`blarl`** only after
    **`hewem`**, for an event model. Not **`hahebam`**
movedFrom:
  - from: /relations.html#beginner
  - from: /exactly-like.html
    note: Exactly like merged into relations.md as part of Likeness.
  - from: /exactly-like.html#exactly-like
    to: exactly-like
  - from: /exactly-like.html#intermediate-practice
    to: beginner-practice
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (4): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #likeness: 3 construction homes, 1 rejection, 2 overlay rows, 3 interpreter classes, 19 grammar row cites (src/grammar/)
- #exactly-like: 3 overlay rows, 4 grammar row cites (src/grammar/)
- #exchange: 2 overlay rows, 2 interpreter classes, 2 grammar row cites (src/grammar/)
- #proxy: 2 overlay rows, 2 interpreter classes, 3 grammar row cites (src/grammar/)
- #beginner-ageben-to-english: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- relations.md
-->

# Relations

Some English prepositions need a content root of their own (*like*, *for* in a swap, *on behalf of*). You write each one as a **relation** word on `/h/` (or `/ɡ/` on a noun), followed by an extra noun in `/b/` that completes it. Everyday *in* / *at* / *from* / *for* (who an act is meant for) / *using* are [hooks](hooks.md#extra-noun) instead.

You already write *like Azozon* as a hosted pair (`hewem blazozon`): a relation word, then a `bl-` word right after it that names the other person or thing. The other prepositions on this page have the same shape, so for each one you learn its relation root and put a `bl-` word after it. A `/w/` word that grades the relation (*very much like*) goes right before the `/h/` or `/ɡ/` word.

### Likeness (*like*) {#likeness}
<!-- Agent summary: *like* a model = relation word `hewem` + the model in a `bl-` word right after it (hosted pair); the event or thing is real, the `bl-` word only names what it is compared to (`zazozon hewem bladozal vowurol.` = Azozon walks like a duck). Optional `/w/` word right before `hewem` grades the likeness (`zazozon welazem hewem bladozal vowurol.`). `hewem` = adverb, describes the action; on a noun the root is `gewem` (`zohahal gewem blazozon` = a house like Azozon's; `zazozon gewem bladozal.` = Azozon is like a duck). Plain `/b/` with no relation word before it = the recipient, the page's one statement, linking hooks#landmark-test (`zazozon hewem blahelan vezuyol balazun.`). Model an event → `hewem` + `blarl`, pair last, then the model event as the next sentence; the model event is not claimed. Joined subject and no `bl-` word → the model is the other members = *alike* (`zazozon zalazun zal gewem.`, `zazozon zalazun zal hewem vowurol.`); every hosted relation follows this. Graded likeness, *about as big as* = `wewem` + the model as a plain `/b/` word + the `/ɡ/` adjective, all right after the noun (`zodozel wewem bohahal gelazem vowurol.`); `/b/` right after `wewem` = the model; no `/b/` model → not a sentence. After `wewem` the adjective names the scale and claims only the match, as a tie does (the dog is not claimed big). Choice: the match is the whole claim → equative `zoel` / `zoem` (`zodozel zohahal zoem gelazem.`), the default with no verb; the sentence is about one thing and the other is only the measure → `wewem` + `/b/`. Before a verb they differ: `zodozel wewem bohahal gelazem vowurol.` = only the dog walks; `zodozel zohahal zoem gelazem vowurol.` = the dog and the house both walk. Ordinary `zewel` = a mirror. Cue: same root as `ewel` *mirror*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 9 (src/grammar/relations/core.ts)
form gewem / wewem = like | set overlay.likeness
form wewel / gewel = exactly-like | set overlay.likeness
row overlay.ewem.g | word | allowed
  slot: g root ewem {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:g
  prefer: slot afterHost | realizer relationWord
  also cites: relations.md#likeness, relations.md#likeness, relations.md#likeness, relations.md#likeness
  accept: zohahal gewem blazozon
row overlay.ewem.w | word | allowed
  slot: w root ewem {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:w
  accept: zodozel wewem bohahal gelazem vowurol.
row sentence.gPackage.likenessWPair | placement | allowed
  template: [clause] likeness:(w {overlay.likeness}) model:(b !bl) adjective:g
  reads: detail:likeness | key slot:likeness
  also cites: relations.md#likeness, relations.md#likeness
  accept: zodozel wewem bohahal gelazem vowurol.
row sentence.likenessWPair.W | placement | allowed
  template: [clause] likeness:(w {overlay.likeness})
  reads: detail:likeness | key slot:likeness
  accept: zodozel wewem bohahal gelazem vowurol.
row sentence.likenessWPair.B | placement | allowed
  template: [clause] likeness:(w {overlay.likeness}) model:(b !bl)
  reads: detail:likeness | key slot:likeness
  also cites: relations.md#likeness, relations.md#exactly-like
  accept: zodozel wewem bohahal gelazem vowurol.
  reject: zodozel wewem blohahal gelazem vowurol. (blNoHost)
row likenessIntroduceModel | partner | allowed | rejects likenessIntroduceModel
  slot: w {overlay.likeness}
  partner: after * [required, adjacent]
  accept: zodozel wewem bohahal gelazem vowurol.
  reject: zodozel wewem gelazem vowurol. (likenessIntroduceModel)
row reserved.likenessIntroduceModel | partner | open | rejects likenessIntroduceModel
  slot: w {overlay.likeness}
  partner: after * [required, adjacent]
  note: With no model there is nothing to be as big as; *alike in size* would have to guess the model from context.
  advice: Put the model as a plain `/b/` word right after `wewem`.
  reject: zodozel wewem gelazem vowurol. (likenessIntroduceModel)
row overlay.ewel.g | word | allowed
  slot: g root ewel {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:g
  prefer: slot afterHost | realizer relationWord
  also cites: relations.md#exactly-like
  accept: zohahal gewel blazozon
row overlay.ewel.w | word | allowed
  slot: w root ewel {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:w
  also cites: relations.md#exactly-like
  accept: zodozel wewel badozal gelazem vowurol.
-->

When English says something resembles a model (*walks like a duck*, *a house like Azozon’s*), use the relation word **`hewem`** and put the model in a `bl-` word right after it. This is the hosted pair from the [clause](clause.md#extra-nouns) page, where a `bl-` word completes the relation word right before it. The event or thing itself is real, and the `bl-` word only names what you compare it to. (cue: same root as `ewel` *mirror*: you see a reflection, not the same object twice)

> `zazozon hewem bladozal vowurol.`
>
> z-Azozon | [h-like | bl-duck] | v-walk
>
> "Azozon walks like a duck."

To grade the likeness, you can put a `/w/` word right before `hewem`.

> `zazozon welazem hewem bladozal vowurol.`
>
> z-Azozon | [[w-very | h-like] | bl-duck] | v-walk
>
> "Azozon walks very much like a duck."

`hewem` is an adverb, so *like a duck* describes how Azozon walks. On a noun, the same root is **`gewem`**, and it describes the person or thing:

> `zohahal gewem blazozon`
>
> z-house | [g-like | bl-Azozon]
>
> "a house like Azozon’s"

With `gewem` and no verb, the sentence says what Azozon is like, where the first example said how Azozon walks:

> `zazozon gewem bladozal.`
>
> z-Azozon | [g-like | bl-duck]
>
> "Azozon is like a duck."

A plain `/b/` word with no relation word before it is still the [recipient](hooks.md#landmark-test), the person who receives what the verb passes on. One sentence can have both. Here the `bl-` word after `hewem` is the model, and the plain `/b/` word is the person who hears it:

> `zazozon hewem blahelan vezuyol balazun.`
>
> z-Azozon | [h-like | bl-Ahelan] | v-tell | b-Alazun
>
> "Azozon tells Alazun, like Ahelan."

When the model is an event (*walks the way a duck swims*), put [`blarl`](dependents.md#hinges) after `hewem`. It's the stand-in that holds the place of a whole sentence, and you say the model event as the next sentence. Keep the pair last, as with *because*. You aren't claiming that the model event happened; you only compare the walk to it.

> `zazozon vowurol hewem blarl zadozal vazuvol.`
>
> z-Azozon | v-walk | [h-like | bl-that-clause] | z-duck | v-swim
>
> "Azozon walks the way a duck swims."

As a plain noun, `zewel` is *a mirror*.

When the subject is a joined list and no `bl-` word follows, the model is the other members: each one resembles the others. That is English *alike* or *similar to each other*. Every hosted relation follows this rule.

> `zazozon zalazun zal gewem.`
>
> [z-Azozon | z-Alazun | z-and | g-like]
>
> "Azozon and Alazun are alike."

> `zazozon zalazun zal hewem vowurol.`
>
> [z-Azozon | z-Alazun | z-and] | h-like | v-walk
>
> "Azozon and Alazun walk alike."

Put a `bl-` word after `hewem` again, and the model is that noun:

> `zazozon zalazun zal hewem bladozal vowurol.`
>
> [z-Azozon | z-Alazun | z-and] | [h-like | bl-duck] | v-walk
>
> "Azozon and Alazun walk like a duck."

When English says a thing has a quality about as much as a model has it (*a dog about as big as a house*), grade the adjective with the same root on `/w/`. Write **`wewem`**, then the model as a plain `/b/` word, then the `/ɡ/` adjective, all right after the noun. This `/b/` word has no `l`. It's the model all the same, because `wewem` comes right before it, so don't read it as a recipient. Leave the `/b/` model out and what's left is not a sentence.

> `zodozel wewem bohahal gelazem vowurol.`
>
> [z-dog | [[w-like | b-house] | g-big]] | v-walk
>
> "A dog about as big as a house walks."

After `wewem`, the adjective names the scale and claims only the match, as a tie does. The sentence doesn't say the dog is big, only that its size is about a house's.

With `gewem` in the same place, the dog resembles a house and no quality is named:

> `zodozel gewem blohahal vowurol.`
>
> [z-dog | [g-like | bl-house]] | v-walk
>
> "A dog like a house walks."

English *as … as* is about how far two things have a quality, and you already have one form for it. The [equative](comparatives.md#equatives) `zoel` / `zoem` ties two list items in a clause: both names, then the tie, then the adjective they share. Use the equative when the match is all the sentence says, as in the example below. Use `wewem` with a `/b/` word when the sentence is about one thing and the other is only what you measure it against. The difference shows before a verb: in `zodozel wewem bohahal gelazem vowurol.` only the dog walks, and in `zodozel zohahal zoem gelazem vowurol.` the dog and the house both walk.

> `zodozel zohahal zoem gelazem.`
>
> [z-dog | z-house | z-equal-rank.open | g-big]
>
> "A dog is about as big as a house."

**Compare with:**

| Example | What it is instead |
|---------|--------------------|
| *in a house* | a [hook](hooks.md#extra-noun) (`al bohahal`) |
| *using* a tool | also a [hook](hooks.md#extra-noun) |
| giving *one* person two labels | not resemblance, so not this pair |
| *as sleepy as* | how far two things have a quality, not whether one resembles the other: when the match is all the sentence says, use the [equative](comparatives.md#equatives) `zoel` / `zoem`; when the sentence is about one thing and the other is only what you measure it against, use `wewem` and a `/b/` word |
| *as if they walk* | the walk may not be real, so it is not likeness; a later page covers imagined scenes |

<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`hewem` / `gewem`** | resemblance to a model | *like* | `ewel` *mirror* | 🪞: the image is of the model |

#### Exactly like (`hewel` / `gewel`) {#exactly-like}
<!-- Agent summary: exact match to a model = the likeness relation word ending in `-l`: `hewel` on the event (`zazozon hewel bladozal vowurol.` = Azozon walks exactly like a duck), `gewel` on a noun (`zohahal gewel blazozon` = a house just like Azozon's). Model = the `bl-` word right after it; the event or thing is still real. `-m` (`hewem`, `gewem`) = resembles the model; `-l` = matches it exactly. *As … as* takes the same `-l`: `wewel` + model as a plain `/b/` word (no `l`) + `/ɡ/` adjective, all right after the noun = *exactly as … as* (`zodozel wewel badozal gelazem vowurol.`), where `wewem` = *about as … as*. A degree word before `hewem` grades the match instead (`wamezem hewem bladozal` = a bit like a duck). Cue: `-l` ≈ locked. -->

You already say *like* with `hewem` / `gewem`: the relation word, then the model in a `bl-` word right after it, and the event or thing resembles that model. When English says the match is exact (*walks exactly like a duck*, *a house just like Azozon's*), end the same relation word in `-l` instead: **`hewel`** on the event, **`gewel`** on a noun. The model still sits in a `bl-` word right after it, and the event or thing is still real. With `-m` it resembles the model, and with `-l` it matches the model exactly. (cue: think of `-l` as *locked*: the reflection matches the model line for line)

Here is one walk with each ending. Watch the last letter of the relation word:

> `zazozon hewem bladozal vowurol.`
>
> z-Azozon | [h-like | bl-duck] | v-walk
>
> "Azozon walks like a duck."

> `zazozon hewel bladozal vowurol.`
>
> z-Azozon | [h-exactly-like | bl-duck] | v-walk
>
> "Azozon walks exactly like a duck."

`hewel` describes how something is done, as `hewem` does. To describe a person or thing, use `gewel`, the same way you use `gewem`:

> `zohahal gewem blazozon`
>
> z-house | [g-like | bl-Azozon]
>
> "A house like Azozon's."

> `zohahal gewel blazozon`
>
> z-house | [g-exactly-like | bl-Azozon]
>
> "A house just like Azozon's."

The form for *as … as* takes the same `-l`. You know `wewem` for *about as … as*: it grades an adjective against a model, with `wewem`, then the model as a plain `/b/` word, then the `/ɡ/` adjective, all right after the noun. **`wewel`** in the same place says *exactly as … as*.

> `zodozel wewem badozal gelazem vowurol.`
>
> [z-dog | [[w-like | b-duck] | g-big]] | v-walk
>
> "A dog about as big as a duck walks."

> `zodozel wewel badozal gelazem vowurol.`
>
> [z-dog | [[w-exactly-like | b-duck] | g-big]] | v-walk
>
> "A dog exactly as big as a duck walks."

The model after `wewel` is `badozal`, a plain `/b/` word with no `l`, as it is after `wewem`. After `hewel` and `gewel` it's a `bl-` word.

**Related form:** a degree word before `hewem` grades the match instead (`wamezem hewem bladozal` *a bit like a duck*). It says how close the resemblance is, where `-l` says the match is exact.

### Exchange (*for*) {#exchange}
<a id="in-exchange-for"></a>
<!-- Agent summary: the other side of a swap, *for* = relation word `heham` + what is given in return in a `bl-` word right after it, the same hosted pair as *like* (`zazozon danal heham blohowel veham.` = Azozon trades a book for a hammer). The `bl-` word = the other half of the trade; who gets the thing = the recipient, a plain `/b/` word (stated once at #likeness, linked) (`zazozon daral heham blanal varal balazun.` = Azozon pays Alazun money for a book). On a noun: `geham` (`danal geham blohowel`). Ordinary `zehal` = a currency exchange; `veham` = to trade. Cue: same root as `ehal` *currency exchange*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 2 (src/grammar/relations/core.ts)
form heham / geham = in-exchange-for | set overlay.exchange
row overlay.eham.h | word | allowed
  slot: h root eham {overlay.exchange}
  reads: detail:relation | key overlay:exchange:h
  prefer: slot detailsBefore
  accept: zazozon danal heham blohowel veham.
row overlay.eham.g | word | allowed
  slot: g root eham {overlay.exchange}
  reads: detail:relation | key overlay:exchange:g
  also cites: relations.md#likeness
  accept: danal geham blohowel
-->

When English names the other side of a swap (*a book for a hammer*), use the same hosted pair as *like*: a relation word, then a `bl-` word right after it. The relation word is **`heham`**, and its `bl-` word names what is given in return. (cue: same root as `ehal` *currency exchange*: one thing is swapped for another, and the `bl-` word is the other side)

> `zazozon danal heham blohowel veham.`
>
> z-Azozon | d-book | [h-in-exchange-for | bl-hammer] | v-convertibility
>
> "Azozon trades a book for a hammer."

English *for* can also name who gets the thing. That person is the [recipient](#likeness), a plain `/b/` word. In the next sentence the book is the other half of the trade and Alazun is the one paid:

> `zazozon daral heham blanal varal balazun.`
>
> z-Azozon | d-money | [h-in-exchange-for | bl-book] | v-pay | b-Alazun
>
> "Azozon pays Alazun money for a book."

On a noun, the same root is **`geham`** (`danal geham blohowel` *a book for a hammer*). As a plain noun, `zehal` is *a currency exchange*. As a verb, `veham` is *to trade*, the act the gloss line calls convertibility.

**Compare with:**

| Example | What it is instead |
|---------|--------------------|
| *a book for Alazun* as who gets it | the recipient, a plain `/b/` word |
| *using* a tool | a [hook](hooks.md#extra-noun) |
| *like a duck* | [likeness](#likeness) |
| *in a house* | a hook (`al`) |

<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`heham` / `geham`** | consideration / countervalue | *in exchange for* | `ehal` *currency-exchange* | 💱: the arrows swap one side for the other |

### Proxy (*on behalf of*) {#proxy}
<!-- Agent summary: acting as another person's agent, *on behalf of* = relation word `hanem` + that person in a `bl-` word right after it, the same hosted pair as *like* (`zazozon hanem blalazun vezuyol.` = Azozon speaks on behalf of Alazun). The subject does the act; the `bl-` word = the person they act for; who hears the telling = the recipient, a plain `/b/` word (#likeness, linked) (`zazozon vezuyol balazun.` = Azozon tells Alazun). A recipient `/b/` can follow once the pair is complete (`zazozon hanem blalazun vezuyol bahelan` = tells Ahelan on behalf of Alazun). On a noun: `ganem` (`danal ganem blalazun` = a book on behalf of Alazun): the noun stands or acts for B, held, sent or used in B's name, as an id card stands for its holder. Not the benefit hook: *for Alazun* (meant to benefit Alazun) = `ol` + `/b/` (`zazozon dogobal vuruyel ol balazun.`): Alazun gains, but Azozon is not Alazun's agent. Ordinary `zanel` = an id. Cue: same root as `anel` *id*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 2 (src/grammar/relations/core.ts)
form hanem / ganem = on-behalf-of | set overlay.proxy
row overlay.anem.h | word | allowed
  slot: h root anem {overlay.proxy}
  reads: detail:relation | key overlay:proxy:h
  prefer: slot detailsBefore
  also cites: relations.md#proxy
  accept: zazozon hanem blalazun vezuyol.
row overlay.anem.g | word | allowed
  slot: g root anem {overlay.proxy}
  reads: detail:relation | key overlay:proxy:g
  accept: danal ganem blalazun
-->

English *on behalf of* says someone acts as another person’s agent (*tells on behalf of Alazun*). Write the relation word **`hanem`**, then the person the subject acts for as the `bl-` word right after it, the hosted pair you used for [*like*](#likeness). The subject still does the act. (cue: same root as `anel` *id*: an id card stands as an authorized face, and the `bl-` word is that person)

> `zazozon hanem blalazun vezuyol.`
>
> z-Azozon | [h-on-behalf-of | bl-Alazun] | v-tell
>
> "Azozon speaks on behalf of Alazun."

With a verb of telling, you might take Alazun for the person who hears it. To name that person, use the [recipient](#likeness), a plain `/b/` word:

> `zazozon vezuyol balazun.`
>
> z-Azozon | v-tell | b-Alazun
>
> "Azozon tells Alazun."

A recipient `/b/` can follow once the pair is complete, and then the sentence names both people: `zazozon hanem blalazun vezuyol bahelan` (*tells Ahelan on behalf of Alazun*). On a noun, the same root is **`ganem`** (`danal ganem blalazun` *a book on behalf of Alazun*). The noun then stands or acts for that person, the way an id card stands for its holder: the book is held, sent or used in Alazun's name, as Alazun's agent would. As a plain noun, `zanel` is *an id*.

**Compare with:**

| Example | What it is instead |
|---------|--------------------|
| who hears the telling | the recipient, a plain `/b/` word |
| *for Alazun* (meant to benefit Alazun) | the [hook](hooks.md#extra-noun) `ol` + `/b/` (`zazozon dogobal vuruyel ol balazun.` *Azozon repairs a coat for Alazun*): Alazun gains, but Azozon does not act as Alazun's agent; `hanem` says Azozon acts as Alazun's agent |
| *using* a tool | a [hook](hooks.md#extra-noun) |
| *a book for a hammer* as a swap | [exchange](#exchange) |
| *in a house* | a hook (`al`) |

<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`hanem` / `ganem`** | authorized agency | *on behalf of* | `anel` *id* | 🪪: the card stands as their face |

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a tool crib

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *hammer* | `ohowel` | 🔨 |
| *duck* | `adozal` | 🦆 |
| *mirror* / *like* / *exactly-like* | `ewel` / `hewem` / `hewel` | 🪞: the image is of the model; `-l` is locked, a line-for-line match |
| *in-exchange-for* | `heham` | 💱 from *currency-exchange*: the arrows swap one side for the other |
| *on-behalf-of* | `hanem` | 🪪 from *id*: the card stands as their face |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *guard* | `agayul` |
| *pay* | `varal` |
| *knife* | `anewul` |
| *write* | `varuyol` |
| *eraser* | `erewul` |
| *find* | `vumewel` |
| *very* / *big* | `welazem` / `gelazem` |
| *haste* | `hadurom` |
| *run* | `veruvol` |
| *tell* | `vezuyol` |
| *walk* | `vowurol` |
| *slow* | `uzezam` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Ahelan runs exactly like a guard.*

::: details Show answer
`zahelan hewel blagayul veruvol.`

z-Ahelan | [h-exactly-like | bl-guard] | v-run

**Also correct:** `zahelan veruvol hewel blagayul.`
:::

**2.** *Ahelan pays money for a knife.*

::: details Show answer
`zahelan daral heham blanewul varal.`

z-Ahelan | d-money | [h-in-exchange-for | bl-knife] | v-pay
:::

**3.** *Alazun writes on behalf of Azozon.*

::: details Show answer
`zalazun hanem blazozon varuyol.`

z-Alazun | [h-on-behalf-of | bl-Azozon] | v-write
:::

**4.** *Ahelan finds an eraser like Azozon's.*

::: details Show answer
`zahelan derewul gewem blazozon vumewel.`

z-Ahelan | [d-eraser | [g-like | bl-Azozon]] | v-find
:::

**5.** *Ahelan finds a mirror exactly as big as a hammer.*

::: details Show answer
`zahelan dewel wewel bohowel gelazem vumewel.`

z-Ahelan | [d-mirror | [[w-exactly-like | b-hammer] | g-big]] | v-find

**`wewel`** says the sizes match exactly (`wewem` would be *about as big*); the model after it is a plain `/b/` word, not `bl-`.

**Also correct:** `zahelan vumewel dewel wewel bohowel gelazem.`
:::

**6.** *Azozon and Ahelan walk alike.*

::: details Show answer
`zazozon zahelan zal hewem vowurol.`

[z-Azozon | z-Ahelan | z-and] | h-like | v-walk
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zagayul ganem blahelan dohowel vumewel.`

::: details Show answer
[z-guard | [g-on-behalf-of | bl-Ahelan]] | d-hammer | v-find

*A guard acting on behalf of Ahelan finds a hammer.*

On the noun, **`ganem`** makes the guard Ahelan's stand-in; `hanem` before the verb would put only the finding on Ahelan's behalf.
:::

**2.** `zazozon hadurom vowurol hewem blarl zadozal veruvol.`

::: details Show answer
z-Azozon | h-haste | v-walk | [h-like | bl-that-clause] | z-duck | v-run

*Azozon walks hastily, the way a duck runs.*
:::

**3.** `zahelan zalazun zal gewem.`

::: details Show answer
[z-Ahelan | z-Alazun | z-and | g-like]

*Ahelan and Alazun are alike.*
:::

**4.** `zagayul dewel gewel blahelan vumewel.`

::: details Show answer
z-guard | [d-mirror | [g-exactly-like | bl-Ahelan]] | v-find

*The guard finds a mirror just like Ahelan's.*
:::

**5.** `zazozon welazem gewem bladozal.`

::: details Show answer
z-Azozon | [[w-very | g-like] | bl-duck]

*Azozon is very much like a duck.*
:::

**6.** `zagayul wewem bazozon guzezam vowurol.`

::: details Show answer
[z-guard | [[w-like | b-Azozon] | g-slow]] | v-walk

*A guard about as slow as Azozon walks.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon talks to Ahelan on behalf of Alazun.* `zazozon hanem blalazun vezuyol bahelan.` or `zazozon hanem blahelan vezuyol balazun.`

::: details Show answer
`zazozon hanem blalazun vezuyol bahelan.`

z-Azozon | [h-on-behalf-of | bl-Alazun] | v-tell | b-Ahelan

The `bl-` word right after **`hanem`** is the one acted for; the plain `/b/` is who hears it.
:::

**2.** *Alazun walks like a guard.* (resembles it) `zalazun hewem blagayul vowurol.` or `zalazun hewel blagayul vowurol.`

::: details Show answer
`zalazun hewem blagayul vowurol.`

z-Alazun | [h-like | bl-guard] | v-walk

**`hewem`** (`-m`) says the walk resembles the guard's; **`hewel`** (`-l`) would claim it matches exactly.
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon pays money for a hammer.* <!-- lint: error -->`zazozon daral bohowel varal.`

::: details Show answer
`zazozon daral heham blohowel varal.`

z-Azozon | d-money | [h-in-exchange-for | bl-hammer] | v-pay

Without **`heham`**, the hammer is the one paid; *for* a swap puts it in a `bl-` word after **`heham`**.
:::
