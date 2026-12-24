# Tips from solver-interpreter-follow-ups-2026-12-24

**Status:** IDEA, 2026-12-24 (retro of `solver-interpreter-follow-ups-2026-12-24.md`).
**Related:** [solver.md](../../../meta/solver.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

Three phases, three phase owners, four leaves in phase 1: 8.8M weighted tokens, $27.44, 102 min for 13 fixed items and two dropped. The effort (`xhigh`) fitted: Part 1 changes solver encodings, where a mistake gives a wrong answer that no check sees.

## Problem

Tokens:

1. **A solver fix written before looking at the failing sentence's reading** (P2, C4, calls 43 to 51, 343k in all): **about 170k weighted tokens avoidable**, and about 3 minutes (medium confidence).
   - Call 43 fixed the *or* list in `translate-conditions.ts`, and refused denied lists in `translate.ts`. The probe in call 44 showed the pointer still unread, and `engine-diff` showed 7 changed answers, 5 of them ordinary denied hook landmarks that now had no row.
   - Call 48 then found that the item's list closes with `zol`, a rank, which is written as one term. Call 49 moved both fixes. The denied landmark was still answered *yes*, and call 50 printed the reader's details, frames and links for it. Call 51 fixed it.
   - The phase 1 handoff had passed on both wrong facts (the P2 report's *Incidents*).
   - Calls 44 and 49 each ran `engine-diff` (84 s and 103 s) in the same call as a probe that still gave wrong answers.
   - It should have cost about 170k: print the readings and the program lines of the failing cases, fix once, probe, then diff once.
2. **`owner-reads-code-whole-while-mapping`** (P1, before the preflight commit of call 30): **about 155k weighted tokens avoidable** (medium confidence).
   - The owner read `in-force.ts` (call 10, 29k of carry), `labels.ts` and `normalize.ts` (11, 32k), most of `standing.ts` (20 and 21, 62k), and parts of `reply.ts` and `run.ts` (19, 18k). All of these went to leaves, which read them again.
   - It also read two done stories in long ranges (14 and 15, about 80k of carry with the greps beside them).
   - That is about 220k, where outlines, the named declarations and the two parts the items cite would have cost about 65k. It also helped take the owner past its context threshold in its second cluster.
3. **Leaf briefs that ask for a chained check a hook refuses** (P1, all four leaves): **about 100k weighted tokens avoidable** (medium confidence).
   - `.claude/agents/phase-owner.md` tells the owner to send `npm test -- FILE && npm run verify -- --changed` as one call, and the owner copied that into all four briefs (calls 35 to 38). `guard-long-output` refuses it to a subagent, though not to a phase owner.
   - Refused: C6 call 15 (21k), C7 call 37 (28k), C9 call 23, and C10 call 35 (43k). C10's refused call also held a heredoc script, so the leaf ran a script that did not exist (call 36) and wrote it again (call 37, 37k).
   - It should have cost nothing: the brief names two calls.

Time:

4. **Timing the slow case to its end** (P3, C5, calls 40 to 45): **about 6 critical-path minutes and 100k weighted tokens avoidable** (medium confidence).
   - The first pair code compared every pair's slot with every pooled claim. The item had warned that slots for every pair grow the program fast.
   - Call 40 timed it on logs of 20, 40 and 80. The 20 by 20 case already took 8.3 s to translate, and the 40 by 40 case then ran for 130 s and 121 s more. The owner rewrote the code (call 44, 107k with carry), and the same case took 0.2 s.
   - It should have cost under a minute of timing, and a first version that meets each claim with only the pairs it names.
5. **`heavy-slot-wait`** (P1): **7.4 critical-path minutes**. After the last leaf merged, the owner's `engine-diff` waited 3.5 minutes (call 74) and its full `verify` 3.9 minutes (call 77), both behind builds of `forms-trade-oracle`. Nothing else was left to do meanwhile.

Not a finding of its own: C6's 9.1-minute turn (calls 16 and 17) outlived its prompt cache, and call 18 wrote the context again (94k). OPT-184 covers it.

## Sketch

1. **For finding 1:** in the `reading-probe` warning of `scripts/hooks/procedure-at-edit.mjs`, which already fires at the first edit under `src/interpret/` and at the first probe, add: before you write a fix, print the failing sentence's reading (`node scripts/reading.mjs 'TEXT'`) and its program lines (`probe --case N --program`), to see which code writes it; run `engine-diff` only once the probe answers right (medium confidence).
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/interpret/translate*.ts` or `worker: edit src/interpret/translate*.ts` or `phase-owner: bash /reading\.mjs probe/` or `worker: bash /reading\.mjs probe/`
2. **For finding 2:** no new fix; it adds this run to the open opportunity (high confidence on the cause).
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 155k weighted tokens
3. **For finding 3:** in `.claude/agents/phase-owner.md` (*Check a cluster scoped*), after "never as two calls of one message …", add: a leaf's brief names them as two calls, the scoped check once the tests pass, since a hook refuses a subagent's chained checks (high confidence).
   - **Tier:** unattended
   - **Probe:** `agent worker`
4. **For finding 4:** in the same `reading-probe` warning, say: time new solver code on growing logs, smallest first, and stop at the first size that takes over about 5 s (low confidence that it comes back).
   - **Tier:** deferred: a later retro finds another owner or leaf that timed solver code for over 2 minutes after a smaller size had already shown it too slow
   - **Probe:** `phase-owner: bash /performance\.now\(\)/` or `worker: bash /performance\.now\(\)/`
5. **For finding 5:** no new fix; it adds this run to the open opportunity (high confidence).
   - **Tier:** opportunity: heavy-slot-wait, 7.4 critical-path minutes

## Open questions

- **Should the hook of finding 3 let a leaf chain the two checks instead?** The chain stops the scoped check from running on code whose tests failed, but it can outlive a subagent's five-minute cache, which is why the hook refuses it. **Recommendation:** keep the hook and correct the brief (high confidence).

## Ledger watch

OPT-051: helped, 5 `diagnose-background` fires (4 in leaves, 1 in P1's owner); each leaf that waited then used one or two bounded waits with no second copy of the check; 0 `deny-stdin-read` fires and no heredoc call ran to its timeout
OPT-065: not exercised, the 1 `lookup-chain` fire was in a worker (C9, 15:04:24), none in a phase owner
OPT-071: not exercised, the 1 `lookup-chain` fire was in a worker (C9), none in a phase owner
OPT-085: not exercised, P1 started 4 workers under a leaf cap of 8, and no nudge fired
OPT-097: not exercised, P1's 4 leaves all started at once, under the leaf cap of 8
OPT-098: not exercised, no leaf trimmed or rewrote tests; the matched report lines are about the owners' own context
OPT-123: not exercised, the 1 `lookup-chain` fire was in a worker at about 145k of context
OPT-128: helped, P1 confirmed its 2 stale sections in one `--confirm` (call 66), and P2 pasted the `confirm (3):` line (call 54); no `--render` loop
OPT-131: not exercised, C10's `engine-diff -- --diff` copied the parent checkout's base record and computed none
OPT-152: not exercised, the pack has no *Machine stops* section and no wait looked like a stop
OPT-154: no effect, P1's cluster changed two pages' row blocks and its owner ran no `--lints` first, so one full scoped check (call 65) failed only on stale section stamps; P3 ran `--lints` (call 54), which passed, and then the full `verify`, which passed
OPT-156: helped, 1 `guard-wait-loop` deny (C7 call 20, a wait on `pgrep -f`); its next wait (call 22) was one foreground `until` loop on the output file, 16 s
OPT-161: not exercised, no recording step named a failing test, and every full `verify` passed
OPT-184: helped, 1 `long-turn` fire (C6, after its 9.1-minute turn); its later turns stayed under 3.2 minutes and none wrote the whole context again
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
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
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
OPT-126: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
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
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
