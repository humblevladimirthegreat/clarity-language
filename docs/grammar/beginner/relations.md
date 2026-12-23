---
band: beginner
checkpoint:
  path: 30
  status: exists
  setting: a tool crib
  introduces: >-
    Hosted pair for likeness **`hewem`**, exactly like (a degree word before the likeness word), like and nothing else **`hewel`** /
    **`gewel`**, exchange **`heham`**, proxy **`hanem`**
  notes: >-
    Recycle clause hosted `/b/`, hooks extra-noun, and very-and-slightly **`wuhuram`** (exactly like **`wuhuram hewem`**). No *between*, no of-relations, **`blarl`** only after
    **`hewem`**, for an event model. Not **`hahebam`**
movedFrom:
  - from: /exactly-like.html
    note: Exactly like merged into relations.md as part of Likeness.
  - from: /relations.html#beginner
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
- table-source markers (3): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #likeness: 3 construction homes, 1 rejection, 2 overlay rows, 3 interpreter classes, 32 grammar row cites (src/grammar/)
- #exactly-like: 6 grammar row cites (src/grammar/)
- #like-nothing-else: 1 rejection, 2 overlay rows, 10 grammar row cites (src/grammar/)
- #exchange: 2 overlay rows, 2 interpreter classes, 7 grammar row cites (src/grammar/)
- #proxy: 2 overlay rows, 2 interpreter classes, 10 grammar row cites (src/grammar/)
- #beginner-ageben-to-english: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- relations.md
-->

# Relations

Some English prepositions need a content root of their own (*like*, *for* in a swap, *on behalf of*). You write each one as a **relation** word on `/h/` (or `/ɡ/` on a noun), followed by an extra noun in `/b/` that completes it. Everyday *in* / *at* / *from* / *for* (who an act is meant for) / *using* are [hooks](hooks.md#extra-noun) instead.

You already write *like Azozon* as a hosted pair (`hewem blazozon`): a relation word, then a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it that names the other person or thing. The other prepositions on this page have the same shape, so for each one you learn its relation root and put a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it. A `/w/` word that grades the relation (*very much like*) goes right before the `/h/` or `/ɡ/` word.

### Likeness (*like*) {#likeness}
<!-- Agent summary: *like* a model = relation word `hewem` + the model in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it (hosted pair); the event or thing is real, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word only names what it is compared to (`zazozon hewem bladozal vowurol.` = Azozon walks like a duck). Optional `/w/` word right before `hewem` grades the likeness (`zazozon welazem hewem bladozal vowurol.`). `hewem` = adverb, describes the action; on a noun the root is `gewem` (`zohahal gewem blazozon` = a house like Azozon's; `zazozon gewem bladozal.` = Azozon is like a duck). Plain `/b/` = only ever the recipient, the page's one statement, linking hooks#landmark-test (`zazozon hewem blahelan vezuyol balazun.`). Model an event → `hewem` + `blarl`, pair last, then the model event as the next sentence; the model event is not claimed. Joined subject and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → the model is the other members = *alike* (`zazozon zalazun zal gewem.`, `zazozon zalazun zal hewem vowurol.`); every hosted relation follows this. Graded likeness, *about as big as* = `wewem` + the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word + the `/ɡ/` adjective, all right after the noun (`zodozel wewem blohahal gelazem vowurol.`); `wewem` is a `/w/` word that hosts a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, its model; no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} model → not a sentence. After `wewem` the adjective names the scale and claims only the match, as a tie does (the dog is not claimed big). Choice: the match is the whole claim → equative `zoel` / `zoem` (`zodozel zohahal zoem gelazem.`); the sentence is about one thing and the other is only the measure → `wewem` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}. Before a verb they differ: `zodozel wewem blohahal gelazem vowurol.` = only the dog walks; `zodozel zohahal zoem gelazem vowurol.` = the dog and the house both walk. Ordinary `zewel` = a mirror. Cue: same root as `ewel` *mirror*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #likeness | rows da384293d5bc | prose 9e378410859f | confirmed by agent 2026-12-22, prose unchanged
rows: 8 (src/grammar/relations/core.ts)
form gewem / wewem = like | job like | set overlay.likeness
form gewel = like.closed | job likeClosed | set overlay.likeness
row overlay.like.adjective | word | allowed
  slot: g root like {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:adjective
  prefer: slot afterHost | realizer relationWord
  also cites: relations.md#likeness, relations.md#likeness, relations.md#likeness, relations.md#likeness, relations.md#likeness, relations.md#likeness, relations.md#exactly-like, relations.md#exactly-like, relations.md#exactly-like, relations.md#exactly-like
  accept: zohahal gewem blazozon
  teach: zohahal gewem blazozon ; zazozon gewem bladozal. ; zodozel gewem blohahal vowurol. ; zazozon zalazun zal gewem. ; zohahal wuhuram gewem blazozon
row overlay.like.nextDescriber | word | allowed
  slot: w root like {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:nextDescriber
  accept: zodozel wewem blohahal gelazem vowurol.
  teach: zodozel wewem blohahal gelazem vowurol.
row sentence.gPackage.likenessWPair | placement | allowed
  template: [clause] likeness:(w {overlay.likeness}) model:(b bl) adjective:g
  reads: detail:likeness | key slot:likeness
  also cites: relations.md#likeness, relations.md#likeness, relations.md#likeness, relations.md#likeness
  accept: zodozel wewem blohahal gelazem vowurol.
  teach: zodozel wewem blohahal gelazem vowurol. ; zodozel wuhuram wewem bladozal gelazem vowurol.
row sentence.likenessWPair.W | placement | allowed
  template: [clause] likeness:(w {overlay.likeness})
  reads: detail:likeness | key slot:likeness
  accept: zodozel wewem blohahal gelazem vowurol.
  teach: zodozel wewem blohahal gelazem vowurol.
row sentence.likenessWPair.B | placement | allowed
  template: [clause] likeness:(w {overlay.likeness}) model:(b bl)
  reads: detail:likeness | key slot:likeness
  also cites: relations.md#exactly-like, relations.md#exactly-like
  accept: zodozel wewem blohahal gelazem vowurol.
  teach: zodozel wewem blohahal gelazem vowurol. ; zodozel wuhuram wewem bladozal gelazem vowurol.
row likenessIntroduceModel | partner | allowed | rejects likenessIntroduceModel
  slot: w {overlay.likeness}
  partner: after bl [required, adjacent]
  also cites: relations.md#likeness
  accept: zodozel wewem blohahal gelazem vowurol.
  teach: zodozel wewem blohahal gelazem vowurol.
  reject: zodozel wewem gelazem vowurol. (likenessIntroduceModel)
row reserved.likenessIntroduceModel | partner | open | rejects likenessIntroduceModel
  slot: w {overlay.likeness}
  partner: after bl [required, adjacent]
  note: With no model there is nothing to be as big as; *alike in size* would have to guess the model from context.
  advice: Put the model as a `bl-` word right after `wewem`.
  reject: zodozel wewem gelazem vowurol. (likenessIntroduceModel)
row overlay.likeClosed.adjective | word | allowed
  slot: g root likeClosed {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:adjective
  prefer: slot afterHost | realizer relationWord
  also cites: relations.md#like-nothing-else
  accept: zohahal gewel blazozon
  teach: zohahal gewel blazozon
-->

When English says something resembles a model (*walks like a duck*, *a house like Azozon’s*), use the relation word **`hewem`** and put the model in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it. This is the hosted pair from the [clause](clause.md#extra-nouns) page, where a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word completes the relation word right before it. The event or thing itself is real, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word only names what you compare it to. (cue: same root as `ewel` *mirror*: you see a reflection, not the same object twice)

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

A plain `/b/` word is always the [recipient](hooks.md#landmark-test), the person who receives what the verb passes on. One sentence can have both. Here the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after `hewem` is the model, and the plain `/b/` word is the person who hears it:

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

When the subject is a joined list and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others. That is English *alike* or *similar to each other*. Every hosted relation follows this rule.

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

Put a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after `hewem` again, and the model is that noun:

> `zazozon zalazun zal hewem bladozal vowurol.`
>
> [z-Azozon | z-Alazun | z-and] | [h-like | bl-duck] | v-walk
>
> "Azozon and Alazun walk like a duck."

When English says a thing has a quality about as much as a model has it (*a dog about as big as a house*), grade the adjective with the same root on `/w/`. Write **`wewem`**, then the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, then the `/ɡ/` adjective, all right after the noun. Unlike other `/w/` words, `wewem` hosts a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: its model, which sits between `wewem` and the adjective. Leave the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} model out and what's left is not a sentence.

> `zodozel wewem blohahal gelazem vowurol.`
>
> [z-dog | [[w-like | bl-house] | g-big]] | v-walk
>
> "A dog about as big as a house walks."

After `wewem`, the adjective names the scale and claims only the match, as a tie does. The sentence doesn't say the dog is big, only that its size is about a house's.

With `gewem` in the same place, the dog resembles a house and no quality is named:

> `zodozel gewem blohahal vowurol.`
>
> [z-dog | [g-like | bl-house]] | v-walk
>
> "A dog like a house walks."

English *as … as* is about how far two things have a quality, and you already have one form for it. The [equative](comparatives.md#equatives) `zoel` / `zoem` ties two list items in a clause: both names, then the tie, then the adjective they share. Use the equative when the match is all the sentence says, as in the example below. Use `wewem` with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word when the sentence is about one thing and the other is only what you measure it against. The difference shows before a verb: in `zodozel wewem blohahal gelazem vowurol.` only the dog walks, and in `zodozel zohahal zoem gelazem vowurol.` the dog and the house both walk.

> `zodozel zohahal zoem gelazem.`
>
> [z-dog | z-house | z-equal-rank.open | g-big]
>
> "A dog is about as big as a house."

**Compare with:**

| Example | What it is instead |
|---------|--------------------|
| *in a house* | a [hook](hooks.md#extra-noun) (`al blohahal`) |
| *using* a tool | also a [hook](hooks.md#extra-noun) |
| giving *one* person two labels | not resemblance, so not this pair |
| *as sleepy as* | how far two things have a quality, not whether one resembles the other: when the match is all the sentence says, use the [equative](comparatives.md#equatives) `zoel` / `zoem`; when the sentence is about one thing and the other is only what you measure it against, use `wewem` and a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word |
| *as if they walk* | the walk may not be real, so it is not likeness; a later page covers imagined scenes |

<!-- table-source: overlay@relations.md#likeness column=Ageben complete -->
<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`hewem` / `gewem`** | resemblance to a model | *like* | `ewel` *mirror* | 🪞: the image is of the model |

#### Exactly like (`wuhuram hewem`) {#exactly-like}
<!-- Agent summary: *exactly like* a model = the degree word `wuhuram` *completely* (very-and-slightly#grading-a-quality) right before the likeness word, where `welazem` goes: `wuhuram hewem` on the event (`zazozon wuhuram hewem bladozal vowurol.` = Azozon walks exactly like a duck), `wuhuram gewem` on a noun (`zohahal wuhuram gewem blazozon` = a house just like Azozon's). Model = the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `hewem` / `gewem`; the event or thing is still real. *Exactly as … as* = `wuhuram` before `wewem`, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} model still right after `wewem` (`zodozel wuhuram wewem bladozal gelazem vowurol.` = a dog exactly as big as a duck walks). A weaker degree word grades the match the same way (`wamezem hewem bladozal` = a bit like a duck). -->

When English says the match is exact (*walks exactly like a duck*, *a house just like Azozon's*), grade the likeness word with [`wuhuram`](very-and-slightly.md#grading-a-quality) *completely*. It goes right before `hewem` or `gewem`, where `welazem` went above, and it says the resemblance holds in full. The model still sits in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the likeness word, and the event or thing is still real.

> `zazozon wuhuram hewem bladozal vowurol.`
>
> z-Azozon | [[w-completely | h-like] | bl-duck] | v-walk
>
> "Azozon walks exactly like a duck."

> `zohahal wuhuram gewem blazozon`
>
> z-house | [[w-completely | g-like] | bl-Azozon]
>
> "A house just like Azozon's."

English *exactly as … as* is built the same way. `wuhuram` goes before `wewem`, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} model still sits right after `wewem`.

> `zodozel wuhuram wewem bladozal gelazem vowurol.`
>
> [z-dog | [w-completely | [w-like | bl-duck] | g-big]] | v-walk
>
> "A dog exactly as big as a duck walks."

Other degree words go in the same place and say how close the resemblance is (`wamezem hewem bladozal` *a bit like a duck*).

#### Like the model and nothing else (`hewel` / `gewel`) {#like-nothing-else}
<!-- Agent summary: the likeness relation word on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = B is the only model, the list of models closed at B: `hewel` on the event (`zazozon hewel bladozal vowurol.` = Azozon walks like a duck, and like nothing else), `gewel` on a noun (`zohahal gewel blazozon` = a house like Azozon's and no one else's). `hewem` leaves other models open. Not *exactly like*: that is `wuhuram` before the likeness word (#exactly-like). On `/w/`, `wewel` is not a word: a degree match with B matches everything of that degree, so shutting out other models says nothing; *exactly as … as* = `wuhuram` before `wewem`. Cue: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ≈ the list of models stops at B. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #like-nothing-else | rows da66bbd97148 | prose 01cf326c3b76 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/relations/core.ts)
form ewe
row likenessDegreeClosed | word | open | rejects likenessDegreeClosed
  slot: w root ewe -l
  note: A match of degree with B is a match with everything of that degree, so leaving the other models out says nothing.
  advice: For *exactly as … as*, use `wuhuram wewem`.
  also cites: relations.md#like-nothing-else, relations.md#like-nothing-else
  accept: zodozel wuhuram wewem bladozal gelazem vowurol.
  reject: zodozel wewel bladozal gelazem vowurol.
-->

With `hewem`, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word names one model, and the event or thing may resemble other models too. End the same relation word in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is the only model: **`hewel`** on the event, **`gewel`** on a noun. Use it when English says *only like* or *like nothing else*: the sentence shuts out every other model. It says nothing about how close the match is; for that, use `wuhuram` (above). (cue: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ends the list of models at the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word)

> `zazozon hewel bladozal vowurol.`
>
> z-Azozon | [h-like.closed | bl-duck] | v-walk
>
> "Azozon walks like a duck, and like nothing else."

> `zohahal gewel blazozon`
>
> z-house | [g-like.closed | bl-Azozon]
>
> "A house like Azozon's and no one else's."

On `/w/`, `wewel` is not a word. A dog as big as a duck is as big as everything else of that size, so saying the duck is the only model would say nothing more. For *exactly as … as*, put `wuhuram` before `wewem` (above).

### Exchange (*for*) {#exchange}
<a id="in-exchange-for"></a>
<!-- Agent summary: the other side of a swap, *for* = relation word `heham` + what is given in return in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, the same hosted pair as *like* (`zazozon danal heham blohowel veham.` = Azozon trades a book for a hammer). The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = the other half of the trade; who gets the thing = the recipient, a plain `/b/` word (stated once at #likeness, linked) (`zazozon daral heham blanal varal balazun.` = Azozon pays Alazun money for a book). On a noun: `geham` (`danal geham blohowel`). Ordinary `zehal` = a currency exchange; `veham` = to trade. Cue: same root as `ehal` *currency exchange*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #exchange | rows e132b15de86b | prose 67d638ec8447 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/relations/core.ts)
form heham / geham = in-exchange-for | job inExchangeFor | set overlay.exchange
row overlay.inExchangeFor.adverb | word | allowed
  slot: h root inExchangeFor {overlay.exchange}
  reads: detail:relation | key overlay:exchange:adverb
  prefer: slot detailsBefore
  also cites: relations.md#likeness, relations.md#exchange, relations.md#exchange
  accept: zazozon danal heham blohowel veham.
  teach: zazozon danal heham blohowel veham. ; zazozon daral heham blanal varal balazun.
row overlay.inExchangeFor.adjective | word | allowed
  slot: g root inExchangeFor {overlay.exchange}
  reads: detail:relation | key overlay:exchange:adjective
  also cites: relations.md#likeness, relations.md#exchange
  accept: danal geham blohowel
  teach: danal geham blohowel
-->

When English names the other side of a swap (*a book for a hammer*), use the same hosted pair as *like*: a relation word, then a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it. The relation word is **`heham`**, and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word names what is given in return. (cue: same root as `ehal` *currency exchange*: one thing is swapped for another, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is the other side)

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

<!-- table-source: overlay@relations.md#exchange column=Ageben complete -->
<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`heham` / `geham`** | consideration / countervalue | *in exchange for* | `ehal` *currency-exchange* | 💱: the arrows swap one side for the other |

### Proxy (*on behalf of*) {#proxy}
<!-- Agent summary: acting as another person's agent, *on behalf of* = relation word `hanem` + that person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, the same hosted pair as *like* (`zazozon hanem blalazun vezuyol.` = Azozon speaks on behalf of Alazun). The subject does the act; the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = the person they act for; who hears the telling = the recipient, a plain `/b/` word (#likeness, linked) (`zazozon vezuyol balazun.` = Azozon tells Alazun). A recipient `/b/` can follow once the pair is complete (`zazozon hanem blalazun vezuyol bahelan` = tells Ahelan on behalf of Alazun). On a noun: `ganem` (`danal ganem blalazun` = a book on behalf of Alazun): the noun stands or acts for B, held, sent or used in B's name, as an id card stands for its holder. Not the benefit hook: *for Alazun* (meant to benefit Alazun) = `ol` + `/b/` (`zazozon dogobal vuruyel ol blalazun.`): Alazun gains, but Azozon is not Alazun's agent. Ordinary `zanel` = an id. Cue: same root as `anel` *id*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #proxy | rows 07cc0a38547d | prose 6536d20260e1 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/relations/core.ts)
form hanem / ganem = on-behalf-of | job onBehalfOf | set overlay.proxy
row overlay.onBehalfOf.adverb | word | allowed
  slot: h root onBehalfOf {overlay.proxy}
  reads: detail:relation | key overlay:proxy:adverb
  prefer: slot detailsBefore
  also cites: relations.md#proxy, relations.md#likeness, relations.md#proxy, relations.md#proxy, relations.md#proxy, relations.md#proxy
  accept: zazozon hanem blalazun vezuyol.
  teach: zazozon hanem blalazun vezuyol. ; zazozon hanem blalazun vezuyol bahelan.
row overlay.onBehalfOf.adjective | word | allowed
  slot: g root onBehalfOf {overlay.proxy}
  reads: detail:relation | key overlay:proxy:adjective
  also cites: relations.md#proxy
  accept: danal ganem blalazun
  teach: danal ganem blalazun
-->

English *on behalf of* says someone acts as another person’s agent (*tells on behalf of Alazun*). Write the relation word **`hanem`**, then the person the subject acts for as the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, the hosted pair you used for [*like*](#likeness). The subject still does the act. (cue: same root as `anel` *id*: an id card stands as an authorized face, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is that person)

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
| *for Alazun* (meant to benefit Alazun) | the [hook](hooks.md#extra-noun) `ol` + `/b/` (`zazozon dogobal vuruyel ol blalazun.` *Azozon repairs a coat for Alazun*): Alazun gains, but Azozon does not act as Alazun's agent; `hanem` says Azozon acts as Alazun's agent |
| *using* a tool | a [hook](hooks.md#extra-noun) |
| *a book for a hammer* as a swap | [exchange](#exchange) |
| *in a house* | a hook (`al`) |

<!-- table-source: overlay@relations.md#proxy column=Ageben complete -->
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
| *mirror* / *like* / *like, and nothing else* | `ewel` / `hewem` / `hewel` | 🪞: the image is of the model; `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ends the list of models at the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word |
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
| *completely* | `wuhuram` |
| *haste* | `hadurom` |
| *run* | `veruvol` |
| *tell* | `vezuyol` |
| *walk* | `vowurol` |
| *slow* | `uzezam` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Ahelan runs exactly like a guard.*

::: details Show answer
`zahelan wuhuram hewem blagayul veruvol.`

z-Ahelan | [[w-completely | h-like] | bl-guard] | v-run

**Also correct:** `zahelan veruvol wuhuram hewem blagayul.`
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
`zahelan dewel wuhuram wewem blohowel gelazem vumewel.`

z-Ahelan | [d-mirror | [w-completely | [w-like | bl-hammer] | g-big]] | v-find

**`wuhuram`** says the sizes match in full (`wewem` alone would be *about as big*); the model right after `wewem` is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word.

**Also correct:** `zahelan vumewel dewel wuhuram wewem blohowel gelazem.`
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
z-guard | [d-mirror | [g-like.closed | bl-Ahelan]] | v-find

*The guard finds a mirror like Ahelan's and no one else's.*
:::

**5.** `zazozon welazem gewem bladozal.`

::: details Show answer
z-Azozon | [[w-very | g-like] | bl-duck]

*Azozon is very much like a duck.*
:::

**6.** `zagayul wewem blazozon guzezam vowurol.`

::: details Show answer
[z-guard | [[w-like | bl-Azozon] | g-slow]] | v-walk

*A guard about as slow as Azozon walks.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon talks to Ahelan on behalf of Alazun.* `zazozon hanem blalazun vezuyol bahelan.` or `zazozon hanem blahelan vezuyol balazun.`

::: details Show answer
`zazozon hanem blalazun vezuyol bahelan.`

z-Azozon | [h-on-behalf-of | bl-Alazun] | v-tell | b-Ahelan

The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after **`hanem`** is the one acted for; the plain `/b/` is who hears it.
:::

**2.** *Alazun walks like a guard.* (resembles it) `zalazun hewem blagayul vowurol.` or `zalazun hewel blagayul vowurol.`

::: details Show answer
`zalazun hewem blagayul vowurol.`

z-Alazun | [h-like | bl-guard] | v-walk

**`hewem`** (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) says the walk resembles the guard's; **`hewel`** (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) would add that it resembles nothing else.
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon pays money for a hammer.* <!-- lint: error -->`zazozon daral bohowel varal.`

::: details Show answer
`zazozon daral heham blohowel varal.`

z-Azozon | d-money | [h-in-exchange-for | bl-hammer] | v-pay

Without **`heham`**, the hammer is the one paid; *for* a swap puts it in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after **`heham`**.
:::
