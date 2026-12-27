# Tips from planner-unknowns

**Status:** IDEA, 2026-12-27 (retro of `planner-unknowns.md`).
**Related:** [the plan planner](../../../meta/plan-planner.md), [owning a phase](../../../meta/procedures/conducting.md#phases)

Five phases, no subagents: 8.6M weighted tokens, $26.46, 122 minutes. The effort (`xhigh`) fitted: P3 and P5 each found by judgment a wrong fact or a bug that no check had shown. The story ran 5 phases against a first estimate of 2 and a map forecast of 4. That was not case after case of one recipe: each phase built another part, and P5's approach check said so. Savings are estimates.

## Problem

Token findings:

1. **Owners read code whole before the work needed it** (high confidence on the cause, medium on the amount). About 270k weighted tokens avoidable.
   - P1, calls 11 to 23, read about 13 planner and game modules nearly whole before the preflight commit: about 285k of carry. C1 edited only `first-copy.ts` and tests. Outlines and the declarations that decide the map would have cost about 95k. Context stood at 251k when the map was written, and the owner's report says that is why C2 and C3 did not fit. P2 read `search.ts`, `planner.ts`, `first-copy.ts` and most of `write-plan.ts` again.
   - P3, calls 16, 17, 19, 20 and 28, read the plan writer, the planner and the printout: about 103k of carry. Its probes (calls 29 to 38) then showed that the run and the search had to change first. That work filled the phase, and P4 read the same files again (calls 7 to 9). Probing first would have saved about 80k.
2. **P4 took three tries to add a turn to the pack's log in a scratch script** (high confidence on the cause, medium on the saving). Calls 38 to 41 cost 112k, where one call of about 30k would do: about 80k avoidable.
   - The script passed the turns in a log of their own, then with `appendTurn`, and at last as one log for each turn, joined to `PACK.log`, as the pack itself does. The first two gave *no plan* or a crash, not a message that the turn was not taken in.
   - The working code is now written twice, in `src/plan/planner.test.ts` and `src/game/planner-unknowns.test.ts`, and neither exports it.

Time finding:

3. **P2 ran whole searches with no limit before it timed one** (high confidence on the cause, medium on the saving). About 7.7 minutes on the critical path, where about 1.5 would do: about 6 minutes avoidable.
   - Calls 43 and 45 ran the branching search in the wizard's world. Each hit its 170 s timeout inside the first goal and told the owner nothing about where the time went.
   - Call 44, between them, timed the plain search only at limits of 1 to 4 calls, all under half a second.
   - Call 46 raised the limit. Six calls took 16 s and 26 s, and the script still went on to seven each time, until its 80 s timeout: about 1.9 minutes more.

Not findings: the full `verify` at each phase's end; P4's calls 25 to 34, which cut a slow goal from 24.6 s to 3.1 s; P3's wide grep for `.how` (call 26, 36k of carry) and P4's hung `sed` (call 36, 2 minutes), both under the threshold; and the 55k tokens of reads of closed files, mostly slices of modules that the next cluster called or edited.

## Sketch

1. **For finding 1:** the open opportunity's fix, a read hook that answers a long read of a code file before the preflight commit with its outline. P3's case adds that a later phase needs it too, for the next cluster's files.
   - **Confidence:** high on the cause, low on the shape of the hook
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 270k weighted tokens per run`
2. **For finding 2:** export one helper from `src/game/test-planned.ts` that gives the pack's log with more turns in it, and fails when a turn has no reading. Use it in the two tests that hold the code now. `planner-standing` takes instructions from the log, so its owner would need it next.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes files under src/`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/[\s\S]*PACK\.log/`
3. **For finding 3:** in `.claude/agents/phase-owner.md`, the bullet on one-off scripts, tighten *Run it on a few cases until they come out right* to say: when it runs a search or a solver, start at the smallest limit or size, print each time as it comes, and stop at the first that takes over about 5 s. This widens OPT-190, whose sketch covers solver code only and was never applied, so its entry would be superseded.
   - **Confidence:** medium, on this run and the one behind OPT-190
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /timeout \d+ npx --no-install tsx tmp\/scratch\//`

## Open questions

1. **Where does the rule of finding 3 go?** (a) The phase owner's bullet on one-off scripts. (b) The `reading-probe` warning of `scripts/hooks/procedure-at-edit.mjs`, as OPT-190 has it. **Recommendation:** (a), medium confidence: the scripts here were written by heredoc and imported the planner, so a warning tied to solver probes may not fire on them.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire (P4 call 36, moved to the background at 120 s): the owner killed the hung `sed` in its next call and started no second copy; 0 `deny-stdin-read` fires, though that `sed`'s only file was an unquoted `$(grep -ln … | head -1)` that came out empty beside a heredoc, a shape the guard does not cover (2 minutes)
OPT-060: not exercised, P2 (call 54) read only the head and the last items of the follow-ups, for an item's shape
OPT-065: helped, 1 `lookup-chain` fire (P4, 14:42, after the one-lookup turns of calls 43 to 45, about 85k); its later lookups came in parallel (calls 54 and 55, 57 and 58)
OPT-071: not exercised, no one-lookup chain of three turns came after P4's one fire, so no second nudge was due
OPT-123: not exercised, trigger not met: P4's longest one-search chain past 150k was three turns (about 85k)
OPT-152: not exercised, no *Machine stops* section, and the longest lock wait was 0.5 min
OPT-154: no effect, P2 (call 42, 47 s), P4 (call 51, 40 s) and P5 (call 40, 48 s, and call 60) ran `--changed --lints`, which passed first time each time and caught nothing; P1 and P3 went straight to the scoped check, which passed
OPT-161: not exercised, trigger not met: no recording step named a failing test, and all five full `verify` runs passed
OPT-190: not exercised, trigger not met: P2 timed the planner's search, not solver code, and ran about 1.9 min past the first slow size (finding 3 widens this entry)
OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted by hand; the probe matched edit scripts and probes
OPT-196: helped, all five phases sent the full `verify` in a later message than the commit, and no commit was refused
OPT-207: no effect, the warning came once in each phase; after it, P2 call 42, P3 call 52 and P4 call 51 still went on with `;` to a `verify`, while P2 call 49 and P4 call 52 joined with `&&`; no long check ran on after a failure
OPT-218: not exercised, trigger not met: P1 (call 32) printed about 1k tokens of summaries
OPT-228: no effect, P2 sized C2 and C3 at about 130k without the new `unknowns.ts` and its test, and the two grew by 229k; P3 sized C4 at about 60k and it grew by 144k and had to be split, mostly by existing files off the list (`host.ts`, `evaluate.ts`); no owner used `new:PATH`
OPT-245: not exercised, the owners recorded their changed tests before the scoped check, and the runner's gate refused no phase
OPT-247: not exercised, trigger not met: P1's probes asked different questions, and P5 chased its one fault with one probe file and one more beside it (calls 48 to 52)
OPT-263: no effect, P4's `c4b-try.ts` did not check that its added turns were read, and calls 38 to 41 only fixed that setup (112k, finding 2)
OPT-264: not exercised, P1 only read `actions-wizard.txt`, and no owner added or moved a rule
OPT-268: not exercised, trigger not met: P2's second timing repeated one settled round of under a second, and P4's reruns each timed changed code
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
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
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-270: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing

## Sizes

- `planner-standing`: 3 to 5. It tries each standing instruction at each step of each plan, forked plans included, on the same search and trial copy, and its first phase settles wording. Under the ratio's 8, since the forks and the runs in two worlds are there now.
- `planner-files`: 2 to 4. Goals over a set reach the search, the writer and the run, and a second application needs descriptions of its own. Under the ratio's 5, since it adds no new kind of branch.
- Stories outside the epic: left alone. None of their part lines names the planner or work threaded through it.
