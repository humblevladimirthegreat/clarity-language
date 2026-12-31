# English helper: do the section rules help?

**Status:** REJECTED, 2026-12-31. The helper's prompt no longer has a *Section rules* section: it shows every closed word and root as a gloss, and code spells what the model writes, so there is nothing left to compare. Was an idea of 2026-12-07, found by the paid check of plan `agent-summaries.md` (phase 3).

**Related:** [English helper quality](../../../meta/procedures/english-helper.md#reference), [agent summaries](../../../meta/grammar-docs.md#agent-summaries).

## Problem

On 2026-12-07 the paid check ran 20 items once without and once with the helper prompt's *Section rules* section. The miss rate was 28% plain and 29% with the rules; on the 19 items both sides scored, 24% plain and 29% with them. Three items changed, one of them only by the judge. At n = 20 that is noise, so the check shows no gain from the rules, and it may hide a small loss.

## Sketch

- Run a larger paired batch (about 60 items) with `--variant summaries` against a stored plain run, once a paid run is approved.
- If the rules side is still not better, look at which sections the prompt picks (`summaryLines`) and whether `SUMMARY_CAP` crowds out examples.

## Open questions

1. Is a larger paid batch worth its cost, or should the next helper eval carry the comparison anyway?
