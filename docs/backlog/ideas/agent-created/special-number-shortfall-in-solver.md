# The shortfall of a special number in the solver

**Status:** IDEA (2026-12-21). Written by the follow-ups refill `follow-ups-refill-2026-12-22` from an item of story `rulings-replies-ability-restrictors` (phase 1).

**Related:** [special numbers as verb and adverb](../../../grammar/advanced/special-values.md#special-number-as-verb-and-adverb), [`src/interpret/translate.ts`](../../../../src/interpret/translate.ts) (`detail`)

## Problem

`zazozon vowurol wruwul hual.` (*Azozon almost always walks*) entails `zazozon vowurol hual.` (*always walks*) in the solver, and `wruwul hadurom` entails `hadurom` the same way: `node scripts/reading.mjs probe` answers both questions *yes* (checked 2026-12-21). The special number's shortfall (*almost*, *barely*) is a degree detail that the translation drops, so a learner who asks whether *almost always* means *always* is told it does.

## Sketch

Translate the shortfall into the claim, so the graded word no longer entails the ungraded one: the frequency or amount carries the margin (`almost` as a value beside it, or a distinct term), and the solver's rows say what it does entail. Worked case: after `zazozon vowurol wruwul hual.`, `? zazozon vowurol hual.` answers *no* or *unknown*, and a question with the same shortfall answers *yes*.

## Open questions

1. What does *almost X* entail? (a) nothing about X (unknown); (b) not X (*almost always* is *not always*); (c) the next weaker value (*almost always* entails *often*). This is a reading the page should state, so it is the user's. **Recommendation:** (b) for *almost*, since the page reads the shortfall as a margin under the full value, with (c) as a later addition. Confidence: low.
2. Does *barely* (`wrawul`) entail X? It reads as just reaching it, so likely yes. Confidence: low.
3. Open stories it would trim: none found.
