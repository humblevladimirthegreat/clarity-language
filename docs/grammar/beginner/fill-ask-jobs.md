---
band: beginner
checkpoint:
  path: 38
  status: exists
  setting: a visitor desk
  introduces: "*what kind* / *when* / *where* / *whose* / *how* / *why*"
  notes: >-
    Recycle = all earlier Beginner including extra-noun **`om`**. Not arity or blank-in-dependent
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- #what-kind: 1 construction home, 15 grammar row cites (src/grammar/)
- #when: 14 grammar row cites (src/grammar/)
- #where: 12 grammar row cites (src/grammar/)
- #whose: 1 rejection, 9 grammar row cites (src/grammar/)
- #how: 10 grammar row cites (src/grammar/)
- #why: 10 grammar row cites (src/grammar/)
- #short-replies: 2 construction homes, 3 rejections, 1 interpreter class, 166 grammar row cites (src/grammar/), 1 truth check reach quote (truth-check/reach.ts)
- #beginner-english-to-ageben: 1 grammar row cite (src/grammar/)
- #beginner-ageben-to-english: 1 grammar row cite (src/grammar/)
- #beginner-fix-it: 3 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- fill-ask-jobs.md
-->

# Fill-ask jobs {#what-kind-when-where-whose-how-why}

To ask *what kind*, *when*, *where*, *whose*, *how*, or *why*, you put the blank, the word that the answer fills, in the role that fits the question. For *what kind* the blank is an adjective (`gar`), and for *when* it sits in the role that names an occasion (`har`). For *where* and *whose* it is a noun after a short word: *at* or *in* for a place, *used by* for whose. For *how* and *why* it follows a word that says which kind of answer you mean: *like* for manner, or a condition word such as *because* for a reason. The answer is usually a short reply: a piece of a sentence that adds its words to the question before it.

### What kind? {#what-kind}
<!-- Agent summary: *what kind?* / *what is it like?* = the blank on an adjective, `gar` (`yel gar zodozel.`). Reply = the adjective alone, keeping its letter; only a one-noun answer to a blank that asks for a noun may drop its letter. `gur` = what else is it like; `ger` = like anything in particular. `hewem blar` (*like what?*) is the likeness blank: it asks for a model to resemble, not a property. -->

To ask what something is like (*What color is it?*, *What kind of dog?*), make the blank an adjective: **`gar`**. Answer with the adjective alone. It keeps its `g`{data-form=form.roleLetter.adjective}: a [citation](questions.md#fill-ask) with no letter is a noun, so it answers only a blank that asks for a noun.

> `yel gar zodozel. gelazem.`
>
> y-question | g-wh | z-dog . g-big
>
> "What is the dog like?" "Big."

The blank's vowel changes the question, as it does when `zar` *who?* becomes `zur` *who else?* So `yel gur zodozel.` is *What else is the dog like?*, and with `e`{data-form=parser.JOIN_SERIES.orExactlyOne}, `yel ger zodozel.` asks whether the dog is like anything in particular.

<!-- cheat-sheet: talking -->
| Ageben | English |
|--------|---------|
| **`gar`** | *What is it like?* / *What kind?* |
| **`ger`** | *Like anything in particular?* |
| **`gur`** | *What else is it like?* |

**Compare with:** English *What is it like?* can also ask for something to compare it with. That question is the likeness blank, `hewem blar` *like what?*, and it asks for a model to resemble. `gar` asks for a property, so its answer is an adjective.

### When? {#when}
<!-- Agent summary: *when?* / *in what case?* = the blank `har` on `/h/`, the role that names an occasion (`yel har zahelan vowurol.`). Reply = the `/h/` word alone: a time (`hanurul`) or an occasion word (`hal` never, `hual` always, `huam` usually, `har` sometimes). Bare `har` / `war` = *sometimes* in a statement, *when?* / *in what case?* under a question. `har` + a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} time = which one? (`yel har blazurom zahelan vowurol.` on which day?). To ask when one adjective holds: `war` right before that adjective (`yel war guzemel zahelan.`). -->

To ask *when?* or *in what case?*, use the blank `har`, which is on `/h/`, the role that names an occasion. The answer names the time or the case. Give it as the `/h/` word alone.

> `yel har zahelan vowurol. hanurul.`
>
> y-question | h-when | z-Ahelan | v-walk . h-night
>
> "When does Ahelan walk?" "At night."

The occasion words answer the same question:

| Ageben | English |
|--------|---------|
| `yel har zahelan vowurol. hal.` | *When does Ahelan walk?* *Never.* |
| `yel har zahelan vowurol. hual.` | *When does Ahelan walk?* *Always.* |
| `yel har zahelan vowurol. huam.` | *When does Ahelan walk?* *Usually.* |
| `yel har zahelan vowurol. har.` | *When does Ahelan walk?* *Sometimes.* |

In the last row `har` is the question and also its answer. Under `yel` it's the blank, and in a statement the same word says *sometimes*, the way `zar` is *who?* under `yel` and *someone* in a statement.

| Ageben | English (statement, bare) | English (under question, bare) |
|--------|---------------------------|--------------------------------|
| **`har`** / **`war`** | *sometimes* | *When?* / *In what case?* |

To ask which day, night or other time it is, put that time right after `har`, as you do after [any restrictor](restrictors.md#time-after-restrictor):

> `yel har blazurom zahelan vowurol.`
>
> y-question | [h-when | bl-day] | z-Ahelan | v-walk
>
> "On which day does Ahelan walk?"

`har` asks when the event happens. To ask when one adjective holds, put `war` right before that adjective instead, the same place an [`/w/` restrictor](restrictors.md#on-the-following-adjective-w) goes.

> `yel war guzemel zahelan.`
>
> y-question | [w-when | g-sleepy] | z-Ahelan
>
> "When is Ahelan sleepy?"

### Where? {#where}
<!-- Agent summary: *where?* = an extra-noun hook (a short word like *at*, *in*, *from* that brings in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun) + the blank `blar` after it; the hook says which *where*: `el blar` where at, `al blar` in what, `ul blar` where from, `ol blar` for whom. Blank vowel: `el blur` where else, `el bler` anywhere. A bare `bar` is not *where?* Reply = the hook and the landmark, keeping the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`yel el blar zahelan vowurol. el blohahal.`). A place never goes on `/h/`: `har` is *when?* -->

To ask *where?*, write an [extra-noun hook](hooks.md#extra-noun) (a short word like *at*, *in*, or *from* that brings in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun), then the blank `blar` after it. The hook says which *where* you mean, so don't leave it out: a bare `bar` isn't *where?* The first question below uses `el` *at*, and the second uses `al` *in*.

> `yel el blar zahelan vowurol.`
>
> y-question | [at | bl-wh] | z-Ahelan | v-walk
>
> "Where does Ahelan walk?"

> `yel al blar zodozel vezuvel.`
>
> y-question | [in | bl-wh] | z-dog | v-sleep
>
> "What does the dog sleep in?"

<!-- cheat-sheet: talking -->
| Ageben | English |
|--------|---------|
| **`el blar`** | *Where at?* |
| **`al blar`** | *In what?* |
| **`ul blar`** | *Where from?* |
| **`ol blar`** | *For whom?* |
| **`el bler`** | *Anywhere?* |
| **`el blur`** | *Where else?* |

The table has two patterns. In the first four rows the hook changes and the blank stays `blar`: `yel ul blar zahelan vowurol.` is *Where does Ahelan walk from?*, and with the hook `ol` *for* the same question asks *for whom?* In the last two rows the hook is `el` and the blank's vowel changes, as it does on `gar`. `el blur` asks *where else?*, and `el bler` asks *anywhere?*

Answer with the hook and the landmark, keeping the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `yel el blar zahelan vowurol. el blohahal.` ("Where does Ahelan walk?" "At the house.").

**Compare with:** *when?* is `har` on `/h/`. Occasions are times or cases, so a place never goes there.

### Whose? {#whose}
<!-- Agent summary: *whose?* = the hook `om` (*used by*) after the thing + the blank `blar`, the same shape as *where?* (`yel zodozel om blar vowurol.`). `om` says the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun uses the thing, so the question asks who uses it. Reply = the hook and the user, keeping the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`yel zodozel om blar vowurol. om blazozon.`). The reply keeps the blank's hook: another hook (`el blohahal`) is refused. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #whose | rows 87f83c718032 | prose 7a8f38220c2c | first stamp by agent 2026-12-20
rows: 1 (src/grammar/fill-ask.ts)
row replyHookMismatch | predicate | closed | rejects replyHookMismatch
  predicate: fillAnswers (kept as code)
  decision: D-105
  advice: A blank answer keeps its blank's hook (`om blazozon`).
  also cites: fill-ask-jobs.md#where
  accept: yel zodozel om blar vowurol. om blazozon.
  teach: yel zodozel om blar vowurol. om blazozon. ; yel el blar zahelan vowurol. el blohahal.
  reject: yel zodozel om blar vowurol. el blohahal.
-->

To ask *whose?*, write the hook `om` (*used by*) after the thing, then the blank `blar`. That's the shape of *where?* again: a hook, then the blank. Because `om` says the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun uses the thing, the question asks *who uses it?*

> `yel zodozel om blar vowurol.`
>
> y-question | [z-dog | [used-by | bl-wh]] | v-walk
>
> "Whose dog walks?"

Answer with the hook and the user, keeping the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `yel zodozel om blar vowurol. om blazozon.` ("Whose dog walks?" "Azozon's."). On its own, `om` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} is not a sentence; as a reply to *whose?* it is a short reply. The reply keeps the blank's hook: `el blohahal` (*at home*) answers *where?*, not *whose?*, so as a reply to this question it is not well formed.

### How? {#how}
<!-- Agent summary: *how?* = the shape of *where?*: a word that says how the answer relates to the event + a blank. Manner (*in what way?*) = `hewem` *like* + `blar`, so *like what?* (`yel hewem blar zazozon vowurol.`). Reply = `hewem` + the model, keeping the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`yel hewem blar zazozon vowurol. hewem bladozal.`). `hewem` is a relation word, so its model is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word and the blank is `blar`; a hook's landmark is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word too, so its blank is also `blar`; `bar` after `hewem` asks for the recipient. Means (*with what?*) = the *using* hook + the blank, `aol blar` (`yel aol blar zazozon varuyol.`). -->

To ask *how?*, use the same shape as *where?*: a word that says how the answer relates to the event, then the blank. English *how* can ask about manner or about means, and each has its own word. For manner (*in what way?*), that word is [`hewem`](relations.md) *like* and the blank is `blar`, so the question asks *like what?*

> `yel hewem blar zazozon vowurol.`
>
> y-question | [h-like | bl-wh] | z-Azozon | v-walk
>
> "How does Azozon walk?" (*like what?*)

Answer with `hewem` and the model, keeping the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `yel hewem blar zazozon vowurol. hewem bladozal.` ("How does Azozon walk?" "Like a duck.")

`hewem` is a relation word, so its model is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word and the blank is `blar`. A hook's landmark is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word too, so its blank is also `blar` (`el blar` *where?*). With `bar` after `hewem`, the blank is the recipient.

To ask about means (*with what?*), use the *using* hook with the blank: `aol blar`. So `yel aol blar zazozon varuyol.` asks *What does Azozon write with?*

### Why? {#why}
<!-- Agent summary: *why?* = a condition word + the blank `blar`; the word says the kind of reason: `thahum blar` because of what, `thovam blar` what for (an aim), `thohem blar` under what condition / in what case. *What for?* asks about an aim. In a statement the aim `thovam` names is the speaker's, even when someone else does the act (dependents.md#so-that); in a question it is the listener's. Asking about an aim → the listener as the subject, since people can report only their own aims (`yel thovam blar zawan vowurol.`). With another subject the aim is still the listener's: `yel thovam blar zazozon vowurol.` asks what the listener wants from Azozon's walk, not what Azozon walks for. -->

To ask *why?*, write a [condition word](causation.md) (*because*, *so that*, *in case*), then the blank `blar`. Pick the word for the kind of reason you want. Here it is `thahum` *because*:

> `yel thahum blar zazozon vowurol.`
>
> y-question | [th-because | bl-wh] | z-Azozon | v-walk
>
> "Why does Azozon walk?" (*because of what?*)

*What for?* asks about an aim. In a statement, the aim `thovam` names is yours, even when someone else does the act ([so that](/dependents#so-that)). In a question you are asking, so the aim is the listener's. People can report only their own aims, so make the listener the subject:

> `yel thovam blar zawan vowurol.`
>
> y-question | [th-so-that | bl-wh] | z-listener | v-walk
>
> "What do you walk for?"

With another subject, the aim is still the listener's: `yel thovam blar zazozon vowurol.` asks what the listener wants from Azozon's walk, not what Azozon walks for.

<!-- cheat-sheet: talking -->
| Ageben | English |
|--------|---------|
| **`yel thahum blar`** | *Why?* (*because of what?*) |
| **`yel thovam blar`** | *What for?* (*what is your aim?*) |
| **`yel thohem blar`** | *Under what condition?* / *In what case?* |

The third row asks for a condition in the same way: `yel thohem blar zazozon vowurol.` is *Under what condition does Azozon walk?*

### Short replies {#short-replies}
<!-- Agent summary: short reply = a sentence with no verb that is not a claim without a verb (such as a subject with a `/ɡ/` word). It reaches back to the sentence right before it, whoever said it, and adds its words to that sentence. With nothing before it, it has nothing to join: to start a conversation, use a verb, or a subject with a `/ɡ/` word. A sentence with no clause (polar word, call, interjection) is skipped; a reply never reaches past a goodbye or a quote; a reply after a reply adds to the same sentence as the first reply left it. Three jobs: fill a blank (keeps the blank's letter, which is right after any blank: a `/b/` noun after `bar`, an `/h/` word after `har`, `yel zar vowurol. zazozon.`; after a blank that asks for a noun, such as `zar` or `bar`, one noun may be a citation instead; an `/h/` word after `bar` answers nothing); answer a yes/no question with `vul`, how often (`har`) or how sure (`thomam`); add to a statement or correct it. A `/w/` reply describes one word of the sentence before: the adjective after `war`, the `/ɡ/` word of a claim, otherwise the one `/ɡ/`, `/h/` or `/th/` word (none, or two or more → write the word after the `/w/` word, `welazem gelazem`); with no sentence before it, not well formed. Owner rule: the reply says the sentence before again without that speaker's own words (the act word and the `/th/` stance words), then puts its words in by letter. Carried over: the verb, the nouns, the `/h/` words, a `vul` denial, person pointers with the people they pointed to, and a *should* that a question asks about, for the asker's sake still (after `yel zazozon vowurol thobathel.`, `vul.` = he shouldn't, for the asker's health), unless the reply says a *should* of its own. The reply's own act word applies. A lone `vul` = the sentence before with the `u`{data-form=parser.JOIN_SERIES.not} join of the denied word's letter added where a one-sentence denial goes: `vul` on its verb; after a claim without a verb, `gul` on its `/ɡ/` word or `/ɡ/` list (`zodozer gelazem. vul.` = `zodozer gelazem gul.`), `blul` on a place claim's landmark (`zazozon el blohahal. vul.` = `zazozon el blohahal blul.`, hooks#extra-noun); it takes the place of a denial already there, so the reply agrees; a noun before `vul` replaces the noun in its role (`zazozon vowurol. zalazun vul.` = Alazun doesn't walk). A reply word replaces what the sentence holds once (restrictor, `/ɡ/` word, blank, noun in a filled role, the degree word on the word a `/w/` reply describes: `zodozer welazem gelazem. wamezem.` = The dog is very big. No, slightly.), which is how to correct; every other word is added and covers the whole sentence. Right after the replier's own *no*, a reply of `/th/` words alone is about the *no*: the sentence before denied, or without its denial when it was one (`yel zazozon vowurol. yuol tholezem.` = no, he isn't, luckily). `thelom` not yet has its own *not* and stays about the sentence as it was; any other word after the *no* corrects it (`yel zazozon vowurol. yuol hanurul.` = no, at night). A reply of `om` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} alone is not added: `om` needs a noun on its left, so the reply takes the place of the one `om` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} in the sentence before (it fills the blank of *whose?*, or corrects the user: `zodozel om blalazun veruvol. om blazozon.`); with none, or two or more, it is not a sentence, so say the noun again (`zodozel veruvol. zodozel om blazozon.`). A denial carried from the question stays inside the reply: `yel zahelan vowurol vul. har.` = *sometimes she doesn't*; to say she sometimes does, `yuol` + the whole sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #short-replies | rows 9655d6d01140 | prose aa6c20624c2e | confirmed by agent 2027-01-01, prose unchanged
rows: 6 (src/grammar/fill-ask.ts)
row reading.shortReply | predicate | allowed
  reads: structure | key reading:shortReply
  prefer: implied when absent: carried | realizer saidPart
  predicate: verblessKind (kept as code)
  also cites: holder.md#what-the-holder-covers, word-reach.md#past-the-period, fill-ask-jobs.md#whose, fill-ask-jobs.md#where, polar-inventory.md#yes-no-with-single-item-standalone
  accept: yel zahelan vowurol. har.
  teach: yel zahelan vowurol. har. ; zazozon vowurol. yel zazozon zal. ; yel zarx vowurol. yel zahelan zam. ; yel zarx vowurol. yel zazozon zul. ; yel dar zazozon vayebel. yel dal. ; zodozel om blalazun veruvol. om blazozon. ; yel zodozel om blar vowurol. om blazozon. ; zodozel veruvol. zodozel om blazozon. ; yel zahelan vowurol. yuol. hur. ; yel zodozel gelazem. thomam. ; zazozon vowurol. hadurom. ; zazozon varuyol. balazun. ; zahelan vowurol hal. har. ; zodozer welazem gelazem. wamezem. ; yel zahelan vowurol. vul. ; zahelan vowurol vul. vul. ; zodozer gelazem. vul. ; zazozon el blohahal. vul. ; yel zahelan vudurul theyomazozon. zalazun. ; yel el blar zahelan vowurol. el blohahal. ; zahelan vowurol. yel hanurul. ; yel zahelan vowurol vul. har. ; yel zahelan vowurol vul. yuol. zahelan vowurol har. ; yel zahelan vudurul theyomazozon. zalazun theyomazozon.
row replyLetterMismatch | predicate | closed | rejects replyLetterMismatch
  predicate: fillAnswers (kept as code)
  decision: D-79
  advice: A blank answer keeps its blank's letter.
  also cites: fill-ask-jobs.md#beginner-fix-it, fill-ask-jobs.md#when, fill-ask-jobs.md#how
  accept: yel bar zahelan vowurol. bazozon.
  teach: yel bar zahelan vowurol. bazozon. ; yel hewem blar zazozon vowurol. hewem bladozal. ; yel war guzemel zazozon. wal. ; yel zar vowurol. zazozon. ; yel zodozel gelazem. thomam.
  reject: yel bar zahelan vowurol. zazozon.
row wReplyHostless | predicate | closed | rejects wReplyHostless
  predicate: wReplyHost (kept as code)
  decision: D-80
  advice: The host is written after it (`zodozel vowurol. wal guzemel.`).
  accept: yel war guzemel zazozon. wal.
  teach: yel war guzemel zazozon. wal. ; yel zodozel gelazem. welazem. ; zodozer welazem gelazem. wamezem. ; yel zodozel gelazem. yuol wamezem.
  reject: welazem.
row sentence.bodyClause.wReply | placement | allowed
  template: [sentence] linker:linker details:w+
  accept: zazozon gelazem. xezem wamezem.
  teach: zazozon gelazem. xezem wamezem.
row shortReplyNoSentence | predicate | closed | rejects shortReplyNoSentence
  predicate: enforceVerbless (kept as code)
  decision: D-81
  advice: Give it the sentence it answers, a verb, or a subject + predicate.
  also cites: sentence-linkers.md#past-a-period, word-reach.md#past-the-period, dependents.md#dependent-clauses, predication.md#identity
  accept: yel zahelan vowurol. har.
  teach: yel zahelan vowurol. har. ; zodozel gelazem.
  reject: hanurul.
row reserved.loneBNoun | predicate | open | rejects shortReplyNoSentence
  predicate: enforceVerbless (kept as code)
  note: A lone `/b/` noun with nothing before it (as on a gift tag: *For Azozon.*) has no reading of its own yet: it is rejected as a short reply with no sentence.
  reject: bazozon.
-->

The answers on this page are pieces of a sentence, as English *at night* or *sometimes* is. In Ageben a sentence with no verb that is not one of the [claims without a verb](predication.md) (a subject with a `/ɡ/` word, for example) is a **short reply**. It reaches back to the sentence right before it, whoever said it, and adds its words to that sentence, so you answer without repeating the question.

> `yel zahelan vowurol. har.`
>
> y-question | z-Ahelan | v-walk . h-sometimes
>
> "Does Ahelan walk?" "Sometimes."

A short reply needs that earlier sentence. With nothing before it, its words have nothing to join, so to start a conversation give the sentence a verb, or a subject with a `/ɡ/` word.

Which sentence is the one before? A sentence with no clause in it, such as a polar word (a word for *yes* or *no*, like `yuol` *no*), a call, or an interjection, is skipped, so a reply can follow *No*. A goodbye ends the conversation, and a quote is someone else's words, so a reply never reaches past either. A short reply after another short reply adds its words to the same sentence, as the first reply left it.

> `yel zahelan vowurol. yuol. hur.`
>
> y-question | z-Ahelan | v-walk . y-no . h-some-other-time
>
> "Does Ahelan walk?" "No. Some other time."

A short reply does one of three jobs. It fills a question's blank, as the answers to [*when*](#when) and [*what kind*](#what-kind) do. It answers a yes/no question with a plain `vul` *no*, or with how often or how sure, as `har` *sometimes* does above and [MAY](knowing.md#may) (`thomam` *maybe*) does in the first example below. Or it adds to a statement or corrects it, and in the second example `hadurom` *quickly* is added.

> `yel zodozel gelazem. thomam.`
>
> y-question | z-dog | g-big . th-MAY
>
> "Is the dog big?" "Maybe."

> `zazozon vowurol. hadurom.`
>
> z-Azozon | v-walk . h-haste
>
> "Azozon walks." "Quickly."

A reply that fills a blank keeps the blank's letter. A `bar` blank takes a `/b/` noun, and a `har` blank takes an `/h/` word. A noun reply to `bar` that keeps its letter is on `/b/`, and an `/h/` reply to `bar` answers nothing. Keeping the letter is right after any blank: `yel zar vowurol. zazozon.` answers as well as `yel zar vowurol. azozon.`

> `yel bar zahelan vowurol. bazozon.`
>
> y-question | b-wh | z-Ahelan | v-walk . b-Azozon
>
> "Who does Ahelan walk for?" "For Azozon."

A `/w/` word can be a reply of its own. It describes one word of the sentence before: the adjective after a `war` blank, as in the first example below, or the `/ɡ/` word a claim says of its subject, as in the second. In the same way, `yel zodozel gelazem. wamezem.` means *Is the dog big? Slightly.*

> `yel war guzemel zazozon. wal.`
>
> y-question | [w-when | g-sleepy] | z-Azozon . w-never
>
> "When is Azozon sleepy?" "Never."

> `yel zodozel gelazem. welazem.`
>
> y-question | z-dog | g-big . w-very
>
> "Is the dog big?" "Very."

Like any reply, it can come right after a polar word or a call: `yel zodozel gelazem. yuol wamezem.` means *Is the dog big? No, slightly.*

It can also follow a [linker](speech-moves.md#continue-x): with `xezem` *however*, `zazozon gelazem. xezem wamezem.` means *Azozon is big. However, slightly.*

With no blank and no claim, the reply describes the one `/ɡ/`, `/h/` or `/th/` word in the sentence before. If that sentence has none, or two or more, it isn't clear which word you mean, so write the word after the `/w/` word: `welazem gelazem` *very big*. A `/w/` reply with no sentence before it is not well formed either.

What carries over from the sentence before? A short reply says that sentence again without the words that were its speaker's own, then puts its own words in by their letters. The speaker's own words are the act word (the word that names a statement, question, or command) and the `/th/` words, which say how the speaker stands to the claim, as `thomam` *maybe* does.

Everything else carries over: the verb, the nouns, the `/h/` words, and a denial with `vul`. Person pointers, words such as *I* and *you*, keep the people they pointed to: after `zuwen vowurol.` (*I walk*), the other person's reply `hal` means *You never walk*. With the earlier act word gone, the reply's own act word applies: in `zahelan vowurol. yel hanurul.`, the reply asks *At night?*

One `/th/` word carries over too: a [*should*](ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake) in a question, since it is what the question asks about. It stays for the sake of whoever asked. After `yel zazozon vowurol thobathel.` (*Should Azozon walk, for my health?*), the reply `hanurul` means *He should walk at night, for your health*, and `vul.` means *He shouldn't, for your health*. A *should* in the reply itself takes its place.

The command word `yol` is different. After a statement or a question, `yol hanurul.` adds nothing to that sentence and is a command of its own, *Do it at night*. After another command, it adds to that command.

A reply can also be `vul` alone. It says the sentence before again with a denial added where that sentence would put one: the [`u`{data-form=parser.JOIN_SERIES.not} join](joins.md#negation-u) in the letter of the word it denies. For a verb that denial is `vul`, so the reply answers a yes/no question as English *She doesn't* does.

After a claim with no verb, the reply denies what the claim says of its subject. After a `/ɡ/` word or a list of `/ɡ/` words the denial is `gul`: `zodozer gelazem. vul.` means *The dog is big.* *It isn't.*, as `zodozer gelazem gul.` does. After a [place claim](hooks.md#extra-noun) it is `blul` after the landmark: `zazozon el blohahal. vul.` means the same as `zazozon el blohahal blul.`, *Azozon isn't at the house*.

If the sentence before already has that denial, the reply's denial takes its place, so the two never cancel out and the reply agrees: `zahelan vowurol vul. vul.` means *Ahelan doesn't walk.* *She doesn't.*

A noun before `vul` takes the place of the noun in the same role, so the denial is about someone else: `zazozon vowurol. zalazun vul.` means *Azozon walks.* *Alazun doesn't.*

> `yel zahelan vowurol. vul.`
>
> y-question | z-Ahelan | v-walk . v-no
>
> "Does Ahelan walk?" "She doesn't."

> `zazozon el blohahal. vul.`
>
> z-Azozon | [at | bl-house] . v-no
>
> "Azozon is at the house." "No, Azozon isn't."

Each word of the reply either replaces a word of the sentence before or is added to it. A word for something the sentence has only once replaces it: a restrictor replaces the restrictor, a `/ɡ/` word replaces the `/ɡ/` word, a word that fills a blank replaces the blank, and a noun in a role the sentence already fills replaces that noun. That is how you correct someone. The three replies below correct how often, what the dog is like, and what Azozon sees.

| Ageben | English |
|--------|---------|
| `zahelan vowurol hal. har.` | *Ahelan never walks.* *No, sometimes.* |
| `zodozer gelazem. gamezem.` | *The dog is big.* *No, small.* |
| `zazozon dodozel vayebel. dogozel.` | *Azozon sees a dog.* *No, a cat.* |

A [degree word](very-and-slightly.md#grading-a-quality) is replaced in the same way. When the word a `/w/` reply describes already has a degree word, the reply's degree word replaces that one, so you can correct how much without saying the sentence again.

> `zodozer welazem gelazem. wamezem.`
>
> z-←dog | [w-very | g-big] . w-slightly
>
> "The dog is very big." "No, slightly."

Every other word is added, and covers the whole sentence as if it were said first in it: a noun in a role the sentence left empty, an `/h/` word such as `hadurom` *quickly*, or a stance word such as `thomam` *maybe*. In the next example the statement has no `/b/` noun, so `balazun` is added.

> `zazozon varuyol. balazun.`
>
> z-Azozon | v-write . b-Alazun
>
> "Azozon writes." "For Alazun."

After your own *no*, a reply of `/th/` words alone is about the *no*. It says the sentence before again with a denial, so the reply below says that Azozon isn't walking, and that you are glad of it.

> `yel zazozon vowurol. yuol tholezem.`
>
> y-question | z-Azozon | v-walk . y-no | th-luck
>
> "Is Azozon walking?" "No, luckily."

If the sentence before is itself a denial, your *no* takes that denial away: after `yel zazozon vowurol vul.` (*Isn't Azozon walking?*), the same reply says that he is walking, luckily. Only [`thelom`](already-still-yet.md) *not yet*, whatever its ending, keeps to the sentence before, because it has a *not* of its own: `yel zazozon vowurol. yuol thelom.` means *Is Azozon walking? No, not yet.*

A reply with any other word after your *no* corrects the sentence before: `yel zazozon vowurol. yuol hanurul.` means *Is Azozon walking? No, at night.*

A reply of `om` and a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word alone is never added. `om` needs a noun on its left and the reply has none, so the reply takes the place of the `om` and `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word in the sentence before. That is how it answers [*whose?*](#whose), where its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word fills the blank. In the same way, it corrects the user that the sentence before names: `zodozel om blalazun veruvol. om blazozon.` means *Alazun's dog runs.* *Azozon's.*

The sentence before must have `om` with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word exactly once. If it has none, or two or more, the reply has no place to go and is not a sentence. In that case, say the noun again with its user: `zodozel veruvol. zodozel om blazozon.` means *The dog runs.* *Azozon's dog.*

**Compare with:** in English, *Doesn't Ahelan walk?* *Sometimes.* can mean she sometimes does. In Ageben a denial carried from the question stays inside the reply, so `har` there means *sometimes she doesn't*. To say she sometimes does, answer `yuol` and say the whole sentence again.

> `yel zahelan vowurol vul. har.`
>
> y-question | z-Ahelan | [v-walk | v-not] . h-sometimes
>
> "Doesn't Ahelan walk?" "Sometimes she doesn't."

> `yel zahelan vowurol vul. yuol. zahelan vowurol har.`
>
> y-question | z-Ahelan | [v-walk | v-not] . y-no . z-Ahelan | v-walk | h-sometimes
>
> "Doesn't Ahelan walk?" "No. Ahelan walks sometimes."

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a visitor desk

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *map* | `agol` |
| *dog* | `odozel` |
| *find* | `vumewel` |
| *walk* | `vowurol` |
| *sleep* | `vezuvel` |
| *tell* | `vezuyol` |
| *haste* | `hadurom` |
| *sleepy* | `uzemel` |
| *very* | `welazem` |
| *small* | `wamezem` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *What is the map like?*

::: details Show answer
`yel gar zagol.`

y-question | g-wh | z-map
:::

**2.** *When does Ahelan walk?*

::: details Show answer
`yel har zahelan vowurol.`

y-question | h-when | z-Ahelan | v-walk
:::

**3.** *Whose map does Alazun find?*

::: details Show answer
`yel dagol om blar zalazun vumewel.`

y-question | [d-map | [used-by | bl-wh]] | z-Alazun | v-find
:::

**4.** *Where does Ahelan walk?*

::: details Show answer
`yel el blar zahelan vowurol.`

y-question | [at | bl-wh] | z-Ahelan | v-walk
:::

**5.** *What does Alazun find?* *The map.*

::: details Show answer
`yel dar zalazun vumewel. dagol.`

y-question | d-wh | z-Alazun | v-find . d-map

The reply fills the `dar` blank, so it keeps the blank's `/d/`.
:::

**6.** *Ahelan is very sleepy.* *No, slightly.*

::: details Show answer
`zahelan welazem guzemel. wamezem.`

z-Ahelan | [w-very | g-sleepy] . w-slightly

The reply's degree word replaces **`welazem`**, so the sentence need not be said again.

**Also correct:** `zahelan welazem guzemel. zahelan wamezem guzemel.`
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `yel thahum blar zazozon vowurol.`

::: details Show answer
y-question | [th-because | bl-wh] | z-Azozon | v-walk

*Why does Azozon walk?*
:::

**2.** `yel hewem blar zahelan vezuyol.`

::: details Show answer
y-question | [h-like | bl-wh] | z-Ahelan | v-tell

*How does Ahelan tell it?* (like what?)
:::

**3.** `yel el blur zodozel vezuvel.`

::: details Show answer
y-question | [at | bl-wh-else] | z-dog | v-sleep

*Where else does the dog sleep?*
:::

**4.** `yel zodozel vezuvel. thomam.`

::: details Show answer
y-question | z-dog | v-sleep . th-MAY

*Does the dog sleep?* *Maybe.*
:::

**5.** `yel zahelan guzemel. vul.`

::: details Show answer
y-question | z-Ahelan | g-sleepy . v-no

*Is Ahelan sleepy?* *She isn't.* (the reply denies *sleepy*)
:::

**6.** `zazozon dagol vumewel. hadurom.`

::: details Show answer
z-Azozon | d-map | v-find . h-haste

*Azozon finds a map.* *Quickly.*
:::

#### Pick one {#beginner-pick-one}

**1.** *When does Azozon walk?* `yel har zazozon vowurol.` or `yel el blar zazozon vowurol.`

::: details Show answer
`yel har zazozon vowurol.`

y-question | h-when | z-Azozon | v-walk

**`har`** asks *when?*; **`el blar`** asks *where?*
:::

#### Fix it {#beginner-fix-it}

**1.** *Where does Alazun sleep?* <!-- lint: error -->`yel bar zalazun vezuvel.`

::: details Show answer
`yel el blar zalazun vezuvel.`

y-question | [at | bl-wh] | z-Alazun | v-sleep

A bare **`bar`** asks *for whom?*, so the wrong form means *Whom does Alazun sleep for?* *Where?* needs the place hook before the blank.
:::

**2.** *When is Azozon sleepy?* *Never.* <!-- lint: error -->`yel war guzemel zazozon. hal.`

::: details Show answer
`yel war guzemel zazozon. wal.`

y-question | [w-when | g-sleepy] | z-Azozon . w-never

A `war` blank takes a `/w/` word, so the reply is **`wal`**; an `/h/` word such as `hal` answers nothing here.
:::

