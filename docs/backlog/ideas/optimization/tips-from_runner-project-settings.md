# Tips from runner-project-settings

**Status:** IDEA, 2026-12-28 (retro of `runner-project-settings.md`).
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [the edit-time hook](../../../../scripts/hooks/procedure-at-edit.mjs), [the queue runner](../../../meta/procedures/queues.md)

Five phases, no subagents: 8.4M weighted tokens, $26.16, about 121 minutes of phases. The story did not run far from its size (phase 1 forecast 4 phases, 5 ran). The effort (`xhigh`) fitted: the story changes the gate and the merge, where a check that passes too easily shows no error. Savings are estimates.

## Problem

Token findings:

1. **`AGENTS.md` came into the context a second time** in phases 2 to 5 (high confidence). The first Read under the run worktree added that worktree's copy, 39k characters or about 11k tokens, beside the copy each owner starts with. Carried to the phase's end it cost about 51k, 58k, 62k and 69k, so **about 240k** where nothing would do. Phase 1 got no second copy.
2. **The edit-time hook printed procedure sections that did not bear on the edit** (high confidence on the size, medium-low on the share). Over the five phases it added about 275k characters, or 78k tokens, which cost about 290k with their carry. About half looks avoidable, so **about 130k**:
   - An inline script that writes counts as an edit of every path it names. Phase 3's test script (05:17:59) held fixture paths such as `docs/grammar/a.md` and `src/realize/tables.generated.ts` in its strings, so the owner got the cheat-sheet rules and the warnings for grammar pages, the realizer tables and the data files.
   - Phases 4 and 5 got the optimize launcher and two sections on the cloud runs, for scripts that changed one call or constant in many files.
   - In phase 3 a call that only read `backlog -- resize-candidates` got the backlog's commands and the doctor.

   Phases 1 and 4 name these sections in their *Inefficient* lines.
3. **Owners read code whole while mapping** (high confidence on the cause, medium on the amount). Phase 1 read `phase-gate.ts`, `land-branch.ts`, `gate-test-reruns.ts`, the package-step modules and long ranges of `run-queue-phases.ts` and `run-queue.ts` before its preflight commit (calls 10, 14, 15, 19 to 21, 28 and 31, 117k of carry). It built only C1, and phase 2 read some of these again. Phase 3 printed all of `run-queue-merge.test.ts` (call 15, 37k), and phase 5 the settings file beside the area tables it repeats (call 8, 40k). That is 194k where about 75k would do, so **about 120k** avoidable.
4. **Wide greps and listings while mapping** (medium confidence on the cause, low on the amount). Phase 1 calls 12, 13 and 16 (82k of carry), phase 4 calls 7 and 8 (50k, a saved output read back in long slices, part of it two modules C9 edits) and phase 5 calls 13, 34 and 38 (74k) carried 206k where about 110k would do, so **about 95k** avoidable.

Time finding:

5. **Phase 4's full `verify` waited 6.4 minutes for the heavy slot** (call 53, high confidence). Its build asked at 05:58:30. The start baseline of `full-check-refill-2026-12-27` had asked 60 seconds earlier and held the only heavy slot for 7.3 minutes. The build then ran for 1.6. The handoff was already committed, so the owner had nothing else to do.

Not findings:

- **The two procedure misses**: both were greps for one word that matched a line of `conducting.md#running-with-subagents`. Neither owner needed the section.
- **`record-git -- --all --check`**, run twice in phase 3: each run followed a different cluster's change.
- **Phase 4's failed edit scripts and test names** (calls 24, 28 and 45): most of those calls also did other work, so the waste is under the bar.
- **Cluster C2's growth**: 285k of context for a cluster sized at about 100k. The phase still ended at a cluster boundary.

## Sketch

1. **For finding 1:** a `claudeMdExcludes` pattern for `.claude/worktrees/*/AGENTS.md` in `.claude/settings.json`, or owners launched with the run worktree as their folder, as the ledger's entry says. High confidence on the cause, low on which fix works.
   - **Tier:** opportunity: worktree-agents-md-reloaded, about 240k weighted tokens per run
2. **For finding 2:** two changes in `scripts/hooks/procedure-at-edit.mjs`. First, `bashEdits` counts a path that an inline script only names when the checkout has that file, so fixture paths in strings bring nothing (medium confidence; a file such a script creates would then bring no section). Second, when one call edits more than about five files, print the warnings and only name each section, with its size and the command that prints it, as `sectionsFor` already does past its cap (low confidence, since an owner may skip a section it needed).
   - **Tier:** opportunity: edit-hook-sections-beside-the-edit, about 130k weighted tokens per run
3. **For finding 3:** the ledger's fix, a read hook that answers a long read of a code file before the preflight commit with its outline. Low confidence.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 120k weighted tokens per run
4. **For finding 4:** the ledger's fix, a search that groups its hits by file with counts and cuts each line to the words around the hit. Low confidence.
   - **Tier:** opportunity: wide-greps-while-mapping, about 95k weighted tokens per run
5. **For finding 5:** have a starting story's baseline wait while another slot's owner is in its hand-off, or hold the heavy slot only for its heavy jobs, so that a closing `verify` can go in between. It touches `scripts/lib/heavy-lock.mjs` and the runner's machinery. Low confidence.
   - **Tier:** opportunity: closing-verify-behind-slot-baseline, about 6 critical-path minutes per run

## Open questions

1. **For finding 2, which calls get names instead of sections?** (a) Calls that edit more than about five files. (b) Every call, for a section over about 1,000 tokens. **Recommendation:** (a), low confidence: a wide scripted edit is where the sections had least to do with the change, and (b) would also hide a section from the owner who edits the one file it is about.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; over 80 heredoc calls by the five owners, none hung or timed out
OPT-060: not exercised, no follow-ups refill; the match was a read of `follow-ups.md`
OPT-094: not exercised, both `guard-long-read` fires were the nudge on a long Markdown file (the epic in phase 1, the handoff in phase 5), not a refused saved output
OPT-110: not exercised, no store version was raised; `record-git -- --all --check` ran for changed git calls
OPT-143: not exercised, no false failure; phase 2 copied a test log only to try its new `failed-tests` command (call 53)
OPT-152: not exercised, no *Machine stops* section, and phase 4's 6.4-minute wait was a real one behind another slot's baseline
OPT-153: not exercised, no foreign-word fence was written
OPT-154: helped, `--lints` caught `lint meta docs` in phase 1 twice (52 s and 39 s) before a scoped check that then passed; but phase 4 call 35 ran the scoped check (107 s) on past the failed `--lints`, and phase 3 call 49 ran no `--lints` first and its scoped check (96 s) failed only on that lint
OPT-161: not exercised, no full `verify` failed
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand
OPT-207: no effect, the warning reached all five owners; after it phase 4 call 35 still joined two checks with `;`, so a 107 s scoped check ran after the lints had failed
OPT-209: not exercised, trigger not met: phase 5 call 58 joined a commit to a piped test, but the test had not failed
OPT-219: helped, the `runner-git` warning reached phases 2, 3 and 4; phases 2 and 3 ran the whole check and read its result before a full `verify`, and none of the five full verifies failed on a stale recording
OPT-241: no effect, C6 in phase 5 changed words that two page tests quote, and the scoped check (126 s) failed on them; the fix took calls 50 to 52 and a second scoped check (94 s)
OPT-245: not exercised, no scoped check printed the line, since owners recorded their tests first, and the gate refused no phase
OPT-251: not exercised, no baseline stopped early; the probe matched only the name `npm-ci.mjs`
OPT-252: not exercised, no package was missing; the probe matched only the name `npm-ci.mjs`
OPT-257: not exercised, no package was missing; the probe matched only the name `npm-ci.mjs`
OPT-259: not exercised, no owner recorded every test; phase 5 call 52 named its 19 files through a list
OPT-262: helped, the `git-commit` warning fired once (phase 3, call 28); the owner ran `main-commit-scan.test.ts` twice before its commits, left the test's list of committers alone, and the full `verify` passed
OPT-285: not exercised, no cluster outgrew its size on tests that a new refusal broke
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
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
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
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
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-276: not exercised, probe matched nothing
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
