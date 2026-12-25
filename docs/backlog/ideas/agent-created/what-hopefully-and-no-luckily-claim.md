# What *hopefully* and *no, luckily* claim

**Status:** IDEA (2026-12-25). Found in phase 8 of `solver-wrong-answers.md`; two questions a page leaves half open, so the solver follows the sentence it has.

**Related:** [hopefully and other attitudes](../../../grammar/intermediate/feelings.md#speaker-attitude), [short replies](../../../grammar/beginner/fill-ask-jobs.md#short-replies), [after *no*](../../../grammar/intermediate/polar-inventory.md#polar-pairs); code `src/interpret/translate-answers.ts` (`underNo`, `correctionOf`), `src/interpret/reply-clause.ts` (`replyReader`).

## Problem

- **Hopefully.** The section says an attitude "does not change what is claimed", so `zazozon theguyom vowurol.` claims that Azozon walks, and `theguyom.` after *Is Azozon walking?* answers *yes*. Its table says of the same word "you want it, and it is still open", which claims nothing yet. *Luckily* and *worryingly* have no such line.
- **No, luckily.** A short reply says the question's sentence again and puts its own words in. After `yel zazozon vowurol.`, `yuol tholezem.` would then say *no* and *luckily he walks*. No page says that the `/th/` word is about the *no*. The solver takes it so, and the reader still gives the reply the sentence without the denial.

## Sketch

- Say on `feelings.md` whether *hopefully* claims its sentence. If not, its row gets a term of its own (`hope(T)`), which answers no question about T.
- Say on `fill-ask-jobs.md`, with one example, that a `/th/` word after *no* is about the *no*, and have `replyReader` give the denied sentence, so that every tool sees what the solver does.

## Open questions

1. Does *Hopefully Azozon is walking* claim that he is?
2. Does *No, luckily* mean *he isn't, and that's lucky*?
