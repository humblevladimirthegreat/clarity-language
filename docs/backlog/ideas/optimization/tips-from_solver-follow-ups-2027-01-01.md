# Tips from the run of `solver-follow-ups-2027-01-01.md`

**Status:** IDEA, 2027-01-02

Three phases, 383 minutes, 47.6M weighted tokens, $145.64, 35 subagents, which took 86% of the spend. P1 is `ab357517`, P2 `a4642a9f`, P3 `a5cc4e36`.

## Problem

Token findings:

1. **Leaves sent two or three long checks or waits in one message, outlived their 5-minute prompt cache, and wrote their whole context again**: 14 calls in 12 leaves, 3.91M weighted tokens, where about 350k would do (high confidence).
   - P1: C3 (calls 76 and 82), C1A (58, 65), C4B (59), C6 (56), C7 (78), C8B (87), C9 (51), C10 (56), C1B (57). P2: C17 (64). P3: C19A (66), C19B (56). Each cost 225k to 342k.
   - The single calls kept to the limits of 175 s and 170 s. But the calls of one message run one after another: a check that moves to the background at 175 s and a wait of 170 s are already 5.8 minutes. C3 sent three waits of `engine-diff -- --wait` in one message (calls 73 to 75, 8.9 minutes).
   - The `long-turn` nudge fired in 13 leaves, each time after the turn, when the cost was already due. The brief said "each in a Bash call of its own, one after another", not one a message.
2. **The leaves could not see the differences their rules made in pairs of rules, so a third phase fixed them**: phase 3, 8.19M and 96 minutes, of which about 3M and 50 minutes could be spared (high confidence on the cause, low on the amounts).
   - The brief gave `truth-check -- --rows`, which asks no pairs. The whole truth check at the end of P2 (call 100) then found 106 differences, most of them made by this story's own rules.
   - P3 mapped them from the start (calls 7 to 35), and five fresh leaves read solver files again for 950k to 1.65M each. Fixing the differences was needed work; reading in again was not.
   - For those leaves the owner wrote `tmp/scratch/p3/pairs-list.ts` (calls 29 and 30), which lists every pair with the rules it is built from in 10 s, and they asked only the pairs that held their words with `--sentences`.
3. **First-wave leaves held two unrelated faults each, and two of them built nothing**: about 1.1M (high confidence on the cause, medium on the amount).
   - Six of the eight stopped at their context threshold with work left. C1 (615k) and C8 (646k) read for both their items and made no edit. C1A, C1B and C8B then did the work for 4.7M.
   - The rule in `.runner/agents/phase-owner.md` allows two, and one for an item that adds a table row. C4, C5, C6, C9 and C10 had two items and new rows all the same, and C1 and C8, which had no new row, did worst.
   - In P2's first wave each leaf had one fault, and seven of eight finished.
4. **The owners settled merge conflicts by hand where both sides had mostly only added lines**: P1 calls 70 to 76, P2 calls 34 to 43, P3 calls 44 to 50, about 660k at 130k to 280k of context, where about 200k would do (medium confidence: some conflicts were real).
   - P2 says of four files, "Each conflict is a plain union of two additions" (call 40). P1 wrote a script for import lists that both sides had changed (call 74).
5. **Leaves searched the log of a scoped check that failed as expected, to learn whether anything else was in it**: 17 calls in 13 leaves, about 400k, where about 60k would do (high confidence on the cause, medium on the amount).
   - C15 (47), C1A (68), C4B (64), C7 (82 to 84), C8B (93), C9B (80), C1B (59), C5B (79), C11 (56), C13 (78), C14C (57), C17B (57), C17 (68, 70, 71).
   - The brief says that the `grammar rows` job fails on stamps, generated blocks and claims not compared, "and nothing else". `verify` counts the claims on one line, but stale stamps still fill the short list (one P3 leaf reports "42 new, all in `grammar rows`, from the stale stamps"), so a leaf cannot see that nothing else is there.
6. **The word test threw without naming the sentence**: P2 calls 87 to 92, about 190k, where about 30k would do (medium-high confidence). The owner rebuilt its setup in a scratch script, over three tries, to find what crashed (`zul hual vowurol.`).

Time findings:

7. **C3, the slowest leaf of P1's first wave, waited about 28 minutes for one `engine-diff` of 18 seconds** (calls 65 to 76, 01:14 to 01:42), and the second wave waited for C3: about 25 critical-path minutes (high confidence on the wait, medium on the saving).
   - Six leaves each ran their own. They queued on the parent checkout's lock, and C10's, ahead of C3's, waited 9.6 minutes for the machine's heavy slot. In P3 the brief left `engine-diff` to the owner, who ran it once after the merge (call 59, 1.6 minutes), and no leaf waited for it.
   - The leaves' runs were not useless: C1A's (calls 57 to 61) showed check-backs its fix had changed by mistake.
8. **The owners waited for the whole truth check**: about 20 minutes in P3 (calls 68 to 72) and 7.8 in P2 (call 98), with nothing else to do (high confidence on the cause, medium on the minutes). The Definition of Done asks for that run, so only its speed is a waste.

Not counted: 24 leaves read `translate.ts` after another had (79 calls, 903k of carry). They read ranges, as the brief asked.

## Sketch

1. **For finding 1:** extend the *Chained checks* rule of `.runner/node_modules/story-runner/src/hooks/guard-long-output.mjs`, which judges one call, to an earlier check or wait loop of the same message, as the opportunity describes. Count `engine-diff -- --wait` and `truth-check` too. Medium-high confidence.
   **Tier:** `opportunity: leaf-checks-outlast-prompt-cache, about 3.56M weighted tokens`
2. **For finding 2:** a flag `--pairs-of ID…` on `scripts/truth-check.ts`: only the pairs built with a rule of these grammar rows, an even sample of about 3000 when there are more, with the count of those left out. The filter goes beside `pairsSaying` in `scripts/lib/truth-check-run.ts`; each pair's `builds` already names its rules. The `interpret-tests` warning in `scripts/hooks/edit-advice.mjs` then names it beside `--rows`, for a change to the solver or to a row's `truth`. Time it on `joinSeries.not` first. Medium confidence.
   **Tier:** `unattended`
   **Probe:** `worker: bash /truth-check -- [^;&|]*--(?:rows|pairs-of)/`
3. **For finding 3:** tighten the *Solver and reader items* line of `.runner/agents/phase-owner.md` to one fault a leaf, with or without a table row; a second only when it runs through the same functions. Give this run as the reason in place of the old one: with two faults each, six of eight stopped and two built nothing; with one each, seven of eight finished. It replaces OPT-319's limit. Medium-high confidence.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /unit-worktree -- add/`
4. **For finding 4:** the opportunity's `--union FILE` for `unit-worktree -- merge`, for several files, and only where both sides added lines. Medium confidence.
   **Tier:** `opportunity: unit-merge-same-spot-additions, about 450k weighted tokens`
5. **For finding 5:** in `cappedKeyLines` of `scripts/verify.ts`, fold the stale stamps of the `grammar rows` job into one counted line, as the claims not compared are, and, when nothing else is new, say so. The check still fails, and `verify -- --last` still lists every key. Medium confidence.
   **Tier:** `unattended`
   **Probe:** `worker: bash /verify -- --last|verify-last\.log/`
6. **For finding 6:** have `scripts/word-test.ts` catch a throw, print the sentence and the first lines of the stack, go on, and exit 1, as `truth-check` does. Medium-high confidence.
   **Tier:** `opportunity: oracle-failure-traced-by-script, about 160k weighted tokens`
7. **For finding 7:** leave `engine-diff` out of the brief of leaves that run at once, and have the owner run it once after the merge, as P3 did. It drops a check from each leaf. Medium confidence.
   **Tier:** `opportunity: unit-engine-diff-queue, about 25 critical-path minutes`
8. **For finding 8:** no new fix; the opportunity's key by program would keep the answers that a late fix does not move. Low confidence on the saving.
   **Tier:** `opportunity: solver-change-asks-every-question, about 28 critical-path minutes`

## Open questions

1. **Finding 1: refuse the second check, or shorten each wait?**
   - (a) Refuse it, as sketch 1 says.
   - (b) Lower the two limits to 140 s and 135 s, so that two in one message fit in 5 minutes. It costs about one more waiting turn (27k) a long check, does nothing for three in one message, and changes text in both repositories.
   - **Recommendation:** (a), medium-high confidence. With this run the cause stands at about 7.1M over seven retros, so it is worth a story of its own now.
2. **Finding 7: should a leaf keep `engine-diff` when it runs alone?**
   - **Recommendation:** yes, medium confidence. It waits on no other leaf then, and it does find faults (C1A).

## Ledger watch

OPT-025: not exercised, the leaves that read the verify log looked for stamps and claims not compared, none for a `no verdict` sentence
OPT-039: not exercised, P3's worktree at an earlier commit compared solver answers (call 13), not round-trip runs
OPT-046: not exercised, the 13 leaves that read the log looked at expected stamps and claims, not at keys a baseline had missed
OPT-107: not exercised, the prompts gave the leaves their row numbers and no owner renumbered a row
OPT-131: not exercised, the long waits were for locks (C3, about 28 minutes), not for a base record; the three saves ran for 1.2 to 3.3 minutes
OPT-154: not exercised, no owner ran a scoped check; the matches are the text of briefs and handoffs
OPT-161: not exercised, P1's first full verify failed on two tests the recording step had not run
OPT-182: not exercised, the one fixture edit changed an answer in an existing file and added no Ageben
OPT-195: not exercised, P3's list of 106 was the engine's own output, grouped by script
OPT-207: not exercised, P1 call 54 confirmed stamps, with no long check seen to run on past a failed one
OPT-222: not exercised, `truth-check` now takes 4 jobs by default, so no leaf needs to pass it
OPT-224: no effect, the `engine-diff` calls kept to 175 s, but messages held two or three checks or waits, and 14 calls in 12 leaves wrote the whole context again (3.91M)
OPT-229: not exercised, no solver change was seen reverted because a test had settled the answer
OPT-254: not exercised, no verify failed on a cite
OPT-261: not exercised, `engine-diff` ran beside the truth check in P2 and P3 and no change was taken back
OPT-266: not exercised, P2 searched for its section once (call 52)
OPT-281: no effect, 13 leaves still searched the log after a scoped check, about 400k, now because stale stamps fill the list
OPT-282: not exercised, no owner looked for sentences with no claim
OPT-310: not exercised, the match is the text of a brief
OPT-311: not exercised, P1's first full verify failed on stale read-by blocks, but on a claim and two tests too
OPT-315: no effect, only four leaves ran the row check (C9, C14C, C17B, C19B)
OPT-317: not exercised, no owner ran a scoped check on its last cluster
OPT-319: no effect, the eight first-wave leaves had two items each, five of them with new rows; six stopped with work left and two built nothing
OPT-320: helped, 13 leaves ran tests under `src/argument/`, and no full verify failed on one
OPT-327: not exercised, the owners recorded only the test files the branch had changed
OPT-329: helped, the owners' generator script wrote the exceptions page, and no verify failed on it
RUN-051: helped, one stdin read denied (C19C) and 92 background diagnoses, with no heredoc call seen hanging
RUN-060: not exercised, no refill
RUN-065: helped, after 20 fires only one later chain was flagged (C19A calls 57 to 60, 49k)
RUN-071: helped, one owner fire (P3), and no owner chain flagged after it
RUN-081: not exercised, no phase ended without its report
RUN-083: helped, it stopped two of this story's jobs at the memory floor (C1B's `engine-diff`, P2's baseline); C1B ran its own again and it passed
RUN-085: not exercised, no wave went over the leaf cap of 8
RUN-097: not exercised, every wave fitted under the cap and started at once
RUN-098: not exercised, no leaf rewrote tests
RUN-101: not exercised, no parked handoff
RUN-123: not exercised, no owner past 150k made ten one-search turns
RUN-132: not exercised, the leaves that stopped were too large by their items, not by a cluster's files (finding 3)
RUN-152: not exercised, the pack has no *Machine stops* section
RUN-273: not exercised, no scratch search or solver ran to its timeout
RUN-285: not exercised, no cluster made a shared function refuse more
RUN-288: helped, all 31 leaves that shared the brief printed it with `cat`
RUN-300: helped, the ready leaves of each wave started in one message before the owner's first edit of the code
RUN-307: no effect, `long-turn` fired in 13 leaves; the brief asked for a call of its own, not a message of its own
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
OPT-328: not exercised, probe matched nothing
OPT-330: not exercised, probe matched nothing
OPT-332: not exercised, probe matched nothing
OPT-333: not exercised, probe matched nothing
OPT-334: not exercised, probe matched nothing
OPT-335: not exercised, probe matched nothing
OPT-336: not exercised, probe matched nothing
OPT-337: not exercised, probe matched nothing
OPT-338: not exercised, probe matched nothing
RUN-026: not exercised, probe matched nothing
RUN-027: not exercised, probe matched nothing
RUN-038: not exercised, probe matched nothing
RUN-062: not exercised, probe matched nothing
RUN-074: not exercised, probe matched nothing
RUN-075: not exercised, probe matched nothing
RUN-084: not exercised, probe matched nothing
RUN-093: not exercised, probe matched nothing
RUN-094: not exercised, probe matched nothing
RUN-095: not exercised, probe matched nothing
RUN-096: not exercised, probe matched nothing
RUN-103: not exercised, probe matched nothing
RUN-104: not exercised, probe matched nothing
RUN-110: not exercised, probe matched nothing
RUN-111: not exercised, probe matched nothing
RUN-112: not exercised, probe matched nothing
RUN-119: not exercised, probe matched nothing
RUN-121: not exercised, probe matched nothing
RUN-150: not exercised, probe matched nothing
RUN-151: not exercised, probe matched nothing
RUN-196: not exercised, probe matched nothing
RUN-197: not exercised, probe matched nothing
RUN-198: not exercised, probe matched nothing
RUN-206: not exercised, probe matched nothing
RUN-209: not exercised, probe matched nothing
RUN-214: not exercised, probe matched nothing
RUN-242: not exercised, probe matched nothing
RUN-247: not exercised, probe matched nothing
RUN-248: not exercised, probe matched nothing
RUN-250: not exercised, probe matched nothing
RUN-251: not exercised, probe matched nothing
RUN-253: not exercised, probe matched nothing
RUN-259: not exercised, probe matched nothing
RUN-268: not exercised, probe matched nothing
RUN-269: not exercised, probe matched nothing
RUN-274: not exercised, probe matched nothing
RUN-279: not exercised, probe matched nothing
RUN-280: not exercised, probe matched nothing
RUN-287: not exercised, probe matched nothing
RUN-289: not exercised, probe matched nothing
RUN-298: not exercised, probe matched nothing
RUN-301: not exercised, probe matched nothing
RUN-302: not exercised, probe matched nothing
RUN-303: not exercised, probe matched nothing
RUN-304: not exercised, probe matched nothing
RUN-305: not exercised, probe matched nothing
RUN-306: not exercised, probe matched nothing
RUN-308: not exercised, probe matched nothing
