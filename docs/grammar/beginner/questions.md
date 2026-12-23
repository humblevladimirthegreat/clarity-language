---
band: beginner
checkpoint:
  path: 14
  status: exists
  setting: a lost-and-found
  introduces: >-
    **`yel`/`yem`** yes/no vs fill-ask (join **-r**); fill-all; polar **`yaol` / `yuol` / `yael`** vs **`yul`** vs
    join **`zul`**
  notes: >-
    **`yem`** is taught here as soft *ask* — allowed on this page even though full speech-act twins live later on
    `firm-soft.md`. Circumstance *when?* **`har`** is later Beginner on fill-ask-jobs.md — do not use
movedFrom:
  - from: /questions.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #questions: 2 grammar row cites (src/grammar/)
- #question: 2 construction homes, 1 closed word, 3 interpreter classes, 2 frame keys, 21 grammar row cites (src/grammar/)
- #fill-ask: 1 construction home, 3 rejections, 3 interpreter classes, 1 frame key, 8 discourse slot cells, 34 grammar row cites (src/grammar/)
- #question-tone: 3 construction homes, 10 grammar row cites (src/grammar/)
- #fill-all: 14 grammar row cites (src/grammar/)
- #polar-particle: 6 construction homes, 1 rejection, 6 closed words, 1 interpreter class, 1 discourse slot cell, 27 grammar row cites (src/grammar/)
- #embedded-whether: 8 grammar row cites (src/grammar/)
- #beginner-english-to-ageben: 1 grammar row cite (src/grammar/)
- #beginner-pick-one: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- questions.md
-->

# Questions

This page teaches how to ask a question and how to answer one.

You can ask for *yes* or *no*, or you can leave a blank for *who* / *what* (a fill-ask). After a *yes* / *no* question, you can answer with a short *yes* / *no* / *sure* word (a polar particle). The same words answer a command or a request.


### Ask (`yel` / `yem`) {#question}
<!-- Agent summary: `yel` at the start of the turn + body = question; soft `yem` = the same question asked gently (wondering, not pressing). Body words keep their statement forms; the default order puts the verb second, right after the subject (`yel zazozon vayebel dogozel.`; statement `zazozon dogozel vayebel.`). Every person and action named → the reply expected is yes/no; a `zal` subject or a `xal` clause still asks yes/no, not *who*. A written question ends in a period, like any sentence; only one alone in its text may leave it off. No body: `yel.` = *Huh?* about what was just said, `yem.` = *Hm?* -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #question | rows c953e1c09f56 | prose e38f28490e62 | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/questions/core.ts)
row ask.none | predicate | allowed
  reads: structure | key ask:none
  predicate: resolveVisitor (kept as code)
  also cites: questions.md#question, questions.md#question, questions.md#embedded-whether, questions.md#embedded-whether, questions.md#embedded-whether
  accept: zazozon vowurol.
  teach: zazozon vowurol. ; zazozon vayebel derl zalazun vowurol.
row force.soft | word | allowed
  slot: y act -m
  reads: frame:force | key edge:force
  solve: fn hits
  also cites: questions.md#question
  accept: yem zazozon vowurol.
  teach: yem zalazun vezuvel.
row reading.bareQuestion | placement | allowed
  template: [sentence] act:(root orExactlyOne {parser.FORCE_CONSTRUCTIONS} -l|m|r) sound:{parser.FORCE_CONSTRUCTIONS}? body:…{0,0}
  at: turn
  reads: frame:force | key reading:bareQuestion
  also cites: questions.md#question, questions.md#question, firm-soft.md#act-for-now, more-turn-words.md#doubled-act, more-turn-words.md#doubled-act, more-turn-words.md#stacked-acts, more-turn-words.md#stacked-acts
  accept: yel.
  teach: yel. ; yem. ; yer. ; yel yel. ; yel yul.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole sentence](clause.md#which-covers-which) · Order: [the earlier covers the later](clause.md#which-covers-which) · [Makes the sentence a statement, a question or another act](clause.md#which-covers-which) · [Yours in any view](clause.md#which-covers-which) · Carry: [either speaker can take it up](clause.md#which-covers-which) · Doubling: stronger*
<!-- /trait-badge -->

A **question** asks for a reply instead of stating a fact, and English marks one by moving words around (*Azozon walks* becomes *Does Azozon walk?*). Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement. When the body names every person and action, the reply you're asking for is *yes* or *no*. (cue: think of `e`{data-form=form.forceVowel.orExactlyOne} as *choice*: the reply chooses an answer.)

> `yel zazozon vowurol.`
>
> y-question | z-Azozon | v-walk
>
> "Does Azozon walk?"

What does change is the default order. A statement's default order is subject, object, verb. After `yel`, the verb comes [second](speech-moves.md#act-word-order), right after the subject. Watch where `vayebel` *see* stands in this pair:

> `zazozon dogozel vayebel.`
>
> z-Azozon | d-cat | v-see
>
> "Azozon sees a cat."

> `yel zazozon vayebel dogozel.`
>
> y-question | z-Azozon | v-see | d-cat
>
> "Does Azozon see a cat?"

Soft **`yem`** asks the same question more gently: wondering rather than pressing for an answer. Here is one question with each word:

> `yel zalazun vezuvel.`
>
> y-question | z-Alazun | v-sleep
>
> "Is Alazun sleeping?"

> `yem zalazun vezuvel.`
>
> y-soft-question | z-Alazun | v-sleep
>
> "Is Alazun sleeping, I wonder?"

End a written question with a period, like any sentence. Only a question that stands alone, with no other sentence in the text, may leave it off.

With no body at all, the question is about what was just said. `yel.` is *Huh?* or *What?*, and soft `yem.` is the gentler *Hm?*

> `yel.`
>
> y-question
>
> "Huh?"

A question whose subject is `zal` *nobody*, or whose whole clause is `xal` *nothing happened*, still asks for *yes* or *no*. It doesn't ask *who*.

> `yel zal vowurol.`
>
> y-question | z-none | v-walk
>
> "Does nobody walk?"

### Fill-ask
<a id="fill-ask-r"></a>
<!-- Agent summary: fill-ask = `yel` / `yem` + a join word in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in the role to fill (`zar`, `dar`, `bar`, `var`, `xar`); that word is the blank, glossed *wh*; the reply names what fills it. Blank first in the body, together with a word it completes (`hewem blar`). One-noun reply to a blank that asks for a noun (`zar`, `dar`, `bar`) = citation: no role letter. A join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in a reply is not a blank but *someone* / *something*, as in any statement (`yel zar vowurol. zar.` = *Who walks?* *Someone.*). As its own turn after the question it opens with `yal` (answer), `yam` / `yar` (hedged answer), `yel` / `yem` (a guess to confirm, blank stays open; after any other sentence it checks a word heard), `yul` (one reading, *don't let it be this one* for whatever is at hand: after a fill-ask it rules that one out and fills nothing; anywhere else it bans the thing), or a call with no act word (`yalazun azozon.` reads like `yalazun yal azozon.`). `yol` + one citation is not a turn. Only the sentence right after the question fills the blank, whoever says it; not a sentence after a goodbye, a reply opening with a sentence linker, or a name inside a quote. A reply of more than one noun is a short reply and keeps the blank's letter; a `var` blank takes the verb alone. Join vowel `a`{data-form=parser.JOIN_SERIES.and} = who/what, `u`{data-form=parser.JOIN_SERIES.not} = who/what else (`zur`, `vur`, `xur`). Resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and role pointers point back; they are not blanks. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #fill-ask | rows aa31848cb723 | prose 6ffc65f87081 | confirmed by agent 2026-12-22, prose unchanged
rows: 6 (src/grammar/questions/core.ts)
row ask.fillAsk | predicate | allowed
  prefer: slot lead
  predicate: resolveVisitor (kept as code)
  also cites: questions.md#fill-all, questions.md#fill-all, fill-ask-roles.md#fill-ask-arity, questions.md#question, questions.md#fill-ask, questions.md#fill-ask, questions.md#fill-ask, questions.md#fill-ask, questions.md#fill-all, questions.md#fill-all, questions.md#fill-all, questions.md#fill-all, questions.md#fill-all, polar-inventory.md#yes-no-with-single-item-standalone, fill-ask-roles.md#fill-ask-arity, fill-ask-roles.md#fill-ask-arity, fill-ask-roles.md#fill-ask-arity, fill-ask-roles.md#fill-ask-arity, fill-ask-roles.md#fill-ask-arity, fill-ask-roles.md#fill-ask-arity, fill-ask-roles.md#fill-ask-arity, fill-ask-roles.md#fill-ask-arity, questions.md#question, questions.md#question, polar-inventory.md#yes-no-with-single-item-standalone
  accept: yel dar zazozon vayebel.
  teach: yel dar zazozon vayebel. ; yel bar zazozon vezuyol. ; yel zazozon dar vayebel. ; yel dodozel dar zazozon vayebel. ; yel zar vowurol. ; yel var zazozon. ; yel hewem blar zazozon vowurol. ; yel zur vezuvel. ; yel zarx vowurol. ; yel zeyel zarx vowurol. ; yel zar dodozel vayebel. ; yel dodozel dogozel dar zazozon vayebel. ; yel der zazozon vayebel. ; zazozon dodozel vayebel. yel dodozel dar. ; zazozon dodozel vayebel. yel dodozel der. ; zazozon dodozel vayebel. yel dodozel dor. ; zazozon dodozel vayebel. yel dodozel dur. ; zazozon dodozel dogozel dal vayebel. yel dodozel dogozel dor. ; yel har zazozon vowurol.
row link.answer | predicate | allowed
  reads: link | key answer:answer
  predicate: fillAnswers (kept as code)
  also cites: questions.md#fill-ask, questions.md#fill-ask, questions.md#fill-ask, fill-ask-jobs.md#what-kind, questions.md#fill-ask, questions.md#fill-ask, questions.md#fill-ask, questions.md#fill-ask, questions.md#fill-ask, fill-ask-jobs.md#what-kind, digitless-exponents.md#how-many, digitless-exponents.md#how-many
  accept: yel zar vowurol. azozon.
  teach: yel zar vowurol. yal azozon. ; yel zar vowurol. yul azozon. ; yel bar zazozon vezuyol. alazun. ; yel gar zodozel. gelazem. ; yel var zazozon. vowurol.
row reading.blankAnswer | placement | allowed
  template: [sentence] statement:(root and {parser.FORCE_CONSTRUCTIONS})? fillers:…+
  at: turn
  reads: structure | key reading:blankAnswer
  prefer: implied when absent: carried
  solve: fn fill
  also cites: questions.md#fill-ask, questions.md#fill-all, questions.md#fill-all, questions.md#fill-ask, questions.md#fill-ask, questions.md#fill-all, questions.md#fill-ask, questions.md#fill-all, questions.md#fill-all
  accept: yel zar dar vayebel. zazozon dodozel.
  teach: yel zar dar vayebel. zazozon dodozel. ; yel zar vowurol. zazozon zahelan zal. ; yel bar zazozon vezuyol. balazun bahelan bal. ; yel bar zazozon vezuyol. alazun. ; yel zar vowurol. zar. ; yel zarx vowurol. zazozon zalazun zam.
row citationInClause | predicate | closed | rejects citationInClause
  predicate: enforceCitationSentences (kept as code)
  decision: D-65
  advice: A word with no role letter stands only as a sentence of its own: give it its role letter in a clause (`zazozon vowurol zazozol.`) or write it alone (`azozon.`).
  also cites: word-endings.md#citation-forms, word-endings.md#citation-forms
  accept: azozon.
  teach: azozon. ; yal azozon. ; yel azozon. ; yul azozon. ; yalazun azozon.
  reject: zazozon vowurol azozol.
row citationFragmentOnePhrase | predicate | closed | rejects citationFragmentOnePhrase
  predicate: enforceCitationSentences (kept as code)
  decision: D-65
  advice: A bare answer is one noun phrase; for more, keep the letters (`zazozon zahelan zal.`).
  also cites: questions.md#fill-ask, questions.md#fill-ask
  accept: azozon.
  teach: azozon. ; yel zar vowurol. zazozon zahelan zal.
  reject: azozon ewem ahelan.
row citationTurn | predicate | open | rejects citationTurn
  predicate: enforceResult (kept as code)
  note: A request needs one action, and a bare noun does not name it.
  advice: Give a command a verb (`yol vowurol.`), or answer with `yal azozon.`.
  also cites: questions.md#fill-ask, questions.md#fill-ask, questions.md#fill-ask
  accept: yal azozon.
  teach: yal azozon. ; yel azozon. ; yul azozon. ; yalazun azozon. ; yel zar vowurol. yam azozon.
  reject: yol azozon.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole sentence](clause.md#which-covers-which) · Order: [the earlier covers the later](clause.md#which-covers-which) · [Makes the sentence a statement, a question or another act](clause.md#which-covers-which) · [Yours in any view](clause.md#which-covers-which) · Carry: [either speaker can take it up](clause.md#which-covers-which) · Doubling: stronger*
<!-- /trait-badge -->

Sometimes you don't want *yes* or *no*: you want the other person to name someone or something (*who?*, *what?*, *do what?*, *what happened?*). That kind of question is a **fill-ask**. Keep `yel` or `yem` at the start, and in the role you want filled, put a join word that ends in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, such as `zar`. That word is the blank, and the reply names what fills it.

> `yel zar vowurol.`
>
> y-question | z-wh | v-walk
>
> "Who walks?"

In a statement, a [join word in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](joins.md#unspecified-member-r-phrase) stands for one member you aren't naming, as *someone* does. After `yel`, the same word asks the listener to name that member. (cue: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} names this member, and the reply says which one.) Compare `yel zazozon vowurol.` in the section above, which names the walker and asks for *yes* or *no*.

The blank's letter is the role you're asking about. `zar` asks who or what does the action, `dar` asks who or what it's done to, `var` asks what the subject does, and `xar` asks what happened. In the word-by-word line under an example, a fill-ask blank shows as *wh*, short for whichever question word fits the role (*who*, *what*, *where*, and so on).

Put the blank first in the body, and the other words in their statement order after it. The listener hears what you're asking before anything else, and the blank itself marks the turn as a question even if `yel` is missed.

> `yel dar zazozon vayebel.`
>
> y-question | d-wh | z-Azozon | v-see
>
> "What does Azozon see?"

A blank that completes another word comes first together with that word: *like whom?* is `hewem blar`, so `yel hewem blar zazozon vowurol.` asks *Whom does Azozon walk like?*

Now the reply. If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it. The blank already gives the role, so the noun needs no letter. A full-sentence answer uses ordinary role letters.

> `azozon.`
>
> "Azozon."

Written after the question, the reply is a new [turn](speech-moves.md#turn-y), so it opens with a statement word. Use `yal` to give the answer outright: `yel zar vowurol. yal azozon.` To hedge it, open with the soft statement word `yam` (*Azozon, I think*) or the for-now statement word `yar` (*Azozon, as things stand*). A later lesson teaches both words, and either reply still answers the question.

> `yel zar vowurol. yam azozon.`
>
> y-question | z-wh | v-walk . y-soft-statement | Azozon
>
> "Who walks?" "Azozon, I think."

A turn of one citation can also open with the question word. After a fill-ask, `yel azozon.` offers a guess and asks whether it's right, so the blank stays open until the asker confirms it. After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently. In the next two examples, look at the sentence before the `yel` turn: a fill-ask in the first and a statement in the second.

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

The prohibition word `yul` before a citation has one meaning, *don't let it be this one*, about whatever is happening at that point in the talk. After a fill-ask, what is happening is the filling of the blank, so `yul` says who or what should not fill it. That's a wish about what happens and makes no claim, so it fills nothing, and the blank is still open. Anywhere else, `yul` is about the thing itself: whatever someone would do with it, they should not. In the next two examples, `yul` follows a fill-ask in the first and opens the talk in the second.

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

The command word `yol` doesn't open a turn of one citation. A command needs a verb, because a noun alone doesn't say what to do: *coffee* could mean *bring me coffee*, *make coffee* or *I want coffee*.

Which sentence counts as the answer? Only the one right after the question fills the blank, whoever says it. Once another sentence or a new question comes between, the blank is closed. A [goodbye](word-endings.md#greeting) ends the conversation, so no sentence after a goodbye fills a blank. Two replies look like answers and aren't: one that opens with a sentence linker, such as *by the way*, is a new remark, and a name inside a quote is the quoted person's words.

A reply of more than one noun keeps its letters. It's a short reply: a sentence that only fills the blank. It answers the question right before it, and each word fills the blank that has its letter. Without the letters, two bare words could be a list, a name, or two separate answers. So where one name is the bare citation `azozon.`, two joined names both carry the blank's `z`{data-form=form.roleLetter.subject}:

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

A `/b/` blank takes a reply on `/b/` the same way. It asks for a noun too, so one noun can be a citation again: `yel bar zazozon vezuyol. alazun.`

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

A join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in a reply is not a blank. As in any statement, it stands for one you aren't naming, so in `yel zar vowurol. zar.` the reply is *Someone.*

Every blank so far has the join vowel `a`{data-form=parser.JOIN_SERIES.and} and asks *who* or *what*. To ask *who else* or *what else*, change that vowel to `u`{data-form=parser.JOIN_SERIES.not}. (cue: think of `a`{data-form=parser.JOIN_SERIES.and} as *add* and `u`{data-form=parser.JOIN_SERIES.not} as *undo*.)

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `a`{data-form=parser.JOIN_SERIES.and} (`zar` · `var` · `xar`) | ask for who or what | *Who/what?* / *What happened?* | `a`{data-form=parser.JOIN_SERIES.and} ≈ add |
| `u`{data-form=parser.JOIN_SERIES.not} (`zur` · `vur` · `xur`) | ask for who or what else | *Who else?* / *What else?* | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo |

`yel zar vezuvel.` asks *Who sleeps?* With `zur` in the same place:

> `yel zur vezuvel.`
>
> y-question | z-wh-else | v-sleep
>
> "Who else sleeps?"

> `alazun.`
>
> "Alazun."

**Compare with:** a blank isn't the only word that ends in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. Pointing back at someone already named uses resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a whole stem or a role pointer ([pronouns](pronouns.md)), and a fill-ask uses only the join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. The spelling tells them apart: a resume spells a whole stem, and a role pointer has `w`{data-form=form.wordMark.roleMarker}, a reach vowel, a part consonant, and a pointer vowel. A join word has no stem, only its role letter, its join vowel or vowels, and its ending: `zar` is `z`{data-form=form.roleLetter.subject}, `a`{data-form=parser.JOIN_SERIES.and}, `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}.

### Question tone (`?`) {#question-tone}
<!-- Agent summary: tone mark `?` = the raised voice of a question, in writing. Never required (`yel` / `yem` already makes the sentence a question); optional, and leaving it out gives the same question. Yes/no question: free-standing `?` right after the `/y/` words, applying to the whole rest of the sentence (`yel ? zazozon vowurol.`). Fill-ask: `?` on the front of each fill-ask word (`yel ?zar vowurol.`). The sentence still ends in a period. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #question-tone | rows 0f5dec964eff | prose ddf35d1ff18f | confirmed by agent 2026-12-18, prose unchanged
rows: 3 (src/grammar/questions/core.ts)
row tone.mark.unsure | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: questions.md#question-tone, questions.md#question-tone, questions.md#question-tone
  accept: yel ? zazozon vowurol.
  teach: yel ? zazozon vowurol. ; yel ?zar vowurol.
row tone.scope.word | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: polar-inventory.md#answer-command, questions.md#question-tone, polar-inventory.md#the-six-polar-words, tone-marks.md#showing-your-tone, word-reach.md#reach-sizes, word-reach.md#reach-sizes, tone-marks.md#showing-your-tone, polar-inventory.md#the-six-polar-words, word-reach.md#reach-sizes
  accept: yel ?zar vowurol.
  teach: yel ?zar vowurol. ; yom vowurol zawan. !!yael. ; yom vowurol zawan. !!yuel. ; ! zazozon ?vowurol.
row tone.scope.rest | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: questions.md#question-tone, tone-marks.md#showing-your-tone, tone-marks.md#showing-your-tone
  accept: yel ? zazozon vowurol.
  teach: yel ? zazozon vowurol. ; ! zazozon % dodozel vayebel.
-->

The tone mark `?` shows the raised voice of a question in writing. You never need it, because the act word `yel` or `yem` already makes the sentence a question. When you do write it, where it goes depends on the kind of question:

| Question | Where `?` goes |
|----------|----------------|
| Yes/no | free-standing, right after the `/y/` words, so it applies to the whole rest of the sentence |
| Fill-ask | on the front of each fill-ask word (the join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} blank), so the raised voice falls on what you want filled |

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

In English the `?` ends the sentence. Here it comes before the words it applies to, and the sentence still ends in a period. Take the `?` out of either example and you have `yel zazozon vowurol.` or `yel zar vowurol.` from the sections above, and each is still a question.

### Fill-all {#fill-all}
<!-- Agent summary: several roles asked at once = join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in every role to fill, the blanks usually first (`yel zar dar vayebel.`); the answer is a short reply that fills all of them in the question's order, each filler keeping its blank's letter. Several members of one role (*who all?*) = `-x`{data-form=form.pluralMark.plural} after the blank (`yel zarx vowurol.`); the answer lists them with a join. A kind before the blank asks within that kind (`yel zeyel zarx vowurol.` = *Which people walk?*). Only one role unknown → `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only there, and the known thing is an ordinary `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} word. A blank may also stay in its statement place, after a known word (`yel zazozon dar vayebel.` = `yel dar zazozon vayebel.`). -->

To ask *who sees what?*, put join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in every role you want filled. The blanks usually come first, as one blank does. Each of those `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} words is a blank, and the answer is expected to **fill all** of them, in the order the question gave them. It's a short reply, a sentence that only fills blanks, so each filler keeps its blank's letter, as [a reply of more than one noun](#fill-ask) does.

> `yel zar dar vayebel. zazozon dodozel.`
>
> y-question | z-wh | d-wh | v-see . z-Azozon | d-dog
>
> "Who sees what?" "Azozon, a dog."

That question has two blanks in two roles. To ask for several members of one role (*who all?*), put [`-x`{data-form=form.pluralMark.plural}](joins.md#unspecified-member-r-phrase) after the blank, and the answer lists them with a join. Set this next to the plain `yel zar vowurol.` *Who walks?*:

> `yel zarx vowurol. zazozon zalazun zam.`
>
> y-question | z-wh-x | v-walk . [z-Azozon | z-Alazun | z-and.open]
>
> "Who all walks?" "Azozon and Alazun, among others."

To ask only about people, put the kind before the blank: `yel zeyel zarx vowurol.` is *Which people walk?*

If only one role is unknown, put join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only there. Write the known thing as an ordinary word (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}). In the next question the dog is known and the one who sees it isn't, so there is one blank, and a one-noun answer is a citation again.

> `yel zar dodozel vayebel.`
>
> y-question | z-wh | d-dog | v-see
>
> "Who sees a dog?"

> `azozon.`
>
> "Azozon."

A blank can also stay where its word sits in a statement, after a known word: `yel zazozon dar vayebel.` asks *What does Azozon see?*, as `yel dar zazozon vayebel.` does. The two orders ask the same question, so keep the statement order whenever it comes to you more easily.

### Polar particle (*yes* / *no* / *sure*) {#polar-particle}
<a id="answers"></a>
<!-- Agent summary: polar particle = `y`{data-form=form.roleLetter.act} + two vowels + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (firm) or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (softer). Stands alone as a whole turn, or opens a turn before a sentence body (then no `yal` as well: `yaol zazozon vowurol`). `yaol` / `yaom` = the claim matches, or *got it*; `yuol` / `yuom` = the claim does not match; `yael` / `yaem` = take up an offered option, *sure*. At most two polar words, side by side, none before an act word: the same word twice insists (`yuol yuol` *No, no!*); in two different words the first is the answer and the second qualifies it (`yaol yuol` *Yes, but partly no*). `yaol` as its own turn after your own statement backs it up (`zazozon vowurol. yaol.`). Check-back: `yel yaol` after a statement = *…, right?*; soft `yem yaol` = *…, isn't it?* `yul` forbids (*don't*); *not X* inside the clause is the join `zul` / `vul`; neither is a polar word. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #polar-particle | rows facf98068e17 | prose cc3172b6fd29 | confirmed by agent 2026-12-22, prose unchanged
rows: 7 (src/grammar/questions/polar.ts)
form fuller / starter | set parser.POLAR_CONSTRUCTIONS
row sentence.leftEdge.Polar | placement | allowed
  template: [sentence] calls:(y -n)* polar:{parser.POLAR_CONSTRUCTIONS}{1,2} body:…*
  at: turn
  reads: link | key edge:polar
  prefer: slot polar
  also cites: questions.md#polar-particle, questions.md#polar-particle, questions.md#polar-particle, polar-inventory.md#polar-pairs, questions.md#polar-particle, polar-inventory.md#the-six-polar-words, polar-inventory.md#confirming-a-negative, polar-inventory.md#the-six-polar-words, polar-inventory.md#confirming-a-negative
  accept: zazozon vowurol. yaol.
  teach: zazozon vowurol. yaol. ; yel zazozon vowurol. yaol zazozon vowurol. ; yel zazozon vowurol. yaol zazozon vowurol. ; yel zazozon vowurol. yaol yuol. ; yom vowurol zawan. yuel yuel. ; yel zazozon veruvol vul. yaol veruvol vul.
row reading.checkBack | placement | allowed
  template: [sentence] calls:(y -n)* act:act{1,2} polar:{parser.POLAR_CONSTRUCTIONS}{1,2} body:…{0,0}
  at: turn
  reads: frame:force | key edge:force
  also cites: questions.md#polar-particle, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs, questions.md#polar-particle, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs, polar-inventory.md#check-backs
  accept: zazozon vowurol. yel yaol.
  teach: zazozon vowurol. yel yaol. ; zazozon vowurol. yal yaol. ; yom vowurol zayan. yol yael. ; yom vowurol zayan. yul yuel. ; zazozon vowurol. yel yaol yuol. ; zazozon vowurol. yel yuol. ; zazozon vowurol. yel yaor. ; yom vowurol zayan. yel yael. ; yom vowurol zawan. yel yuel. ; yel zalazun vezuvel. yel yoem. ; yom vowurol zayan. yem yael. ; yol yem vowurol zawan. yel yael.
row polar.doubled | word | allowed
  slot: {parser.POLAR_CONSTRUCTIONS}
  also cites: polar-inventory.md#polar-pairs, questions.md#polar-particle
  accept: yel zazozon vowurol. yuol yuol.
  teach: yel zazozon vowurol. yuol yuol. ; yom vowurol zawan. yuel yuel.
row polar.pair | word | allowed
  slot: {parser.POLAR_CONSTRUCTIONS}
  also cites: polar-inventory.md#polar-pairs, polar-inventory.md#polar-pairs, polar-inventory.md#check-backs, questions.md#polar-particle, polar-inventory.md#check-backs
  accept: yel zazozon vowurol. yaol yuol.
  teach: yel zazozon vowurol. yaol yuol. ; yel zawan venumul huvum. yuol yual. ; yel zazozon vowurol. yaol yuom. ; zazozon vowurol. yel yaol yuol.
row token.polar | word | allowed
  slot: {parser.POLAR_CONSTRUCTIONS}
  reads: link | key edge:polar
  solve: fn talkRules | [positive] holds(T) :- on(Id). [negative] holds(neg(T)) :- on(Id).
  solve: takes edge:polar | no rule of its own
  also cites: questions.md#polar-particle, questions.md#polar-particle, questions.md#polar-particle, polar-inventory.md#the-six-polar-words, polar-inventory.md#the-six-polar-words, polar-inventory.md#the-six-polar-words, polar-inventory.md#the-six-polar-words, polar-inventory.md#confirming-a-negative, polar-inventory.md#confirming-a-negative, polar-inventory.md#the-six-polar-words, polar-inventory.md#confirming-a-negative
  accept: zazozon vowurol. yaol.
  teach: zazozon vowurol. yaol. ; zazozon vowurol. yaom. ; yel zazozon vowurol. yuom. ; yel zalazun vezuvel. yuol. ; yel zalazun vezuvel. yuor. ; yel zazozon veruvol vul. yaol. ; yel zazozon veruvol vul. yuol.
  reject: yel zazozon vowurol. yaal.
row polar.starter | word | allowed
  slot: root starter {parser.POLAR_CONSTRUCTIONS}
  also cites: questions.md#polar-particle, polar-inventory.md#the-six-polar-words, questions.md#polar-particle, firm-soft.md#firm-or-soft-act, polar-inventory.md#the-six-polar-words, firm-soft.md#firm-or-soft-act
  accept: zazozon vowurol. yaol.
  teach: zazozon vowurol. yaol. ; yol vowurol zawan. yuol. ; yom vowurol zayan. yael. ; yem zayan vowurol. yaem.
row polarOrder | predicate | closed | rejects polarOrder
  slot: {parser.POLAR_CONSTRUCTIONS}
  predicate: enforceForcePair (kept as code)
  decision: D-31
  advice: An answer and a question are two turns: end the answer with a period (`yaol. yel zazozon vowurol.`).
  also cites: questions.md#polar-particle, questions.md#polar-particle, polar-inventory.md#answer-command, polar-inventory.md#answer-command, polar-inventory.md#polar-pairs, questions.md#polar-particle, questions.md#polar-particle, polar-inventory.md#the-six-polar-words, polar-inventory.md#the-six-polar-words, polar-inventory.md#the-six-polar-words, polar-inventory.md#the-six-polar-words
  accept: zahelan veruvol. yaol. yel zazozon vowurol.
  teach: yel zazozon vowurol. yaol yuol.
  reject: yael yal.
-->

After a *yes* / *no* question, you often answer with a short word that means *yes*, *no*, or *I’ll take that*. That answer is a **polar particle**. Write `y`{data-form=form.roleLetter.act}, then two vowels, then `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (firm) or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (softer). It can stand alone as a whole turn, or it can sit at the start of a turn before a sentence body.

<!-- table-source: closed@questions.md#polar-particle column=Ageben complete -->
<!-- cheat-sheet: talking -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`yaol`** / soft **`yaom`** | the claim matches, or *got it* | *yes* / *true* · *I think so* / *yeah* | `a`{data-form=form.forceVowel.and} add + `o`{data-form=form.forceVowel.rankMore} the claim or order (the claim lines up) |
| **`yuol`** / soft **`yuom`** | the claim does not match | *no* / *false* · *I don’t think so* / *nah* | `u`{data-form=form.forceVowel.not} not + `o`{data-form=form.forceVowel.rankMore} the claim or order (the claim does not line up) |
| **`yael`** / soft **`yaem`** | take up an offered option | *sure* / *I’ll take that* · *okay* / *sure, I guess* | `a`{data-form=form.forceVowel.and} add + `e`{data-form=form.forceVowel.orExactlyOne} this option |

The two vowels are the part to learn, and the Cue column explains them one at a time. `yaol` and `yuol` are a pair: both say whether the claim matches, and the first vowel says which way. `yael` does a different job, taking up an option someone offered, as English *sure* does. Here are all six, each firm word followed by its soft form, and each after the question or offer it answers:

> `yel zazozon vowurol. yaol.`
>
> y-question | z-Azozon | v-walk . y-yes
>
> "Does Azozon walk?" "Yes." (also *true*)

> `yel zazozon vowurol. yaom.`
>
> y-question | z-Azozon | v-walk . y-yes-soft
>
> "Does Azozon walk?" "I think so." (also *yeah*)

> `yel zazozon vowurol. yuol.`
>
> y-question | z-Azozon | v-walk . y-no
>
> "Does Azozon walk?" "No." (also *false*)

> `yel zazozon vowurol. yuom.`
>
> y-question | z-Azozon | v-walk . y-no-soft
>
> "Does Azozon walk?" "I don’t think so." (also *nah*)

> `yem zayan vowurol. yael.`
>
> y-soft-question | z-interlocutors | v-walk . y-sure
>
> "Shall we walk?" "Sure." (also *I’ll take that*)

> `yem zayan vowurol. yaem.`
>
> y-soft-question | z-interlocutors | v-walk . y-sure-soft
>
> "Shall we walk?" "Okay." (also *sure, I guess*)

When a sentence body follows *yes*, write `yaol` then the body. You don't also write the statement word `yal`.

> `yel zazozon vowurol. yaol zazozon vowurol.`
>
> y-question | z-Azozon | v-walk . y-yes | z-Azozon | v-walk
>
> "Does Azozon walk?" "Yes, Azozon walks."

A turn can have two polar words, side by side, and no more. Say the same word twice to insist, as English says *no, no*:

> `yel zazozon vowurol. yuol yuol.`
>
> y-question | z-Azozon | v-walk . y-no | y-no
>
> "Does Azozon walk?" "No, no!"

Two different polar words give one answer with a catch. The first word is your answer, and the second qualifies it:

> `yel zazozon vowurol. yaol yuol.`
>
> y-question | z-Azozon | v-walk . y-yes | y-no
>
> "Does Azozon walk?" "Yes, but partly no."

Nothing goes between the two words. Don't put a polar word before an act word either: an answer followed by a question is two turns.

A polar word can also follow your own statement, and what it does there depends on whether `yel` stands in front of it. To back up the statement with *yes*, give `yaol` a turn of its own: finish the statement with a period, then write `yaol` with a period of its own.

> `zazozon vowurol. yaol.`
>
> z-Azozon | v-walk . y-yes
>
> "Azozon walks. Yes."

To ask the listener to confirm instead (*…, right?*), put the question word `yel` before it: `yel yaol`. A short question like this after a statement is a **check-back**. Soft `yem yaol` is *…, isn't it?*

> `zazozon vowurol. yel yaol.`
>
> z-Azozon | v-walk . y-question | y-yes
>
> "Azozon walks, right?"

**Compare with:** English *no* and *not* cover three jobs, and only one of them is a polar word. `yuol` answers whether a claim is true. A command *Don’t walk* uses the prohibition word `yul`. Inside the clause, *not X* is the join `zul` / `vul`.

### Embedded *whether* {#embedded-whether}
<!-- Agent summary: *whether* inside a statement = the stand-in `derl` as the object, with the inner question right after it (`zazozon vayebel derl zalazun vowurol.`). The whole sentence is a statement: no `yel` at its start. The direct question puts `yel` at the start of the turn (`yel zalazun vowurol.`). -->

English *whether* reports a yes/no question inside a statement (*Azozon sees whether Alazun walks*). Write the stand-in [`derl`](dependents.md#dependent-clauses) as the object, with the inner question right after it. The whole sentence is still a statement, so don't write `yel` at its start.

> `zazozon vayebel derl zalazun vowurol.`
>
> z-Azozon | v-see | d-whether-clause | z-Alazun | v-walk
>
> "Azozon sees whether Alazun walks."

**Compare with:** asked directly, the inner question is `yel zalazun vowurol.` *Does Alazun walk?*, with `yel` at the start of the turn. After `derl`, the same two words follow with no `yel`.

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
| *I* | `uwen` |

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

**1.** `zahelan dogobal vayebel. yem.`

::: details Show answer
z-Ahelan | d-coat | v-see . y-soft-question

*Ahelan sees the coat.* *Hm?* (a gentle question about what was just said)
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

**5.** `yem zuwen vumewel dogobal. yaem.`

::: details Show answer
y-soft-question | z-speaker | v-find | d-coat . y-sure-soft

*Shall I find the coat?* *Okay.* (also *sure, I guess*)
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

**2.** *Does Alazun misstate things? No.* `yel zalazun venumul. yuol.` or `yel zalazun venumul. yaol.`

::: details Show answer
`yel zalazun venumul. yuol.`

y-question | z-Alazun | v-misstate . y-no

**`yuol`** says the claim does not match; **`yaol`** says it does.
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon finds the coat, right?* <!-- lint: error -->`yol zazozon vumewel dogobal. yael.`

::: details Show answer
`zazozon dogobal vumewel. yel yaol.`

z-Azozon | d-coat | v-find . y-question | y-yes

The statement stays a statement; the check-back **`yel yaol`** is its own short question after it.
:::
## See also

- [Speech moves](speech-moves.md#turn-y): turn; speech act; [continue](speech-moves.md#continue-x)
- [Dependent clauses](dependents.md#dependent-clauses): *that* / *whether* after `darl` / `derl`
- [Joins](joins.md): join fences; statement readings of `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} / single-item / standalone
- [Pronouns](pronouns.md): content resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (fill-ask is join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume})
- Fill-ask roles: [Who, which, and any](/fill-ask-roles)
