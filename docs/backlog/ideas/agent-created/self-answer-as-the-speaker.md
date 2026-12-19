# The self-answer check asks as the statement's speaker

**Status:** IDEA, 2026-12-18. From the follow-ups refill `follow-ups-refill-2026-12-17`.

**Related:** [`src/interpret/self-answer.ts`](../../../../src/interpret/self-answer.ts), [`src/interpret/log.ts`](../../../../src/interpret/log.ts), [`src/interpret/translate.ts`](../../../../src/interpret/translate.ts), [pronouns.md](../../../grammar/beginner/pronouns.md).

## Problem

The sweep's self-answer check (`ask`, `src/interpret/self-answer.ts:95`) asks each statement's own question in a fresh log, as no one the log names. The translator gives a question no turn (`Translator.persons`, `src/interpret/translate.ts:186`, *the constants when the turn is not known*), so every statement with a turn person in its goal misses as `asserted:unknown`: *I*, *you* or *we* in a role (about 30 under `plain`), a sake's stake (`sake(T, speaker, …)` against `sake(T, sp("speaker"), …)`, 36 under `lexReading:sake`), a say word's *who* over a rule (`zual gogozel vezuvel hwuvom.`), a view of `we` (`zawan vebal hal thevumayan.`). `readQuestion` (`src/interpret/log.ts:284`) takes a `speaker`, but nothing reaches the translator.

## Sketch

Give a question the turn persons of its asker: `readQuestion`'s `speaker` becomes the question reading's turn, so `Translator.persons` writes `sp("speaker")` for *I* in the question as in the statement. The self-answer check passes the statement's speaker.

## Open questions

1. **Whose turn is a question in a live log?** Options: (a) the asker's own, a new turn after the log; (b) only when the caller names a speaker, the constants otherwise (today's behaviour for every tool but the check). **Recommendation (medium):** (b), so the reading CLI's answers move only where asked; (a) would change every question's `you` and `we`.
2. **Does *you* in the self-asked question name the statement's listener?** When the speaker asks themself, *you* is the asker's listener. **Recommendation (low):** keep the statement's listener, so the check asks the statement back unchanged; this needs a ruling against pronouns.md.
