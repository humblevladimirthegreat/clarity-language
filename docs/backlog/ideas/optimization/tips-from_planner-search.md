# Tips from planner-search

**Status:** IDEA, 2026-12-27 (retro of `planner-search.md`).
**Related:** [the plan planner](../../../meta/plan-planner.md), [owning a phase](../../../meta/procedures/conducting.md)

Four phases, no subagents: 9.1M weighted tokens, $27.37, 143 minutes of phase time. The effort (`xhigh`) fitted: P1's search missed a three-call plan while its own tests and a full `verify` passed, and only a comparison made for it showed that. The story ran 4 phases against a first estimate of 2, but its size was already 4 and phase 1's map said 4. It was not case after case of one recipe: each cluster built another part. Savings are estimates.

## Problem

Token findings:

1. **Each owner read code and pages wider than it used while mapping** (high confidence on the cause, low on the saving). About 300k weighted tokens avoidable over the four phases.
   - P1, calls 6 to 29: seven modules and pages whole, a saved output in two slices to its end (calls 16 and 17), and the wizard's tool files through a glob that also took the binding (call 18). Context went from 45k to 189k before the preflight commit. About 110k avoidable.
   - P2, calls 7 to 23: `search.ts`, `relevance.ts` and `trial-copy.ts` whole, then long slices of the host and the manifest. It edited the first two, so those reads were due. About 70k avoidable.
   - P3, calls 8 to 19: the whole taxonomy pack to learn its format (call 10, 27k of carry with what was printed beside it), where its first ten lines would do. About 60k avoidable.
   - P4, calls 5 to 31: `scripts/plan.ts` whole (edited later), then slices of the host, the wizard's application and three tests. About 60k avoidable.
   - Only part of the 43k tokens in the pack's *File closure* is waste: P3 reopened two closed files and P4 six, to change them.
2. **P4 tried the finished command on a new case only once the full `verify` was running** (high confidence on the cause, medium on the saving). About 120k weighted tokens and 2 critical-path minutes avoidable.
   - Call 70 started the `verify`. Call 71, a check of the Done items beside it, ran `plan -- make` with a policy and showed *a new magnify (handle:…)*. Calls 72 to 78 (about 209k, at 350k of context) stopped the `verify`, fixed the wording, and started another. Found before the commit, the fix would have cost about two calls, 80k.
   - Two things made the stop dearer. The stopped `verify` left its `build.mjs` running, and that held the heavy lock (now in `follow-ups.md`). And `deny-pattern-kill` refused call 74, a loop over pids written out, because the same command also listed with `pgrep`; that refused the commit chained to it too. A phase owner has no `TaskStop`, which `follow-ups.md` already lists.

Time findings:

3. **P2 took a sweep for clean from logs that were still being written** (high confidence on the cause, medium on the saving). About 8 critical-path minutes and 100k weighted tokens avoidable.
   - Call 43 started three sweeps with `( … > log 2>&1 &)`, slept 50 s, and read the logs at 08:09:28: no difference so far. Started that way, a run gives no completion notice, and the owner did not read those logs again. `pairs-seed52-63.log` ended at 08:11:25 with a `BAD` line, a goal the search called impossible that takes three calls.
   - C2 was committed at 08:23 and a full `verify` run on it (call 71, 270 s). A second sweep (call 73) then found the same line. The fix (calls 76 to 78, about 130k) was due anyway, but a third sweep (call 79, 6.8 min) and a second full `verify` (call 81, 126 s) followed it.
   - From the first `verify` to the end of the second took 17.5 minutes. With the log read once at its end, the fix would have come before the commit, and one sweep beside one `verify` would have taken about 9.
   - `nudge-scratch-wait` had fired earlier in the phase (08:03:29) and named `run_in_background`. It speaks only of runs that hold the foreground.

Not findings: P3 rewrote part of `order.ts` once it knew that joined clauses nest from the left only (call 58, 50k), which is under the bar. P4 went on past its context threshold for its last 28 calls, but C5 was the last cluster, and a fifth phase would have paid for its map again. The full `verify` at each phase's end, and P3's 2.0 minutes on the heavy lock, were due.

## Sketch

1. **For finding 1:** no new fix; the open opportunity takes this run's cost.
   - **Confidence:** high on the cause, low on the saving
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 300k weighted tokens per run`
2. **For finding 2:** no new fix. The one in `follow-ups.md` (from `tips-from_wizard-place-query.md` sketch 2: settle noticed faults before the full `verify` starts) should also say to run each Done item's command, with its flags, before the last commit.
   - **Confidence:** medium
   - **Tier:** `opportunity: noticed-fault-settled-after-full-verify, about 120k weighted tokens and 2 critical-path minutes per run`
3. **For finding 3:** a third nudge in `scripts/hooks/nudge-scratch-wait.mjs`, with a marker folder of its own as `record/` has. At most once per session, on a Bash call without `run_in_background` that starts a `tmp/scratch/` script behind `&`, it says: *a script started with `&` gives no completion notice, and a log read before it ends shows only the cases done so far. Start it with `run_in_background` and `wait`, and read the whole log for failures once it ends, before you commit.* `commandsIn` in `scripts/hooks/shell-read.mjs` already marks such a command `background`. Its test uses call 43's command. It never denies.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/\S+\.(?:ts|mjs|js|py|sh)\b[^;]*[^&>]&\s*\)/`

## Open questions

- **Whether the nudge of sketch 3 also covers a `&` whose call then runs `wait` in the foreground.** (a) Fire on every such `&`. (b) Stay silent when the same command holds a `wait`, since its result is then whole when the call returns. **Recommendation:** (b), high confidence: a `wait` removes the fault that the nudge is about.

## Ledger watch

OPT-051: no effect, 1 `diagnose-background` fire (P4, after call 65's lint round moved to the background), then one `sleep 150` and two reads of its output; 0 `deny-stdin-read` fires over about 100 heredoc calls, none hung
OPT-065: helped, 1 fire (P2, call 54, after a three-turn chain of about 87k); no one-lookup chain of three turns followed it
OPT-071: not exercised, P2 made no later chain, so the second fire was never due
OPT-098: not exercised, no leaves in any phase; the matched report line is about the owner's own context
OPT-123: not exercised, trigger not met: P2's longest one-search chain past 150k was three turns (calls 52 to 54, about 87k)
OPT-152: not exercised, no *Machine stops* section, and the longest lock wait was 2.0 min
OPT-154: helped, P2's `--changed --lints` (call 66, 36 s) caught two dead page cites before its scoped check; the rounds of P3 (43 s and 36 s) and P4 (93 s) passed first time and caught nothing, and P3 and P4 each committed a cluster on one with named tests, whose full `verify` then passed
OPT-158: not exercised, the files that got a cost row (P2, P4) had been timed alone first, at 16 s for `planner-search.test.ts`, and no full run named one over budget
OPT-161: not exercised, trigger not met: no full `verify` failed; P2's scoped check failed on `actions.test.ts`, which no recording step had named
OPT-190: not exercised, trigger not met: P2 timed and profiled the planner's search, not solver code
OPT-195: not exercised, trigger not met: scripts compared every goal of the sweeps, and none was sorted by hand
OPT-196: promote, P4 sent its full `verify` (call 75) in one message with a commit (call 74) that a hook refused, so it started on uncommitted work; it waited on the lock until the commit went through (call 77), so no rerun followed
OPT-209: not exercised, trigger not met: P2 (call 69) and P4 (call 69) joined a commit to a piped `npm test`, and both tests had passed
OPT-218: not exercised, trigger not met: P3 (call 55) asked for the summaries of one page
OPT-228: no effect, P1 sized its clusters with `new:PATH` (call 33), but P4 sized C5 at about 135k with no new file (call 6), the list held a test so no message came, and the context grew by 306k, past the threshold
OPT-240: not exercised, trigger not met: P2 profiled its own search, and no change was judged by a build
OPT-245: not exercised, no scoped check printed the warning, and the runner's gate refused no phase
OPT-247: not exercised, trigger not met: P4 chased one fault (calls 57 to 60) by extending one probe file, with one more probe beside it
OPT-256: no effect, 3 fires (P2, P3, P4), on a branch whose only files under `src/interpret/` were a test and a text fixture, which no solver code reads; no owner ran a truth check for it
OPT-264: not exercised, P2 added one need to `actions-wizard.txt` (call 40), whose order did not matter, and it worked at once
OPT-266: not exercised, trigger not met: no owner searched a page twice for one section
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
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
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
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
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
OPT-263: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing

## Sizes

No story was resized. The ratio compares the 4 phases with this story's first estimate of 2, and the retro of `planner-look-ahead` had already raised this story to 4 and the other four by one phase each. The run came out at that 4, so doubling again would count one miss twice.

- `planner-methods`: left at 3. It extends the search and the plan writer that are there now, on the same proof by played worlds. Its work is about four clusters, one fewer than this story's five.
- `planner-unknowns`: left at 3. It changes one search and runs each plan in two worlds, with the walk and the goal worlds already built.
- `planner-standing`: left at 3. One phase settles the wording, and the rest extends the planner.
- `planner-files`: left at 2. A second application's descriptions, and plans over sets, with no new search.
- Stories outside the epic: left alone. Going by their part lines, none builds a search or a planner.
