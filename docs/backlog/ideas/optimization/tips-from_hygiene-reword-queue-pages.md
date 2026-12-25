# Tips from hygiene-reword-queue-pages

**Status:** IDEA, 2026-12-25 (retro of `hygiene-reword-queue-pages.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [conducting.md](../../../meta/procedures/conducting.md)

One phase, no subagents: 454k weighted tokens, $1.57, 20 minutes, all on the critical path. The effort (`medium`) fitted: each item named its change, and both checks passed first time. No token cause reached the bar. Savings are estimates.

## Problem

Time:

1. **A one-cluster phase waited for a baseline just before the full `verify`: about 5.6 critical-path minutes avoidable** (medium confidence).
   - The edits, to six procedure pages and the allowlist in `scripts/lib/meta-docs-content.ts`, were done by 17:03:13, 3 minutes into the phase.
   - Call 24 then blocked 5.6 minutes in `verify -- --wait`. The start baseline (call 5) had queued behind the baseline of `solver-truth-rest` until 17:06:35, and the memory guard stopped it at 17:08:53. It saved nothing, and nothing later needed it.

Below the bar: the pages' flagged lines printed twice (calls 9, 14 and 15), under 30k of carry.

## Sketch

1. **For the wait in finding 1:** in `docs/meta/procedures/conducting.md` (*Quiet verification*), a phase with one cluster left whose next check is the full `verify` starts no baseline. When that `verify` fails on an error outside the lines the story changed, the owner runs `npm run verify -- --baseline --reuse` then and checks again, as a [docs-only story](../../../meta/procedures/conducting.md#docs-only) does. A story whose Definition of Done names `engine-diff -- --diff` keeps its start save. This widens sketch 3 of `tips-from_summaries-templates.md`, which covers only a resumed phase, so settle the two together. It saves about 5.6 minutes here.
   - **Confidence:** medium
   - **Tier:** `needs-user: it drops the start baseline, a step of the procedure, for some phases`
   - **Probe:** `phase-owner: bash /verify -- --wait/`

## Open questions

- **Should sketch 1 cover every one-cluster phase, or only one that touches no code under `src/`?** An engine change is likelier to fail its full `verify`, and then the baseline has to be built after all. **Recommendation:** every one-cluster phase, since the baseline is needed only when an error falls outside the story's lines (**low** confidence).
