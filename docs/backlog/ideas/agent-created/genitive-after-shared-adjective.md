# Whose *used by* after a list's shared adjective

**Status:** IDEA, 2026-12-23. Written by the follow-ups refill `follow-ups-refill-2026-12-23` from one form of a follow-up item of `realizer-new-member-walk`.

**Related:** [the genitive hook](../../../grammar/beginner/social-ties.md#genitive), [a word for the whole list](../../../grammar/intermediate/list-structure.md#a-word-for-the-whole-list), [`src/interpret/read.ts`](../../../../src/interpret/read.ts) (`sharedHookList`).

## Problem

A hook right after a list's join word belongs to every item: `zodozel zogozel zal om blahelan vowurol.` is *Ahelan's dog and cat walk*. An adjective there does too: `zodozel zogozel zal gamahum vowurol.` is *a challenging dog and a challenging cat*. No page says what `om` belongs to when both stand there:

> `zodozel zogozel zal gamahum om blahelan vowurol.`

The reader gives `om blahelan` to the whole claim, and a test holds it there (`src/interpret/read-audit.test.ts:262`, its last assertion). The page on `om` speaks against that: `om` goes with the nearest noun before it, after that noun's `/ɡ/` words. The parser's gloss puts it with the list, so the sentence also fails to come back from the realizer.

The other forms of the item (a chain of two, a hook after a hosted list's join, a join with no items) are settled by the pages, and a story of the same refill fixes them.

## Sketch

The page on a word for the whole list says it in one sentence, with the example above, and the reader, the test and the realizer follow.

## Open questions

1. **Which noun does `om` belong to there?**
   - (a) Every item, as the adjective before it: *Ahelan's challenging dog and challenging cat*. Both words after the join word are shared.
   - (b) The last item alone: the nearest noun before it, *a challenging dog, and Ahelan's challenging cat*. A learner then has to know that the adjective passes over the list and the hook does not.
   - (c) Neither: the sentence is refused, and the adjective goes on each noun instead. The other order is no way out, since in `zal om blahelan gamahum` the adjective describes Ahelan.

   **Recommendation:** (a). It joins the two rules a learner already knows, and nothing after a join word changes its reach because of what stands before it. Confidence: medium.
