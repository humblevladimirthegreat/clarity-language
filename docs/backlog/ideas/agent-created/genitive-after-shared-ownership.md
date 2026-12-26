# Whose *used by* after a list's shared *owned by*

**Status:** IDEA, 2026-12-26. Written by phase 1 of the story `shared-adjective-then-genitive`, which settled the same question for a plain adjective.

**Related:** [the genitive hook](../../../grammar/beginner/social-ties.md#genitive), [a word for the whole list](../../../grammar/intermediate/list-structure.md#a-word-for-the-whole-list), [`src/parse/scope.ts`](../../../../src/parse/scope.ts) (`sharedHookJoin`), [`src/interpret/read.ts`](../../../../src/interpret/read.ts) (`leftDetails`).

## Problem

An `om` after a list's shared adjective is each item's: `zodozel zogozel zal gamahum om blahelan vowurol.` is *Ahelan's challenging dog and Ahelan's challenging cat walk*. When the shared word is `gegunum` with its own `bl-` word, no page says whose the `om` is, and the tools disagree:

| Sentence | Reader | Gloss | Realizer |
|----------|--------|-------|----------|
| `zodozel gegunum blazozon om blahelan vowurol.` | the dog's | the dog's | comes back |
| `zodozel zogozel zal gegunum blazozon om blahelan vowurol.` | Azozon's | the list's | `gap:noSpell` |

## Sketch

The page on a word for the whole list, or the page on `om`, says it in one sentence, and the reader, the gloss and the realizer follow.

## Open questions

1. **Whose is `om` after a list's shared `gegunum` and its `bl-` word?**
   - (a) Every item's, as after one noun and as after a plain shared adjective.
   - (b) The `bl-` noun's, the nearest noun before it, as a plain `/ɡ/` word there describes that noun. The reading of one noun then changes too.

   **Recommendation:** (a). One noun already reads so, and the list would read as one noun does. Confidence: medium.
