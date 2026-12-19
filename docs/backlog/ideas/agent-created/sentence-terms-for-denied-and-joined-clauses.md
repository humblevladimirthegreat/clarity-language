# One term for a denied or joined sentence wherever it is named

**Status:** IDEA, 2026-12-18. From the follow-ups refill `follow-ups-refill-2026-12-17`.

**Related:** [clause-sequence.md](../../../grammar/beginner/clause-sequence.md), [pronouns.md](../../../grammar/beginner/pronouns.md), [`src/interpret/translate-speech-acts.ts`](../../../../src/interpret/translate-speech-acts.ts), [`src/interpret/translate-links.ts`](../../../../src/interpret/translate-links.ts), [`src/interpret/translate.ts`](../../../../src/interpret/translate.ts), [adding a row](../../../meta/solver.md#adding-a-row).

## Problem

The sentence after a speech-act verb is its own term (`sentenceTerm`, `src/interpret/translate-speech-acts.ts:64`): `neg(T)` for a denial, `grp(Id, K)` for a join. Two other places that name a sentence still write the older shapes:

- **A `xan` step to a top-level denied clause** writes a `then` to a list constant, `then(E1, act(ls(Id, v), …))` (`src/interpret/fixtures/solve-links.lp`, reading `t:26.8`), though row 50 writes no `then` for `xun`, the same sentence by clause-sequence.md. `ends` (`src/interpret/translate-links.ts:609`) skips a denied clause only when it is an item (`node.denial`, line 486).
- **A stand-in pointing back at a sentence** is written from its claim alone, `cl(be)` for a joined sentence (R4d-8, the `pronoun` case of `Translator.term`, `src/interpret/translate.ts:293`), and as a list constant for a sentence with `vul` on its verb.

## Sketch

Name a sentence by `sentenceTerm` wherever a row points at one: `ends` skips a denied top-level clause as it skips a denied item, and the stand-in's term is the `sentenceTerm` of the reading it points back at.

## Open questions

1. **Is this a ruling?** Both change what rows 50 and R4d-8 derive for fixtures already in the tree (`solve-links.lp` moves), which `solver.md#adding-a-row` makes blocking. Options: (a) one user decision for both, on the reading `sentenceTerm` already gives; (b) each its own. **Recommendation (medium):** (a), since both apply the term the speech-act rows settled.
2. **Does a stand-in for a denied sentence that a question asks back answer by the denial?** Today the list constant answers nothing. **Recommendation (low):** yes, as `neg(T)` does after a speech-act verb.
