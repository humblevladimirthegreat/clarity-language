# Tips from summaries-templates

**Status:** IDEA, 2026-12-24 (retro of `summaries-templates.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [quiet verification](../../../meta/procedures/conducting.md#quiet-verification), [resuming](../../../meta/procedures/conducting.md#resuming)

Three phases, four phase-owner sessions (P3 parked for the user's review, then resumed), no subagents: 4.4M weighted tokens, $14.02, 64 min of phases. The effort (`xhigh`) fitted: a template that misstates a rule passes every check. The templates took over 12 of 2,142 sentences. P1 had estimated 4% to 22% and recorded the low yield; the story asked for the renderer and the review anyway, so that yield is not counted as waste.

## Problem

Time:

3. **A resumed phase waited for a baseline it had no use for** (P3 resumed, `9c9d91a5`): **about 6 critical-path minutes avoidable** (medium confidence).
   - The user's answer left one scripted cluster, C5. The owner started the baseline with `--harness` at 12:29:41 (call 5), as the procedure says. It waited 5.5 min for the heavy slot, held by the baseline of `summaries-sound-lexicon`, resumed at the same moment, then ran 6.1 min.
   - C5's work was committed by 12:32:46. The owner then blocked in `verify -- --wait` until 12:41:18 (call 24, 8.5 min), ran `engine-diff -- --diff` (1.6 min) and the full `verify` (4.6 min, 0 new errors), and never ran a scoped check.
   - Without the baseline, `engine-diff -- --diff` could have taken the slot at 12:35:09 and the full `verify` would have ended at about 12:41:20, not 12:47:41.
   - Part of the wait was a repeat: both baselines saved the engine record of the same commit, `5cab7cc08`. `verify --baseline` looks in the shared store before it waits for the slot and not again after, so this one ran the 79 s save a second time.

Below the bar: the last phase's *Inefficient* line. The output of `grammar-rows --render --write` and `--confirm` (calls 13, 17 and 18 of `9c9d91a5`) came to about 16k of carry.

## Sketch

3. **Start no baseline in a resumed phase that needs no scoped check.** In `docs/meta/procedures/conducting.md`, replace the last sentence of *Resuming* ("It saves a fresh baseline … before its first edit"): a phase that resumes a park with one cluster left, whose next check is the full `verify`, starts none, and runs `engine-diff -- --diff` (which finds or computes its own base) and then the full `verify`. When that fails on an error outside the lines the story changed, it runs `npm run verify -- --baseline --reuse` then and checks again, as a [docs-only story](../../../meta/procedures/conducting.md#docs-only) does. *Quiet verification* names the exception. Confidence: medium.
   **Tier:** `needs-user: it drops the start baseline, a step of the procedure, for some phases`
   **Probe:** `phase-owner: bash /conducting own-phase resume/`
4. **Look in the shared store again once the slot is free.** In `snapshotBaseline` (`scripts/lib/verify-snapshot.ts`), after `holdHeavyLock`, try `reuseEngineRecord` again and drop the save when a record now serves. It saves about 1.3 min whenever two stories that fork from one commit start together, and it helps the phases sketch 3 leaves alone. Confidence: medium.
   **Tier:** `needs-user: it changes what an existing check runs, which is not a kind on the unattended list`
   **Probe:** `phase-owner: bash /verify -- --baseline[^;&|]*--harness/`

## Open questions

1. Which resumed phases skip the baseline?
   - (a) only those with one cluster left and the full `verify` as the next check
   - (b) every resumed phase, with the baseline run only on a failure

   (b) would leave a longer phase's scoped checks with nothing to compare against. **Recommendation:** (a), medium.
