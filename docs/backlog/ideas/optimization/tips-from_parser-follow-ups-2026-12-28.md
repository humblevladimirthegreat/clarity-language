# Tips from the run of `parser-follow-ups-2026-12-28.md`

**Status:** IDEA, 2026-12-28 (retro of `parser-follow-ups-2026-12-28.md`).

Five phases, 21 subagents: 22.0M weighted tokens, $66.46, 363 minutes of phases. Phases are P1 to P5; the leaves C2 to C5 are P1's. Savings are estimates.

## Problem

Token findings:

1. **Four leaves sent two long checks or waits in one message, so the turn outlived the 5-minute prompt cache** (high confidence). The calls of one message run one after another, each up to 175 s, and the next call wrote the whole context again:
   - C2, calls 57 and 58, two wait loops: call 59 cost 304k
   - C4A, a named test run and the scoped check: call 42 cost 275k
   - C3A, a test run and the scoped check: call 36 cost 262k
   - C4B, calls 42 and 43, tests and the scoped check: call 44 cost 247k

   In all 1.09M, where about 100k would do: about 990k avoidable. `worker.md` already says to send a long check alone.
2. **Three leaves were too large for one context** (high confidence on the cause, low on the amount). C4B was given eight items and finished one (1.36M), C2 finished two of four (1.44M), C3B four of six (1.30M). The rest went to phases 2 to 5, whose owners read the same parser files again. Six leaves ran under a cap of eight. About 400k avoidable.
3. **P4 mapped the next cluster before it had committed the one it was in** (high confidence on the cause, medium on the amount). At 245k of a 300k threshold, with C2 uncommitted, it began on P1.8 (calls 50 to 60). The context was then compacted (call 87), and calls 106 to 114 read the same functions of `mark-context.ts`, `package-rules.ts`, `modifier-rules.ts` and `resolve.ts` again. About 300k avoidable.
4. **Owners printed whole grammar rows to read a few fields** (high confidence on the cause, low on the amount). In the five phases 39 calls that searched or sliced `src/grammar/` returned 6,000 characters or more each, and carried about 830k. A row's claims and quoted cites are long lines. P3 wrote `tmp/scratch/row.sh` to print a row by its id with long lines cut, and P2 to P5 each wrote a `sed` that shortens `quote: "…"`. The reports of P2, P3 and P4 name the cost. About 300k avoidable.
5. **P5 sent claims to a fresh reader before `npm run claims` had passed on them** (medium confidence). The claims check, run after the reader's sentences were stamped (call 87), found two faults. The owner changed the claims (calls 89 to 97) and started another reader, the fifth of the phase, where `grammar-tables.md#claims-stamps` allows two rounds. About 190k and 6 critical-path minutes avoidable.

Time findings:

6. **P2 and P3 each ended on a full `verify` that failed on one lint, and did not run it again** (high confidence). About 37 critical-path minutes followed the two failures. A lint round of about a minute before each would have let the `verify` pass.
   - P2 (call 73, 8.1 minutes after a wait of 1.3) failed only on `page readers`: one stale read-by block. The scoped check after the fix took 5.4 minutes. The runner's gate then had no pass to reuse: its scoped check took 2.7 minutes and failed, and its full `npm test` took 6.1.
   - P3 (call 86, 12.8 minutes) failed only on `lint agent summaries`. The checks after the fix took 8.3 minutes, and the gate 9.8 and 4.9.
   - P1 and P4 ran the full `verify` again after their fix, and their gates took 5 and 7 seconds.
   - P4's C6 ran `verify -- --changed --lints` first (calls 150, 152 and 153, about 50 s a round). It caught a grammar-rows fault and a stale read-by block, the same kind as P2's, and the full `verify` passed the first time.
   - `.runner/agents/phase-owner.md` (*The checks here*) says that a last cluster takes no scoped check, right before its sentence on `--lints`. P2 and P3 ran neither on their last edits.
7. **A leaf's scoped check waited for the memory of a full `verify`** (high confidence on the wait, low on the saving). The six leaves finished editing at about the same time, while another story ran its own full checks. C4B, the slowest leaf, waited 7 minutes for memory in its first scoped check; C5 waited 8 minutes, C2 and C3B 4 each, C4A 2. The lints and the tests of a scoped check wait until 15.6 GB is free (`HEAVY_MIN_FREE_MB`), but these checks held 3.1 to 3.7 GB each. The machine was short all the same: it fell to 2.5 GB, and the memory guard stopped the other story's `verify`. About 7 critical-path minutes.

Not findings:

- **P1's preflight** (about 210k tokens of context before the leaves): each of 24 items had to be held against its page. How much of it was too much was not measured.
- **File closure:** 39 reads of 18 closed files came to 63k tokens, and the later clusters had to change many of those files.
- **P4's second full `verify`:** its next cluster, C6, needed one in any case.

## Sketch

1. **For finding 1:** the *Chained checks* rule of `runner/src/hooks/guard-long-output.mjs` also refuses a leaf's long check or wait when an earlier call of the same message is one, and says to send it in the next message. It has to count a wait loop (`until … sleep`) too. First check that the transcript holds the whole message when the hook runs. Confidence: medium-high.
   - **Tier:** opportunity: leaf-checks-outlast-prompt-cache, 990k weighted tokens
2. **For finding 2:** a sizing rule for leaves in `runner/docs/planning.md`: count the separate faults as well as the tokens, and give a leaf at most about two unrelated faults of the parser, the reader or the solver, up to the leaf cap. Confidence: medium.
   - **Tier:** opportunity: leaf-sized-past-its-context, 400k weighted tokens
3. **For finding 3:** one sentence in `runner/agents/phase-owner.md`, *Choosing your work*: finish and commit a cluster before you read code for the next one, since a compaction or the context warning drops what you read. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: report /compact(ed|ion)/i`
4. **For finding 4:** a flag `--row ID…` on `scripts/grammar-rows.ts`. It prints each row's file, line and fields, with each cite cut to its anchor and first words, and the claims as a count. The `grammar-row-edit` warning in `scripts/hooks/edit-advice.mjs` names it. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /(?:grep|sed) [^;&|]*src\/grammar\//`
5. **For finding 5:** a warning in `scripts/hooks/edit-advice.mjs`, once per context, on `grammar-rows -- --claims … --brief`: run `npm run claims` and `npm run claims -- --solver` until they pass before you start the reader, since a claim changed after the reader compared it goes to a reader again; two rounds at most. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims [^;&|]*--brief/`
6. **For finding 6:** in `.runner/agents/phase-owner.md`, *The checks here*, change the sentence on the last cluster. It takes no `--changed`, but after its last edit and `--write` it takes the lints: `npm run verify -- --changed --lints`, or `npm run verify -- --since <the phase's first commit>^ --lints` once committed. When the full `verify` fails, fix, commit, and run the full `verify` again in place of a scoped check: with no pass to reuse, the runner's gate runs a scoped check and the whole `npm test` itself. Confidence: medium-high.
   - A lint round that finds nothing costs about a minute a phase. OPT-154 is `regressed` for such rounds before a scoped check. This round stands before a full `verify`, where a lint fault cost 14 and 23 minutes.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /verify -- [^;&|]*--lints/` or `phase-owner: report /verify: FAIL/`
7. **For finding 7:** `waitForMemory` (`runner/src/lib/heavy-lock.mjs`) takes the floor its step needs, and `scripts/verify.ts` passes the measured peak of a scoped check in a wave plus the guard's floor, about 7 GB. The scoped checks already running have to count against it, or five start at once on the same free memory. Fix size: medium. Confidence: low.
   - **Tier:** opportunity: wave-scoped-check-memory-wait, 7 critical-path minutes

## Open questions

1. **Finding 6: a sentence or the tool?** The full `verify` could run its lint jobs first and stop when one fails, which no owner can miss. It would then hide the test failures of the same run, and it changes a check's default, so it is the user's. **Recommendation:** the sentence first, and the tool if a later retro finds the cause again (medium confidence).
2. **Finding 7: a lower floor or fewer checks at once?** With a lower floor the leaves' checks start sooner, on a machine that was already short. A queue that runs two scoped checks at a time would keep the memory safe and might save little. **Recommendation:** measure a wave of five checks beside a full `verify` before either (low confidence).

## Sizes

- `solver-wrong-answers-follow-ups-2026-12-28`: 2 to 5. It holds 23 engine follow-ups at `xhigh`, four of them lists of several faults, as this story did. This story's map forecast 4 and it ran 5; `solver-wrong-answers`, the same solver work, ran 8 against an estimate of 2.
- `tooling-follow-ups-2026-12-28`: left at 2. Its 24 items each name one function to fix and its test, and settle nothing between a page and an engine.
- The open stories outside the epic: left alone. By their part lines, none is a list of separate faults between pages and engines.

## Ledger watch

OPT-025: not exercised, no worker was seen spending 3 calls on a `no verdict` sentence; the searches of `verify-last.log` were for stamps and changed ids
OPT-046: not exercised, no scoped check of the leaves printed an unbaselined note
OPT-051: helped, 19 `diagnose-background` fires, after which the agents waited on the output with no rerun and no kill; 1 `deny-stdin-read` fire (C2), on an unquoted `$P` set from `ls`; no heredoc call hung
OPT-060: not exercised, a phase owner read `follow-ups.md`, but no refill ran
OPT-065: no effect, after its fire (00:18) P4 made 47 of 65 turns with one call, among them five lookups one a turn (calls 97 to 101, about 100k); P5's calls 90 and 91 were single too
OPT-071: no effect, P4's chain at calls 97 to 101 came after the first fire, and no second fire followed
OPT-085: not exercised, six leaves under a cap of 8, so no nudge was due; the machine did fall to 2.5 GB (finding 7)
OPT-094: helped, 1 fire (P4, call 4, a saved output); the owner then printed the handoff and sections of the story (calls 5 and 6)
OPT-097: not exercised, six leaves under the cap of 8 all started in one message
OPT-108: not exercised, no leaf stopped on fixtures or tests; C2, C3B and C4B stopped at their context limit
OPT-123: not exercised, no owner past 150k was seen making 10 one-search lookup turns in a row
OPT-152: not exercised, the pack has no *Machine stops* section
OPT-153: not exercised, no foreign-word fence was written and no scoped check failed on `lint md balance`
OPT-154: helped, in P4's C6 two `--lints` rounds (about 50 s each) caught a grammar-rows fault and a stale read-by block, and the full `verify` then passed first time; P2 and P3 ran no lint round on their last edits, and their full `verify` failed on one lint each (finding 6)
OPT-161: not exercised, the one test a recording step named (`invalid-forms.test.ts`, P2) was not among the full `verify`'s failures
OPT-195: not exercised, no owner was seen sorting a list of over 100 examples by hand
OPT-207: helped, the warning came in each phase; later checks were joined with `&&` (P3 call 89, P4 calls 93 and 104)
OPT-209: not exercised, commits were joined to a piped `backlog-data.test.ts` in P2 (call 76) and P3, and the test had passed
OPT-218: no effect, P2 and P4 piped `outline -- --summaries` through their own `grep` or `sed`, and nobody used `--grep`
OPT-224: no effect, 5 `long-turn` fires, 4 of them leaves whose message held two checks or waits; 4 calls wrote the whole context again, 1.09M (finding 1); no leaf ran `engine-diff`
OPT-242: not exercised, P4 and P5 were compacted, and neither was seen doing what an earlier warning had told it not to do
OPT-245: helped, the warning named five unrecorded tests in P4's C6 (call 150), the owner recorded them (call 152), and the gate passed in 7 s
OPT-254: not exercised, no full `verify` failed on a cite
OPT-259: not exercised, every recording named its files
OPT-261: not exercised, P4 fixed a wrong message that `engine-diff` showed, but the long checks it ran after were for its next cluster
OPT-264: not exercised, no session edited an `actions-*.txt` file; the match was a grep
OPT-276: not exercised, no agent the hook fired for was seen stopping its call
OPT-281: no effect, C2, C3B and C4A still ran `verify -- --last` through a `grep -v` after a failed scoped check, now for section stamps and their own pages' keys
OPT-282: not exercised, the owners wrote briefs of changed claims, and none looked for sentences with no claim
OPT-283: helped, the owners stamped with one `--confirm-claims --brief DIR` call a round, with no ids gathered first
OPT-285: no effect, C4B's new refusal `missingLandmark` broke five test sentences and took it into two files that other leaves held; it finished one of eight items
OPT-288: helped, the six leaves printed the shared brief from Bash in their first call, not with Read
OPT-290: helped, the warning came before the leaves started, and P1 gave away all six clusters and kept none
OPT-291: helped, C2, C3B, C4A, C4B and C5 ran `stored-hashes.test.ts` by name, and no full `verify` failed on it
OPT-292: helped, P4 ran the tests the `--lints` round named before its full `verify` (call 153), which passed
OPT-294: not exercised, P1 added an exit line to a full `verify`'s log (call 70) but waited for the job itself, and the guard stopped none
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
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
OPT-173: not exercised, probe matched nothing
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
OPT-206: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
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
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
OPT-289: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
