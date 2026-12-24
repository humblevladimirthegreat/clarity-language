# Tips from page-parser-differences

**Status:** IDEA, 2026-12-24 (retro of `page-parser-differences.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

Seven phases, seven phase owners, one style editor: 13.1M weighted tokens, $39.50, 185 min inside the phases, against a size of 3. The effort (`xhigh`) fitted: nearly every cluster changed grammar rows with their parser, pages and records. Phase 1 forecast four phases by pairing clusters. C2, C3, C5 and C7 each filled a phase, at a context growth of 256k to 309k.

## Problem

Tokens:

1. **Reading for a cluster the phase then hands over, at full context**: **about 500k weighted tokens avoidable** (an estimate, medium confidence).
   - P4, calls 47 to 75: while the scoped verify of C4 and C6 ran (4.7 min), the owner read and probed for C5 from 206k to 311k of context, about 695k in all. C5 did not start. P5 used the findings in the handoff, but read most of the same code again (calls 9 to 25). About 350k avoidable. The probes also loaded the machine, and the owner put a 73 s run of `claims-solved.test.ts` (limit 60 s, 49 s alone) down to that.
   - P5, calls 63 to 73: the same for C7, from 274k to 320k, about 310k. P6 used the finished search, so about 150k avoidable.
   - Cause: `conducting.md` (*Quiet verification*) tells an owner with another cluster left to read for it before a wait, and doesn't ask whether that cluster still fits. At 206k and 274k, neither did.
   - It should have cost the handoff draft and one wait, and the reading a fresh owner does at 60k to 120k.
2. **The edit-time hook locks out the edit that would repair it**: **about 400k weighted tokens avoidable** (medium confidence).
   - P3, calls 47 to 54: a duplicate function broke `src/parse/sentence-build.ts`, and `procedure-at-edit` then refused each Edit and most Bash calls. About 180k.
   - P6, calls 51 to 59: a row that `src/grammar/expand.ts` refuses did the same, twice. About 230k.
   - Both owners read the hook's 13k-token source whole to find a way out (62k and 64k of carry), then used `git restore` and wrote the edit again.
   - It should have cost one Edit each time, about 25k.
3. **Wide greps while mapping**: **about 100k weighted tokens avoidable** (low confidence).
   - P1, calls 25 to 32 and 45: greps over every grammar page, cut at 600 to 750 characters a line, carried about 80k. About half was needed.
   - P5: its report names two greps over the row files that printed about 40k tokens of long summary lines. Not traced to their calls.

Time:

4. **A story under way lost its slot at a runner reload**: **about 45 minutes** between P2 and P3 (high confidence on the cause, from `runner.log`).
   - At 20:36 UTC the runner reloaded, as `reload-installs-packages` had asked. It then gave both slots to `form-guess-runs` and `solver-truth-check`, two parked stories whose decisions had been answered. This story's rebase started at 21:21.
   - Both slots were busy, so the queue as a whole lost little. This story lost its place, and met a rebase that cost $0.68.
5. **Scoped and full verifies that failed on checks that take seconds**: **about 10 critical-path minutes and 150k weighted tokens avoidable** (medium confidence).
   - P2, call 86 (175 s): failed on `lint inventory sides`, `lint prose style`, `unassigned rows` and `construction-registry.test.ts`.
   - P2, call 97 (the full verify, 261 s): failed on a stale read-by block and a new row with no example on its page. Call 103 then checked again, with a third `engine-diff` (4.8 min for the two).
   - P4, call 46 (265 s): failed on `predicate-fns.test.ts`, since a new row's predicate was not registered.
   - P6, call 77 (306 s): failed on `lint fallbacks`, `lint inventory sides`, `lint prose style`, `claims` and tests, `word-shapes.test.ts` among those the owner then opened. The second check took 3.3 min.
   - `phase-owner.md` asks for `verify -- --changed --lints` first when a cluster adds a file or edits docs. Neither P2 nor P6 ran it, and the `lint inventory sides` failures came from edits under `src/parse/`, which that sentence doesn't name.
   - The three test files named above take 6 s together, and `unassigned-rows` under 1 s (both timed for this retro).

## Sketch

1. **For finding 1:** in `docs/meta/procedures/conducting.md` (*Quiet verification*), replace the clause that has the owner read for the next cluster before a wait. It reads for that cluster only when the cluster's size plus its context stays under the context threshold. When it doesn't fit, the owner drafts the handoff under `tmp/scratch/` from what it already knows, then waits (medium confidence). This replaces OPT-191.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /verify -- --wait/`
2. **For finding 2:** build the urgent follow-up on `scripts/hooks/procedure-at-edit.mjs` in `follow-ups.md`: its module graph holds nothing under `src/parse/` or `src/grammar/`, with a test (high confidence). This finding adds only its cost.
   - **Tier:** needs-user: it changes how a blocking hook loads, which is not on the unattended list, and `follow-ups.md` already holds it
   - **Probe:** `report /procedure-at-edit.*(?:crash|refus|block)/i`
3. **For finding 3:** no new fix; this adds a run to an open opportunity (low confidence).
   - **Tier:** opportunity: wide-greps-while-mapping, about 100k weighted tokens
4. **For finding 4:** after a reload, `scripts/run-queue.ts` gives a slot first to the stories that held one when it reloaded, then to parked stories whose decisions are answered (medium confidence).
   - **Tier:** needs-user: the runner's machinery
5. **For finding 5:** in the `parser-with-grammar` warning of `scripts/hooks/procedure-at-edit.mjs`, add: before the cluster's first scoped verify, run `npm run -s unassigned-rows -- --write`, then `npm test -- src/parse/construction-registry.test.ts src/interpret/predicate-fns.test.ts src/grammar/word-shapes.test.ts` (seconds), then `npm run verify -- --changed --lints` until it passes (medium confidence).
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/parse/**`

## Open questions

- **Should a story under way always go before an answered park (finding 4)?** (a) Yes, whenever it held a slot at the reload. (b) Only when its priority is at least as high. **Recommendation:** (a) (medium confidence): its branch ages against `main` while it waits, and a parked story has waited already.
- **Should `procedure-at-edit` block at all when it crashes (finding 2)?** Its default answer is advice, yet a crash refuses the call. (a) Cut the imports and keep it failing closed. (b) Let this one hook pass on a crash. **Recommendation:** (a) (high confidence): it removes the cause and weakens no check.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no heredoc call was flagged as timed out
OPT-060: not exercised, no refill ran; the reads of `follow-ups.md` were to add items
OPT-065: helped, weakly: 2 fires (P4 and P7, both near the phase's end); P4's next lookups came in shared or chained calls, and P7 had only its last commit and report left
OPT-071: not exercised, one fire in each of two phases and no later chain
OPT-081: not exercised, no phase crashed; the reports' *crashed* is the edit-time hook
OPT-083: not exercised, the memory guard stopped no job; P3's shard ran out of its own heap
OPT-101: not exercised, no phase parked
OPT-123: not exercised, trigger not met: P4's lookups past 150k (calls 47 to 75) held several searches each
OPT-152: not exercised, the pack has no *Machine stops* section, and `runner.log` explains the 50.6 min gap
OPT-153: helped, P5 wrote its foreign-word fences escaped, and no failed verify named `lint md balance`
OPT-154: no effect, the scoped verifies of P2 (175 s) and P6 (306 s) failed on three and four lint-type jobs with no `--lints` run before them; P3 used it once, after its scoped check
OPT-161: not exercised, trigger not met: the full verifies of P1 and P2 failed on lints and stale blocks, on no test the recording step had named
OPT-165: no effect, the one `realize -- view` call on several texts (P3 call 64) filtered its print with `grep -v` and `cut`, with no `--short`
OPT-188: not exercised, no owner fixed a wrong solver answer; the probes checked new forms
OPT-191: harm, P4 read for C5 from 206k to 311k (about 695k weighted) and handed C5 to P5; P5 did the same for C7 (about 310k)
OPT-192: helped, six of seven phases ran the diff once, P4 after its two clusters; P2 ran it three times for one cluster (53 to 59 s each)
OPT-193: not exercised, P1 printed page sections to settle forms, not to find a sentence to quote
OPT-195: not exercised, trigger not met: P5 had a script ask the engine about the word endings
OPT-196: not exercised, trigger not met: no commit sent beside a full `verify` failed
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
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
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-194: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing

## Sizes

- `parser-gloss-follow-ups-2026-12-24`: 2 → 4. The same work: forms from the same audit, settled on their rows with the parser, pages and records. It has fewer items (7), so it stays under the ratio's 5.
- `every-day-and-per-day`: left at 2. It threads a new reading through the engines, but its design is settled, and it has no list of differences to judge.
- `solver-interpreter-follow-ups-2026-12-24-2`, `solver-wrong-answers`: left alone. Their cost is in the solver, which this story barely touched.
- `shared-adjective-then-genitive`: left at 1. It is one ruling with one form.
- `grammar-exceptions-audit`: left at 2. It adds row fields for exceptions and settles no form.
- The other candidates do other work.
