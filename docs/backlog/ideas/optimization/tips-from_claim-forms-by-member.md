# Tips from the run of `claim-forms-by-member.md`

**Status:** IDEA (2026-12-30)

One phase, 44 minutes, $5.85, 1.99M weighted tokens, one `Explore` subagent.

## Problem

1. **The whole claims ran again for more than their quotes** (P1, call 49; medium confidence).
   - The phase report blames the 2,782 tagged quotes for the solver's full run. That is one of two causes: a pass's key holds the whole claim with its quote, but it also holds the code, and the type-only edit of `bodyStem` in `src/forms/number-body.ts` would have made every claim run again by itself.

## Sketch

2. **For finding 1, the key:** in `scripts/lib/claims-run.ts`, leave the claim's `cite` out of both keys of a pass (`quick`, and the claim given to `by.inputs`), since the answer to a claim does not depend on its quote; the checks of a sentence's claims together keep it, under their own key. It would have saved nothing here, since the code changed too.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds a whole claims run that tried claims again where only their quotes or tags had changed`
   - **Probe:** `phase-owner: bash /grammar-rows -- --tag-claims/`
