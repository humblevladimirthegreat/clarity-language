# A hook word's form as written, in its shape row

**Status:** IDEA (2026-12-21). Written by the follow-ups refill `follow-ups-refill-2026-12-22` from an item of story `forms-drill-follow-ups-2026-12-20` (phase 1).

**Related:** [`src/grammar/shape-rows.ts`](../../../../src/grammar/shape-rows.ts) (`HookForm.1`, line 64), [`src/parse/classify.ts`](../../../../src/parse/classify.ts) (`hookShape`, line 817), [grammar tables](../../../meta/grammar-tables.md)

## Problem

The row `HookForm.1` gives a hook word's form as its `code` (`value: { code: "form" }`), whose ending a traded word parser decodes, while `hookShape` (`src/parse/classify.ts:817`) now reads the job from the word as written. So the row does not say what the hook sets spell, and each reader of the row has to step around the decoded form.

## Sketch

A shape value that holds the written text of a capture (beside `code`, say `written`), so `HookForm.1` can state the hook's form as spelled, and `hookShape` read it from the row instead of from the word.

## Open questions

1. Is a new shape value kind worth it for one row? (a) add `written` as a general shape value; (b) keep `code` and document the step around in `hookShape`. A new value kind is a change to the rows' format, so it is the design's call. **Recommendation:** (a) only if a second row would use it; otherwise (b). Confidence: low.
2. Open stories it would trim: `forms-job-role-letters-rows` reworks what rows hold of role letters and may meet the same field; none would shrink.
