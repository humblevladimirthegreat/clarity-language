# Tips from summaries-templates

**Status:** IDEA, 2026-12-24 (retro of `summaries-templates.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [quiet verification](../../../meta/procedures/conducting.md#quiet-verification), [resuming](../../../meta/procedures/conducting.md#resuming)

Three phases, four phase-owner sessions (P3 parked for the user's review, then resumed), no subagents: 4.4M weighted tokens, $14.02, 64 min of phases. The effort (`xhigh`) fitted: a template that misstates a rule passes every check. The templates took over 12 of 2,142 sentences. P1 had estimated 4% to 22% and recorded the low yield; the story asked for the renderer and the review anyway, so that yield is not counted as waste.

## Problem

Tokens:

1. **The same owned sentences read in two phases**: **about 100k weighted avoidable** (medium confidence on the cause, low on the amount).
   - P1 (`7fee0daf`) printed samples and lists of the sentences to estimate what templates could carry (calls 17, 18, 23, 24, 28 and 29, about 126k of carry). Two of those calls read 229 short candidates, each with the fields it might come from. The handoff passed on the counts and pointed to the `hostedJob` sentences, not to a candidate list.
   - P2 (`a165b48a`) printed owned sentences again: a dump by field (call 17, 36k), then 695 short sentences in slices (calls 22 to 25, 107k), about 143k in all. After writing the templates, it ran a script that ranks each sentence by its word overlap with a template of its section (call 38, 18k). The 18 candidates came from both.
   - Estimate: P1's candidate list, the ranking script and a look at the unsure ones would have cost about 40k. The ranking alone would not do, since it misses a pair with few shared words (*Never both on one claim*).
   - P2's report says this reading and two dumps of template output are why C3 did not fit in the phase.
2. **Pages and code read wider than their use**: **about 75k weighted avoidable** (medium-low confidence).
   - P1, before its preflight commit: the whole epic (call 7, 27k), where its Step 2 and Stories sections would have cost about 7k; and 127 lines of `grammar-tables.md` (call 8, 29k), where about 12k would do.
   - P3 (`84923fb8`): long ranges of `grammar-tables.md` with the whole `grammar-rows --help` (call 7, 28k), where about 8k would do; and nearly all of `summary-templates.ts` (call 9, 31k), where the position and form texts would have cost about 10k. P2 had closed both files.

Time:

3. **A resumed phase waited for a baseline it had no use for** (P3 resumed, `9c9d91a5`): **about 6 critical-path minutes avoidable** (medium confidence).
   - The user's answer left one scripted cluster, C5. The owner started the baseline with `--harness` at 12:29:41 (call 5), as the procedure says. It waited 5.5 min for the heavy slot, held by the baseline of `summaries-sound-lexicon`, resumed at the same moment, then ran 6.1 min.
   - C5's work was committed by 12:32:46. The owner then blocked in `verify -- --wait` until 12:41:18 (call 24, 8.5 min), ran `engine-diff -- --diff` (1.6 min) and the full `verify` (4.6 min, 0 new errors), and never ran a scoped check.
   - Without the baseline, `engine-diff -- --diff` could have taken the slot at 12:35:09 and the full `verify` would have ended at about 12:41:20, not 12:47:41.
   - Part of the wait was a repeat: both baselines saved the engine record of the same commit, `5cab7cc08`. `verify --baseline` looks in the shared store before it waits for the slot and not again after, so this one ran the 79 s save a second time.

Below the bar: the last phase's *Inefficient* line. The output of `grammar-rows --render --write` and `--confirm` (calls 13, 17 and 18 of `9c9d91a5`) came to about 16k of carry.

## Sketch

1. **Record the cause under its open key.** The fix the opportunity already names holds here too: the first reading writes down, for each item, its answer or *unsure*, and the later phase reads only the unsure ones. Here that is P1's candidate list in the handoff, or in a file the handoff names. Confidence: medium on the cause, low on the fix.
   **Tier:** `opportunity: list-judged-twice-across-phases, about 100k weighted tokens per run`
2. **Record the cause under its open key.** Two of the four reads were of closed files, so an outline hook would also have to cover a read by a later phase. Confidence: medium-low.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 75k weighted tokens per run`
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

## Ledger watch

OPT-051: not exercised, the matched heredoc calls ran with no hang or timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-060: not exercised, no follow-ups refill; owners read `follow-ups.md` only to append items
OPT-101: not exercised, no preflight parked; P1's `git log` (call 14) looked up earlier stories' handoffs before an ordinary preflight handoff, and P3 parked after its work
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the one long lock wait (5.5 min, behind the baseline of `summaries-sound-lexicon`)
OPT-154: harm, by its **Harm:** line: in P2's C2, which edited a page, `--changed --lints` passed first time (call 46, 29 s) and the scoped check then passed at once (call 47, 63 s), so the lint round caught nothing; P1's C1 added files and edited a page with no `--lints` round, and its first scoped check (call 43, 73 s) failed only on a test
OPT-161: not exercised, trigger not met: no full `verify` failed after a recording step
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
