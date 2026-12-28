# Tips from runner-any-project

**Status:** IDEA, 2026-12-28 (retro of `runner-any-project.md`).
**Related:** [quiet verification](../../../../runner/docs/conducting.md#quiet-verification), [the result cache](../../../meta/test-caches.md#result-cache), [the edit-time hook](../../../../runner/docs/queues.md#the-edit-time-hook)

Three phases, no subagents: 4.3M weighted tokens, $13.36, 98 minutes of phases. The effort (`high`) fitted: the design was settled, and no phase was redone. Savings are estimates.

## Problem

Token findings:

1. **All three owners read code and pages whole while mapping** (high confidence on the cause, medium on the size).
   - Phase 1 went from 28k to 162k of context before its preflight commit. Calls 8, 10 to 14, 20, 21, 23, 25, 28 and 29 carried about 225k.
   - Phase 2, calls 8 to 15, 40 and 45, carried about 325k: `run-queue-procs.ts` to line 400, two long ranges of `conduct.ts`, 230 lines of `run-queue.ts`, the settings page. Its report says that running a sample first would have shown most of it.
   - Phase 3, calls 8 to 12, 17 to 19, 21 and 22, carried about 170k. Call 12 printed four files that call 10 had just printed.
   - About 720k in all. Outlines and the named declarations would have cost about 470k, so about 250k was avoidable.
2. **Phase 1 left a test failing, and no check of its own ran it** (high confidence). Its C2 changed the hooks' message for a missing parser. `scripts/hooks/parser-missing.test.ts` quotes the old one, and only phase 2's full `verify` ran it.
   - The test's record named no hook, so neither the scoped check nor the result cache saw the change. `WITHOUT_PARSER` in `runner/src/hooks/without-parser.ts` replaces `NODE_OPTIONS`, which carries the recorder's preload, so the recorder can't follow the hooks that the test starts.
   - Phase 2 spent calls 62 to 65 on it, about 137k and 2 minutes, at 264k to 272k of context.
   - With no passing full run to reuse, the gate after phase 2 ran `verify -- --since main` (2.8 minutes) and a full `npm test` (0.9 minutes, after the slot wait of finding 5). The gate after phase 1 took 18 seconds.
   - About 137k and 5.4 minutes, where a selected test would have cost seconds in phase 1.
3. **The edit-time hook printed sections that did not bear on the edit** (medium confidence on the size, medium-low on the share).
   - 30 fires added about 33k tokens over the three phases, about 100k with the carry. About half was avoidable, 50k.
   - Phase 3's call 37 edited the settings page and a test, and the hook printed `backlog.md#stories` and two more sections: the script's text names `docs/backlog/stories/first-story.md`, a file of a sample project. That is the ledger's cause, a path that a script only names.

Time findings:

4. **Phase 3's last cluster failed the full `verify` on a test that imports a file it changed** (high confidence). `runner/src/lib/runner-script-names.test.ts` imports `runner/src/lib/runner-scripts.ts`, to which C5 added two commands.
   - The cluster took no scoped check, as the rule for a last cluster says. The owner ran `--lints` three times and four tests by name, but not this one. That rule still asks for the tests of the changed code.
   - The fix and the second full run (calls 47 and 48) took about 7 minutes and 61k. Two test files import `runner-scripts.ts`, and running them takes seconds.
5. **Heavy runs waited for the one slot** (high confidence): 9.3 minutes.
   - The gate's `npm test` after phase 2 waited 6.6 minutes behind the start baseline of `parser-follow-ups-2026-12-28`.
   - Phase 3's call 30 ran the new `doctor`, whose trial setup runs `scripts/npm-ci.mjs`. That waited 2.7 minutes behind the phase's own start baseline and then ran for 12 seconds.

Not findings:

- **The full `verify` that the memory guard stopped** (phase 3, call 43): about 2 minutes, while another story's leaves held the memory.
- **A second copy of `AGENTS.md`:** only phase 3 got one, about 10k tokens near its call 29, about 45k with the carry, under the threshold.
- **File closure:** 15 reads of closed files, 12k tokens, most of them files the later cluster built on.

## Sketch

1. **For finding 1:** the fix the ledger holds, a read hook that answers a long read of a code file with its outline. Two notes from this run: it should count `cat` of several small files in one command, and it should name a file the same owner has already printed (phase 3, call 12).
   - **Confidence:** low
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, 250k weighted tokens`
2. **For finding 2:** `test-doc-reads -- --write` names a test that started `node` without the recorder's preload, and says to keep `NODE_OPTIONS` or state the reads on a `// reads:` line. `noteSpawn` in `scripts/lib/doc-reads-preload.cjs` already tells a followed start from another, but only for the build's jobs; `scripts/test-doc-reads.ts` would print the line. The two tests that still have such a record are an urgent follow-up (retro of `runner-any-project.md`), whichever way this goes.
   - **Confidence:** medium: how many tests start `node` unfollowed on purpose is not measured
   - **Tier:** `needs-user: a new finding in the tool that decides which tests a check may skip, no kind on the unattended list`
   - **Probe:** `phase-owner: bash /test-doc-reads -- --write/`
3. **For finding 3:** the ledger's first fix, that a path which an inline script only names counts when the checkout has that file, would have held call 37's sections. Its exclusion of `runner/sample/` should name `runner/samples/`, the folder since this story.
   - **Confidence:** medium
   - **Tier:** `opportunity: edit-hook-sections-beside-the-edit, 50k weighted tokens`
4. **For finding 4:** `npm run verify -- --changed --lints` ends with one more line that names the tests it left out which import a changed file directly, as a command to paste: `tests of the changed code, not run: npm test -- FILE…`. It takes only the changed files that at most five test files import, so a hub adds none, and is left out when there are none. `runChanged` in `scripts/verify.ts` has the index already (`importerTestsOf`). The summary line stays as it is, and `scripts/verify.test.ts` gets a case.
   - In this run it would have named `runner-script-names.test.ts`: `runner-scripts.ts` has two importing tests.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /verify -- --changed --lints/`
5. **For finding 5:** the ledger's fix for `scripts/npm-ci.mjs`, which would keep the checkout's own lock and take no shared slot, would have saved the 2.7 minutes. It does nothing for the gate's wait.
   - **Confidence:** medium
   - **Tier:** `opportunity: heavy-slot-wait, 9.3 critical-path minutes`

## Open questions

- **Finding 4: name the tests, or bring back the scoped check for a last cluster?** (a) Name the few tests that import the change; (b) run `verify -- --changed` before the full `verify` again. **Recommendation:** (a), **medium**: the ledger's `scoped-verify-before-full-verify` counts about 69 minutes lost to (b) over 9 runs, against about 7 here.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire (P3 call 45, a full `verify` past its 600 s timeout); the owner waited on its output in call 46, killed nothing and started no second run; 0 `deny-stdin-read` fires, and no heredoc hung
OPT-060: not exercised, no follow-ups refill; the owners only read the list's end and added items
OPT-065: helped, 1 fire (P2, after call 45, at about 205k); the later lookups went out in batches or beside other work, with no chain of three single ones
OPT-071: helped, the same fire, and no later chain
OPT-123: not exercised, trigger not met: P2 made about six lookup turns in a row past 180k (calls 39 to 45), about 170k weighted, under both limits
OPT-152: not exercised, the pack has no *Machine stops* section, and the long waits have a cause in the heavy-run log
OPT-154: helped, `--lints` caught `lint test git` in P2 (51 s) and `lint runner edge` in P3 (114 s), and no scoped or full check then failed on a lint; P3's full `verify` failed on a test that `--lints` does not run (finding 4)
OPT-158: not exercised, the rows added to `test-cost-allow.tsv` are for new tests that run whole sample projects, not for a file found over budget in a full run
OPT-161: not exercised, trigger not met: neither test that failed a full `verify` had been recorded in its phase before it
OPT-186: not exercised, the match is script text; no agent copied a checkout to run a repo script without `tsx`
OPT-195: not exercised, no list of examples was sorted
OPT-209: not exercised, trigger not met: P3 calls 42 and 48 joined a commit to a piped named test, and those tests had passed
OPT-241: no effect, P1 reworded the hooks' message for a missing parser and looked for the old words only in `runner/src/hooks/parser-missing.test.ts`; `scripts/hooks/parser-missing.test.ts` quotes them too and failed P2's full `verify` (about 137k)
OPT-245: not exercised, the owners recorded their changed tests before their checks, and the gate refused no phase
OPT-248: not exercised, no package was added; the matches are the text of `init` and its sample
OPT-251: not exercised, no leaf ran and no baseline stopped early
OPT-252: not exercised, no baseline stopped at `tsc`; the match is the text of an edit
OPT-257: not exercised, no baseline stopped at `tsc`; the match is the text of an edit
OPT-262: helped, the `git-commit` warning reached P2 as it wrote `runner/src/lib/sample-project.ts`, which commits in a temporary repo; the owner read `COMMITTERS`, added the file with that reason as its like rows have, and no `verify` failed on `main-commit-scan.test.ts`
OPT-276: not exercised, P3 let the backgrounded `verify` finish, since it needed the result
OPT-285: not exercised, no cluster was outgrown by tests that a new refusal broke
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
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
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
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-283: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
OPT-288: not exercised, probe matched nothing
OPT-289: not exercised, probe matched nothing
OPT-290: not exercised, probe matched nothing
OPT-291: not exercised, probe matched nothing
