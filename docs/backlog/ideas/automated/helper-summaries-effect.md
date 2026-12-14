# English helper: do the section rules help?

**Status:** IDEA (2026-12-07). Found by the paid check of plan `agent-summaries.md` (phase 3). Nothing to build yet: the helper keeps the section rules on by default, as that plan's decision 1 says.

**Related:** [English helper quality](../../../meta/procedures/english-helper.md) ([batches](../../../meta/procedures/english-helper-eval.md#batches), [oracle ablations](../../../meta/procedures/english-helper-eval.md#oracle-ablations)), [agent summaries](../../../meta/grammar-docs.md#agent-summaries); code `scripts/english-helper-eval.ts` (`--variant summaries`, `--compare --variants`), `src/english-helper/llm-prompt.ts` (`summaryLines`, `SUMMARY_CAP`).

## Problem

On 2026-12-07 the paid check ran 20 items once without and once with the helper prompt's *Section rules* section. The miss rate was 28% plain and 29% with the rules; on the 19 items both sides scored, 24% plain and 29% with them. Three items changed, one of them only by the judge. At n = 20 that is noise, so the check shows no gain from the rules, and it may hide a small loss.

## Sketch

- Run a larger paired batch (about 60 items) with `--variant summaries` against a stored plain run, once a paid run is approved.
- If the rules side is still not better, look at which sections the prompt picks (`summaryLines`) and whether `SUMMARY_CAP` crowds out examples.

## Open questions

1. Is a larger paid batch worth its cost, or should the next helper eval carry the comparison anyway?
