# Keep how a word was written apart from what it means

**Status:** IDEA, 2026-12-18.

**Related:** [`src/interpret/equal.ts`](../../../../src/interpret/equal.ts), [interpreter.md#equal-readings](../../../meta/interpreter.md#equal-readings).

## Problem

The reader puts values that only say how something was written into the same `values` bag as the values that carry meaning, and `equal.ts` drops them one at a time, each when a round trip failed on it:

- a bare citation's `citation` on a term (`delete values["citation"]` in `termBody`, `9d7666a6b`, `engine-follow-ups-2026-12-16` C3: an answer by the blanks it fills, not its form);
- a tone mark's `scope` (`toneValues`, `8e74dda55`, `prose-in-step-judge-intermediate-1` C11d: where the frame sits is its reach);
- a force frame's `carried` (`actValues`, `rulings-realizer-variants-claims-frames` C3: the act a linker or topic carries is the sentence's own).

Each value is form in the sense of [parse or reading](../../../meta/interpreter.md#parse-or-reading), and each was found only when a trip that wrote the form another way failed.

## The general change

Mark form-only values where the reader writes them: a per-key list of form values beside the classification rows, or a separate `form` field on terms and frames that `project` (the meaning view) leaves out. Then `equal.ts` and the realizer read one definition, and a new form-only value needs no new strip in `equal.ts`.
