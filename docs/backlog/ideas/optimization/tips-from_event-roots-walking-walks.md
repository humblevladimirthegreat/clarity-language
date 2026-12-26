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
