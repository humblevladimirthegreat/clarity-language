# Tips from the run of `runner-machinery-follow-ups-2027-01-01.md`

**Status:** IDEA, 2027-01-02

Three phases, no subagents, 93 minutes in the owners and 7.3 between them, 6.4M weighted tokens, $19.93. P1 is `a7c5674a`, P2 `ac2726e0`, P3 `ad6c7601`.

## Problem

Token findings:

1. **No context line came after a commit in the runner's worktree, and two owners read on** (P2 calls 48 to 52, P3 calls 52 to 68): about 400k weighted tokens avoidable (high confidence on the missing line, medium on the amount).
   - P2 made its four cluster commits in the runner's worktree and got no *Context after this commit* line at any. After C6's commit its context was at about 281k of 300k. It then read C3's files (calls 49 to 52 cost 169k, and the results of calls 48 to 52 another 61k in carry), got the warning at 301k, and handed C3 off unstarted. P3 read the same files again. An `outline --cluster` of C3 and a handoff would have cost about 30k.
   - P3 committed the first of C3's three parts there at about 259k, again with no line. It read for the next parts up to 317k, where the warning came, edited at 340k, and was compacted at 371k (75 s). Calls 52 to 68 cost about 640k, and calls 70 to 83 read parts of the same files again. A handoff after the first part would have saved about 200k, a new owner's start taken off.
   - Both P1 and P3 did get the line at commits in their own checkout.
2. **Lookups went one a turn past 180k of context** (P1 calls 41 to 44, and 74 to 76): about 213k weighted tokens, of which about 120k avoidable (medium confidence).
   - Calls 41 to 44 looked for the commit of one ledger entry, OPT-039. It is a deferred entry, so its commit is the one that added its tips file, as the owner saw at call 47.
   - Calls 74 to 76 looked for the lock's path and the rehearsal's tests. The `lookup-chain` nudge came after call 74, its second fire, and two more single lookups followed.

Time findings:

3. **The gate after a handoff repeated the check that the owner had just passed, and then ran the whole `npm test`** (after P1, 5.2 minutes; after P2, 2.1): 7.3 critical-path minutes, where under 1 would do (high confidence on the time, medium on the fix).
   - The project's part of this branch is Markdown and one `.tsv` line, so each owner's whole check was `verify -- --since main`. P2's passed in 97 s, and the gate began seconds after its report.
   - The gate reuses only a full `verify` (`tmp/state/verify-last-full.json`), which such an owner never runs. So it ran the scoped check again (about 85 and 77 s), then `scripts/test.mjs` (215 and 43 s).

## Sketch

1. **For finding 1:** no new fix. `hooks-and-procedure-follow-ups-2027-01-01.md` already holds it, from `tips-from_runner-changes-anywhere.md` sketch 1: `committed` in `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs` also takes a `git commit` in the checkout that the command's `cd` or `git -C` names. This is a further run with the same cause, in two of its phases. High confidence.
   **Tier:** `needs-user: the fix waits as an item of the story hooks-and-procedure-follow-ups-2027-01-01, so a second one is not to be applied from here`
2. **For finding 2:** no new fix. RUN-065 and RUN-071 target it and are `regressed`, so they wait for the user; the watch lines below hold this run's evidence. Medium confidence.
   **Tier:** `needs-user: RUN-065 and RUN-071, the nudges for this cause, are regressed and wait for the user's ruling`
3. **For finding 3:** a passing `verify -- --since main` leaves a record of its commit and base, and `verify -- --since main --reuse` (`reuseSince` in `scripts/verify.ts`, `scripts/lib/verify-reuse.ts`) takes it over when only the handoff and the follow-ups changed since. For a branch whose changes are all outside what the tests read, its result also stands for the whole check, so that the gate skips `npm test`. Medium confidence.
   **Tier:** `opportunity: gate-repeats-since-check, about 7 critical-path minutes per run of three phases whose branch needs only the --since check`

## Open questions

- **Finding 3: how much may the gate take over?**
  - (a) The scoped check alone: about 2.7 of the 7.3 minutes, and `npm test` still runs.
  - (b) Both, when every changed path is one that no test outside the scoped check's own list reads.
  - **Recommendation:** (a) first, high confidence, since it skips nothing that has not run. (b) is for the user, low confidence: tests read some of the pages and the ledger, so the scoped check's list of test files has to be shown complete first.

## Ledger watch

OPT-154: not exercised, no owner ran `verify -- --changed`; the probe matched the handoff's text
OPT-195: not exercised, no owner sorted a list of over 100 examples; the scripts in `tmp/scratch/` were edits of code and of the ledger
OPT-317: not exercised, trigger not met: no scoped check ran over 5 minutes, and no full `verify` ran; the probe matched the handoff's text
OPT-347: not exercised, each of the three `verify -- --since main` runs came after the owner had committed its changes
RUN-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no heredoc call hung
RUN-060: not exercised, no refill ran and no owner called `follow-ups-prune --stale`; the probe matched code and commit messages about the command
RUN-065: no effect, 3 fires (P1 twice, P3 once); after P1's second (call 74) calls 75 and 76 were single lookups again, in a chain flagged at 69k; after P1's first and P3's the next calls were parallel or an edit
RUN-071: no effect, the second fire came (P1, call 74), and the chain it fired in went on for two more turns, about 68k
RUN-083: not exercised, the guard stopped no job; the probe matched edits of the guard's own code
RUN-110: not exercised, no session raised the store version; `record-git -- --all --check` ran for changed git calls
RUN-123: not exercised, trigger not met: P1's longest run of lookup turns past 150k was about 7 (calls 40 to 47), most with several searches in one command
RUN-152: not exercised, the pack has no *Machine stops* section, and no wait looked like a stop
RUN-242: not exercised, trigger not met: no call of P3 after its compaction (call 68) was seen doing what an earlier warning told it not to do
RUN-285: not exercised, the one `outline --cluster` call that the probe matched (P2 call 49) sized C3, which makes no shared function refuse more
RUN-300: no effect, P2 printed the leaf rules (call 8) and got the warning, then started no leaf and built C2, C5, C4 and C6 itself, one after another, in 21 minutes
RUN-301: helped, the warning came after P1's call 55, and the owner ran `main-commit-scan.test.ts` by name at call 56, where it failed; the runner's whole check then passed first time (call 65)
RUN-302: not exercised, no owner ran `token-report --retro`; the probe matched the handoff's text
RUN-303: helped, P3 recorded the scenes with `npm run record-runs -- --all` in the runner's worktree (call 106), since the story asked for every one, and a script showed that all 94 changed lines gained one heading only
RUN-304: not exercised, no runner test file hung; 6 of the 23 runner test calls passed `--test-timeout`
RUN-306: helped, the warning reached all three owners, each ran `record-git -- --all --check` (P2 right after its last cluster's commit, not before), and no later check failed on a stale recording
RUN-308: helped, P2 and P3 opened the next part's code only after the commit before it; P3's compaction came from the reads of finding 1
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
OPT-311: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
OPT-327: not exercised, probe matched nothing
OPT-328: not exercised, probe matched nothing
OPT-329: not exercised, probe matched nothing
OPT-330: not exercised, probe matched nothing
OPT-332: not exercised, probe matched nothing
OPT-333: not exercised, probe matched nothing
OPT-334: not exercised, probe matched nothing
OPT-335: not exercised, probe matched nothing
OPT-336: not exercised, probe matched nothing
OPT-337: not exercised, probe matched nothing
OPT-338: not exercised, probe matched nothing
OPT-339: not exercised, probe matched nothing
OPT-340: not exercised, probe matched nothing
OPT-341: not exercised, probe matched nothing
OPT-342: not exercised, probe matched nothing
OPT-343: not exercised, probe matched nothing
OPT-344: not exercised, probe matched nothing
OPT-345: not exercised, probe matched nothing
OPT-346: not exercised, probe matched nothing
OPT-348: not exercised, probe matched nothing
OPT-349: not exercised, probe matched nothing
OPT-350: not exercised, probe matched nothing
OPT-351: not exercised, probe matched nothing
OPT-352: not exercised, probe matched nothing
RUN-026: not exercised, probe matched nothing
RUN-027: not exercised, probe matched nothing
RUN-038: not exercised, probe matched nothing
RUN-062: not exercised, probe matched nothing
RUN-074: not exercised, probe matched nothing
RUN-075: not exercised, probe matched nothing
RUN-081: not exercised, probe matched nothing
RUN-084: not exercised, probe matched nothing
RUN-085: not exercised, probe matched nothing
RUN-093: not exercised, probe matched nothing
RUN-094: not exercised, probe matched nothing
RUN-095: not exercised, probe matched nothing
RUN-096: not exercised, probe matched nothing
RUN-097: not exercised, probe matched nothing
RUN-098: not exercised, probe matched nothing
RUN-101: not exercised, probe matched nothing
RUN-103: not exercised, probe matched nothing
RUN-104: not exercised, probe matched nothing
RUN-111: not exercised, probe matched nothing
RUN-112: not exercised, probe matched nothing
RUN-119: not exercised, probe matched nothing
RUN-121: not exercised, probe matched nothing
RUN-132: not exercised, probe matched nothing
RUN-150: not exercised, probe matched nothing
RUN-151: not exercised, probe matched nothing
RUN-196: not exercised, probe matched nothing
RUN-197: not exercised, probe matched nothing
RUN-198: not exercised, probe matched nothing
RUN-206: not exercised, probe matched nothing
RUN-209: not exercised, probe matched nothing
RUN-214: not exercised, probe matched nothing
RUN-247: not exercised, probe matched nothing
RUN-248: not exercised, probe matched nothing
RUN-250: not exercised, probe matched nothing
RUN-251: not exercised, probe matched nothing
RUN-253: not exercised, probe matched nothing
RUN-259: not exercised, probe matched nothing
RUN-268: not exercised, probe matched nothing
RUN-269: not exercised, probe matched nothing
RUN-273: not exercised, probe matched nothing
RUN-274: not exercised, probe matched nothing
RUN-279: not exercised, probe matched nothing
RUN-280: not exercised, probe matched nothing
RUN-287: not exercised, probe matched nothing
RUN-289: not exercised, probe matched nothing
RUN-298: not exercised, probe matched nothing
RUN-305: not exercised, probe matched nothing
RUN-307: not exercised, probe matched nothing
