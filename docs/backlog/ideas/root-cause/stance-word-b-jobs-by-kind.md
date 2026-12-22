# What a stance word's `/b/` holds, stated by the word

**Status:** IDEA, 2026-12-22.

**Related:** [`src/grammar/knowing/core.ts`](../../../../src/grammar/knowing/core.ts), [`src/grammar/intention/core.ts`](../../../../src/grammar/intention/core.ts), [`src/parse/enforce-structure.ts`](../../../../src/parse/enforce-structure.ts), [dated-channel.md#counting-from-now](../../../grammar/intermediate/dated-channel.md#counting-from-now).

## Problem

What may stand in the `/b/` right after a `/th/` or `/h/` stance word is refused one kind of `/b/` at a time, each kind with a row of its own and its own list of words, all run by `enforceOffsetHost`:

- a time measure: `offsetHost` (`rulings-knowing-frames` C1), widened to speaker attitudes (`prose-in-step-judge-intermediate-2` C11) and then turned into an allowlist of words (`rulings-time-on-stance-words` C2);
- a date: `dateHost`, another allowlist (`rulings-time-on-stance-words` C2);
- a counted noun: `countHost`, a list of the words that refuse it (`rulings-cites-and-counts` C2), with `intentionHost` narrowed for WANT and PLAN in the same commit.

The next kind is already open. A plain noun or a name right after most of the words `countHost` names parses with no reading a page teaches (checked 2026-12-22): `zazozon danal helam blazozon veham.` glosses `[h-FORMER | bl-Azozon]`, and RESIDUE, NOTIONAL, MIRATIVE, an attitude, MAY, ABIL and *already* do the same. A digit label does too (`blodozel g_5`). So a learner who counts the dogs is told why the sentence fails, and one who names a single dog is not.

## Sketch

Each stance word (or its family) states on its own row the jobs its `/b/` has: none, a time measure, a date, a source, a stake, a causer, a price, a landmark. One rule reads that field and refuses a `/b/` of any other kind, with a message naming the word's jobs. The three `…Host` rows and `intentionHost` become that one rule, and a new word states its jobs once.

`engine-diff --diff` should show only the plain nouns and labels that are refused for the first time.

## Open questions

1. **Does a plain noun after these words stay unread or get refused?** `holder.md`'s Pick one offers `zahelan thomam blalazun vezuvel.` as the wrong choice, which parses today. Refusing it would make that item a *Fix it*.
