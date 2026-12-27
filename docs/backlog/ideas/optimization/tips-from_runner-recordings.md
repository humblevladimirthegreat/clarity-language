# Tips from the run of `runner-recordings.md`

**Status:** IDEA (2026-12-27)
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md)

Two phases, 49 minutes, 3.2M weighted tokens, no subagents. Both findings are causes the ledger already holds as open opportunities.

## Problem

1. **Code read wider than its use while mapping** (about 130k weighted tokens avoidable, medium confidence on the cause, low on the amount). Carry of each read:
   - P1 call 27: one `sed` range over `run-queue-procs.ts` printed most of the file, where a few types were wanted (32k; about 7k would do).
   - P2 calls 12 and 13: most of `run-queue-world.ts` from a saved output (45k; about 15k would do). P1 had read the file whole (calls 10 and 11, 53k), and the handoff's *Facts* describe the recorder and the scene helpers, not the world's options.
   - P2 calls 9, 10 and 14: five test and scene files, whole or in long ranges (89k; about 40k would do). The handoff named the test and often the helper for each scene to add.
   - P2 call 22: the names of the runner's tests, read back from a saved output (36k; about 10k would do). P1 had printed such a list (call 23, 33k) and written the scenes left into the handoff from it.
2. **A claim checked only as the full `verify` ran** (about 63k weighted tokens and 1.5 critical-path minutes, high confidence on the cause, medium on the saving). P2 wrote in `run-recordings.md` that a phase owner that fails stops the story at the same check as `stop-phase-exit` (call 56), and committed it. It read the code behind that claim in the same call as the full `verify` (call 57, 143 s) and the next one (call 58). The claim was false, so the case got a scene of its own, with a second commit (call 61, 33k) and a second full `verify` (call 62, 30k, 67 s). The scene and its scoped check were needed either way; read before call 56, the code would have saved the second commit and `verify`.

## Sketch

1. **Read the named declarations only.** The open opportunity's fix stands: a read hook that answers a long read of a code file with its outline. This run adds one case for it: a file an earlier phase read whole and left out of its handoff's *Facts*. Confidence: low on the shape.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 130k weighted tokens
2. **Settle what a page claims before the full `verify`.** The open opportunity's sentence should also cover a claim about the code that the last cluster writes into a page: read the code behind it before the commit. Confidence: medium.
   - **Tier:** opportunity: noticed-fault-settled-after-full-verify, about 63k weighted tokens and 1.5 critical-path minutes

## Open questions

None: each fix's shape is the open opportunity's own question.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 30 matched heredoc calls, none timed out
OPT-060: not exercised, no follow-ups refill; P2 only read the end of the list and added two items
OPT-152: not exercised, no *Machine stops* section, and 0.0 min of lock waits in both phases
OPT-154: harm, by its **Harm:** line: in P2's C5 `--changed --lints` passed first time (39 s) and the scoped check then passed at once (74 s), so the lint round caught nothing; P1 committed C2 on a `--lints` pass (40 s) and two named test files, with no full scoped check, and the full `verify` then passed. In P1's C1 the lint round did catch 7 errors (56 s), after a full scoped check had failed on lints and tests (53 s)
OPT-161: not exercised, trigger not met: all three full `verify` runs passed
OPT-195: not exercised, trigger not met: no list of examples was sorted; the lists printed were test names and store runs, which the engine can't judge
OPT-196: not exercised, no commit failed; each full `verify` went out in a message after its commit had returned (P1 call 45, P2 calls 57 and 62)
OPT-245: not exercised, both owners recorded their edited tests before or with the scoped check, and the runner refused no phase
OPT-247: not exercised, trigger not met: one probe (P1 call 21), to see how the test world runs and not for a fault
OPT-273: not exercised, the matched calls tried recorded scenes under `timeout`, not a search or a solver, and none hit its limit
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
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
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
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-270: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-276: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
