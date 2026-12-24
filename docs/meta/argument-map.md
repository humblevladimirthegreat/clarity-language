# Argument map

What two people hold in an exchange, and where they differ, read from what each of them wrote in Ageben. The code is `src/argument/`.

## The exchange's text
<a id="text"></a>

An exchange is two people's names and their turns in order. Its text is a conversation file, which `npm run reading -- log` and `ask` read too (`parseConversation`, `src/interpret/conversation.ts`):

```
A:
B:
A: zohol gugobum thahum blarl zohor vagowum.
> 1 4-6
B: zohor vagowum vul.
```

- **The two names** stand at the top, each on a line of its own with nothing after its colon, since the first turn is written before the second person has spoken. The log is given both (`LogOptions.participants`), so *you* and *we* in the first turn name them.
- **A turn** is one line, its writer's name first.
- **A target line** starts with `>` and stands before the turn that replies. It gives the turn replied to and the words in it, both counted from 1. In code both count from 0, as the log counts turns and `LexWord.at` counts words. A target changes no reading.
- **`readExchange` and `writeExchange`** (`src/argument/exchange.ts`) are inverses, and each refuses what the other could not hold: a name with a space or an accent, an empty turn, a target on no earlier turn.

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
