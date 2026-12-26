# Tips from plan-resume

**Status:** IDEA, 2026-12-26 (retro of `plan-resume.md`).
**Related:** [quiet verification](../../../meta/procedures/conducting.md#quiet-verification), [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [`scripts/hooks/nudge-leaf-cap.mjs`](../../../../scripts/hooks/nudge-leaf-cap.mjs)

Two phases, three leaves: 5.98M weighted tokens, $18.76, 78 minutes. The effort (`xhigh`) fitted: the story turns on a lock and on what a run may do after a lost call, where a mistake could pass every check.

## Problem

1. **Three leaves started on a baseline that had stopped at `tsc`** (P1, high confidence on the cause, medium on the saving): **about 400k weighted avoidable, and about 8 critical-path minutes**. It should have cost one `npm-ci.mjs` (10 s) and one new baseline, both before the first leaf.
   - The worktree had no `xstate`. The cause is finding 1 of `tips-from_hygiene-dead-exports-2.md`, and an urgent follow-up already asks for the repair of the main checkout. This is at least the third run it cost.
   - The start baseline (call 4) ended at 17:34:02. Its last lines said `failed jobs: tsc; did not run: test, …`, with 22 error keys. It exited 0, and the notice the owner got said only *completed (exit code 0)*. The owner started C1, C2 and C3 at 17:36 and first read that output at 17:44 (call 50).
   - Each leaf then found the fault alone. C1 fetched the package with `npm pack`, wrote a loader hook for it and ran its scoped check twice (calls 25, 27, 35 to 41). C3 looked for the cause, installed, waited 3.3 minutes for the heavy slot behind another story's build, and was blocked once by a hook that crashed while the owner's own install ran (calls 17 to 20, 29 to 31, 46 to 48). C2's scoped check failed on 3 keys that came from the missing package (calls 21 to 24).
   - The owner installed too and built the baseline again (calls 50 to 53): 1.3 minutes of waiting and 6.1 of building. C3's second scoped check, 2 minutes of work, waited for that build and took about 9 (calls 52 to 54), with the owner idle from 17:59:50 to 18:04.
2. **The owner read code it then handed to leaves or to phase 2** (P1 calls 10, 20, 22, 23, 31, 32, 36; high confidence on the cause, low on the saving): **about 120k avoidable**. The reads carried about 185k. Outlines and the declarations its briefs quote would have cost about 65k.
   - They were `scripts/plan.ts`, the wizard's application, world and engine, the UI host, `evaluate.ts`, `rehearse.ts` and `runner-lock.ts`, whole or in long `sed -n` slices. The context stood at 206k before the first cluster began, and the phase ended at 342k, past the threshold of 300k.
   - The leaves read most of these files again. The pack counts 340k of carry for files the owner had read first, and part of that was needed, since the leaves edited or called them.
3. **The last full `verify` of P1 waited for another story's heavy runs** (call 77): **6.5 critical-path minutes**. It asked at 18:13:23, behind a build and an `engine-diff` of `forms-tree-trade-trial-3`, and ran for 1.8 minutes. It should have waited for nothing.

Below the threshold:

- P1's first full `verify` (call 71) failed on a type that C4 had changed under C3. A `typecheck` after C3's merge would have saved about 1.4 minutes. The second (call 72, 5 minutes) failed on a race in C3's test that its own runs had not shown, so it was needed.
- P2 read files that P1 had closed, for 15k of results and about 70k of carry. Most of it was needed: the reads found that the handoff's rule for `--answer` could answer the wrong question, and `driver.ts` and `record.ts` changed for it.

## Sketch

1. **For finding 1: say at a leaf's start that the baseline stopped early.** Extend `scripts/hooks/nudge-leaf-cap.mjs`, which already runs at each background `worker` launch. When `tmp/state/verify-baseline.json` in the owner's checkout is a full baseline (`fast` false) whose `ran` list lacks `test`, add one line, once per agent: the start baseline stopped early, so read its end in `tmp/logs/verify-last.log` and fix what stopped it before you start a leaf; for a missing package, unlink a linked `node_modules`, run `node scripts/npm-ci.mjs`, then build the baseline again without `--reuse`. It needs its own marker and fire name (`nudge-broken-baseline`), so that it does not use up the leaf-cap nudge. No file, or one with `test` in `ran`, gives no line. Add the cases to `scripts/hooks/nudge-leaf-cap.test.ts`.
   - It reaches only owners that start leaves. The cause itself, and a baseline that refuses to run without its packages, are sketch 1 of `tips-from_hygiene-dead-exports-2.md` and sketch 3 of `tips-from_forms-trade-compound-joins.md`. Both wait for the user, and this run is more evidence for them.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `hook nudge-broken-baseline` or `phase-owner: bash /npm-ci\.mjs/`
2. **For finding 2:** no new fix. It is the open opportunity, and its fix, a read hook that answers with the outline, is for the user.
   - **Confidence:** low
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, 120k weighted tokens`
3. **For finding 3:** no new fix. It is the open opportunity.
   - **Confidence:** high on the cause
   - **Tier:** `opportunity: heavy-slot-wait, 6.5 critical-path minutes`

## Open questions

- **Where should an owner hear that its baseline stopped early?**
  - (a) At a leaf's start, by the hook of sketch 1. It comes when the cost is about to multiply, but an owner with no leaves never hears it.
  - (b) In the exit code: `verify -- --baseline` exits 1 when jobs did not run, so the notice says *failed*. It reaches every owner, but it changes a check's result, which is for the user.
  - **Recommendation:** (a) now, and (b) if the packages check of the two earlier files is not built (medium confidence).

## Ledger watch

OPT-051: helped, 4 `diagnose-background` fires on leaves' scoped checks (C1 1, C2 1, C3 2); each leaf then waited on the output, with no rerun and no `ps`; no `deny-stdin-read` fire, and no heredoc hung
OPT-085: not exercised, three workers ran at once in P1 against a leaf cap of 8
OPT-094: not exercised, the one `guard-long-read` fire was on `docs/meta/plan-executor.md`, not a saved output
OPT-101: not exercised, no phase wrote a parked handoff; the probe matched a look at the handoff of `plan-run` and a grep for the script's name
OPT-130: no effect, C1 was refused `docs/meta/plan-executor.md` (159 lines, call 5) and read it whole with `limit: 159` on the next call (about 13k of carry)
OPT-152: not exercised, the pack has no *Machine stops* section, and the heavy-run log accounts for each long wait
OPT-154: helped, P2 ran `--changed --lints` first (call 41, 48 s), which failed on 3 `lint test hooks` keys; the one full scoped check after the fix passed (call 42, 78 s)
OPT-158: not exercised, no full run named a file over its budget; P2 timed its own test file alone before the full verify
OPT-161: not exercised, no recording step named a failing test, and P1's failed full verifies were on a type error, a dead citation and a race
OPT-186: not exercised, C1's `registerHooks` script stood in for the missing `xstate`, not for a copied checkout
OPT-187: promote, P2 timed `scripts/plan.test.ts` alone at 8.8 s against 5 s (call 44) and tuned it twice (calls 45 to 48, about 126k weighted, 1.7 min), though its one spawn alone took 5.1 s (call 46); it ended at 8.6 s and got its row (call 49)
OPT-190: not exercised, the timings were of module loads and a lock race, not of solver code
OPT-195: not exercised, no owner sorted a long list of examples
OPT-209: not exercised, P2 joined two piped tests to a commit (calls 49 and 50), and both had passed
OPT-218: not exercised, P1 cut its one print of summaries to 60 lines (call 29, about 2k tokens with three greps)
OPT-221: helped, all 5 of the leaves' scoped checks had a timeout of 175000 ms; the 4 that moved to the background took one or two waits of about 20k each, and none wrote the context again
OPT-228: not exercised, P2's one cluster was sized at 52k and ended at 247k, under the threshold; P1's list came to 133k, over the room left, and the owner split it into leaves
OPT-243: not exercised, no scratch script ran for 3 minutes
OPT-245: not exercised, the owners recorded their changed tests before each scoped check, and P2's warning named 2 files that were not of its change
OPT-246: helped, the handoff's *Facts* held the declarations C5 called; P2's reads of closed files carried about 70k against about 190k in `plan-run`, and most of them settled a fault in the handoff's rule for `--answer`
OPT-247: not exercised, no owner wrote four probes in a row for one fault
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
