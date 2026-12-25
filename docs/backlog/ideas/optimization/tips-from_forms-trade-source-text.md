# Tips from forms-trade-source-text

**Status:** IDEA, 2026-12-25 (retro of `forms-trade-source-text.md`).

Four phases, 15 leaves: 16.1M weighted tokens, $51.28, 225 minutes in the phases. The leaves of P3 and P4 took $29.47 of it. The effort (`high`) fitted: the design was settled, and no phase was redone. Savings are estimates.

## Problem

Token findings first.

1. **P3's leaves wrote their whole context again after turns of over 5 minutes** (high confidence on the cause): five calls cost 1.18M weighted where about 150k would do, so about **1.0M avoidable**.
   - *`engine-diff` at a 600000 ms timeout*, about 590k avoidable: C8 (a3957ea7 call 26, 187k, after 11.6 minutes), C9 (a30080a4 call 45, 242k) and C9/C10 (a8a0b724 call 42, 247k). The `engine-diff` warning of `scripts/hooks/procedure-at-edit.mjs` tells every reader to use 600000 ms, a leaf too, against `worker.md` and OPT-221. a8a0b724 did so after the `long-turn` nudge had told it 175000.
   - *Several runs in one message*, about 440k avoidable: a107b0ca call 33 (258k) and a8a0b724 call 39 (241k). Each scoped check had 175000 ms, but trade-tree runs sent in the same message ran before it, and the turn lasted their sum.
2. **Two leaves of P3 were sized past their context** (high confidence on the cause, low on the minutes): L7 (a3492808, 834k, 13 files and the shared helper) finished 1 file, and L8 (a107b0ca, 896k, 16 files) finished 3. By `outline --cluster` they read about 48k and 38k tokens (sizes 158k and 123k), where `phase-owner.md` asks for about 25k for a leaf that rewrites tests. In P4 seven leaves did the rest for 2.6M, about 110k a file. About **800k avoidable** (part of L8's rewrite in finding 1 is not counted here), and up to 25 critical-path minutes, since P4's leaf wave was this work.

Time findings.

3. **Seven leaves of P4 each ran a scoped check on 2 to 5 test files** (high confidence on the cause, medium on the minutes). All had started their checks by 21:06, and the last reported at 21:24. The checks waited for the start baseline (until 21:07), then for memory and test slots; the memory guard stopped two (C4b, C4e); and three (C4b, C4e, C4f) failed on `tsc` alone, so each ran again. The owner then ran one `verify -- --changed` on the merged work anyway. One check after the merge takes about 3 minutes: about **12 critical-path minutes avoidable**. P3's C6 leaf also failed twice on `tsc` alone, off the critical path.
4. **Four leaves of P3 ran `engine-diff -- --diff`, and the owner ran it again after the merge** (high confidence). Each takes the parent's heavy lock, so they waited for the last scoped check and then ran in series, 20:11 to 20:15. All five found 0 differences. The other leaves were done by about 20:10, and C8 reported at 20:18: about **8 critical-path minutes avoidable**, besides the tokens of finding 1.
5. **P1 ran the whole suite twice on a trade tree that could not load** (medium confidence on the saving). In two of its runs (the first, and call 58) one respelled job name and one respelled heading id broke most tests: 5,126 and 7,760 failures. In the first, two shards had shown 0 passed after a minute, and the owner slept 200 s more (call 50). In the second, the retie's log had already said `page-readers -- --write failed`, but the scratch script dropped its exit code. About **7 critical-path minutes avoidable**: one test file that loads the tables would probably show the same error in seconds.

Not findings: P1's and P2's other trade-tree runs, which each measured a new fix, and P4's wait for its baseline behind the build of `solver-laws` (3.1 minutes). P4's whole-suite run, sent in the message that started its leaves, never ran beside them: the harness cancelled it when they reported (4.1 minutes).

## Sketch

1. **For finding 1:** in the `engine-diff` warning (`scripts/hooks/procedure-at-edit.mjs`), keep 600000 ms for a phase owner and give any other subagent 175000 ms, then `npm run engine-diff -- --wait` in calls of at most 170 s. Say the same in the reason of `scripts/hooks/guard-wait-loop.mjs`, which names 300000 and 600000 ms to every agent. In `.claude/agents/worker.md`, where it gives the 175000 ms, add that a long check goes alone in its message, since the Bash calls of one message run one after another and the turn lasts their sum.
   - **Confidence:** high
   - **Tier:** `unattended`
   - **Probe:** `worker: bash /engine-diff -- --diff/` or `hook long-turn`
2. **For finding 2:** a sizing nudge when an owner starts a `worker`: a hook counts the tokens of the test files the prompt names and says so past about 25k. The rule is in `phase-owner.md` already (OPT-098), and this owner did not follow it.
   - **Confidence:** medium
   - **Tier:** `opportunity: leaf-sized-past-its-context, about 800k weighted tokens and up to 25 critical-path minutes`
3. **For finding 3:** in `docs/meta/procedures/conducting.md#running-with-subagents` (*The prompt*), let the brief of a leaf that edits only test files say *no `verify -- --changed`* when several such leaves run at once: the leaf ends with `npm run -s typecheck` and `npm test -- FILE`, and the owner runs one scoped check after the merge. The page allows this now only for a change that one tool writes.
   - **Confidence:** medium
   - **Tier:** `needs-user: it drops a check each leaf runs now`
   - **Probe:** `report /scoped checks? waited/i`
4. **For finding 4:** a leaf whose change should move no reading leaves `engine-diff` to the owner's run after the merge.
   - **Confidence:** medium: a difference found after the merge costs more runs to trace to its leaf
   - **Tier:** `opportunity: unit-engine-diff-queue, about 8 critical-path minutes`
5. **For finding 5:** a warning in `scripts/hooks/procedure-at-edit.mjs` on a run of `retie-docs` with `--forms`: before a whole `npm test` on the retied tree, read the retie's last lines for a step that `failed`, and run one test file that loads the tables, such as `src/interpret/translate.test.ts`; when most of its tests fail on one error, fix that first. A script that runs the retie keeps its exit code (no `|| true`).
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /retie-docs -- --forms/`

## Open questions

- **Finding 3:** should the leaf drop its scoped check, or only typecheck before it? The typecheck alone saves most of the reruns, about 3 minutes; dropping the check saves about 12, and its lints then fail at the owner's check. **Recommendation:** drop it for leaves that edit only test files (**medium**).

## Ledger watch

OPT-039: not exercised, the match is a `git worktree list`; the trade trees were not for round-trip runs
OPT-051: helped, 19 `diagnose-background` fires; the leaves looked at waited on the output in bounded calls; 0 `deny-stdin-read` fires, and no heredoc call was seen to hang
OPT-065: not exercised, all 5 `lookup-chain` fires were in workers, none in a phase owner
OPT-071: not exercised, all 5 `lookup-chain` fires were in workers, none in a phase owner
OPT-085: not exercised, P3 started 8 leaves and P4 7, within the leaf cap of 8, and no nudge fired; the memory guard still stopped 2 scoped checks in P4
OPT-094: helped, 1 deny (P3 leaf a734dca1 call 9); its next command read slices of its own test log, and it did not reread the output whole with `limit`
OPT-098: no effect, P3's two test-rewriting leaves read about 48k and 38k tokens by `outline --cluster`, over the quarter (25k), and both stopped at their context threshold; P4's seven smaller ones peaked at 95k to 138k and all finished
OPT-101: not exercised, the match is P1's handoff before its first edit, and no phase parked
OPT-108: not exercised, no leaf's engine edit changed a reading
OPT-123: not exercised, no `lookup-chain` fire in a phase owner
OPT-130: not exercised, the 1 `guard-long-read` fire was on a saved tool output, not a page
OPT-131: promote, C8 (a3957ea7) computed its fork's base record: its turn blocked 11.6 minutes on the phase's critical path, and the next call wrote 187k again
OPT-152: not exercised, the pack has no *Machine stops* section, and no gap looked at was a stop
OPT-153: not exercised, no agent was seen to write a foreign-word fence in a grammar page
OPT-154: harm, by its **Harm:** line: in P4 (call 49) `--changed --lints` passed first time (192 s) and the scoped check passed right after, so the lint round caught nothing
OPT-161: not exercised, every full verify passed
OPT-174: no effect, P1 slept 200 s on a whole-suite run (call 50) after two shards had shown 0 passed
OPT-189: helped, P4's shared brief gave the scoped check a call of its own and no P4 leaf was refused; in P3, whose brief did not, `guard-long-output` refused 2 leaves
OPT-195: not exercised, the owners grouped their long failure lists with scripts and sorted no examples by hand
OPT-215: helped, P2 and P3 were warned past 300k and went from the last cluster to `engine-diff` and the full `verify`, which passed first time
OPT-220: not exercised, the Definition of Done names no scoped check
OPT-221: helped, the leaves gave `verify -- --changed` 175000 ms but for two calls, and P4's 7 leaves wrote no context again. P3's leaves did 5 times (1.18M), on `engine-diff` at 600000 ms and on several runs in one message (finding 1)
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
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
OPT-209: not exercised, probe matched nothing
OPT-212: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-216: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
