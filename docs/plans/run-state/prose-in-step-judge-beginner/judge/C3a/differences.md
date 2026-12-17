# Differences

## speech-moves.md#vocative: a call before or after a stance word

- **Quote:** "A call only says who is addressed, never changes the claim → before or after a stance word, same meaning." (summary). The prose says the same: "the call may sit before it or after it, and you say the same thing."
- **Rule:** 8 (one slot, one rule). The same page gives the call's slot two rules. `#turn-y` (`turnMidSentence`) says every `/y/` word comes before the body, and `#vocative` says a call may come after the stance word, which is a body word.
- **Forms (checked with `parse.mjs`):** `yalazun thomam zawan vowurol.` parses (the call before the stance word). `thomam yalazun zawan vowurol.` and `thomam yalazun.` both fail with `turnMidSentence`. No order with the call after a stance word parses.
- **Engine now:** rejects a call after any body word. The `call` family (`speech/frames.ts`) has `order: commutes`, so a call and a stance word cover each other either way, and `orderCite` quotes the sentence. That is a family row, though, and no construction row's witness checks it.
- **Change:** the row keeps `turnMidSentence`. The `#vocative` sentence and its summary are reworded to say the scope half, roughly "a call says only who is addressed, so it changes nothing a stance word says, whichever covers the other". The engine does not change. The other way (the parser accepting a call after a stance word) would break `#turn-y`'s rule and needs the user.
