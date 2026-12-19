# Act words with no body

**Status:** IDEA (2026-12-18). Left over from the follow-ups refill `follow-ups-refill-2026-12-17`, from an item story `rulings-realizer-unread-forms` noted when it added the rejection `actNoBody`.

**Related:** [speech acts](../../../grammar/beginner/speech-moves.md#speech-act-statement-question-command), [questions](../../../grammar/beginner/questions.md#question), [the act-word row](../../../../src/grammar/speech/turns.ts), [the bare-question row](../../../../src/grammar/questions/core.ts), [`enforceResult`](../../../../src/parse/enforce.ts).

## Problem

A statement, command or prohibition word alone is now refused (`yal.`: *a statement, command or prohibition word needs a body after it*, row `actNoBody`), and a question word alone reads *Huh?* (`yel.`, `reading.bareQuestion`). Three shapes still parse with no reading any page teaches:

| Sentence | Parse today |
|----------|-------------|
| `yal yal.` | `y-statement \| y-statement` |
| `yal yel.` | `y-statement \| y-question` |
| `yer.` | `y-working-question` |

Two things stand in the way of a plain fix:

- Rejecting a pair of act words breaks about 65 inline mentions that name a pair by itself (`more-turn-words.md`, `cheat-sheets/talking.md`). The docs lint parses each backticked mention as a sentence, so it has no way to read a mention as a form (a word or pair named, not said).
- `reading.bareQuestion` takes only `yel` and `yem` (`root: "e", endings: ["l", "m"]`), with no reason given for leaving out `yer`, though `questions.md#question` words its rule for any question with no body.

## Sketch

1. Rule what `yer.` alone means: either the bare question's for-now form (*Huh, for now?*), read by widening `reading.bareQuestion`'s endings, or a rejection under `actNoBody`'s rule.
2. Rule the pair with no body: a rejection (an act word needs a body, and a second act word is none), or a reading (a turn of two acts, each empty).
3. If the pair is refused, give the docs lint a way to tell a mention from a sentence first: a mention is a backticked form with no final period, or one the page marks as a form, and the lint checks it as words only.

## Open questions

1. **What `yer.` alone means.** (a) The bare question with the for-now ending, as `yel.` and `yem.` are; (b) refused, as `yar.` is. **Recommendation (medium):** (a): the page words the bare-question rule for any question word, and `yer` is one.
2. **What a pair of act words with no body is.** (a) Refused, under `actNoBody` or a row of its own; (b) a reading. **Recommendation (medium):** (a): no page gives two empty acts a meaning, and the one-word rule's reason (*alone it states, orders or forbids nothing*) holds for each word of the pair.
3. **How the docs lint reads a mention.** (a) A backticked form with no final period is a mention, checked as words; (b) the page marks mentions. **Recommendation (low):** (a), if a count shows it leaves no sentence-shaped example unchecked; measure first with `node scripts/find.mjs`.
