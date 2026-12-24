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
- **`readExchange` and `writeExchange`** (`src/argument/exchange.ts`) are inverses, and each refuses what the other could not hold: a name with a space or an accent, an empty turn, a target on no earlier turn.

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

`writeLink` and `readLink` (`src/argument/link.ts`) hold a whole exchange, targets included, in the part of an address after `#`: its [text](#text), compressed. A browser never sends that part to the site. Whoever has the link can read the exchange and change it, and nothing proves who wrote a turn; the page says so where it gives the link.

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

[`sameReadings`](interpreter.md#equal-readings) is not used: to it a claim and its denial, or a claim heard and the same claim seen, are different. The rule leans toward missing a pair: a missed one costs little, and an invented one tells a person they agreed to something they did not.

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
- **A person's latest word** on a claim is where they stand, so a changed mind moves the line and shows no contradiction. What they pass on never replaces what they said themselves.
- **A no to a whole sentence** (`noes`) is on no list, since it doesn't say which part is meant.
- **What the lists miss:** a counter-case to an *every* or an *if*, half of an *and*, and a claim said with more detail. A smaller denial (*it didn't break at night*) is no denial of the whole. An empty list never means that two people agree on nothing, and a tool that shows the lists says so.

The exchanges the rules were tried on are in `src/argument/trial.test.ts`, each with its lines.

## The command
<a id="command"></a>

`npm run argument -- FILE` prints an exchange file's lists (`scripts/argument.ts`, its text from `formatLists` in `src/argument/format.ts`): each list that holds something, then each no to a whole sentence, then each turn that does not parse, which makes it exit 1.
