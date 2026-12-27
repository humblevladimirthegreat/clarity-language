# Tips from claims-intermediate-rest

**Status:** IDEA, 2026-12-27 (retro of `claims-intermediate-rest.md`).
**Related:** [the scoped check](../../../../scripts/verify.ts), [the claims run](../../../../scripts/claims.ts), [the claims stamps](../../../meta/grammar-tables.md#claims-stamps)

Two phases in three launches, 18 workers, 17 researchers: 21.5M weighted tokens, $67.47, 273 minutes, with 31.5 more between launches while the user decided. The effort (`xhigh`) fitted: a claim that says less than its sentence passes every check. The story did not run far from its size. Savings are estimates.

`claims-advanced.md`, the story after this one, writes 71 more claimed sentences and times the claims again, so fixes 1, 3, 5, 6 and 7 would serve it.

## Problem

Token findings:

1. **A scoped check hides its real findings behind claims nobody has compared yet** (high confidence on the cause, medium on the total). A leaf that writes claims always gets one new key per sentence, `… is not compared as it stands`, since the reader comes after it. They fill the capped list of new keys: C4's check showed 37 new keys, mostly these. So 13 leaves ran `verify -- --last`, or searched the log, with a `grep -v` for those lines: C7 (call 45), C4 (55), C2 (46), C3 (49), C5 (39), C6 (38), C8 (50), and the fixers of C6 (26, 27), C5 (29, 30), C8 (24), C3 (22), C4 (26) and C7 (20). About 280k together, where about 50k would do.
2. **Phase 2 went on through four commits past the context warning** (medium confidence). The warning came at 21:26, at about 305k of context. The phase had one cluster, the time of the claims, and each speed-up was a commit of its own. After the commits of call 83 it built and committed three more (calls 84 to 99, about 790k at 316k to 363k), until the session compacted itself at 367k (call 100, 61k). A new phase after call 83 would have done the same work at about 100k of context. Net of its start, about 250k.
3. **A leaf's three checks in one message outlasted its prompt cache** (high confidence). C7's calls 38 to 40 ran the solver's claims, the golden test with a type check, and `grammar-rows -- --claims` in one turn of 6.0 minutes. Call 41 then wrote the whole context again for 265k, where about 30k would do. The `long-turn` nudge came after the turn. `claims-intermediate-first` lost 1.68M to the same cause in seven leaves; here it was one of 18.
4. **Stamping 39 compared sentences took five calls** (high confidence). In the second launch, call 75 took the ids from the output of `--check`, which prints them on stderr. Calls 76 and 77 took them from a log that names only another file, call 78 looked at that log, and call 79 read `tmp/logs/grammar-rows.txt`. About 180k at 288k to 296k of context, where one call of about 35k would do. The reader's brief already listed every id.
5. **Finding the sentences with no claim meant trying every claim there is** (medium confidence). In the first launch, call 12 ran `grammar-rows -- --claims`, which tries the claims of the whole site. It passed its 120 s timeout, calls 21, 23 and 24 waited for it and stopped it, and call 25 wrote `left.ts`, a list that tries nothing. About 80k, where about 25k would do. Nine leaves then ran `left.ts`.

Time findings:

6. **A time item that a few seconds decide, on a machine other sessions share** (medium confidence that part was avoidable, low on how much). The Definition of Done asks that no part of the claims take longer than the build's slowest other job. In phase 2, from call 90 (21:53) to the last timed build (22:32), about 39 minutes and 390k went to moving a difference of 1 to 2%: 184 s against 180, 206 against 204, 207 against 203. The end result, 159 and 161 s against 166 and 167, is a margin of 4%, still within what the load moves. The two changes made in that time are real gains (30% off the longest solver part), but 8.7 minutes went to `--max-semi-space-size` (call 90), which was slower and which `full-check-word-test` had also tried in vain. Phase 1's last timing (call 81, 4.6 minutes) settled nothing for the same reason.
7. **The first build timed with no pass kept had used kept passes** (high confidence). `BUILD_NO_CACHE=1` runs every job, but the build hands the claims jobs the clone's shared store, whatever `CLAIMS_STORE_DIR` says. Phase 2 spent call 21 (8.0 minutes) on a build whose claims took 4.6 s, call 22 on finding out why, and then edited the job table for each timed build and put it back. About 8 minutes and 50k. The epic now tells the next story to make the same edit by hand.

Not findings:

- **Settling what the readers found:** eight fixers, 2.3M. Readers found a difference in 31 of about 150 sentences, against 70 of 219 in `claims-beginner`, and each fixer had to read its leaf's drafts and rules.
- **The first owner's calls at 200k to 353k**, while its leaves ran: it could not hand off with claims nobody had compared, as `tips-from_claims-beginner.md` (finding 2) says.
- **The tool that puts claims into a file**: one shared `put-claims.ts` served all the leaves (112 runs), for about 60k. `tips-from_claims-beginner.md` (sketch 3) holds the lasting command. The landing deleted the script with the run state; `git show 8fadfd70a:docs/plans/run-state/claims-intermediate-rest/put-claims.ts.txt` still prints it.
- **The waits of one or two calls on each leaf's scoped check**, which passed 175 s with eight leaves running.
- **The build the memory guard stopped** (phase 2, call 60): it led to the fix that took the parser's claims job from 5.0 to 2.8 GB.
- **The largest *Shared reads***, the grammar slices and rules each leaf needed.

## Sketch

1. **For finding 1:** `keyLines` in `scripts/verify.ts` prints the keys that end in *is not compared as it stands* as one line, after the other keys: `N claimed sentence(s) or group(s) not compared yet: a reader compares them (tmp/logs/verify-last.log)`. The count of new keys, the exit code and the full list in the log stay as they are. The key is clipped in the middle, so match it before clipping, on the frame line's key that heads it.
   - **Confidence:** medium-high
   - **Tier:** `unattended`
   - **Probe:** `worker: bash /verify -- --last[^\n]*grep -v/`
2. **For finding 2:** in `.claude/agents/phase-owner.md`, *Hand off at a cluster boundary*, after "finish your cluster, run its tests, commit, and stop": a cluster that betters a measure step by step (a time, a memory use) ends at its next commit after the warning, so hand off there with the measurements so far.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `report /past the context (?:threshold|warning)/i`
3. **For finding 3:** the refusal that the ledger's opportunity already describes: `scripts/hooks/guard-long-output.mjs` refuses a leaf's check when an earlier call of the same message runs one.
   - **Confidence:** medium-high
   - **Tier:** `opportunity: leaf-checks-outlast-prompt-cache, about 235k weighted tokens`
4. **For finding 4:** `grammar-rows -- --confirm-claims --brief DIR` stamps the sentences and groups that the brief in `DIR` lists, and names, without stamping it, each one whose claims have changed since the brief was written. It touches `scripts/grammar-rows.ts` and `scripts/lib/grammar-rows-claims.ts`, with a test.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /grammar-rows -- --confirm-claims/`
5. **For finding 5:** a flag `--unclaimed` beside `grammar-rows -- --claims`, which lists only the rule sentences with neither a claim nor a verdict, on the pages named or all of them, and tries no claim. It touches `scripts/grammar-rows.ts`, with a test.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims/`
6. **For finding 6:** in `docs/backlog/stories/claims-advanced.md`, give the time item a margin: no part of the claims takes more than 10% longer than the build's slowest other job, in one build with no pass kept.
   - **Confidence:** medium-low
   - **Tier:** `needs-user: it loosens an item of a story's Definition of Done`
7. **For finding 7:** `scripts/claims.ts` takes `CLAIMS_NO_CACHE=1` as it takes `--no-cache`, and names it in `--help`. The build passes its environment on, so `BUILD_NO_CACHE=1 CLAIMS_NO_CACHE=1 npm run build` then times the claims with no pass kept and no edit of the job table. First check that the build hands a job the variables it does not know.
   - **Confidence:** medium-high
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /BUILD_NO_CACHE|CLAIMS_NO_CACHE/`

## Open questions

1. **How should the time item of `claims-advanced.md` allow for a shared machine?** (a) A margin of 10%. (b) Leave it, and have the owner time it only when no other session runs. (c) Drop it, since the epic ends there. **Recommendation:** (a), **medium** confidence. It still catches a part that has grown out of line, and a queue seldom leaves the machine idle for (b).

## Ledger watch

OPT-025: not exercised, 14 `verify -- --last` calls, none for a `no verdict` sentence (they looked past uncompared claims, finding 1)
OPT-046: not exercised, no check printed the unbaselined note
OPT-051: helped, 3 `deny-stdin-read` fires on workers, each on a read beside a heredoc, and 22 `diagnose-background` fires, after which the leaves shown waited on the same run in calls of 170 s at most
OPT-060: not exercised, no follow-ups refill; the one read of the file was to add items
OPT-065: helped, 1 owner fire (phase 2, 21:01), and the lookups after it (calls 61 to 69) came as several commands a call
OPT-071: not exercised, no owner had a second fire
OPT-085: not exercised, the first owner started eight leaves, the cap, and held C9 and the fixers for a free slot
OPT-097: helped, C3 (19 sentences) and the 18-sentence leaves were in the first wave of eight, and C9 (14) took the first free slot
OPT-098: not exercised, no test-trimming leaf
OPT-101: not exercised, no parked preflight handoff; the match read an earlier story's handoff for its facts
OPT-123: not exercised, no run of 10 one-search turns past 150k
OPT-152: not exercised, no *Machine stops* section and no long wait without a cause
OPT-154: not exercised, both matches only quote the command
OPT-161: not exercised, both full verifies passed
OPT-195: not exercised, the 149 sentences the owner printed had to be read to divide them among leaves, which no engine answer does
OPT-196: helped, both full verifies (second launch call 84, phase 2 call 106) started after the commit had returned, and no commit was refused
OPT-198: not exercised, the pathlib writes seen were to `tmp/scratch/` drafts
OPT-207: no effect, 7 owner calls joined checks with `;` and no warning fired; in one (second launch, call 75) the rest ran on after the stamping had found no id
OPT-209: not exercised, no failed test was seen committed
OPT-224: no effect, 1 `long-turn` fire (C7), after a 6.0-minute message of three checks whose next call cost 265k; no leaf ran `engine-diff`
OPT-240: not exercised, phase 2 measured the build (call 23) before it profiled a process
OPT-241: not exercised, no message was reworded in a cluster of the owner's
OPT-245: not exercised, the owners recorded their tests with no warning before it, and no gate refused a phase
OPT-247: helped, one script (`probe-words.ts`, second launch call 35) tried every shape of 19 sentences in one run and served the later word lists
OPT-249: not exercised, `build-last.log` was read for job times, with no failed test
OPT-254: not exercised, no render named a cite, and no `verify` failed on one
OPT-258: not exercised, phase 2 timed the command side by side (calls 85, 90, 95) before each new round of builds
OPT-261: not exercised, `engine-diff` showed 0 differences each time
OPT-267: not exercised, one search for an anchor (second launch, call 64) and none after it; the fire log does not say which warning it got
OPT-270: helped, the first readers found a difference in 31 of about 150 sentences (21%) against 70 of 219 (32%), and 8 leaves settled them against 10
OPT-276: not exercised, the one owner that stopped a moved call (first launch, call 23) ran before the change was in its tree
OPT-277: not exercised, `src/closed-roots.ts` was only read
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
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
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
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
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
