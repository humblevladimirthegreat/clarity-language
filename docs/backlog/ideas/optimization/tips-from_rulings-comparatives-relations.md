# Tips from rulings-comparatives-relations

**Status:** IDEA, 2026-12-16 (retro of `rulings-comparatives-relations.md`, a `run-queue` run: four phase owners as driver subagents, `78e9a8a3` P1, `a505762f` P2, `a2fbbc1f` P3 and `a0128692` P4, each alone on its critical path)

**Related:** `docs/meta/procedures/conducting.md`, `docs/meta/optimization-ledger.md` (OPT-065, OPT-071)

The run: about 4.4M weighted tokens, $23.63, phases of 14, 19, 16 and 4 minutes, no heavy-lock wait. The 109 minutes between P1 and P2 were the runner finishing `rulings-numbers` first, not this run's cost. The one-lookup chains after each owner's `lookup-chain` fire are the deferred entry OPT-071; this retro promotes it under *Ledger watch* instead of listing a finding. P4 was a landing with no edit (301k). It came about because P1 to P3 each ended at 186k to 193k context, mostly on design work the items needed. That cost is not counted here.

## Problem

1. **Each phase's last cluster was checked by `verify --changed` and then, a few minutes later, by the phase's full `verify` on the same change** (about 8.5 critical-path minutes; without the scoped runs, none).
   - P1 calls 60 and 62 (2.8 and 1.5 minutes; call 62 followed a `page-readers --write`), then the full `verify` at call 64 (1.4 minutes).
   - P2 call 76 (2.1 minutes), then the full `verify` at call 79.
   - P3 call 66 (2.1 minutes), then the full `verify` at call 74 (57 s).
   - Why: `conducting.md#quiet-verification` has the owner check each cluster with `verify -- --changed` before its commit, and also run the phase's one full `verify` at the end. `--changed` runs the lint jobs one at a time, so it took longer than the full build, which runs them in parallel (57 to 89 s in `heavy-runs.jsonl`). When nothing comes between the last cluster's commit and the full `verify`, the full run checks everything the scoped one checked.

## Sketch

1. **Skip `--changed` for the cluster the full `verify` follows.** In `docs/meta/procedures/conducting.md`, in the paragraph that starts *The owner checks each cluster*, add: for the phase's last cluster, when the phase has no leaf merges or style tail still to come, commit after its `npm test -- FILE` and let the phase's full `verify` check it. A failure is fixed in a commit of its own, as step 6 says. Confidence: medium.
   **Tier:** needs-user: it drops a check step before a commit
   **Probe:** `phase-owner: bash /verify -- --changed/`

## Open questions

- **Skip the scoped check, or make it faster?** (a) Skip it for the last cluster, as sketched. (b) Have `verify --changed` run its lint jobs in parallel, as the build does, which helps every cluster but is a change to `scripts/verify.ts`. **Recommendation:** (a) now, since it costs one sentence and saves the whole run. Consider (b) if later retros show `--changed` slow on clusters in the middle of a phase. Confidence: medium.
