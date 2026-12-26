# Tips from solver-group-words

**Status:** IDEA, 2026-12-26 (retro of `solver-group-words.md`).
**Related:** [the laws](../../../meta/solver.md#laws), [the truth check](../../../meta/solver.md#truth-check), [conducting.md](../../../meta/procedures/conducting.md)

One phase, no subagents: 1.64M weighted tokens, $5.06, 62 minutes, all on the critical path. The effort (`high`) fitted: the pages settled the readings, the owner chose how to build them, and nothing was redone. All calls are of the phase 1 owner (`a5af2f58`). Savings are estimates.

## Problem

Tokens:

1. **The owner read code wider than its use while mapping: about 80k avoidable** (medium confidence).
   - Calls 10, 12, 13, 24 to 29 and 31 read solver files whole or in long `cat` and `sed -n` slices, about 178k of carry. Calls 10, 12 and 13 read the mark files and their test, for a design dropped at call 21.
   - Outlines and the declarations it edited would have cost about 100k.
2. **Wide greps while mapping: about 60k avoidable** (medium confidence).
   - Calls 7, 9, 11, 16 and 22 printed up to 150 hits each for words such as *plural* and *group*, about 109k of carry. Counts by file first, then the files that mattered, would have cost about 45k.

Time:

3. **A solver change made both full solver checks ask every question again: about 15 minutes avoidable** (high confidence on the cause, low on the saving).
   - `truth-check -- --jobs 5` took 24.6 minutes (calls 58 to 61, 0 answers kept), with about 4 minutes of other work beside it. `solver-laws -- --jobs 9` then took 6.1 (call 62, 0 kept).
   - The report calls the truth check unasked, but `solver.md#truth-check` asks for it in a story that changes the solver. Its price is the waste, not the run. The 15 minutes follow the estimate of the earlier retros.
4. **Read-by blocks went stale after a new law exception: about 9.8 minutes avoidable** (high confidence), and about 45k tokens.
   - Call 59 ran `page-readers -- --write`. Call 62 then added an exception to `src/solver-laws/lists.ts` that quotes two pages, which made their read-by blocks stale.
   - The full `verify` (call 65, 5.2 minutes) failed on those two blocks alone. So the Done item's `verify -- --since origin/main` had no pass to reuse and ran whole (call 66, 9.8 minutes). Had the full `verify` passed, `--reuse` would have met the item at once.
   - The exception's quote also failed its test twice (calls 62 and 63), about 45k for the extra turn. The first quote ended in a colon, and the second changed the link from the page's own text.

Not findings: the worktree's `AGENTS.md` loaded a second time at call 33, late enough to cost under 50k; and one command denied for a zsh glob (call 57), sent again in parts.

## Sketch

1. **For finding 1:** no new fix; one more run for the open opportunity.
   - **Confidence:** medium
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 80k weighted tokens`
2. **For finding 2:** no new fix; one more run for the open opportunity.
   - **Confidence:** medium
   - **Tier:** `opportunity: wide-greps-while-mapping, about 60k weighted tokens`
3. **For finding 3:** the fix the opportunity holds, keeping each answer by the program the solver builds. This is the third solver story to pay for it.
   - **Confidence:** low
   - **Tier:** `opportunity: solver-change-asks-every-question, about 15 critical-path minutes`
4. **For finding 4:** a warning `law-exceptions` in `WARNINGS` of `scripts/hooks/procedure-at-edit.mjs`, for an edit of `src/solver-laws/lists.ts`, with a case in its test. It says: copy a quote as whole sentences from the page's source, links as written there, and none that ends in a colon; run `npm test -- src/solver-laws/laws.test.ts`; then run `npm run -s page-readers -- --write` again, even if it ran before, and commit the pages before the full `verify`. The hook already sees an edit made by a Python script in a heredoc, as this one was.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: edit src/solver-laws/lists.ts`
5. **Also for finding 4:** in `docs/meta/procedures/conducting.md` (the closing steps' full `verify`) and `.claude/agents/phase-owner.md` (*Check a cluster scoped*): when the full `verify` failed only on stale generated blocks and a Done item names `verify -- --since`, regenerate, commit and run the full `verify` again, then the Done item with `--reuse`. Here that would have taken about 5.2 minutes in place of 9.8, since the scoped check ran its 145 test files in one shard.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes the rule that a phase runs the full verify again only when no later step runs one`
   - **Probe:** `phase-owner: bash /verify -- --since/`

## Open questions

1. **What should follow a full `verify` that failed only on stale blocks?**
   - (a) The full `verify` again, as sketch 5 says.
   - (b) `--since` runs only what the failed run did not pass. This is faster still, but a reuse that takes part of a failed run could hide an error.
   - **Recommendation:** (a) (medium confidence), and sketch 4 first, since it prevents the failure.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire on the truth check (call 58), after which the owner waited on its output in one bounded call (61) and started no second copy; 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-152: not exercised, no *Machine stops* section, and a running check fills each gap over 2 minutes but the first (2.1), in which the owner wrote its next call
OPT-161: not exercised, trigger not met: the recording step (call 59) named no failing test, and the full `verify` failed on read-by blocks alone
OPT-173: not exercised, the matched test asks *who*, never *we*
OPT-195: not exercised, trigger not met: no list of examples was sorted
OPT-218: not exercised, trigger not met: call 8 printed the summaries of two pages, and call 47 those of one through a grep
OPT-226: not exercised, trigger not met: the one `--law differ` run (call 45) printed 1 break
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
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-154: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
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
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-220: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
