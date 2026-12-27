# Tips from claims-intermediate-first

**Status:** IDEA, 2026-12-27 (retro of `claims-intermediate-first.md`).
**Related:** [the chained-check guard](../../../../scripts/hooks/guard-long-output.mjs), [the unit worktrees](../../../../scripts/unit-worktree.ts), [the scoped check's keys](../../../../scripts/lib/changed-scope.ts)

One phase in two launches, 21 workers, 19 researchers: 28.9M weighted tokens, $91.61, 270 minutes, with 42 more between the launches while the user decided on `…thom`. The effort (`xhigh`) fitted: a claim that says less than its sentence passes every check. The story did not run far from its size. Savings are estimates.

The largest avoidable cost is already fixed on `main` (*Not findings*, first item).

## Problem

Token findings:

1. **Leaves sent two checks in one message, and the turn outlived their prompt cache** (high confidence). Seven calls wrote the whole context again, 1.68M in all where about 0.22M would do, so about 1.4M was avoidable.

   | Leaf | Calls of the message before, and their checks | Turn | Next call | Cost |
   |---|---|---|---|---|
   | C3 (a81b8153) | 40, 41: type check and row check; solver's claims | 6.0 min | 42 | 258k |
   | C4 (afd11727) | 35, 36: type check; parser's claims | 5.3 min | 37 | 268k |
   | C6 (aef9ea06) | 27, 28: type check; parser's claims | 5.6 min | 29 | 200k |
   | C7 (af282abd) | 27, 28: type check and parser's claims; solver's claims | 5.5 min | 29 | 201k |
   | C8 (a1733252) | 46, 47: type check and parser's claims; solver's claims | 6.1 min | 48 | 276k |
   | F3 (aebbcf9b) | 37, 38: type check and parser's claims; solver's claims | 6.0 min | 39 | 241k |
   | F4 (a79bcd81) | 31, 32: both claims checks; row check | 5.4 min | 33 | 232k |

   The owner's brief asked for 175000 ms, and all 14 calls had it. But the calls of one message run one after another, so two of them can take almost six minutes. With eight leaves at work, a type check alone took up to about two. `worker.md` says to send a long check alone in its message, and that did not hold. The `long-turn` nudge came after the turn, too late for the first rewrite; no leaf had a second. The guard on chained checks looks at one call only, and knows none of these three checks.
2. **C3's writer reached its context limit with 7 of 18 sentences done** (medium confidence on the cause, low on the saving). A second leaf (ab3161cd) spent about 190k on calls 1 to 17, mostly on reading in, before it went on. The owner had split the sentences evenly, 18 to 22 a leaf, but C3's covered six pages with six kinds of subject.
3. **A leaf started on a worktree that was never made** (high confidence). Calls 108 to 111 of the first owner, about 76k at 326k of context. `unit-worktree -- add F2 2>&1 | tail -1` refused, since the drafted handoff was uncommitted. `;` ran the next commands anyway, `mkdir -p` made a bare folder in its place, and the leaf had been started in the same message. The owner caught it at once and spent two calls on the repair. For F3 it checked the worktree first.
4. **`unit-worktree -- remove` refused four units that were merged** (high confidence). Calls 196 to 199, about 100k at 210k of context, where one call of 25k would do. `merge` had picked five commits of C3, C5, C8 and C9 whose lines matched but whose surrounding lines did not, since every leaf edits `word-groups.ts`. `pendingOn` compares patches with their context, so it counted them as not on the branch. The owner compared them by hand, then forced the removal.
5. **A passing line was listed as a new finding** (high confidence on the cause, medium on the cost). In a scoped check whose `grammar rows` job fails, `grammar-rows --render` comes up as new, though its line says *up to date, 0 missing*. C3's second writer (calls 44 and 45, one of them refused), C9's fixer (call 33) and the owner (call 157) looked for its cause, about 55k together.

Not findings:

- **Rounds three to five of the comparison**, about 2.7M and 49 critical-path minutes (13:18 to 14:07: F3, F4, their two readers). Each reader found one more kind of word under an *only* or a *never*. `862468a18` has since set *Two rounds, then stop* in `grammar-tables.md` and in both stories left.
- The owner's calls at 300k to 366k of context. A claim nobody has compared fails the gate, so it could not hand off; `tips-from_claims-beginner.md` (finding 2) holds the fix, and the rule above removes most of these calls.
- The leaves' claims runs that took the memory another story's `verify` needed, which `tips-from_forms-trade-retie-gaps-4.md` holds.
- The solver's claims timed three times. The first run took no more than about 5 idle minutes, and it showed that two cuts were not enough.
- The time to make a solver question cheaper, which the Definition of Done asks for.
- The largest *Shared reads*, the readers' own input files and the grammar slices each leaf needed.

## Sketch

1. **For finding 1:** `scripts/hooks/guard-long-output.mjs` refuses a leaf's check when an earlier call of the same message runs one too, and says to send it in the next message. `latestTurn` (`scripts/hooks/count-calls.mjs`) already reads the calls of a message. For this rule alone, `claims`, `grammar-rows -- --check` and `typecheck` count as checks too, so a call may still chain a type check and the claims. The refused call costs one turn of about 25k, against about 240k for a rewrite.
   - **Confidence:** medium-high on the effect; first check that the transcript holds the whole message when the hook runs
   - **Tier:** `opportunity: leaf-checks-outlast-prompt-cache, about 1.4M weighted tokens per run whose leaves run the claim checks`
2. **For finding 2:** when an owner splits sentences over leaves, it counts pages and subjects as well as sentences, and gives a leaf with many of them fewer sentences.
   - **Confidence:** low
   - **Tier:** `opportunity: leaf-sized-past-its-context, about 190k weighted tokens per run with one such leaf`
3. **For finding 3:** in `docs/meta/procedures/conducting.md`, where it says that `add` refuses uncommitted changes: join `add` to what follows with `&&`, with no pipe, and start the leaf in a later message.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another leaf started on a worktree that add had refused to make`
   - **Probe:** `phase-owner: bash /unit-worktree -- add [^\n;&]*\| *tail/`
4. **For finding 4:** `merge` in `scripts/unit-worktree.ts` records each unit commit it picked, with the commit it became, beside the unit's `unit-fork.json`. `pendingOn` then leaves out a recorded commit while the branch still holds the one it became.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes what remove accepts as merged, which guards against lost work`
   - **Probe:** `phase-owner: bash /unit-worktree -- remove/`
5. **For finding 5:** `ROWS_FRAME_KEY` in `scripts/lib/changed-scope.ts` takes in the `grammar-rows --render` summary, as it does those of `--check` and `--prose`. A stale block or stamp prints a line of its own, so it keeps its key; a test should hold that.
   - **Confidence:** medium-high
   - **Tier:** `needs-user: it changes which lines a scoped check counts as new`
   - **Probe:** `worker: bash /grep[^\n]*render[^\n]*verify-last/`

## Open questions

- **Should the guard refuse the second check, or only warn?** (a) Refuse. (b) Warn once per leaf. **Recommendation:** (a) (medium confidence): both calls are already sent when a warning arrives, and each leaf here made the mistake once, so a warning would come too late.

## Ledger watch

OPT-025: not exercised, trigger not met: the leaves' log searches were for a `--render` line, not a `no verdict` sentence
OPT-046: not exercised, C3's and C9's leaves searched the log for a passing `--render` line and for stamps their own change caused, not for keys that predated them
OPT-051: helped, 1 `deny-stdin-read` fire (C8, a `grep` on an unquoted `$F` beside a heredoc), run again 4 s later with no hang; 32 `diagnose-background` fires, mostly on claim checks past 175 s
OPT-060: not exercised, the owners read `follow-ups.md` to add items, not to refill
OPT-065: helped, 2 fires in the first owner (12:32, 13:16); its later lookups mostly came in pairs (calls 133 to 136, 140 and 141, 148 to 151, 160 and 161)
OPT-071: no effect, the second fire came while the owner waited on leaves; the chain after it (calls 142 to 145, about 55k) got none
OPT-085: not exercised, eight leaves ran at once, within the cap, and the nudge did not fire
OPT-089: no effect, `merge` picked only the leaves' own commits with no abort, but `remove` refused four merged units (calls 196 to 199, about 75k avoidable)
OPT-094: no effect, 3 denies in 2 leaves (a53ed8ca, a55de92a); both then read the same files nearly whole with `limit` (3 reads of 9k to 10k tokens, about 105k of carry)
OPT-097: not exercised, all eight leaves started in the first wave
OPT-101: not exercised, no parked preflight: the matches read the owner's own handoff and an older commit
OPT-123: not exercised, trigger not met: the longest chain of lookups past 150k was four turns
OPT-152: not exercised, no *Machine stops* section; the heavy lock's 14.7 minutes were spread over 7 runs
OPT-153: not exercised, no foreign-word fence: the leaves ran `lint-md-balance.mjs` among their other page lints
OPT-154: no effect, call 156 ran the whole scoped check (126 s) with no `--lints` first and failed only on `grammar rows` and `unassigned rows`; the later uses of `--lints` (119 s and 219 s) passed and caught nothing
OPT-161: not exercised, trigger not met: no recording step named a failing test, and both full `verify` runs passed
OPT-173: not exercised, the match is a profiling script
OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted by hand
OPT-206: no effect, the cluster that cut the solver's claims from 516 to 94 s a part came last, after about 15 leaves had run them; the cost only showed once the claims were written
OPT-207: no effect, the warning came in both owners and at least 7 leaves, and later calls still went on with `;`; no long check was seen to run on after a failure
OPT-224: no effect, no leaf ran `engine-diff`; 6 `long-turn` fires, and 7 calls wrote the context again (1.68M) after two checks sent in one message (finding 1)
OPT-240: not exercised, trigger not met: the owner timed the whole job before it profiled, and swept no memory setting
OPT-245: helped, the warning came once (14:46, on `--lints`), and the next call recorded both tests
OPT-254: not exercised, no `--check` or `verify` failed on a cite
OPT-261: not exercised, trigger not met: `engine-diff` showed 0 differences each time, and nothing was taken back
OPT-267: helped, the second owner's search for `id="motive-tho-time-horizon"` got the warning, and its next call printed the section with `outline -- --prose`
OPT-270: no effect, the briefs asked the writers to read their claims back, and the first readers still found 61 of 159 sentences that differed (38%, against 32% before); 8 leaves settled the first round
OPT-273: helped, the second owner timed its solver scripts on samples (30 claims, then 133), and none hit its timeout
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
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
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-263: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
