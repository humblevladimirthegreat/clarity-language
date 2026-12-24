# Tips from form-guess-runs

**Status:** IDEA, 2026-12-24 (retro of `form-guess-runs.md`).
**Related:** [fresh-reader.md](../../../meta/procedures/fresh-reader.md), `scripts/guess-test.ts`, `scripts/lib/guess-test/`

One phase in two sessions (`1ef0905b`, parked; `3295f38b`, landed) with 7 review workers: $9.29, 2.8M weighted tokens, 97 min. The paid guess-test calls are not in these figures. Effort `high` fitted: the design was settled, and the owner chose how to build the fair bar.

## Problem

Time:

3. **A parking phase ran a full `verify` after its scoped check had passed**: **7.9 critical-path minutes avoidable** (`1ef0905b` call 37, 473 s, part of it probably the lock wait). The phase had changed files under `docs/backlog/`, the handoff and one line of `scripts/lib/guess-test/items.ts`, and `verify -- --since origin/main` had just passed (call 36). The next session took its own baseline and ran the full `verify` before landing. *Stop and alert* in `conducting.md` asks for a green tree and doesn't say which check shows it.

## Sketch

3. **Say which check a parking phase runs.** In `docs/meta/procedures/conducting.md` (*Stop and alert*, step 2): in a run, a park's tree is green when `npm run verify -- --since main` passes; the phase that lands the story runs the full one. Confidence: medium.
   **Tier:** `needs-user: it skips a full check at a park`
   **Probe:** `report /^PARKED/`

## Open questions

1. **Should a park that changed engine code still run the full `verify`?**
   - (a) No: the scoped check is enough for every park.
   - (b) Yes, when the phase changed a file under `src/` or `data/`.

   **Recommendation (medium):** (b). A parked branch can wait for days, and a fault that only the full run shows is cheaper to fix while its phase has the context.
