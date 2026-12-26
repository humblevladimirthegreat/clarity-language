# Tips from event-roots-walking-walks

**Status:** IDEA, 2026-12-25 (retro of `event-roots-walking-walks.md`).
**Related:** [the truth check](../../../meta/solver.md#truth-check), [the laws](../../../meta/solver.md#laws)

One phase, no subagents: 2.5M weighted tokens, $7.05, 84 minutes. All calls below are the phase owner's. Savings are estimates.

## Problem

Token findings:

1. **C2 outgrew its size and ran past the context threshold** (medium confidence).
   - At preflight `outline --cluster` gave C2 16k of reading and a size of 52k (call 32). After C1's commit the hook said 57k was left (call 44), so starting C2 followed the rule.
   - C2 read 50k and grew the context by 92k, to 335k. Its list left out the new module and its test, since `--cluster` refuses a path that does not exist yet. It also left out files C2 turned out to need, such as `translate-recast.ts`, `engine-diff-shard.ts` and `pairs.ts`.
   - Calls 45 to 83 ran at 247k to 337k of context, about 40k weighted a call. A new phase would have run them at about 150k less context, but would have had to load the procedures and C2's files again. About 250k avoidable, for about 5 more minutes.
2. **A code change was built and reverted, since a test had already settled the question** (high confidence).
   - The truth check reported two differences on a list closed on `-l` (call 73). The owner changed the solver to match the count (call 75). A test of row 83 in `translate-recast.test.ts` failed, and its comment says that being under way "shuts out no act" (call 76). The owner reverted the change (call 77) and corrected the row's `truth` (call 79).
   - Calls 75 to 77 cost 124k and about 2 minutes. A search of the tests for the sentence's form would have cost about 40k, so about 85k was avoidable.

Time findings:

3. **One solver change made both solver checks ask every question again** (high confidence on the cause).
   - `solver-laws` took 5.8 minutes (call 70), then `truth-check` about 20 (calls 71 to 73), both at 9 jobs, with the owner waiting. The new row touches only sentences with an event root on `/ɡ/`.
   - Each kept answer's key holds a hash of the solver's code (`solverKey`). `solver-laws` had the same cause in its finding 3.
   - About 15 critical-path minutes avoidable if answers were kept by program (sketch 3 has the measurement).
4. **A full `verify` ran on a lint failure already printed** (high confidence).
   - `lint:inventory-sides` printed its finding in call 67, and the commit in the same call went ahead. In call 68 it printed a finding on the attempted fix, and a commit and the full `verify` followed. Both calls piped the lint to `tail -2` and went on with `;`, so its exit code stopped nothing. Two edit-time warnings that bear on this had come earlier (sketch 4).
   - The `verify` failed on that finding alone (306 s), and another full one was still due after the solver checks. 5.1 minutes avoidable.
5. **C1's scoped check ran 376 test files in one shared shard, which ran out of heap** (high confidence).
   - `testJob` in `scripts/lib/changed-scope.ts` always sets `TEST_SHARDS` to 1, and `scripts/test.mjs` caps a shared shard at 2 GB. The shard died after 327 s of a 392 s check (call 41), with no result for its files. The full `verify` runs more files in 4 shared shards.
   - Two calls went on finding the crash (42 and 43, 56k), and C1 was committed on its own tests. About 56k and 3 to 6.5 minutes avoidable.

Not findings: the 2.9 minutes on the heavy lock, and the mapping reads, whose avoidable part is under 50k.

## Sketch

1. **For finding 1:** `outline --cluster` takes a path that does not exist yet as `new:PATH`, counts it at a set size (such as 3k), and says in its output that a list with no test file and no new file is probably short.
   - **Confidence:** medium on the cause, low on the saving
   - **Tier:** `deferred: a later retro finds another cluster that fitted the room left by its size and then passed the context threshold`
   - **Probe:** `phase-owner: bash /outline -- --cluster/`
2. **For finding 2:** in `docs/meta/solver.md` (*Gaps and known wrong answers*): before you change the solver for a new difference, grep `src/interpret/*.test.ts` for the sentence's form. A test that states the answer means the rule's `truth` is wrong, not the solver.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another solver change reverted because a test had settled the answer`
   - **Probe:** `phase-owner: bash /truth-check -- [^;&|]*--sentences/`
3. **For finding 3:** key each kept answer by the program the solver builds for the question, the code that reads the solver's models, and the `clingo-wasm` version, instead of all the solver's code. A change then asks only the questions whose program it changed.
   - The tips file of `solver-laws` left this open because nobody had measured the build. Over 1,500 page examples, in one process, building took 2.8 ms each: 2.5 for the log and 0.3 for the program. The full truth check took about 19 ms of process time a question (about 584,000 questions, 9 jobs, 20 minutes). A question builds more text than one example, so allow 30% for the build.
   - A key that misses an input would keep a wrong answer, so one full run with `--no-cache` has to match a kept run after a solver change before anyone relies on it.
   - **Confidence:** medium on the cause, low on the saving
   - **Tier:** `opportunity: solver-change-asks-every-question, about 15 critical-path minutes`
4. **For finding 4:** `scripts/hooks/guard-long-output.mjs` refuses a call that pipes a `lint:*` script, or follows it with `;`, and then runs `git commit` or `npm run verify`. The refusal names the form that works: `npm run -s lint:inventory-sides && git commit …`, with no pipe.
   - More warning text would probably not help: `interpret-tests` had told this owner to run the lint before each commit, and `check-then-verify` (OPT-207) had said that a `;` or a pipe drops an exit code, though only for `npm test` and `grammar-rows -- --check`.
   - OPT-209 plans the same refusal for a piped named `npm test`, so build the two together.
   - **Confidence:** medium
   - **Tier:** `needs-user: a new deny hook`
   - **Probe:** `phase-owner: bash /lint:[a-z-]+ ?[;|][\s\S]*(?:git commit|npm run verify)/`
5. **For finding 5:** `testJob` sets `TEST_SHARDS` by the number of files: 1 up to about 100, and 4 above. Its doc comment gives the reason for one shard (several scoped checks fit beside each other), which a run this large does not meet anyway. The 100 is a guess: one `npm test -- --memory` run would show how many files 2 GB holds.
   - **Confidence:** high on the cause, medium on the number
   - **Tier:** `needs-user: it changes how a check runs, which is on no unattended list`
   - **Probe:** `phase-owner: bash /verify -- --changed/`

## Open questions

1. **What should a scoped check do when it selects most of the suite?**
   - (a) Run it in 4 shards, as sketch 5 says.
   - (b) Say so and stop, so that the owner commits on named tests and leaves the rest to the full `verify`.
   - **Recommendation:** (a) (medium confidence). (b) saves more time in a phase's last clusters, but a cluster would then be committed with less checked.

## Ledger watch

OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire, and none of the 25 heredoc calls hung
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
OPT-081: not exercised, the report's *crash* is a test shard out of heap, not a phase that ended with no report
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, the memory guard stopped no job; the crash was V8's own 2 GB heap cap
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, trigger not met: no wave of leaves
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
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-152: not exercised, the pack has no *Machine stops* section, and a running command fills each long gap looked at
OPT-153: not exercised, probe matched nothing
OPT-154: harm, by its **Harm:** line: in C1 `--changed --lints` (call 40, 101 s) passed first time and the scoped check after it failed only on a heap crash, so the lint round caught nothing; C2 ran none, and the full `verify` (call 68, 306 s) failed only on a lint
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, trigger not met: the recording steps named no failing test, and the one failed full `verify` failed on a lint
OPT-162: not exercised, probe matched nothing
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
OPT-190: not exercised, probe matched nothing
OPT-195: not exercised, trigger not met: the long list the owner judged was the lexicon's roots (call 22), not examples the engine can answer
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: helped, the `git-scene` warning fired in C1, and the owner recorded the scene (call 37) and ran `git-answers.test.ts` (call 38) before the commit (call 44); no check failed on a stale recording
OPT-209: not exercised, trigger not met: the named tests piped before a commit (call 68) passed; the check that failed was a lint (finding 4)
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-216: helped, the owner passed `--jobs` 4 and 9; the full run still held the phase up for about 20 minutes, since the solver change asked every question again (finding 3)
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, trigger not met: calls 6 and 8 asked for the summaries of one page
OPT-219: not exercised, probe matched nothing
OPT-220: helped, weakly: C2 went to the full `verify` with no `verify -- --changed`, though a Done item names it (C1's took 392 s); C2 had run `engine-diff` first, so the rule asked for a scoped check before its commit, and the full `verify` failed on a lint, but the owner's own lint run had already printed it
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: helped, the owner asked chosen sentences with `--sentences` twice (calls 75 and 79; 10 questions in 2.2 s in call 75) and wrote no script of its own
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
