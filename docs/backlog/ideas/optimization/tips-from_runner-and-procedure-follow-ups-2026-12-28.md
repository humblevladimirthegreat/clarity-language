# Tips from the run of `runner-and-procedure-follow-ups-2026-12-28.md`

**Status:** IDEA, 2026-12-28

## Problem

Two phases, 28 minutes, $8.25, 2.6M weighted tokens, no subagents. Phase 1 (P1) is `a79de89c`, phase 2 (P2) is `a16d46a3`. No time finding: the only waits were the checks each phase needed, and no wait on the heavy lock.

1. **Phase 1 read the code of clusters it then handed on (about 120k weighted, medium confidence on the cause, low on the figure).** P1 had 26 items to check and stood at 278k of context when it began C1, its one cluster, a small one (3k of file tokens). Before the preflight commit it read, mostly by `cat` and `sed -n` in Bash, the code and pages of C2 to C6: 330 lines of `run-queue.ts` (call 12), recorded scenes whole (13), `run-queue-standing.ts` and `machine-stops.ts` whole (14), three long ranges of `run-queue-phases.ts` and `backlog-queue.ts` (16), wide greps for the store's events (18, 27), `test-doc-reads.ts` (21), `backlog-commands.ts` (26), `story-states.ts` and `backlog-store.ts` (29, 30), and hook files (20, 34). With calls 15, 28 and 32 that is about 207k of carry. Whether an item still holds needed a grep, `git log` on the named file and the named function, about 85k. P2 then read the main ranges again to edit them: `run-queue-phases.ts` (call 10), `backlog-commands.ts` (11), `run-queue-standing.ts` (31) and `test-doc-reads.ts` (42).
2. **A second copy of `AGENTS.md` in each owner (about 85k weighted, high confidence on the cause, medium on the size).** The first Read under the run worktree (P1 call 4, P2 call 4) added the worktree's `AGENTS.md`, about 40,000 characters or 11k tokens, beside the main checkout's copy both owners already held. Carried to the end of the phase it cost about 35k in P1 (18 more API calls) and 50k in P2 (33 more). It should cost nothing.

## Sketch

1. **Design a cluster in the phase that builds it** (for Problem 1). The entry's own fix stands: a read hook that answers a long read of a code file before the preflight commit with its outline. This run adds a case for it: in a story of many follow-ups, the preflight only has to settle whether each item holds, and the design of a cluster P1 can't start can wait for the phase that reads its files anyway. Confidence: medium on the cause, low on the shape.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 120k weighted tokens per run
2. **Keep the worktree's `AGENTS.md` out of an owner that has the main checkout's** (for Problem 2). As the entry says: a `claudeMdExcludes` pattern for `.claude/worktrees/*/AGENTS.md` in `.claude/settings.json`, once tried, or the run worktree as the owner's cwd. Confidence: medium.
   - **Tier:** opportunity: worktree-agents-md-reloaded, about 85k weighted tokens per run (two phases)

## Open questions

1. **Should a preflight design every cluster (sketch 1)?** Either P1 writes each cluster's design in the handoff, as here, or it writes only the items that hold, their files and any decision that crosses clusters. **Recommendation:** the second when the story is a list of unrelated follow-ups, since its clusters share no design. Confidence: low, from one run: P2 built five clusters from P1's designs without a wrong turn, and what those designs saved it was not measured.

## Ledger watch

- OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire; the heredoc calls of both owners ran without a timeout
- OPT-060: not exercised, P2 read `follow-ups.md` to remove one item; no refill ran
- OPT-125: not exercised, no test file was deleted
- OPT-152: not exercised, the pack has no *Machine stops* section, and the heavy lock was waited on for 0.0 min
- OPT-154: helped, P2 ran `--changed --lints` once (call 57, 39 s, passed) on C5 and C6, which edit docs, and went on to the full `verify` (153 s, passed); no scoped check failed on a lint job alone
- OPT-161: not exercised, trigger not met: the recording step named a failing test (P2 call 45), the owner fixed it, and the full `verify` passed
- OPT-195: not exercised, trigger not met: no list of examples was sorted; the matches are edit scripts
- OPT-229: not exercised, trigger not met: the solver was not changed; the match is a warning's text in an edit script
- OPT-242: not exercised, trigger not met: no owner was compacted
- OPT-245: helped, the `--lints` run (P2 call 57) warned that `edit-advice.test.ts` had no current record, the next call recorded it with `--since main`, and the gate refused nothing
- OPT-259: not exercised, no recording of every test ran; P2's one `--write` with no file tested the new refusal and exited 2
- OPT-261: not exercised, trigger not met: no `engine-diff` ran; the match is text in an edit script
- OPT-285: helped, C4 makes `test-doc-reads -- --write` refuse a call with no file, and P1's `outline --cluster` call (36) listed the two tests that broke or changed (`nudge-scratch-wait.test.ts`, `full-check-records.test.ts`); C4 grew the context by about 16k
- OPT-292: no effect, the line named `edit-advice.test.ts` (P2 call 57); the owner did not run the command as given, and the test ran only through the recording that the next line asked for; the full `verify` passed
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-065: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-071: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-085: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing
- OPT-121: not exercised, probe matched nothing
- OPT-123: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-132: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-150: not exercised, probe matched nothing
- OPT-151: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-196: not exercised, probe matched nothing
- OPT-197: not exercised, probe matched nothing
- OPT-198: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-206: not exercised, probe matched nothing
- OPT-207: not exercised, probe matched nothing
- OPT-209: not exercised, probe matched nothing
- OPT-213: not exercised, probe matched nothing
- OPT-214: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-218: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-224: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-239: not exercised, probe matched nothing
- OPT-240: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-247: not exercised, probe matched nothing
- OPT-248: not exercised, probe matched nothing
- OPT-249: not exercised, probe matched nothing
- OPT-250: not exercised, probe matched nothing
- OPT-251: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-253: not exercised, probe matched nothing
- OPT-254: not exercised, probe matched nothing
- OPT-255: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-258: not exercised, probe matched nothing
- OPT-260: not exercised, probe matched nothing
- OPT-262: not exercised, probe matched nothing
- OPT-264: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-266: not exercised, probe matched nothing
- OPT-268: not exercised, probe matched nothing
- OPT-269: not exercised, probe matched nothing
- OPT-271: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-273: not exercised, probe matched nothing
- OPT-274: not exercised, probe matched nothing
- OPT-275: not exercised, probe matched nothing
- OPT-276: not exercised, probe matched nothing
- OPT-277: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-279: not exercised, probe matched nothing
- OPT-280: not exercised, probe matched nothing
- OPT-281: not exercised, probe matched nothing
- OPT-282: not exercised, probe matched nothing
- OPT-283: not exercised, probe matched nothing
- OPT-284: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-287: not exercised, probe matched nothing
- OPT-288: not exercised, probe matched nothing
- OPT-289: not exercised, probe matched nothing
- OPT-290: not exercised, probe matched nothing
- OPT-291: not exercised, probe matched nothing
- OPT-293: not exercised, probe matched nothing
- OPT-294: not exercised, probe matched nothing
- OPT-295: not exercised, probe matched nothing
- OPT-296: not exercised, probe matched nothing
- OPT-297: not exercised, probe matched nothing
