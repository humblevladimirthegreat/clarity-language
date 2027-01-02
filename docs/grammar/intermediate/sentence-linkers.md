---
band: intermediate
checkpoint:
  path: 52
  status: exists
  setting: a departure board
  introduces: >-
    `/x/` continue endings (linker, topic introduce / return, sequence); what carries past a period; `/x/` linkers
    (`xahom`, `xezem`, …)
  notes: >-
    Top up the existing checkpoint: result and noun time-hinge items moved off with `more-hinges.md`, so it is short
    of English → Ageben and decision items, and **New words** `vozuyul` has no item. Stand-in vowels and pointing back
    are Intermediate on `stand-in-vowels.md`. Recycle Beginner **`darl`/`barl`**
movedFrom:
  - from: /dependents.html#intermediate
  - from: /proper-names.html#continue-x
    to: continue-x
  - from: /sentence-linkers.html#orthography-and-prosody-periods
    to: past-a-period
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (3): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (2): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #continue-x-overview: 1 rejection, 18 grammar row cites (src/grammar/)
- #past-a-period: 1 rejection, 6 discourse slot cells, 41 grammar row cites (src/grammar/)
- #sentence-linkers: 2 rejections, 9 closed words, 1 interpreter class, 3 discourse slot cells, 85 grammar row cites (src/grammar/), 1 truth check reach quote (truth-check/reach.ts)
- #intermediate-pick-one: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- sentence-linkers.md
-->

# Linking sentences {#linking-sentences}

This page shows how one sentence connects to the next. The first section lists what the ending on a continue word does: link two sentences, introduce or return to a topic, or chain clauses. The second says what a period closes, and which speech act the next sentence has. The third teaches the six sentence linkers, words like *therefore* and *however* that connect a finished sentence to the one after it.

### Continue (`/x/`): overview
<a id="continue-x"></a>
<!-- Agent summary: on an `/x/` word, root + ending = what the word does (on a content word the ending says how to take the meaning). One of six linker roots + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (three also firm `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) = sentence linker, glues a finished sentence to the next (`xahom` therefore). Any other content word under `/x/` = topic word: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} introduce a topic (`xodozel. zazozon vowurol.` = Now, about the dog. …), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} returns to one the talk moved away from (`xodozer. zazozon vowurol.` = Back to the dog. …). Clause join + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = sequence (`xan` and then), between two clauses of one sentence; `xan` / `xun` may also start a sentence, linking it to the one before like a linker (`zazozon vehohel. xan zazozor vowurol.`); the `e`{data-form=parser.JOIN_SERIES.orExactlyOne} joins (`xel`, `xem`, `xer`, `xen`) may not (a finished, asserted sentence can't become one of the options: join the clauses in one sentence, `zazozon vowurol xen zazozor veruvol.`). Discourse hook: no first letter → not an `/x/` word, takes hook endings; hook `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} titles a proper-name phrase. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #continue-x-overview | rows 1d8e3d5f7e22 | prose 47891cb09a06 | confirmed by agent 2026-12-24, prose changed
rows: 1 (src/grammar/dependents/linkers.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row choiceJoinOpens | placement | closed | rejects choiceJoinOpens
  slot: x root orExactlyOne {parser.JOIN_SERIES} ; x root andOr {parser.JOIN_SERIES} -n
  at: sentenceStart
  decision: D-90
  advice: Join the clauses in one sentence with `xel`, `xem`, `xen` or `xaen`, the joined clause first when a stand-in comes before: `zahelan veruvol xel zazozon vowurol.`
  also cites: joins.md#clause-joins, list-verbs.md#list-verbs, stand-in-vowels.md#stand-in, scope-islands.md#clause-groups
  exception to: sentence-linkers.md#continue-x-overview
  accept: zazozon vowurol xen zazozor veruvol.
  teach: zazozon vowurol xen zazozor veruvol. ; zazozon vehohel. xan zazozor vowurol.
  reject: zazozon vowurol. xel zalazun veruvol.
-->

In Beginner, an `/x/` word continued the speech move you had already started, and the ending on a content word said how to take the word's meaning. On an `/x/` word the ending also says what the word does, together with the root. An `/x/` word does one of four things:

| Ageben | Use | English |
|--------|-----|---------|
| one of six linkers + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (firm `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} on three) | glue one finished sentence to the next | *but*, *therefore*, … |
| other `/x/` root + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | introduce a topic | *now, about X*; *let’s now talk about X* |
| `/x/` root + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | return to a topic | *back to X* |
| clause join + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | sequence | *and then* `xan`, … ([joins](/joins)) |

The first row is the kind you met in Beginner with `xahom` *therefore*. Six roots make linkers, and the last section of this page teaches them.

Any other content word under `/x/` is a topic word: it names what you're about to talk about. Watch the ending in the next pair. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} the word brings the topic up, and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} it goes back to a topic the talk has moved away from.

> `xodozel. zazozon vowurol.`
>
> x-dog . z-Azozon | v-walk
>
> "Now, about the dog. Azozon walks."

> `xodozer. zazozon vowurol.`
>
> x-←dog . z-Azozon | v-walk
>
> "Back to the dog. Azozon walks."

The last row is the [clause join](/joins#clause-joins) from Beginner, the `x`{data-form=form.roleLetter.joiner} word that goes between two clauses of one sentence. With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} it puts the clauses in sequence, as `xan` *and then* does. `xan` and `xun` can also start a sentence. Then they link it to the sentence before, like a sentence linker:

> `zazozon vehohel. xan zazozor vowurol.`
>
> z-Azozon | v-sit . x-and-then | z-←Azozon | v-walk
>
> "Azozon sits. Then Azozon walks."

The `e`{data-form=parser.JOIN_SERIES.orExactlyOne} joins `xel`, `xem`, `xer` and `xen` can't start a sentence. The sentence before is finished and asserted, so it can't become one of the options. Join the clauses in one sentence with `xel`, `xem` or `xen` instead: `zazozon vowurol xen zazozor veruvol.` *Azozon walks, or else Azozon runs.*

A [discourse hook](/hooks#discourse-hooks), the hook at the front of a sentence that says how the sentence connects to what was said before, isn't an `/x/` word. It has no first letter, and it uses the hook endings. Hook `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} titles a [proper-name phrase](/proper-names#titled-phrases).

### What carries past a period {#past-a-period}
<!-- Agent summary: period `.` closes the sentence body whatever the speech act; spoken = a rest, one silent beat. The act word sets question / command, not the punctuation; `?` and `!` = tone marks, before the words they apply to. After a rest: new `/y/` turn word (yes / no, call, act word) → new act; bare body (or hook + body) → a statement whatever came before, implied `yal` (`yam` only if a written `yam` said so); sentence linker → keeps the prior act (`yel zodozel vowurol. zogozel veruvol.` = question, then statement; `yel zodozel vowurol. xezem zogozel veruvol.` = both asked). No rest (clause join, stand-in) → the same sentence goes on, same act, period after the whole stretch; a stand-in's clause may instead be the next sentence, after a period right after the stand-in, and fills its role (`zual gogozel vezuvel thahum blarl. zogozer guzemel.`; with no hinge, `zazozon vezuyol balazun darl. zodozel veruvol.`). Call, yes / no, interjection closed by a period = a whole move, reaches only its own turn: in `yalazun. zazozon veruvol.` the statement is not said to Alazun because of the call (vs one turn: `yalazun zazozon veruvol.`); `zawan` in the next sentence = the one called, until the next call or a goodbye. Sentence linker, discourse hook, polar word, short reply read the sentence right before them, whoever said it (`zalazun veruvol. xezem zazozon vehohel.`, `zalazun veruvol. yaol.`); a written statement word before a linker changes nothing; *by the way* is itself a linker and reads it too. After a goodbye: no sentence before to read; `yaol` before a goodbye still reads the one before it (`zalazun veruvol. yaol. SELFn.` = agrees and leaves). In a quote: the sentence before = a quoted sentence; the first quoted sentence has none. No sentence right before (start of a conversation, after a goodbye, start of a quote) → nothing to read, so a sentence that opens with a linker, a discourse hook or a polar word there = not a sentence, as a short reply there is not: a conversation can't open with *yes* or *however*. `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on an act word or yes / no = how firmly you stand behind it (closed / soft, open); firm implies `yal`, soft implies `yam`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #past-a-period | rows ebf228a6bb27 | prose 5cc666ac4655 | first stamp by agent 2026-12-17
rows: 1 (src/grammar/dependents/linkers.ts)
row linkerNoSentence | predicate | closed | rejects linkerNoSentence
  predicate: enforceVerbless (kept as code)
  decision: D-81
  advice: Say the sentence it reads first (`zalazun veruvol. yaol.`), or leave the word out.
  also cites: word-reach.md#past-the-period
  accept: zalazun veruvol. yaol.
  reject: yaol.
-->

When you say several sentences in a row, the listener needs to hear where each one ends, and whether the next is still the same statement, question, or command. In writing, a **period** closes the sentence body, whatever the speech act. In speech you leave a **rest** there: one silent beat.

A question and a command end in a period too, because the act word says which act a sentence is and the punctuation doesn't. `?` and `!` are [tone marks](tone-marks.md#showing-your-tone), and they go before the words they apply to.

Whether a rest comes, and which word follows it, tells the listener if the speech act goes on or a new one starts. After a rest, a new `/y/` turn word (*yes*, *no*, a call, or an act word) starts a new act. A bare body, with no `/y/` word and no linker, is a statement, whatever came before it. A sentence linker after a rest keeps the act of the sentence before. Here's a question followed by the same second sentence, first bare and then after the linker `xezem` *however*:

> `yel zodozel vowurol. zogozel veruvol.`
>
> y-question | z-dog | v-walk . z-cat | v-run
>
> "Does the dog walk? The cat runs."

> `yel zodozel vowurol. xezem zogozel veruvol.`
>
> y-question | z-dog | v-walk . x-however | z-cat | v-run
>
> "Does the dog walk? However, does the cat run?"

A clause join is a different case, because there's no period and no rest before it. The sentence is still going, so its act still holds.

A call, a *yes* or *no*, or an interjection that you close with a period is a whole move, and it reaches only its own turn. English suggests more: after *Alazun!* you'd take the next sentence as said to Alazun. That's so when the call opens the same turn, with no period after it. Once a period closes the call, the body after it is its own statement:

> `yalazun zazozon veruvol.`
>
> y-Alazun | z-Azozon | v-run
>
> "Alazun, Azozon runs."

> `yalazun. zazozon veruvol.`
>
> y-Alazun . z-Azozon | v-run
>
> "Alazun! Azozon runs."

In the second, the call doesn't make the statement one that's said to Alazun. The call still settles who *you* is: `zawan` in the next sentence is Alazun, until you call someone else or someone says goodbye ([a call](/speech-moves#vocative)). A *yes* or *no* and an interjection stop at the period in the same way: in `yel zalazun vezuvel. yaol. zazozon veruvol.` (*Is Alazun sleeping? Yes. Azozon runs.*), the *yes* doesn't reach the claim about Azozon.

Four kinds of word read the sentence right before them, whoever said it: each takes that sentence as the one it links to, answers, or adds to. They are a sentence linker (the next section), a [discourse hook](/hooks#discourse-hooks) at the front of a sentence, a [polar word](/questions#polar-particle) such as `yaol` *yes*, and a [short reply](/fill-ask-jobs#short-replies), the answer with no verb that adds its words to the sentence before. So a reply can open with *however* (`xezem`), `yaol` agrees with the other person's claim, and `har` (*sometimes*) answers their question. Here a second speaker replies with *however*, and then with *yes*:

> `zalazun veruvol. xezem zazozon vehohel.`
>
> z-Alazun | v-run . x-however | z-Azozon | v-sit
>
> "Alazun runs." "However, Azozon sits."

> `zalazun veruvol. yaol.`
>
> z-Alazun | v-run . y-yes
>
> "Alazun runs." "Yes."

A written statement word before a linker doesn't change which sentence the linker reads. *By the way* is itself a linker, so it reads the sentence before as the others do.

A [goodbye](/word-endings#greeting) ends the conversation, so the sentence after a goodbye has no sentence before it to read. `yaol` before a goodbye still reads the sentence before it, so the reply in the example below agrees and leaves at once. Inside a [quote](/spans#writing), the sentence before is one of the quoted sentences, and the first sentence in a quote has none. With no sentence right before, as at the start of a conversation, after a goodbye, or at the start of a quote, these words have nothing to read, so a linker, a discourse hook, or a polar word can't open a sentence there, and a short reply there is not a sentence. A conversation can't open with *yes* or with *however*.

> `zalazun veruvol. yaol. SELFn.`
>
> z-Alazun | v-run . y-yes . SELF
>
> "Alazun runs." "Yes. Goodbye."

The table lists each case with what you write, what you say, and which act follows:

| Writing | Speech | Use | Cue |
|---------|--------|-----|-----|
| `.` | Rest: one silent beat | Closes the prior body. Next stretch still defaults to `yal` unless a new `/y/` turn, a written act word, or *yes* / *no* particle sets otherwise | Rest = the claim is done |
| Next `/y/` turn (*yes* / *no*, a call, written act word) | The period's rest, then the `/y/` word | New turn; firm `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} imply `yal` / `yam` | The `/y/` word = a new act |
| Bare body or hook + body after `.` | The period's rest only | Implied `yal` (or `yam` only if a written `yam` said so); a call, *yes* / *no*, or interjection alone before the `.` does not reach it | No `/y/` word, so same statement |
| Soft statement / soft *yes* / *no* `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | Nothing extra: the `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is heard | `yam` (implied or written) | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the hold open |
| `/x/` continue (clause join) | No rest: the sentence goes on | Keep opener speech act; period after the whole joined stretch | No rest = still going |
| `/x/` linker after `.` (`xahom …`) | The period's rest, then the linker | Keep prior speech act; may start a new written sentence under that speech act | Linker glues; still the same act |
| Stand-in hang | No rest until the last dependent, or the period's rest right after the stand-in | The clause after it, or else the next sentence, fills the stand-in's role; period after the whole stretch | With no rest, the same hang as `/x/` continue |

Two words in the table come from earlier pages. *Soft* is the `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} form of an act word or of *yes* / *no*. On those words, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} says how firmly you stand behind what you say: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is firm and closed, and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is soft and open. A firm *yes* or *no* implies `yal` for its turn and a soft one implies `yam`, and since the `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is heard in the word, a soft statement needs nothing extra in speech.

A [stand-in](/dependents#dependent-clauses) is the word that holds the place of a dependent clause in the main sentence, as `darl` does for *that …* and `blarl` does after a hinge such as *because*. The clause can come right after the stand-in with no rest, and then the period goes after the whole stretch, once the last dependent is finished, as it does with a clause join. The clause can also be the next sentence: a period closes the main sentence right after the stand-in, and the sentence after the rest fills the stand-in's role. Here `blarl` stands for the next sentence, which says why each cat sleeps:

> `zual gogozel vezuvel thahum blarl. zogozer guzemel.`
>
> [z-everything | g-cat] | v-sleep | [th-because | bl-that-clause] . z-←cat | g-sleepy
>
> "Every cat sleeps because it is sleepy."

A stand-in with no hinge works the same way: in `zazozon vezuyol balazun darl. zodozel veruvol.`, the next sentence, *the dog runs*, is what Azozon tells Alazun.

### Sentence linkers {#sentence-linkers}
<!-- Agent summary: six sentence linkers = `/x/` + the root's abstract `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}; each connects a finished sentence to the one after it and says how the next claim relates to the last. `xahom` therefore (moves forward from the last claim; the last claim is why it holds, as with because), `xezem` however (contrasts), `xugorom` meanwhile (holds at the same time), `xevewom` next (the next frame; also opens a new frame like turn-initial so: talk moves on, topic cleared), `xugohum` but (against the continuation the last claim led you to expect; harder push-back than however), `xavedam` by the way (opens a side topic, topic cleared). A sentence starting with `xan` links back and clears the topic as `xevewom` does; with `xun` too, and its clause is denied as `vul` denies it (`zazozon vehohel. xun zazozor vowurol.` = Azozon sits. Then Azozon doesn't walk.). A command starting with `xan` / `xun` is not done when the command before it was not done, down a chain of them and past a question between two, and a step already done stays done (`yol vehohel. xan vowurol.`: can't sit → don't walk either; sat, can't walk → still sat); `xevewom`, any other linker, or none stops nothing (`yol vehohel. xevewom vowurol.`: walk even so). The roots keep ordinary content readings under other role letters. A sentence starting with `xul` / `xum` = its own clause denied, the sentence before left as said (`zahelan vehohel vul. xul zazozon vowurol.` = nor does Azozon walk); inside one sentence `xul` denies every clause it joins. A linker reaches back to one sentence, the one ending at the period before it; several claims → clause-join them into that sentence (`zodozel vowurol xam zogozel veruvol. xahom zalazun vehohel.`). Firm `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} on three, when the link holds with no room for doubt (the pinned / open traits of knowing.md#ending-traits on the settled-to-passing scale, as on MAY: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle): `xahol` it follows that (deduction: next claim must hold if the last does), `xezel` nevertheless / even so (contrast stands whatever the last claim said), `xugohul` on the contrary (blocks outright the claim just made, or after a denial the claim denied; the next claim replaces it: `zalazun vezuvel vul. xugohul zalazun veruvol.`). No other root makes a linker: any other `/x/` content word is a topic word (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} keep their content jobs, `xodozel` the dog, `xodozem` loyalty, `xazozon` Azozon; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} returns); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a linker stem = ordinary resume of the latest earlier linker of that stem, the same linker again, likewise (`zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.`); with no earlier linker of that stem, its fallback = the topic return (`xezer`). Placement: start of a sentence only; before them only `/y/` turn words or a fronted discourse hook; never after a clause join; never opening the sentence after a stand-in (it belongs to the dependent). Linker and topic word never share a sentence: topic word as its own sentence, then the linker (`xazozon. xezem zalazun veruvol.`). New turn with its own act word: act word first, linker starts the body (`zazozon vehohel. yem xevewom zawan vowurol.`, `zalazun veruvol. yel xavedam zawan vebal.`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #sentence-linkers | rows c17cbc12e909 | prose ddc751f3585a | confirmed by agent 2027-01-02, prose unchanged
rows: 3 (src/grammar/speech/turns.ts)
row sentence.bodyClause.Linker | placement | allowed
  template: [sentence] linker:linker body:…+
  at: sentenceStart
  reads: link | key unit:linker
  prefer: slot linker | realizer linkerDenial
  also cites: speech-moves.md#continue-x, sentence-linkers.md#past-a-period
  accept: zodozel vowurol. xahom zogozel veruvol.
  teach: zodozel vowurol. xahom zogozel veruvol. ; zahelan vehohel vul. xul zazozon vowurol. ; yol vehohel. xan vowurol. ; xazozon. xezem zalazun veruvol. ; yel zodozel vowurol. xezem zogozel veruvol. ; zodozel vowurol xam zogozel veruvol. xahom zalazun vehohel.
  reject: zazozon vowurol. xavedam xodozel zalen vowurol.
row linkerSecond | predicate | allowed | rejects linkerMidSentence
  slot: linker ; linker
  on failure: at Linker after Linker
  accept: xazozon. xezem zalazun veruvol.
  teach: xazozon. xezem zalazun veruvol.
  reject: zazozon vowurol. xahom xezem zalazun veruvol.
row token.linker | word | allowed
  slot: linker
  reads: link | key unit:linker
  prefer: slot linker | realizer topicLeaf
  solve: fn talkRules | holds(cause(Prior, Next)) :- on(Id).
  also cites: speech-moves.md#continue-x, phonotactics.md#phonotactics, sentence-linkers.md#continue-x-overview
  accept: zodozel vowurol. xahom zogozel veruvol.
  teach: zodozel vowurol. xahom zogozel veruvol. ; zazozon dedavol vayebel. xezem zazozon vehohel. ; xodozel. zazozon vowurol. ; zalazun vuvuvul. xahol zazozon veruvol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #sentence-linkers | rows 3d108e714f4f | prose ddc751f3585a | confirmed by agent 2027-01-02, prose unchanged
rows: 4 (src/grammar/dependents/linkers.ts)
row linkerMidSentence | predicate | allowed | rejects linkerMidSentence
  slot: linker
  predicate: enforceTokens (kept as code)
  also cites: topic.md#topic, more-hinges.md#result-hinge, topic.md#topic-dependents
  accept: zalazun veruvol. xezem zazozon vowurol.
  teach: zalazun veruvol. yel xavedam zawan vebal. ; xazozon. xezem zalazun veruvol. ; zazozon welazem hadurom vowurol. xahom zalazun veruvol. ; xazozon zazozon vowurol. ; xalazun zazozon vezuyol darl zalen vowurol.
  reject: zazozon xezem vowurol.
row linkerAlone | predicate | open | rejects linkerAlone
  slot: linker
  predicate: enforceResult (kept as code)
  note: A linker with no clause after it: a linker joins the last sentence to the one it starts, so alone it links to nothing, and *however* as a reply of its own has not come up. The clearing linkers `xevewom` and `xavedam` stand alone, since clearing the topic is a move of its own.
  advice: Follow the linker with the clause it links (`zalazun veruvol. xezem zazozon vowurol.`).
  accept: zalazun veruvol. xevewom.
  reject: zalazun veruvol. xezem.
row reserved.offerBeforeLinker | predicate | open | rejects linkerMidSentence
  predicate: enforceTokens (kept as code)
  note: Your own name with an offer of time (`azozoxan`) before a linker or a topic word: a linker needs the sentence right before it, and the offer stands between. Say the offer first, with its own period (`azozoxan. xezem zazozon vowurol.`). A call with an offer (`yalazuxan`) is a `/y/` turn word, so it may come before one.
  reject: zalazun veruvol. azozoxan xezem zazozon vowurol.
row reserved.firmLinker | word | open
  note: Firm `-l` on *meanwhile*, *next* and *by the way*. Not guessable: firmness fits a link that can hold more or less surely (*it follows that*, *nevertheless*, *on the contrary*), and these three claim no such link. Their `-l` spellings (`xugorol`, `xevewol`, `xavedal`) are topic words, as `-l` is on any other root
  advice: Keep `-m` on these three (`xugorom`, `xevewom`, `xavedam`).
  no spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness
-->

English connects one finished sentence to the next with words like *therefore*, *however*, and *but*. Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner. Each one is built on its root's abstract sense and ends in `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. The linker you choose says how the next claim relates to the last one.

<!-- table-source: closed@sentence-linkers.md#sentence-linkers column=Ageben -->
<!-- cheat-sheet: linking-clauses -->
| English | Ageben | Abstract of | Cue | Example |
|---------|--------|-------------|-----|---------|
| *therefore* | **`xahom`** | `ahom` *progress* | ➡️: the sun’s path, so the talk moves on | `xahom` |
| *however* | **`xezem`** | `ezem` *contrast* | 🦓: two stripes, still one animal | `xezem` |
| *meanwhile* | **`xugorom`** | `ugorom` *passage* | 🕰️: time passing beside the last claim | `xugorom` |
| *next* | **`xevewom`** | `evewom` *sequence* | 🎞️: the following frame | `xevewom` |
| *but* | **`xugohum`** | `ugohum` *blockage* | 🚧: the expected path is blocked | `xugohum` |
| *by the way* | **`xavedam`** | `avedam` *accessory* | 🍟: a side dish, not the main course | `xavedam` |

What each linker says about the next claim:

| Linker | The next claim |
|--------|----------------|
| *therefore* | moves forward from the last claim, and the last claim is why it holds, as with *because* |
| *however* | contrasts with the last claim |
| *meanwhile* | holds at the same time as the last claim |
| *next* | is the next frame |
| *but* | goes against the continuation the last claim led you to expect: harder push-back than *however* |
| *by the way* | is on a side topic, which the linker opens |

A way to keep the six apart is to sort them by what the next claim does. It follows from the last claim (*therefore*), it's set against the last claim (*however*, *but*), it's placed beside the last claim or after it (*meanwhile*, *next*), or it's on a side topic (*by the way*). Under other role letters, the same roots keep their ordinary content readings.

*However* and *but* are close in English, so here's one pair of sentences with each. `xezem` says the second claim contrasts with the first. `xugohum` is the stronger of the two: the first claim led you to expect something, and the second claim goes against it.

> `zazozon dedavol vayebel. xezem zazozon vehohel.`
>
> z-Azozon | d-train | v-see . x-however | z-Azozon | v-sit
>
> "Azozon sees the train. However, Azozon sits."

> `zazozon dedavol vayebel. xugohum zazozon vehohel.`
>
> z-Azozon | d-train | v-see . x-but | z-Azozon | v-sit
>
> "Azozon sees the train. But Azozon sits."

`xugorom` says the two claims hold at the same time:

> `zalazun vezuvel. xugorom zazozon veruvol.`
>
> z-Alazun | v-sleep . x-meanwhile | z-Azozon | v-run
>
> "Alazun sleeps. Meanwhile, Azozon runs."

A linker reaches back to one sentence: the one that ends at the period before it. To link back to several claims at once, join them into that sentence with a [clause join](/joins#clause-joins), the `x`{data-form=form.roleLetter.joiner} word that goes between two clauses:

> `zodozel vowurol xam zogozel veruvol. xahom zalazun vehohel.`
>
> [z-dog | v-walk | x-and.open | z-cat | v-run] . x-therefore | z-Alazun | v-sit
>
> "The dog walks and the cat runs. Therefore Alazun sits."

Three of the linkers, *therefore*, *however* and *but*, also take `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for a **firm** link. Use it when the link holds with no room for doubt, and keep `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} otherwise. The two endings are the pinned and open [ending traits](/knowing#ending-traits) on the settled-to-passing scale, as on MAY: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is the settled end and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} the middle. Think of `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} as *lasting*: the link holds.

<!-- table-source: closed@sentence-linkers.md#sentence-linkers column=Ageben -->
<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English |
|--------|-----|---------|
| **`xahol`** | the next claim must hold if the last sentence does: a deduction | *it follows that* / *necessarily, then* |
| **`xezel`** | the contrast stands whatever the last claim said | *nevertheless* / *even so* |
| **`xugohul`** | the claim just made, or the one just denied, is blocked outright; the next claim replaces it | *on the contrary* |

Here's *therefore* with each ending. With `xahom`, Alazun's fighting is why Azozon runs. With `xahol`, you're deducing it: if it's true that Alazun fights, it must be true that Azozon runs.

> `zalazun vuvuvul. xahom zazozon veruvol.`
>
> z-Alazun | v-fight . x-therefore | z-Azozon | v-run
>
> "Alazun fights. Therefore Azozon runs."

> `zalazun vuvuvul. xahol zazozon veruvol.`
>
> z-Alazun | v-fight . x-it-follows | z-Azozon | v-run
>
> "Alazun fights. It follows that Azozon runs."

`xezel` does the same for a contrast. In the train pair above, `xezel` in place of `xezem` gives *Nevertheless, Azozon sits*: the contrast stands whatever the first sentence said. With `xugohul`, the English changes from *but* to *on the contrary*. After a statement, it blocks what the statement says. After a denial, it blocks the claim that was denied, here *Alazun is sleeping*, and the next claim takes its place:

> `zalazun vezuvel vul. xugohul zalazun veruvol.`
>
> z-Alazun | [v-sleep | v-not] . x-on-the-contrary | z-Alazun | v-run
>
> "Alazun isn't sleeping. On the contrary, Alazun is running."

No other root makes a linker. Any other `/x/` content word is a topic word, as the overview showed. On a topic word, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} keep their content jobs (`xodozel` *the dog*, `xodozem` *loyalty*, `xazozon` *Azozon*); only `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} changes what the word does. On a linker's stem, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is an ordinary [resume](/pronouns#resume-r): it points back to the latest earlier linker with that stem, so it is the same linker again, *likewise*.

> `zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.`
>
> z-Alazun | v-fight . x-therefore | z-Azozon | v-run . x-←therefore | z-Ahelan | v-sit
>
> "Alazun fights. Therefore Azozon runs. Likewise, Ahelan sits."

With no earlier linker of that stem, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} falls back to the topic return (`xezer` *back to the zebra*).

Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them. They never follow a [clause join](/joins#clause-joins), and they never open the sentence after a [stand-in](/dependents#dependent-clauses), because that sentence belongs to the dependent.

A linker and a topic word don't share a sentence. To change the topic and also use a linker, write the topic word as its own sentence, then start the next sentence with the linker:

> `xazozon. xezem zalazun veruvol.`
>
> x-Azozon . x-however | z-Alazun | v-run
>
> "Now, about Azozon. However, Alazun runs."

Two of the linkers also clear the topic: after one of them the talk has no topic until a topic word introduces one or returns to one. `xevewom` opens a new frame, that is, a new part of the talk, like English *so, …* at the start of a turn.

> `zodozel vowurol. xevewom zazozon veruvol.`
>
> z-dog | v-walk . x-next | z-Azozon | v-run
>
> "The dog walks. So, Azozon runs."

A sentence that starts with `xan` links back to the last one as `xevewom` does, and it clears the topic too. So does a sentence that starts with `xun`, which also denies its own clause, as `vul` does:

> `zazozon vehohel. xun zazozor vowurol.`
>
> z-Azozon | v-sit . x-and-then-not | z-←Azozon | v-walk
>
> "Azozon sits. Then Azozon doesn't walk."

In a command, both words keep the job they have [inside one sentence](/clause-sequence#clause-sequence): a command that starts with `xan` or `xun` isn't done when the command before it wasn't done.

> `yol vehohel. xan vowurol.`
>
> y-command | v-sit . x-and-then | v-walk
>
> "Sit. And then walk."

If the listener can't sit, they don't walk either, and a third command that starts with `xan` isn't done after that. A question asked between two of the commands doesn't change this. A step already done stays done: if they sit and then can't walk, they have still sat.

`xevewom` stops nothing. In `yol vehohel. xevewom vowurol.` (*Sit. Next, walk.*), the listener walks even if they couldn't sit. The same goes for a second command that starts without a linker. So use `xan` when the second step needs the first one done, and `xevewom` when it doesn't.

A sentence can also start with `xul` or `xum`. The word then denies its own clause, and the sentence before stays as you said it:

> `zahelan vehohel vul. xul zazozon vowurol.`
>
> z-Ahelan | [v-sit | v-not] . x-not | z-Azozon | v-walk
>
> "Ahelan doesn't sit. Nor does Azozon walk."

Inside one sentence, `xul` denies [every clause it joins](/joins#clause-joins). After a period, it reaches only the clause it starts.

`xavedam` opens a side topic, like English *by the way, …*, and clears the topic too.

> `zalazun veruvol. xavedam zodozel vezuvel.`
>
> z-Alazun | v-run . x-by-the-way | z-dog | v-sleep
>
> "Alazun runs. By the way, the dog sleeps."

In a new turn with its own act word, the act word comes first and the linker starts the body:

> `zazozon vehohel. yem xevewom zawan vowurol.`
>
> z-Azozon | v-sit . y-soft-question | x-next | z-listener | v-walk
>
> "Azozon sits." "So, do you want to walk?"

> `zalazun veruvol. yel xavedam zawan vebal.`
>
> z-Alazun | v-run . y-question | x-by-the-way | z-listener | v-hear
>
> "Alazun runs." "By the way, did you hear?"

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a departure board

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *sneak* | `vozuyul` | 🥷 |
| *meanwhile* | `xugorom` | 🕰️ from *clock*: time passing beside the last claim |
| *next* | `xevewom` | 🎞️ from *film*: the following frame |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *however* | `xezem` |
| *luggage* | `elobal` |
| *train* | `edavol` |
| *coat* | `ogobal` |
| *key* | `egewol` |
| *sit* | `vehohel` |
| *see* | `vayebel` |
| *find* | `vumewel` |
| *run* | `veruvol` |
| *tell* | `vezuyol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon sees the train. However, Alazun runs.*

::: details Show answer
`zazozon dedavol vayebel. xezem zalazun veruvol.`

z-Azozon | d-train | v-see . x-however | z-Alazun | v-run
:::

**2.** *Ahelan sits. Meanwhile, Alazun sneaks.*

::: details Show answer
`zahelan vehohel. xugorom zalazun vozuyul.`

z-Ahelan | v-sit . x-meanwhile | z-Alazun | v-sneak
:::

**3.** *Now, about Ahelan. Azozon finds the luggage.*

::: details Show answer
`xahelan. zazozon delobal vumewel.`

x-Ahelan . z-Azozon | d-luggage | v-find
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun vezuyol. xugorom zahelan dogobal vumewel.`

::: details Show answer
z-Alazun | v-tell . x-meanwhile | z-Ahelan | d-coat | v-find

*Alazun talks. Meanwhile, Ahelan finds a coat.*
:::

**2.** `zahelan degewol vumewel vul. xezel zahelan vehohel.`

::: details Show answer
z-Ahelan | d-key | [v-find | v-not] . x-nevertheless | z-Ahelan | v-sit

*Ahelan does not find the key. Nevertheless, Ahelan sits.*
:::

**3.** `zazozon delobal vayebel. xevewom zalazun veruvol.`

::: details Show answer
z-Azozon | d-luggage | v-see . x-next | z-Alazun | v-run

*Azozon sees the luggage. Next, Alazun runs.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Ahelan runs. Even so, Alazun sits.* (the contrast holds no matter what) `zahelan veruvol. xezel zalazun vehohel.` or `zahelan veruvol. xezem zalazun vehohel.`

::: details Show answer
`zahelan veruvol. xezel zalazun vehohel.`

z-Ahelan | v-run . x-nevertheless | z-Alazun | v-sit

Firm **-l** says the contrast holds no matter what; **`xezem`** is plain *however*.
:::

#### What changes {#intermediate-what-changes}

**1.** `xedavol. zahelan vehohel.` / `xedavor. zahelan vehohel.`

::: details Show answer
x-train . z-Ahelan | v-sit

x-←train . z-Ahelan | v-sit

The first brings up the train as a new topic (*Now, about the train*); the second goes back to it after the talk moved on (*Back to the train*). Either way, Ahelan sits.
:::
