# Argument map

What two people hold in an exchange, and where they differ, read from what each of them wrote in Ageben. The code is `src/argument/`, and the [Argument Map](../grammar/argument-map.md) page of the site is where two people write one.

## The exchange's text
<a id="text"></a>

An exchange is two people's names and their turns in order. Its text is a conversation file, which `npm run reading -- log` and `ask` read too (`parseConversation`, `src/interpret/conversation.ts`):

```
A:
B:
A: zohol gugobum thahum blarl zohor vagowum.
> 1 5-6
B: zohor vagowum vul.
```

- **The two names** stand at the top, each on a line of its own with nothing after its colon, since the first turn is written before the second person has spoken. The log is given both (`LogOptions.participants`), so *you* and *we* in the first turn name them.
- **A turn** is one line, its writer's name first.
- **A target line** starts with `>` and stands before the turn that replies. It gives the turn replied to and the words in it, both counted from 1. In code both count from 0, as the log counts turns and `LexWord.at` counts words. A target changes no reading.
- **An ending line** starts with `!` and stands after the last turn: `! A: converged`, or `! B: open > 1 5-6`, whose target is the claim the ending waits on evidence for. It says that the person confirms [that ending](#endings) of the turns above it, so a turn after it drops it. Each person has at most one.
- **`readExchange` and `writeExchange`** (`src/argument/exchange.ts`) are inverses, and each refuses what the other could not hold: a name with a space or an accent, an empty turn, a target on no earlier turn, two endings of one person.

## Replying to a part
<a id="targets"></a>

A reply may point to a part of an earlier turn: a clause, or a badge of the [map](mind-map.md). Its writer picks the part on the map, since Ageben's own pointing words can't: after *X because Y*, both `darth` and a bare `yuol` answer the whole sentence. A target changes no reading.

- **What names a part** is its words. A clause's are its own words without its dependents' (`MapNode.part`), and a badge's are its frame's (`Badge.words`). A badge with no word of its own, and everything in a quote, has the words of the clause it stands in.
- **The claim of a part** (`claimAt`, `src/argument/reply.ts`) is the smallest clause that holds all of the target's words, so a badge's claim is that of its clause.
- **An answer to more than the part.** `wholeAnswer` finds a reply that answers a whole sentence while its target is less: one word (`yaol`, `yuol`), or a word that points back to a sentence (`darth`). It gives the sentence, and the replies that answer the part alone: `zuwen vaorn` or `zuwen vuorn`, then the part's own claim as the other person says it, with *I* and *you* changed over, a new noun pointed back to, and the part's channel and reason left off.
- **An offered reply is checked, never trusted.** It is given only when `sidesOf` reads it as that answer to that claim and to no other (`src/argument/reply.test.ts`). A part that no spelling fits gets no offer, and the page then says only what the reply answers.

- **On the page** each turn is a map of its own (`turnMap`), a reply is a marker on its part, and the clauses a hinge holds start open (`openHinged` in `docs/grammar/.vitepress/lib/mind-map-layout.ts`), which changes no fold of the Inspect page. A reply that answers more than its part is sent only on a second press, after the page has said so.

## The link
<a id="link"></a>

`writeLink` and `readLink` (`src/argument/link.ts`) hold a whole exchange, targets and endings included, in the part of an address after `#`: its [text](#text), compressed. A browser never sends that part to the site. Whoever has the link can read the exchange and change it, and nothing proves who wrote a turn or confirmed an ending; the page says so where it gives the link.

A link is given up to `LINK_LIMIT` letters, the whole address counted, which is what one chat message holds. That is about 80 turns of one sentence each. A longer exchange is saved to a file, which holds the same text, and opened from it.

## What each person holds
<a id="sides"></a>

`sidesOf` (`src/argument/sides.ts`) gives one row for each claim of each turn, nested ones included. It reads the log's readings and asks [standing](interpreter.md#standing) what the frames do to a claim, so a row that looks wrong is fixed there. Each row of this table has a test (`src/argument/sides.test.ts`).

| How it is said | What the writer does with it |
|----------------|------------------------------|
| As their own, with any channel (`thugem`, `thebam` with no source), or after `zuwen varn` or `zuwen vaorn` | holds it |
| With a denial (`vul`, `gul`, `hal`), or after `zuwen vuorn` | denies it |
| `yaol`, or `zuwen vaorn darth` | holds the sentence it answers: each claim that sentence makes, or that it asks |
| `yuol`, or `zuwen vuorn darth` | says no to the sentence as a whole, and to no one claim in it |
| From a source (`thebam blalazun`), or in a quote | passes it on, or passes on that it is not so |
| As someone else's view, or as what anyone is said to say, know, see or deny | nothing |
| Asked, supposed, guessed, planned, or the outcome of a condition | nothing |
| As an act that ought to happen for a sake, or a command | calls for the act, or against it |
| With a frame no rule holds, or words the reader could not place | not checked |

- **The denial comes off the claim** (`bareClaim`), so a claim and its denial are one claim held and denied.
- **A *yes* takes over claims, and no more.** What the sentence passes on from a source stays the source's.
- **Turn persons** are one id a person, whoever says the word. In a quote, *I* is the person quoted. `zuwenx` and `zawanx` fit no other mention, since nothing says who else they cover.

## The same claim
<a id="same"></a>

Two claims are the same (`sameClaim`, `src/argument/same.ts`) when each fits the other by [`match`](interpreter.md#matching), with no switch, a denial taken off both, and each turn person read as that person. `match` reads the claim alone, so three things it leaves out are compared here too:

- **What a frame makes the claim cover.** *The dog barks* and *the dog always barks* are two claims. Only the families of `PUT_FORWARD`, which say how a claim is put (how you know it, why, for what sake), may differ. Where either claim is *not checked*, the pair still fits, and is shown as that.
- **How many a noun names,** and who a command with no subject is to: *shut it*, said by each to the other, is two acts.
- **Which one a noun names.** When the two nouns go back to different first mentions and either was brought in as new (`zodozel` *a dog*), the claims may be about two things, and the answer is `maybe`.

[`sameReadings`](equal-readings.md#the-comparison) is not used: to it a claim and its denial, or a claim heard and the same claim seen, are different. The rule leans toward missing a pair: a missed one costs little, and an invented one tells a person they agreed to something they did not.

## The lists
<a id="lists"></a>

`listsOf` (`src/argument/lists.ts`) compares each claim where the first person stands now with each where the second does. A pair that is the same claim goes on one list:

| List | The pair |
|------|----------|
| *You both accept* | both hold it, or both deny it |
| *One of you denies* | one holds it and the other denies it |
| *Passed on, and denied* | one passes it on from a source and the other says the opposite; the first never vouched for it |
| *You disagree on why* | both hold the two ends of a hinge, and one denies the link (`thahum thul blarl`) |
| *You both want it*, *You want opposite things* | both call for the act, or one calls against it, each with their sake |
| *Might be the same* | a pair for another list, where `sameClaim` says `maybe` |
| *Not checked* | either is *not checked*, and the other says something of the claim |

- **A line** holds both people's words, by turn and place, and how each knows it (`evidenceOf`).
- **A person's latest word** on a claim is where they stand, so a changed mind moves the line and shows no contradiction. A claim they later say no longer holds (`huvum`) is where they stood, and leaves the lists. What they pass on never replaces what they said themselves.
- **A no to a whole sentence** (`noes`) is on no list, since it doesn't say which part is meant.
- **What the lists miss:** a counter-case to an *every* or an *if*, which [the crux](#crux) gives, half of an *and*, and a claim said with more detail. A smaller denial (*it didn't break at night*) is no denial of the whole. An empty list never means that two people agree on nothing, and a tool that shows the lists says so.

The exchanges the rules were tried on are in `src/argument/trial.test.ts`, each with its lines.

## The crux
<a id="crux"></a>

`cruxOf` (`src/argument/crux.ts`) gives each smallest set of claims, taken from both people, that can't all hold: leave any one out and the rest can.

- **From the lists:** each pair on *One of you denies*, whether or not the solver reads its sentences.
- **From the solver:** each smallest set of sentences that clash ([`everyClash`](solver-jobs.md)), such as an *every* with a counter-case, or an *if* whose condition is met and whose outcome is denied. A set that holds a pair from the lists is left out, since the pair is the smaller set.
- **A set of one person's claims is dropped inside `cruxOf`,** so no caller can show one person's contradiction to the other. A set of both people that rests on the same clash is still given.
- **A set over an act** (`overAct`) is a *should* and the *no* to it, or a *yes* and a *no* to one *should*. The two can't both hold, but they differ on what to do and on nothing that is so, so [the endings](#endings) don't count it.
- **Only what each person stands by goes to the solver.** To it, a claim passed on from a source is a claim, so a sentence that holds one is left out. So is a sentence with a claim its writer has since taken back.
- **What was not compared** is in `left`, and the page shows it as *not checked*, so that silence never reads as no contradiction: each sentence the solver left out, whole or in part, and each one kept from it that still says something its writer stands by. A question claims nothing, so it is not in `left`. `refused` says that the solver could not answer at all, and `more` that it stopped at its limit.

## Open steps
<a id="open-steps"></a>

`openSteps` (`src/argument/steps.ts`) lists each reason, the clause of a *because*, that nobody has supported or challenged. Its writer must still stand by it, and by what it is given for.

| The reason is | When |
|---------------|------|
| supported | the other person claims it too, or either person gives a reason for it |
| challenged | the other person denies it, denies that it is why, or replies to the badge that says how its writer knows it |

How its writer knows it is shown beside the reason and does not support it: the other person has still not said whether they accept it. A question to the reason, or a no to the whole sentence, leaves it open.

## The note to the writer
<a id="note"></a>

`noteOf` (`src/argument/note.ts`) says what the next turn contradicts of its writer's own earlier claims, before the turn is sent. It is for that writer alone.

- **What is compared:** where the writer stood before the draft, and what the draft says, by the same two ways as the crux. The whole exchange is read, so that a pronoun finds its noun, but only the writer's own sentences are compared. So the note names the writer's first claim, and never the other person's *yes* to it.
- **The exits:** take the earlier claim back (`zuwen vuorn`, then the claim), say that it held then and not now (the claim with `huvum`), narrow the new claim, or send the turn as it is. The first two are offered as a turn to send, and only when it reads back as that and keeps the rest of the draft. A claim that no spelling fits gets no offer.
- **An open denial takes a claim back.** After `zuwen vuorn` and the claim there is nothing left to warn of. A plain `vul` or `gul` only says the opposite, so it gets the note.
- **It leaves nothing behind.** A note is an answer about a turn that is not in the exchange yet. The page keeps it beside the box and drops it when the draft or the writer changes, or the turn is sent, so it is never in the exchange's text, link or file.

**On the page** the solver runs in a worker of its own, and loads the first time a crux or a note is needed: once both people have written, or once a writer who has written before writes again. *Send* waits for the note. A second press sends without it, and the page says which it is.

## The sake question
<a id="sake-question"></a>

When two people want opposite things and neither denies a claim of the other, what is left between them is what each wants it for. `sakeQuestions` (`src/argument/sakes.ts`) asks each of the two who has not named a sake. It is worked out from the exchange each time and stored nowhere, so an answer ends it.

- **What counts as a denial** (`deniesAClaim`): a line on *One of you denies*, *Passed on, and denied* or *You disagree on why*, and a no to a whole sentence. While a fact is in dispute, that comes first.
- **A no to a whole sentence** counts until its writer says something of a claim or an act in that sentence, or the other person no longer stands by any (`openNoes`).
- **What names a sake** (`sakesNamed`), at any turn:
  - a sake word on a call for the act, said for the same side: an *ought* (`the`) or a motive (`tho`)
  - an effect on a sake (`tha`, `thu`) that speaks for the person's side: *closing it would harm my relatedness* names the sake of the one who is against
  - a sake word alone, `thobathem.`, which the reader links to the act before it (`link:sakeAct`)
- **A change of side** asks again, since the sake was named for the other side.

## The endings
<a id="endings"></a>

An exchange ends when both people confirm the same ending, and in no other way (`endingOf`, `src/argument/exchange.ts`). `endingsFor` (`src/argument/ending.ts`) only suggests: it gives each ending whose condition holds, once both people have written. Either person may confirm any of the four, since they may know what the page can't read.

| Ending | Suggested when |
|--------|----------------|
| *Converged* | the lists hold agreement and nothing else; there is no crux, no open step and no unanswered no to a sentence; every turn parses, and the solver answered |
| *Crux agreed* | there is a crux that is not [over an act](#crux), or a link that one of them denies: they can confirm that this is where they differ |
| *Different sakes* | they want opposite things, neither [denies a claim](#sake-question) and there is no crux; each has named a sake, and not the same ones |
| *Open* | a claim was passed on and denied, or a reason is an [open step](#open-steps): it waits on evidence for that claim |

- **An open ending names what it waits on:** the claim that evidence would settle, stored as a target is. The page shows it with how its writer knows it, such as *by hearsay from alazun*, so the two know whom to ask. Two open endings are the same only when they name the same words.
- **No crux** in the rows of *Converged* and *Different sakes* means none but one over an act. A *no* to an act still keeps *Converged* out, as an unanswered no.
- **The same sake for opposite acts** gets no suggestion: the two differ on what serves it, and no claim of theirs says so yet. Sakes are compared by their root, so whose sake it is does not count.
- **A later turn opens the exchange again** (`withTurn`): what was confirmed was confirmed of the turns before it.

## The command
<a id="command"></a>

`npm run argument -- FILE` prints an exchange file's lists (`scripts/argument.ts`, its text from `formatLists` in `src/argument/format.ts`): each list that holds something, then each no to a whole sentence, who is asked for a sake, each turn that does not parse, which makes it exit 1, and the endings confirmed. It suggests no ending, since that takes the solver.
