# What a short reply to a *should* question says

**Status:** IDEA (2026-12-27). Found by `rulings-claims-hope-should`, phase 3, which made a question with a *should* ask about the *should*.

**Related:** [short replies](../../../grammar/beginner/fill-ask-jobs.md#short-replies), [should do it for a sake](../../../grammar/beginner/ought-for-a-sake.md#sake-force); code `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts` (`carries`).

## Problem

A short reply says the sentence before again without its `/th/` words, "which say how the speaker stands to the claim". A *should* is a `/th/` word, and now it is what the question asks. So the reply loses the very thing asked:

| Asked | Reply | Says today | English |
|-------|-------|------------|---------|
| `yel zazozon vowurol thobathel.` *Should Azozon walk, for my health?* | `hanurul.` | he walks at night | *At night* (he should walk at night) |
| the same | `vul.` | he doesn't walk | *He shouldn't* |
| the same | `yuol tholezem.` | he isn't walking, luckily | *No, luckily* (he needn't) |

Each is a claim that he does or doesn't walk, which nobody made.

## Sketch

- Let a *should* carry into a short reply to a question that asks about it, as the verb and the nouns do, and say so in one sentence of `fill-ask-jobs.md#short-replies`. The sake row then states it (`shortReply`, `src/grammar/sakes/core.ts`).

## Open questions

1. Does MAY carry too (`yel zazozon thomam vowurol.`, then `hanurul.`)? It is part of the claim as well, but *At night* in reply to *Might he be walking?* may well mean that he is.
2. Whose stake is a carried *should*: the asker's, as in the question, or the replier's?
