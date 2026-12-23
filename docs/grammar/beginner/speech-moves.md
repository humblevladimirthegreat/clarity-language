---
band: beginner
checkpoint:
  path: 5
  status: exists
  setting: a theater foyer
  introduces: >-
    Turn start; call a person; conventional interjection; statement / question / command / prohibition; omit
    recoverable **`yal`**; `/x/` continue vs `/y/` turn; `/x/` linker may start the next written sentence after `.`
  notes: >-
    Top up the existing checkpoint with a `/x/` continue item: it moved here from `dependents.md`, and `xahom`'s core
    cell now names this checkpoint, so list it under **New words**. Recycle clause bodies and house names; no hooks,
    polar particle, soft forms, or numbers
movedFrom:
  - from: /speech-moves.html#beginner
  - from: /dependents.html#continue-x
    to: continue-x
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #turn-y: 2 rejections, 10 grammar row cites (src/grammar/)
- #vocative: 5 construction homes, 1 rejection, 2 interpreter classes, 1 frame key, 18 pair-table rules, 7 discourse slot cells, 32 grammar row cites (src/grammar/)
- #interjections-reactions: 4 construction homes, 1 interpreter class, 1 frame key, 13 grammar row cites (src/grammar/)
- #speech-act-statement-question-command: 8 construction homes, 1 rejection, 4 closed words, 1 interpreter class, 1 frame key, 8 pair-table rules, 17 grammar row cites (src/grammar/)
- #turn-edge: 5 grammar row cites (src/grammar/)
- #act-word-order: 12 grammar row cites (src/grammar/)
- #continue-x: 2 construction homes, 10 grammar row cites (src/grammar/)
- #beginner-english-to-ageben: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- speech-moves.md
-->

# Speech moves {#speech-moves}

To start a new speech move (one statement, question, command, or other act), use a `/y/` word: with one you call someone, react, or say whether you are stating, asking, commanding, or forbidding. To keep going with the move you started, use `/x/`.

### Turn (`/y/`): start a new speech move {#turn-y}
<!-- Agent summary: turn = one speech move (statement, question, command, other act; also talk only to yourself). A `/y/` word starts a new turn → `/y/` words sit at the turn's start, before the body (subject, object, verb, rest of the clause). A `/y/` word after a finished body never belongs to that body: it starts the next turn. A period closes the body; spoken, a period = a rest, one silent beat. Every sentence ends with a period; only a text of one sentence may leave it off, so the last of two or more sentences takes its period too. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #turn-y | rows 15b446ddf0fa | prose 6842539e398d | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/speech/turns.ts)
row turnMidSentence | predicate | allowed | rejects turnMidSentence
  slot: y
  on failure: at Force|Polar|Vocative|Interjection after !Force|Polar|Vocative|Interjection
  also cites: speech-moves.md#turn-y, speech-moves.md#turn-y, speech-moves.md#turn-y, speech-moves.md#turn-y, speech-moves.md#turn-edge, speech-moves.md#continue-x, speech-moves.md#continue-x, clause-sequence.md#clause-sequence, clause-sequence.md#clause-sequence, dependents.md#dependent-clauses, speech-moves.md#vocative, speech-moves.md#vocative, more-turn-words.md#doubled-act, more-turn-words.md#doubled-act, dependents.md#dependent-clauses, speech-moves.md#turn-edge, speech-moves.md#continue-x
  accept: yel zodozel vowurol.
  teach: zodozel vowurol. yel zogozel veruvol. ; yol vehohel xan vowurol.
  reject: zodozel yel vowurol.
row finalPeriod | predicate | allowed | rejects finalPeriod
  predicate: enforceResult (kept as code)
  also cites: speech-moves.md#turn-y, speech-moves.md#turn-y, questions.md#question, questions.md#question
  accept: zodozel vowurol.
  teach: zodozel vowurol. ; yel zazozon vowurol.
  reject: zazozon vowurol. yel zazozon vowurol
-->

A **turn** is one speech move: a statement, question, command, or other act, including talking only to yourself. A `/y/` word starts a new turn, so the `/y/` words go at the start of the turn, before its **body** (the subject, object, verb, and the rest of the clause). A period closes the body. Spoken, a period is a **rest**: one silent beat.

> `zodozel vowurol.`
>
> z-dog | v-walk
>
> "A dog walks."

Both words here are the body, so a `/y/` word for this turn goes in front of `zodozel`. One after `vowurol` would come after a finished body, so it would never belong to that body: it would start the next turn.

Every sentence ends with a period. Only a text of a single sentence may leave it off, so when two or more sentences follow each other, the last one takes its period too.

### Call someone (`/y/` + name) {#vocative}
<!-- Agent summary: call = `/y/` + a name in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; the whole turn, or before a clause. A `/y/` word in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is always a call: `yalazun.` = Alazun! Same name under `/z/` = subject, no call: `zalazun vowurol.` = Alazun walks. Greeting = the speaker's own name as a citation, no role letter (`SELFn.`). A `/ɡ/` word right after the call describes the person called: full name `yalon golowon.`, `yalazun guzemel.` = sleepy Alazun! Call by kind (Waiter!, Doctor!): the kind as a title, still `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: `yagayun`. A call only says who is addressed, never changes the claim → it changes nothing a stance word says. Like every `/y/` word, the call goes before the clause, so before a stance word too. *you*: `zawan` = the one called, until the next call or a goodbye (`yalazun. zawan vowurol.`); turn with no call → whoever was last called; no call at all and two people talking → the other one. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #vocative | rows d9d5dd857b8b | prose 8602c0e576c9 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/clause/modifiers.ts)
row sentence.turnWord.glAdj | placement | allowed
  template: [sentence] adjectives:g+ call:y
  at: turn
  reads: frame:call | key edge:vocative
  also cites: left-bound-adjectives.md#left-bound-adjectives, left-bound-adjectives.md#left-bound-adjectives
  accept: glonumul yalazun.
  teach: glonumul yalazun.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #vocative | rows c0cd43753997 | prose 8602c0e576c9 | confirmed by agent 2026-12-22, prose unchanged
rows: 6 (src/grammar/speech/turns.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
form awan = you (the listener) | job listener | set closed.pronoun
row sentence.leftEdge.turnWord | placement | allowed
  template: [sentence] turnWord:y
  at: turn
  reads: frame:call | key edge:vocative
  prefer: slot opening
  also cites: speech-moves.md#vocative, speech-moves.md#vocative
  accept: yalazun.
  teach: yalazun.
row sentence.turnWord.Vocative | placement | allowed
  template: [sentence] call:(y -n)
  at: turn
  reads: frame:call | key edge:vocative
  also cites: speech-moves.md#vocative, speech-moves.md#vocative, speech-moves.md#vocative, speech-moves.md#vocative
  accept: yalazun.
  teach: yalazun. ; yalon golowon. ; yagayun.
row token.yVocative | word | allowed
  slot: y -n
  reads: frame:call | key edge:vocative
  also cites: speech-moves.md#vocative, speech-moves.md#vocative
  accept: yalazun.
  teach: yalazun.
row sentence.turnWord.gPackage | placement | allowed
  template: [sentence] turnWord:y adjectives:g+
  at: turn
  reads: frame:call | key edge:vocative
  prefer: slot afterHost
  also cites: speech-moves.md#vocative, speech-moves.md#vocative
  accept: yalon golowon.
  teach: yalon golowon. ; yalazun guzemel.
row turnSeriesCall | word | closed | rejects turnSeriesCall
  slot: y {parser.JOIN_SERIES} -n
  decision: design-decisions.md#closed-root-endings
  advice: On `/y/`, `-n` calls someone: give the act word `-l`, `-m` or `-r`.
  also cites: speech-moves.md#vocative, firm-soft.md#firm-or-soft-act, firm-soft.md#firm-or-soft-act
  accept: yalazun.
  teach: yalazun.
  reject: yan.
row link.listener | predicate | allowed
  slot: root listener {closed.pronoun}
  reads: link | key slot:listener
  predicate: buildHeadTerm (kept as code)
  also cites: speech-moves.md#vocative, word-reach.md#past-the-period, word-reach.md#past-the-period, speech-moves.md#vocative, sentence-linkers.md#past-a-period, word-reach.md#past-the-period, sentence-linkers.md#past-a-period
  accept: yalazun. zawan vowurol.
  teach: yalazun. zawan vowurol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #vocative | rows 994076e25566 | prose 8602c0e576c9 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/speech/frames.ts)
family call | seat edge | order commutes | forms edge:vocative/clause
  in a short reply: dropped
  boundary: outerFrames
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole sentence](clause.md#which-covers-which) · Order: [either order says the same](clause.md#which-covers-which) · [Yours in any view](clause.md#which-covers-which) · Carry: [each speaker's own](clause.md#which-covers-which) · Doubling: [with another of its kind, either order says the same](clause.md#which-covers-which)*
<!-- /trait-badge -->

To call someone, put `/y/` before their name, which ends in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. The call can be the whole turn or come before a clause. A `/y/` word that ends in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is always a call.

> `yalazun.`
>
> y-Alazun
>
> "Alazun!" (calling Alazun)

Change the first letter and it's no longer a call. With `/z/` on the same name, you aren't talking to Alazun: Alazun is the subject, the one who acts.

> `zalazun vowurol.`
>
> z-Alazun | v-walk
>
> "Alazun walks."

A [greeting](word-endings.md#greeting) is different again. There you say your own name as a citation, with no role letter (`SELFn.`).

A `/ɡ/` word right after the call describes the person you call, as it would after any noun. That's how you call someone by their full name: the family name follows the call as a `/ɡ/` word.

> `yalon golowon.`
>
> [y-Alon | g-Olowon]
>
> "Alon Olowon!" (calling Alon Olowon)

In the same way, `yalazun guzemel.` is *sleepy Alazun!*.

To call someone by what they are (*Waiter!*, *Doctor!*), use the kind as a title: it still ends in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, so `yagayun` calls the guard.

A call only says who you're talking to, and it doesn't change what the sentence claims. So when the clause has a stance word (the `/th/` word that says how you stand toward the claim), the call changes nothing the stance word says. Like every `/y/` word, the call goes before the clause, so it comes before the stance word too.

A call also settles who *you* is. After a call, `zawan` (*you*) is the one you called, until you call someone else or someone says goodbye.

> `yalazun. zawan vowurol.`
>
> y-Alazun . z-listener | v-walk
>
> "Alazun! You walk."

The second sentence has no call of its own, and its `zawan` is still Alazun: in a turn with no call, *you* is whoever you last called. If you have called no one and only two people are talking, it's the other one.

### Interjections: reactions
<!-- Agent summary: interjection = a short reaction or exclamation standing on its own: the reaction under `/y/` with an ordinary ending, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} everyday sense, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract sense: `yemel.` = What a surprise!, `yemem.` = Amazing!. The ending tells a reaction from a call: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} calls (`yalazun`, `yagayun`), `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} react: `yagayul` = Guard! shouted as an alarm, `yagayun` calls the guard over. A `/ɡ/` word right after a reaction describes it: `yemel gelazem.` = What a big surprise!, still one reaction. To react and then say something is big: period after the reaction, then a new sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #interjections-reactions | rows f0736aa9888d | prose 38f0762753b4 | confirmed by agent 2026-12-22, prose unchanged
rows: 4 (src/grammar/speech/turns.ts)
row sentence.leftEdge.reaction | placement | allowed
  template: [sentence] reaction:y
  at: turn
  reads: frame:attitude | key edge:interjection
  prefer: slot opening
  also cites: speech-moves.md#interjections-reactions, speech-moves.md#interjections-reactions
  accept: yemel.
  teach: yemel. ; yemel gelazem.
row sentence.reaction.Interjection | placement | allowed
  template: [sentence] reaction:(y -l|m)
  at: turn
  reads: frame:attitude | key edge:interjection
  also cites: speech-moves.md#interjections-reactions, speech-moves.md#interjections-reactions
  accept: yemel.
  teach: yemel. ; yemem. ; yagayul.
row sentence.reaction.gPackage | placement | allowed
  template: [sentence] reaction:y adjectives:g+
  at: turn
  reads: frame:attitude | key edge:interjection
  prefer: slot afterHost
  also cites: speech-moves.md#interjections-reactions, speech-moves.md#interjections-reactions
  accept: yemel gelazem.
  teach: yemel gelazem.
row token.yInterjection | word | allowed
  slot: y -l|m
  reads: frame:attitude | key edge:interjection
  also cites: speech-moves.md#interjections-reactions, speech-moves.md#interjections-reactions
  accept: yagayul.
  teach: yagayul.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Order: [the earlier covers the later](clause.md#which-covers-which) · [Your own comment, outside what a question asks](clause.md#which-covers-which) · [Yours in any view](clause.md#which-covers-which) · Doubling: [with another of its kind, either order says the same](clause.md#which-covers-which)*
<!-- /trait-badge -->

An **interjection** is a short reaction or exclamation that stands on its own. Write the reaction as a `/y/` word with an ordinary ending: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for the everyday sense, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the abstract sense, as on any [first mention](word-endings.md). Here is one root with each ending:

> `yemel.`
>
> y-surprise
>
> "What a surprise!"

> `yemem.`
>
> y-amazement
>
> "Amazing!"

A call is a `/y/` word too, so listen for the ending to tell the two apart. With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} you call someone (`yalazun`, `yagayun`), and with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you give the reaction itself. So `yagayul` is *Guard!* shouted as an alarm, and `yagayun` calls the guard over.

A `/ɡ/` word right after a reaction describes it, as one after a call describes the person called.

> `yemel gelazem.`
>
> [y-surprise | g-big]
>
> "What a big surprise!"

That's still one reaction, and it doesn't say that anything is big. To react and then say that something is big, end the reaction with a period and start a new sentence.

### Speech act: statement, question, command
<a id="speech-act-beginner"></a>
<!-- Agent summary: speech act = the one thing a turn does: state, ask, command, forbid. Act word = `y`{data-form=form.roleLetter.act} + a vowel + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, immediately before the body: `yal` statement, `yel` question (yes/no and fill-in ask), `yol` command / instruction, `yul` prohibition (don't…): `yol vowurol.` = Walk!, `yul vowurol.` = Don't walk, `yel zodozel vowurol.` = Does a dog walk? A period already marks a statement → `yal` is usually left out: `yal zodozel vowurol.` = `zodozel vowurol.`. A call can come first in the same turn: `yalazun yol vowurol.` = Alazun, walk! -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #speech-act-statement-question-command | rows 8ee0488b65d1 | prose 9b029b383f23 | confirmed by agent 2026-12-22, prose unchanged
rows: 7 (src/grammar/speech/turns.ts)
form and / orExactlyOne / rankMore / not | set parser.FORCE_CONSTRUCTIONS
row sentence.leftEdge.Force | placement | allowed
  template: [sentence] calls:(y -n)* act:act body:…*
  at: turn
  reads: frame:force | key edge:force
  prefer: slot actWords | realizer actOrder
  also cites: speech-moves.md#speech-act-statement-question-command, firm-soft.md#firm-or-soft-act, speech-moves.md#speech-act-statement-question-command, speech-moves.md#speech-act-statement-question-command, speech-moves.md#turn-edge, speech-moves.md#act-word-order, speech-moves.md#act-word-order, speech-moves.md#act-word-order, speech-moves.md#act-word-order, firm-soft.md#firm-or-soft-act, firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now, questions.md#question, firm-soft.md#act-for-now, questions.md#question, speech-moves.md#act-word-order, speech-moves.md#turn-edge
  accept: yol vowurol.
  teach: yol vowurol. ; yalazun yol vowurol. ; yam zazozon vowurol. ; yur vowurol. ; yalazun yemel yol vowurol. ; yel zazozon vabuvul dubogal. ; yol vabuvul dubogal. ; yul dubogal vabuvul. ; yel dubogal vabuvul. ; yel zazozon vayebel dogozel.
  reject: yol yalazun vowurol.
row actNoBody | predicate | open | rejects actNoBody
  predicate: enforceResult (kept as code)
  note: No page says what a statement, command or prohibition word does with no body, alone or before a second act word: nothing is stated, ordered or forbidden. Only a question word with no body has a reading (`yel.`, *Huh?*; `yel yel.`, *What?!*).
  advice: Give the act its body (`yol vowurol.`, `yul vowurol.`), or answer with a polar word (`yaol.`, `yuol.`).
  accept: yol vowurol.
  reject: yal.
row token.force | word | allowed
  slot: act
  reads: frame:force | key edge:force
  also cites: speech-moves.md#speech-act-statement-question-command, speech-moves.md#speech-act-statement-question-command
  accept: yol vowurol.
  teach: yol vowurol.
row force.and | word | allowed
  slot: root and {parser.FORCE_CONSTRUCTIONS}
  reads: frame:force | key edge:force
  prefer: implied when absent: statementAct
  solve: takes edge:force | no rule of its own
  also cites: firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now, speech-moves.md#speech-act-statement-question-command, firm-soft.md#firm-or-soft-act, firm-soft.md#firm-or-soft-act, firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now, firm-soft.md#act-for-now, singability.md#voice-and-certainty, singability.md#audible-start, singability.md#voice-and-certainty, singability.md#audible-start
  accept: yal zodozel vowurol.
  teach: yal zodozel vowurol. ; yam zazozon vowurol. ; yar zazozon vowurol. ; yam zazozon thomam vowurol. ; zazozon vowurol. yal zalazun veruvol.
row force.orExactlyOne | word | allowed
  slot: root orExactlyOne {parser.FORCE_CONSTRUCTIONS}
  reads: frame:force | key edge:force
  also cites: firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now, firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now, firm-soft.md#act-for-now
  accept: yel zodozel vowurol.
  teach: yel zodozel vowurol. ; yer zazozon vowurol. ; yem zalazun vowurol.
row force.rankMore | word | allowed
  slot: root rankMore {parser.FORCE_CONSTRUCTIONS}
  reads: frame:force | key edge:force
  also cites: firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now, firm-soft.md#firm-or-soft-act, firm-soft.md#firm-or-soft-act, firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now, firm-soft.md#act-for-now, firm-soft.md#act-for-now
  accept: yol vowurol.
  teach: yol vowurol. ; yom vowurol. ; yor vowurol. ; yom vowurol zayan.
row force.not | word | allowed
  slot: root not {parser.FORCE_CONSTRUCTIONS}
  reads: frame:force | key edge:force
  also cites: firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now, firm-soft.md#firm-or-soft-act, firm-soft.md#firm-or-soft-act, firm-soft.md#act-for-now, firm-soft.md#act-for-now, firm-soft.md#act-for-now
  accept: yul vowurol.
  teach: yul vowurol. ; yum vowurol. ; yur vowurol. ; yum zayan vezuvel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #speech-act-statement-question-command | rows 0657acd70376 | prose 9b029b383f23 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/speech/frames.ts)
family force | seat edge | order text | forms edge:force/clause, ask:yesNo/clause, ask:fillAsk/clause, ask:rhetorical/clause, reading:bareQuestion/clause, reading:greeting/clause, lexReading:greeting/clause
  in a short reply: dropped
  boundary: outerFrames
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole sentence](clause.md#which-covers-which) · Order: [the earlier covers the later](clause.md#which-covers-which) · [Makes the sentence a statement, a question or another act](clause.md#which-covers-which) · [Yours in any view](clause.md#which-covers-which) · Carry: [either speaker can take it up](clause.md#which-covers-which) · Doubling: stronger*
<!-- /trait-badge -->

Each turn does one thing: it states, asks, commands, or forbids. That is its **speech act**. An **act word** names it, so the listener hears which act you mean. Every act word is `y`{data-form=form.roleLetter.act}, a vowel, and `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, and you put it immediately before the body:

> `yol vowurol.`
>
> y-command | v-walk
>
> "Walk!"

The vowel tells you which act it is:

<!-- table-source: closed@speech-moves.md#speech-act-statement-question-command column=Ageben complete -->
<!-- cheat-sheet: talking -->
| Ageben | Use | Cue |
|--------|-----|-----|
| `yal` | statement (often omitted) | `a`{data-form=parser.JOIN_SERIES.and} ≈ add (hold the claim) |
| **`yel`** | question: yes/no and fill-in ask | `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice (collapse to an answer) |
| **`yol`** | command / instruction | `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank (this is what to do) |
| **`yul`** | prohibition: *don’t…* | `u`{data-form=parser.JOIN_SERIES.not} ≈ not (take the act away) |

Change the `o`{data-form=parser.JOIN_SERIES.rank/more} to `u`{data-form=parser.JOIN_SERIES.not}, and you forbid the same action:

> `yul vowurol.`
>
> y-prohibition | v-walk
>
> "Don't walk."

With `yel` you ask. This is a yes/no question:

> `yel zodozel vowurol.`
>
> y-question | z-dog | v-walk
>
> "Does a dog walk?"

The statement word is `yal`, but a period already marks a statement, so you usually leave `yal` out. `yal zodozel vowurol.` and `zodozel vowurol.` both say *A dog walks.*

A call can come first in the same turn, before the act word:

> `yalazun yol vowurol.`
>
> y-Alazun | y-command | v-walk
>
> "Alazun, walk!"

#### The opening of a turn {#turn-edge}
<!-- Agent summary: one template for a turn's opening, slot by slot: calls and reactions (any number) → the act word (left out for a plain statement) → the body: `yalazun yemel yol vowurol.`. A `/y/` word after the body starts the next turn (#turn-y). Later pages add their own slot to this template. -->

Each turn opens in the same order. Each `/y/` word you know so far has its own slot, a fixed place in that order, and the body comes last:

| Slot | What goes there | Example |
|------|-----------------|---------|
| 1 | calls and reactions, as many as you need | `yalazun`, `yemel` |
| 2 | the act word, left out for a plain statement | `yol` |
| 3 | the body | `vowurol` |

> `yalazun yemel yol vowurol.`
>
> y-Alazun | y-surprise | y-command | v-walk
>
> "Alazun! What a surprise! Walk!"

A `/y/` word after the body isn't part of this opening: it [starts the next turn](#turn-y).

### Word order for each act {#act-word-order}
<!-- Agent summary: the role letters already say who did what → the body can come in any order with the same meaning; still use each act's default order (the act word is one short syllable; if the listener misses it, the order still shows the act). Statement: verb late (subject, object, verb) `zazozon dubogal vabuvul.`; question: verb second (one word, the verb, the rest) `yel zazozon vabuvul dubogal.`; command: verb first `yol vabuvul dubogal.`; prohibition: verb late, as in a statement `yul dubogal vabuvul.`. The act word's vowel sets the order, whatever its ending. Only a command starts with its verb; a question or prohibition whose act word gets lost sounds like a statement. `/b/` (who receives) stays right after the verb wherever the verb goes: `yol varal bazozon.`. Question with no subject: another word goes before the verb, so it still does not start with the verb: `yel dubogal vabuvul.`. -->

The first letter of each word already says its role, so the body can come in any order and who did what stays the same. Each act still has a **default order**, and you should use it: the act word is one short syllable, and if a listener misses it, the order still tells them which act you meant. Here is the same action as each act. Watch where the verb `vabuvul` goes:

> `zazozon dubogal vabuvul.`
>
> z-Azozon | d-box | v-punch
>
> "Azozon punches the box."

> `yel zazozon vabuvul dubogal.`
>
> y-question | z-Azozon | v-punch | d-box
>
> "Does Azozon punch the box?"

> `yol vabuvul dubogal.`
>
> y-command | v-punch | d-box
>
> "Punch the box!"

> `yul dubogal vabuvul.`
>
> y-prohibition | d-box | v-punch
>
> "Don't punch the box."

In the default orders, only a command starts with its verb. English puts the verb in the same place in *Punch the box!* and *Don't punch the box*, but in Ageben you say a prohibition with its verb late, as in a statement. A question or prohibition whose act word gets lost sounds like a statement, never like an order to act.

<!-- cheat-sheet: talking -->
| Act | Default order | Cue |
|-----|-------------|-----|
| statement | verb late: subject, object, verb | the claim builds up to the action |
| question | verb second: one word, then the verb, then the rest | the verb steps forward to be checked |
| command | verb first | the action comes first: do it |
| prohibition | verb late, as in a statement | the action is held back |

The act word's vowel (`a`{data-form=parser.JOIN_SERIES.and}, `e`{data-form=parser.JOIN_SERIES.or-exactly-one}, `o`{data-form=parser.JOIN_SERIES.rank/more}, `u`{data-form=parser.JOIN_SERIES.not}) sets the order. An act word with another ending, which you'll meet later, takes the same order as the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} word with its vowel.

The person who receives (`/b/`) stays right after the verb, wherever the verb goes: `yol varal bazozon.` *Pay Azozon!*

In the question above, the one word before the verb is the subject. When a question has no subject, put another word there, so that it still doesn't start with its verb:

> `yel dubogal vabuvul.`
>
> y-question | d-box | v-punch
>
> "Is the box punched?"

### Continue (`/x/`): keep the same speech move {#continue-x}
<!-- Agent summary: an `/x/` word continues the speech move already started instead of starting a new one → the new sentence keeps that move's speech act and takes no act word, not even `yal`. Linker = an `/x/` word that connects one sentence to the next (therefore, however): the first sentence may end with a period, and the linker starts the next written sentence under the same act: `zodozel vowurol. xahom zogozel veruvol.` = A dog walks. Therefore a cat runs. Contrast `/y/`: starts a new speech move with its own act: `zodozel vowurol. yel zogozel veruvol.` = A dog walks. Does a cat run? -->

Often you want to add another sentence to the same statement, question, or command, such as *therefore …* after a claim. An `/x/` word **continues** the speech move you already started instead of starting a new one, so the new sentence keeps that move's speech act and needs no act word of its own, not even `yal`.

A **linker** is an `/x/` word that connects one sentence to the next, like English *therefore* or *however*. The first sentence may end with a period, and the linker then starts the next written sentence, still under the same speech act:

> `zodozel vowurol. xahom zogozel veruvol.`
>
> z-dog | v-walk . x-therefore | z-cat | v-run
>
> "A dog walks. Therefore a cat runs."

Compare a [`/y/`](#turn-y) word in the same place. It starts a new speech move, and that move has its own act:

> `zodozel vowurol. yel zogozel veruvol.`
>
> z-dog | v-walk . y-question | z-cat | v-run
>
> "A dog walks. Does a cat run?"

With `xahom`, the two sentences are one statement. With `yel`, the statement ends at the period and a question starts.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a theater foyer

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *surprise* | `emel` | 😮 |
| *sit* | `vehohel` | 🪑 from *chair* |
| *zebra* | `ezel` | 🦓 |
| *run* | `veruvol` | 🏃 |
| *therefore* | `xahom` | ➡️ from *east* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *pay* | `varal` |
| *haste* | `hadurom` |
| *very* | `welazem` |
| *angry* | `onumul` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Ahelan!* (calling Ahelan)

::: details Show answer
`yahelan.`

y-Ahelan
:::

**2.** *Amazing!*

::: details Show answer
`yemem.`

y-amazement
:::

**3.** *Does Alazun pay Azozon?*

::: details Show answer
`yel zalazun varal bazozon.`

y-question | z-Alazun | v-pay | b-Azozon

**Also correct:** `yel zalazun bazozon varal.`
:::

**4.** *Azozon, sit!*

::: details Show answer
`yazozon yol vehohel.`

y-Azozon | y-command | v-sit
:::

**5.** *Pay hastily!*

::: details Show answer
`yol varal hadurom.`

y-command | v-pay | h-haste

**Also correct:** `yol hadurom varal.`
:::

**6.** *Don’t pay hastily.*

::: details Show answer
`yul hadurom varal.`

y-prohibition | h-haste | v-pay

A prohibition keeps its verb late, as in a statement; only a command starts with its verb.

**Also correct:** `yul varal hadurom.`
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `yazozon.`

::: details Show answer
y-Azozon

*Azozon!* (calling Azozon)
:::

**2.** `yel zahelan vehohel.`

::: details Show answer
y-question | z-Ahelan | v-sit

*Does Ahelan sit?*
:::

**3.** `yol veruvol.`

::: details Show answer
y-command | v-run

*Run!*
:::

**4.** `yemel.`

::: details Show answer
y-surprise

*What a surprise!*
:::

**5.** `yalazun yul veruvol.`

::: details Show answer
y-Alazun | y-prohibition | v-run

*Alazun, don’t run!*
:::

**6.** `zezel welazem gonumul veruvol. xahom zalazun veruvol.`

::: details Show answer
[z-zebra | [w-very | g-angry]] | v-run . x-therefore | z-Alazun | v-run

*A very angry zebra runs. Therefore Alazun runs.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Alazun!* (calling Alazun over) `yalazul.` or `yalazun.`

::: details Show answer
`yalazun.`

y-Alazun

A call ends in **-n**; `yalazul` is a reaction, *Lion!*
:::

**2.** *Don’t sit.* `yol vehohel.` or `yul vehohel.`

::: details Show answer
`yul vehohel.`

y-prohibition | v-sit

**`yul`** forbids the action; **`yol`** would command it: *Sit!*
:::

#### Fix it {#beginner-fix-it}

**1.** *Does Azozon pay?* <!-- lint: error -->`zazozon varal yol.`

::: details Show answer
`yel zazozon varal.`

y-question | z-Azozon | v-pay

In the [opening of a turn](#turn-edge), the act word goes before the body; a `/y/` word after a finished body starts the next turn.
:::

## See also

- [Clause](clause.md)
- [Questions](questions.md)
- [Vowel series in joins](joins.md)
