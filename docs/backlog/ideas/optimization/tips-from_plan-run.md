# Tips from plan-run

**Status:** IDEA, 2026-12-26 (retro of `plan-run.md`).
**Related:** [the handoff](../../../meta/procedures/conducting.md#consolidate), [dependency sync](../../../meta/procedures/queues.md#dependency-sync)

Three phases, no subagents: 5.6M weighted tokens, $17.27, 78 minutes. The effort (`xhigh`) fitted: a ban that a plan slips past would pass every check unseen, and phases 2 and 3 each found one. Savings are estimates.

## Problem

Token findings:

1. **Later phases read closed files again for exact signatures** (medium confidence on the cause, low on the saving). The pack counts 34 reads of 15 files, 56k result tokens. About 125k weighted avoidable.
   - P2 took 37k of them, mostly before its first edit (calls 11 to 15, 19 and 20): `src/generic-ui/host.ts` 9k, `src/interpret/evaluate.ts` 6k, `src/interpret/host.ts` 6k. At the carry of the calls that hold them, that is about 190k.
   - P1's *Facts* did name the functions, but in shortened words (`runStep({ reading, sentence, verb, prohibition }, path, by)`), with no types. P2 printed the declarations and their types from the source; its *Inefficient* line gives the same reason.
   - The declarations copied into the handoff would have cost about 45k in P2. Part of the rest was needed, since P2 fixed faults in two of these files.
   - P3 read `src/plan/driver.ts` whole (call 18, 32k of carry), though *Facts* described `runPlan` and its `by`: about 25k avoidable.
2. **P1 read code in long slices while mapping** (medium confidence). About 95k weighted avoidable, before its preflight commit.
   - `src/interpret/host.ts` whole with 78 lines of `src/generic-ui/host.ts` (call 17, 34k), two more long slices of the latter (calls 15 and 27, 33k), `src/interpret/run.ts` (call 25 and part of 31, about 24k), `rehearse.ts` with its neighbors (call 18, 19k), `rehearse.test.ts` (call 28, 15k), and code for C4 and C5, which P1 never built (call 32, 17k).
   - That is about 142k of carry. Outlines and the named declarations would have cost about 45k.
3. **P3 probed one fault in a chain of five scratch scripts** (medium confidence). 117k weighted in calls 29 to 33; one script over every role and place would have cost about 45k: about 70k avoidable.
   - `seenGloss` gave no line for a thing known only by its label. Calls 29 to 32 each wrote a new `seen-probe*.ts` with the same imports, each asking one more question (the reading, the realizer, each role, a landmark), and call 33 edited the last one after a sentence the parser refuses. P3's *Inefficient* line names it.
4. **`npm install` fails in a phase owner's session, and the owner works out why** (high confidence). About 50k weighted avoidable. `tips-from_generic-ui-filesystem.md` found the same cause at the same cost, and its fix was never made.
   - P1's install of XState (call 40) stopped with `EALLOWSCRIPTS`. Calls 41 and 42 (51k) read npm's settings, grepped the pages and read `scripts/npm-ci.mjs`; call 43 installed with `env -u npm_config_allow_scripts`.
   - `childEnv` in `scripts/lib/run-queue-procs.ts` drops the variable, but `claudeEnv` in `scripts/conduct.ts` still passes on the one that `npx` sets again.

Time finding:

5. **A 7-second `npm ci` waited 4.8 minutes for the heavy slot** (high confidence on the cause). 5.7 critical-path minutes with P3's wait.
   - P1 call 43 ran `scripts/npm-ci.mjs` in the foreground. It waited 286 s behind the start baseline of `every-day-and-per-day`, then ran for 7 s. Nothing else ran, though C1's first edits (calls 44 to 47, about 4 minutes) needed no package until their first test.
   - P3's full `verify` waited 0.9 minutes behind a build of `every-day-and-per-day`.

Not findings: P2 ended at 348k of context against a threshold of 300k, but C3 was its only cluster and it stopped after it; the other gaps over 2 minutes were verifies the phases needed, or the owner's own thinking and writing.

## Sketch

1. **For finding 1:** in `.claude/agents/phase-owner.md`, tighten the *facts* bullet of **Hand off at a cluster boundary**: give each function the next cluster calls as its declaration copied from the source, with the types it names, since a signature in words sends the next owner back to the file.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: report /closed files|handoff gave/i`
2. **For finding 2:** no new fix; this adds to the open opportunity.
   - **Confidence:** low
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 95k weighted tokens per run`
3. **For finding 3:** a sentence in `.claude/agents/phase-owner.md`: when a function gives nothing for one input, write one probe that prints every stage for every role or shape it may meet, and extend that file instead of writing another.
   - **Confidence:** low, on one run
   - **Tier:** `deferred: a later retro finds another owner that wrote four or more scratch probes in a row for one fault, for 50k weighted or more avoidable`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/\S*probe\S*\.(?:ts|mjs)/`
4. **For finding 4:** in `claudeEnv` (`scripts/conduct.ts`), leave `npm_config_allow_scripts` out of the environment it returns, beside the two variables it already drops, with a case in its test.
   - **Confidence:** high
   - **Tier:** `needs-user: scripts/conduct.ts is the runner's machinery`
   - **Probe:** `phase-owner: bash /npm (?:install|i) |npm_config_allow_scripts/`
5. **For finding 5:** `scripts/npm-ci.mjs` keeps the checkout's own lock but takes no shared heavy slot (`scripts/lib/heavy-lock.mjs`), once its peak memory has been measured beside a build.
   - **Confidence:** medium
   - **Tier:** `opportunity: heavy-slot-wait, about 5.7 critical-path minutes per run`

## Open questions

- **How does an install stop waiting for the slot (sketch 5)?** Either `npm-ci.mjs` takes no slot, or an owner starts it in the background and writes its first edits meanwhile. **Recommendation:** no slot, since it helps the runner's own installs too and needs no sentence that an owner must recall (medium confidence; it rests on the memory measurement).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; over 60 heredoc calls by the three owners, none ran to its timeout
OPT-065: helped, 1 fire (P1 call 43, after the lookups of calls 41 and 42, 51k); no chain of three one-lookup turns came after it
OPT-071: not exercised, no chain of three or more turns came after the one fire, so no second nudge was due
OPT-123: not exercised, trigger not met: the one fire came at 212k context after three turns, and past 150k the other lookup turns chained several searches
OPT-152: not exercised, no *Machine stops* section; another story's baseline explains the one long lock wait (4.8 min)
OPT-154: no effect, `--changed --lints` ran before C1, C3, C4 and C5 (P1 call 48, P2 call 64, P3 calls 35, 55 and 63) and caught nothing; C2 ran none, and its scoped check (P1 call 57) failed only on a lint and ran again (call 58, about 1.5 min). C3 and C5 were committed on the lints and their own tests, and the full `verify` right after passed both times; still `regressed`
OPT-161: not exercised, trigger not met: no recording step named a failing test, and all three full verifies passed first time
OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted by hand
OPT-196: not exercised, trigger not met: P2 sent the full `verify` (call 68) in the same message as a commit (call 67), and that commit passed
OPT-228: not exercised, trigger not met: C3, which took P2 to 348k, was never sized; the lists sized in P1 call 37 cover C1, C2 and C5, and C3's main files did not exist yet
OPT-238: not exercised, no file under `src/parse/` was edited; the probe matched the text of a scratch script (P3 call 47)
OPT-243: not exercised, trigger not met: no scratch script ran for 3 minutes
OPT-245: not exercised, the owners recorded their changed tests before the scoped checks, so the line had none of the change's own to name; the gate after P2 passed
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
OPT-130: not exercised, probe matched nothing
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
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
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
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
