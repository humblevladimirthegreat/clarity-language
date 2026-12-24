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
