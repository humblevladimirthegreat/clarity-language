# conversation-length.md: differences a rule of settling covers

All three are rule 6 (*a reading the page teaches and the engine leaves out*). Forms checked with `parse.mjs --check-lexicon` (all parse). What the engine has now: a bid reads as a `reading:greeting` force frame (a `/y/` call as `edge:vocative`) whose `values.stanceVowel` is the vowel, so the four bids read apart (`sameReadings`: `alazuxan.` / `alazuxon.` / `alazuxen.` / `alazuxun.` all `different`). It has no departure value, no order among the four vowels, and no shared or running limit.

1. **Departure reading.** Quote: *At departure, your own name with the reduced level says how soon you are leaving: `SELFxon.` leaving soon, `SELFxen.` about to leave, `SELFxun.` leaving right now; `a` has no departure reading.*
   - Forms: `azozon. zazozon vowurol. azozoxon.` ends in the same frame as `azozoxon.` alone, `stanceVowel: o`, with no departure key. `azozon. zazozon vowurol. azozoxan.` is accepted and read as an arrival bid.
   - Engine now: the parser already knows a goodbye (the same speaker's second greeting ends a pointer's window: `pointerUnbound` rejects `azozon. zazozon vowurol. azozon. zwuzer vehohel.`), but the reader keys nothing on it.
   - Change: `token.greeting` (or the class row `word.reading.greeting`) states a departure value in `reads` (the same speaker's later bid in a conversation). The reader keys it, and the realizer glosses it (*leaving soon / about to leave / leaving now*). The page stays as it is.
   - For `a` at departure, the ruling is open. Either rule 1 applies (the engine rejects `azozoxan.` as a goodbye, and the row gets it as a reject witness), or the form stays allowed and the page says what it means there (*I still have time*). I recommend the second, the page side: it parses, it reads naturally, and no page gives it a cost. Confidence: low.
2. **Shared limit.** Quote: *The other person can answer with their own bid; the lesser bid sets the shared limit, `a` > `o` > `e` > `u`.*
   - Forms: `azozoxan. alazuxen.` is two greetings, each with its own `stanceVowel`.
   - Change: the row orders the four vowels (`a` > `o` > `e` > `u`, the size series) in `reads`, and a `solve` entry sets the exchange's limit to the lesser of the two parties' bids. The solver gains the rule. The page stays as it is.
3. **Running scale.** Quote: *One scale throughout a conversation: a smaller level narrows the remaining time.*
   - Forms: `azozoxan. zazozon vowurol. azozoxen.` reads as two separate bids.
   - Change: the same `solve` entry carries the conversation's current level, and a later, lower bid narrows it. The page stays as it is.
