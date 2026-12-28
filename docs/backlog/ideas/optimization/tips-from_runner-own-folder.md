# Tips from runner-own-folder

**Status:** IDEA, 2026-12-28 (retro of `runner-own-folder.md`).
**Related:** [quiet verification](../../../../runner/docs/conducting.md#quiet-verification), [the context hook](../../../../runner/docs/queues.md#the-context-hook)

Eight phases, no subagents: 12.1M weighted tokens, $37.18, 239 minutes. The effort (`high`) fitted: no phase was redone, and each failed check was fixed once. The story ran 8 phases against a first estimate of 3 and a map forecast of 4. That was not case after case of one recipe: the approach checks of P6 and P7 kept the plan because what was left was different work each time (the hook's split, the names check, the paths, the rehearsal), and the measurement agrees. Savings are estimates.

## Problem

Token findings:

1. **Wide greps and listings printed far more than the owner used while mapping** (high confidence on the cause, medium on the saving).
   - P2 calls 12, 16 and 17 carried 109k; P5 calls 13 and 30, 70k; P7 calls 11, 23, 30 and 31, 95k; P1 calls 13, 22, 35 and 46, about 65k.
   - About 340k in all, where counts per file first and cut lines would have cost about 140k: about 200k avoidable.
   - Two causes stand out in the owners' own words: a command substitution that gave an empty file list, so the grep read the whole repo (P2), and lines of the optimization ledger and of recorded runs, each thousands of characters long (P2, P5).
2. **The run worktree's `AGENTS.md` was loaded a second time in P3, P6 and P7** (high confidence on the cause, medium on the size). Each copy is about 10k tokens, carried to the phase's end: about 155k in all, all of it avoidable. The other five phases got none.
3. **The edit-time hook printed procedure sections that did not bear on the edit** (high confidence on the cause, medium on the size). It added about 90k tokens of sections over the phases, about 400k weighted with the carry. Three phase reports name it. Sections on cheat sheets, read-by blocks, level reviews and the backlog's stories came with edits of the runner's sample project and with scripts that only name a path: about 150k avoidable.
4. **P6 read the edit-time hook and its test whole before splitting it** (high confidence on the cause, medium on the saving). Calls 9 and 11 carried 166k for 36k tokens of code. Outlines and the declarations to move would have cost about 60k: about 105k avoidable.

Time findings:

5. **Four phases ran the scoped check on their last cluster and then the full `verify` on the same code** (high confidence on the cause, medium on the saving).
   - P3 call 40: 998 s, about 9 minutes of it waiting for memory and more for a test slot, with 44k of context left. The full `verify` after it ran 654 s.
   - P4 call 48: 137 s, 46k left. P6 call 38: 188 s, 33k left. P1 call 42: 155 s, 72k left, with a next cluster larger than that.
   - About 24.6 minutes in all. The checks of P3 and P6 found faults that the full `verify` would have shown instead, so about 20 minutes were avoidable.
   - `phase-owner.md` already says that such a cluster takes no scoped check. The context hook says it too, but only past the threshold, and in P3 that came after both checks. The story that was to settle this, `verify-changed-owner-gaps`, is done.
6. **P8 built a rehearsal of the runner from nothing, and one start sat idle until its time limit** (high confidence on the times, medium on the tokens). Calls 34 to 42 cost about 310k: five starts failed on the stand-ins' own mistakes (a file's extension, a missing front-matter line, where a claimed request lies, the limit on stories, the report's path). In call 37 the runner found no story to pick and idled for 9 minutes under a `timeout 560`. A ready harness would have cost about 100k: about 200k and 9 minutes avoidable.
7. **P6 waited 6 minutes for its start baseline** (high confidence on the time, low on a fix). P5's full `verify` had failed on two tests and was not run again after the fix, so P6 had no record to reuse and built the baseline whole (543 s). Call 20 waited for it.

Not findings: the full `verify` at each phase's end; P7's two recordings of the runner's scenes (about 3 minutes too many); the 37k tokens of reads of closed files, 43 small slices of modules that the next cluster called; and P3's 2 minutes behind the heavy slot.

## Sketch

1. **For finding 1:** a search that groups its hits by file and cuts each line to the words around the hit; nothing new beside the fixes the ledger already lists.
   - **Confidence:** low
   - **Tier:** `opportunity: wide-greps-while-mapping, about 200k weighted tokens`
2. **For finding 2:** the `claudeMdExcludes` pattern the ledger already describes, tried on one agent first.
   - **Confidence:** medium
   - **Tier:** `opportunity: worktree-agents-md-reloaded, about 155k weighted tokens`
3. **For finding 3:** in `runner/src/hooks/procedure-at-edit.mjs`, a path under `runner/sample/` brings no section, since the sample's files only look like the project's; the ledger's own two fixes stand beside it.
   - **Confidence:** medium
   - **Tier:** `opportunity: edit-hook-sections-beside-the-edit, about 150k weighted tokens`
4. **For finding 4:** the read hook the ledger already describes.
   - **Confidence:** low
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 105k weighted tokens`
5. **For finding 5:** a nudge before the check, where the hook of today speaks after it. A new rule file `runner/src/hooks/nudge-last-cluster-check.mjs`, listed in `RULES` of `runner/src/hooks/bash.mjs`, with its test.
   - It fires at most once per phase owner, on the project's `quick` check without `--lints`, when less than 60k is left before the context threshold (`owner` in `context-threshold.mjs` gives the limit). It never denies.
   - Its text: *About Nk is left, so this is likely the phase's last cluster. If the full check comes next, skip this one: run the cluster's tests by name and the lints, commit, and run the full check. Keep it when another long check runs first.*
   - It would have fired in P3, P4 and P6, not in P1. It belongs to the opportunity `scoped-verify-before-full-verify`, whose story is done though the cause came back.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `hook nudge-last-cluster-check`
6. **For finding 6:** a harness kept in the repo: a second clone with a bare `origin`, checks that pass at once, small stories, and a script that answers `launch-driver` and writes each report. It ends at once, with the reason, when the runner picks no story.
   - `runner-any-project` needs the same stand-in agent for its sample projects, and `runner-repository` rehearses its switch the same way, so the first can build it for both. Calls 34 to 48 of transcript `a0ba9717` hold the scripts' text; the scratch copy is deleted.
   - **Confidence:** medium
   - **Tier:** `opportunity: scratch-runner-rehearsal-harness, about 200k weighted tokens and 9 critical-path minutes`
7. **For finding 7:** when the full `verify` failed on a few tests and the fix is committed, start it again in the background as the phase's last call, so that its record serves the next phase's `--reuse`. It costs a heavy slot for a run that the next phase makes anyway.
   - **Confidence:** low
   - **Tier:** `opportunity: start-baseline-after-failed-full, about 6 critical-path minutes`

## Open questions

- **Finding 5, how much room marks a last cluster?** (a) A fixed 60k; (b) the smallest cluster left in the handoff, by its size. **Recommendation:** (a), **medium**: it needs no reading of the handoff, and three of the four cases here were under 50k. It misses a case like P1's, where the next cluster was larger than the 72k left.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire (P3 call 40, a scoped check past its timeout); the owner went on with calls 41 to 44, killed nothing and started no second check; 0 `deny-stdin-read` fires over more than 120 heredoc calls
OPT-066: not exercised, no gap or check of the run waited on the `token-report` shard; the matches are the file's name in greps and edits
OPT-080: not exercised, nobody ran `english-helper-recall`; P7 only renamed its lock
OPT-108: not exercised, no leaf and no engine reading changed; the match is about test fixtures without a folder
OPT-110: not exercised, the store version did not rise, its file only moved
OPT-125: not exercised, every recording named its test files
OPT-152: not exercised, the pack has no *Machine stops* section, and P3's long waits have a printed cause (memory, a test slot, the heavy slot)
OPT-153: not exercised, no owner wrote a foreign-word fence
OPT-154: helped, P2 (two rounds, calls between 15:01 and 15:04), P4 and P5 ran `--lints` first and no scoped check of theirs then failed on a lint; P3 (998 s, one of its failed jobs `lint cli entries`) and P6's second cluster (188 s, only `lint meta docs`) skipped it and paid for the tests
OPT-158: not exercised, no owner timed or excused a test file; the match is text in a handoff
OPT-161: helped, P2's recording named three failing tests (`runner-script-names`, `lint-life-writes`, `page-refs`); the owner fixed them by name before the full `verify`, which failed on other tests
OPT-195: not exercised, no list of examples to ask an engine about; the matches are any scratch script
OPT-207: no effect, the `check-then-verify` warning reached every phase, and P7 call 38 still put `| tail -2;` between a named `npm test` and its commit: the test's file did not exist, nothing ran, and the commit went through
OPT-209: not exercised, P7 call 36 piped a named test and joined it to a commit with `&&`, and that commit did not happen; in call 38 the named file did not exist, so no test had failed
OPT-219: helped, P7 sent `record-git -- --all --check` to a log with no pipe, read it, recorded the modules it named (call 43), and the full `verify` (302 s) failed on no recording
OPT-237: not exercised, nobody ran `full-check`
OPT-241: not exercised, no cluster reworded a message that a test quotes; the matches are new lint code
OPT-242: not exercised, no owner was compacted
OPT-245: not exercised, the owners recorded their tests before each scoped check
OPT-248: not exercised, `npm install` ran only in copies of `runner/` outside the checkout (P3, P4), with no linked `node_modules`
OPT-251: not exercised, no leaf ran and no baseline stopped early
OPT-252: not exercised, no baseline stopped at `tsc`; the matches are edits that name `npm-ci.mjs`
OPT-257: not exercised, no baseline stopped at `tsc`; the matches are edits that name `npm-ci.mjs`
OPT-259: not exercised, every recording named its files or used `--since`
OPT-261: not exercised, no solver check ran
OPT-262: not exercised, the only new git commit call was in P8's rehearsal script outside `scripts/`, and no `verify` failed on `main-commit-scan.test.ts`
OPT-265: not exercised, no stress run
OPT-267: not exercised, nobody searched a grammar page for an anchor; the matches are sample text of the runner's tests
OPT-276: not exercised, P3 let the backgrounded check finish, since it needed the result
OPT-285: not exercised, no shared function came to refuse more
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
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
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
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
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
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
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

## Sizes

- `runner-any-project`: 3 to 5. It turns more of this repo's facts in the runner's code into settings, each site judged by hand, which is what made this story's later clusters (C6, C8, C9) grow, and then adds sample projects, `init` and `doctor`. Under the ratio's 8, since the move of the files is done and one sample project stands.
- `runner-repository`: left at 2. The folder already stands alone and its rehearsal has a pattern; its cost is the switch, built in a session with the user.
- `runner-machine-limits`: left at 2. Its work is locks shared between projects, not sites to convert.
- `runner-changes-anywhere`: left at 3. It adds one landing path over two repositories.
- `runner-language-verdict`: left at 1. It writes a report.
- Stories outside the epic: left alone. None moves code or turns this repo's facts into settings.
