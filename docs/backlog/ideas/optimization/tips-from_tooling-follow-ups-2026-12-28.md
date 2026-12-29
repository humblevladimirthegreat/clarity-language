# Tips from the run of `tooling-follow-ups-2026-12-28.md`

**Status:** IDEA, 2026-12-29 (retro of `tooling-follow-ups-2026-12-28.md`).

Two phases, 3 subagents: 4.4M weighted tokens, $13.89, 71 minutes of phases. Phases are P1 and P2; the leaves C4, C5 and C6 are P2's. Savings are estimates.

## Problem

Token findings:

1. **A speed-up was built, merged and fully verified before anyone timed the step it was to speed up** (high confidence on the cause, low on the tokens). About 150k weighted tokens and 7 critical-path minutes avoidable.
   - The item said that the claims' sentence checks take 9 s and could run beside the parts. P2's brief for leaf C5 (call 39) had it give them a fork of their own.
   - The leaf's one timing after the change was slower (161.7 s, against 113.9 before). It blamed the load on the machine and left the verdict to the owner's build.
   - The owner took the full `verify` (call 45, 5.8 minutes) for that timing. It showed little gain. A short script (calls 47 and 48, about a minute) then showed why: the check takes 1.8 s in the parent, whose word lists are warm, and 8.2 s in a fork that builds them again.
   - The owner replaced the fork (calls 46 to 51, 241k, 3.6 minutes) and ran a second full `verify` (call 52, 5.4 minutes).
   - The same script before the brief would have cost about 80k and 1 to 2 minutes, and the leaf would have built the second design at once.
2. **P1 read the code of all four parts before its first edit** (high confidence on the cause, medium on the amount). About 95k avoidable.
   - Calls 22 to 28 and 32 printed the code of C3 to C6, which P1 never started: `verify.ts`, `release.ts`, `full-check.ts`, the truth check's run and shares, `claims.ts`, the engine-diff and forms-drill shards, `sweep.ts`, `fold-run-state.ts` and `move-decl.ts`. They carried about 139k to the end of the phase. P2 and its leaves read much of it again.
   - Checking that an item still holds needs the function it names: about 45k for these items.
   - The preflight ended at 195k of a 300k threshold, so C2 ended past it, at 322k.
3. **P1 ended on a full `verify` that failed on one lint, and did not run it again** (high confidence). About 75k and 4 critical-path minutes avoidable.
   - C2 added `scripts/hooks/deny-baseline-wait.mjs`, which imported modules of `runner/src/` past the runner's `exports`. No check ran the lint before the commit. The full `verify` (call 65, 4.4 minutes) failed on `lint runner edge` alone.
   - The fix took calls 66 to 70 at 316k to 321k of context (185k, with 1.2 minutes for the scoped check).
   - With no pass to reuse, the runner's gate then ran a scoped check (146 s) and the whole `npm test` (about 1 minute). P2 had no record to reuse either and built a start baseline (7.2 minutes, mostly beside other work).
   - The owner followed its instructions: the phase's last cluster takes no scoped check, which the context hook says too. It is finding 6 of `tips-from_parser-follow-ups-2026-12-28.md` again, which saw it in two phases.

Time findings:

4. **P2 started its three leaves only after its own cluster was committed** (high confidence on the cause, medium on the saving). About 9 critical-path minutes.
   - The handoff gave C4, C5 and C6 with their files, lines and facts, and none waits on C3. The owner printed the `run-leaf` section at 04:35 (call 7), then built C3 and the paid results' fold itself, and sent the leaves at 04:46 (calls 38 to 40). It then sat idle for 14.3 minutes until the slowest reported.
   - The leaf cap is 8. With C3 and the fold as leaves of the same message, the phase would have waited for the slowest leaf alone.
   - The `kept-cluster` warning (OPT-290) fires on `unit-worktree -- add`. That came at 04:45:50, when the kept work was done.

Not findings:

- **C2's script sent twice** (calls 53 to 61, about 100k): the main checkout's grant guard took `.claude` in a path for a `claude` command. This story's C2 fixes that match.
- **P1's start baseline** waited 3.7 minutes for another story's heavy run, and P1's scoped checks waited 2.6 in all. That is `heavy-slot-wait`, and P1 worked on during most of it.

## Sketch

1. **For finding 1:** one sentence in `runner/agents/phase-owner.md`, *Choosing your work*, after the one on a cluster that makes a check faster: when an item asks for a faster step, time the step's parts in the process they run in before you choose the design or write a leaf's brief, and when a leaf's timing shows no gain, settle it with such a script before the full check. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /performance\.now\(\)/` or `phase-owner: bash /CLAIMS_NO_CACHE/`
2. **For finding 2:** the fix the ledger's opportunity already names, a read hook that answers a long read of a code file before the preflight commit with its outline. Here every read was a `cat` or `sed -n` in Bash, most of several files at once. Confidence: medium.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, 95k weighted tokens
3. **For finding 3:** a `runner-exports` warning in `scripts/hooks/edit-advice.mjs`, once per context, when the text written to a file outside `runner/` imports a path under `runner/src/` other than `runner/src/exports/` (the `writes` test of a warning reads that text). It says to import from `runner/src/exports/`, adding the export with its sentence when it is missing, and to run `npm run -s lint:runner-edge` before the commit. Confidence: high.
   - The general fix is sketch 6 of `tips-from_parser-follow-ups-2026-12-28.md`: a lint round before the closing full `verify`, and that `verify` run again after a fix. This run is a third phase that would have gained from it. The context hook's text (*skip its quick check and go to the full check*, `runner/src/hooks/context-threshold.mjs`) should then agree with it.
   - **Tier:** unattended
   - **Probe:** `edit scripts/hooks/*.mjs` or `phase-owner: bash /runner\/src\/(?:hooks|lib)\/[\w-]+\.(?:mjs|ts)["'];/`
4. **For finding 4:** the `kept-cluster` warning in `runner/src/hooks/procedure-at-edit.mjs` also fires when the owner prints the leaf rules (`npm run -s procedure -- conducting run-leaf`), and its text opens with: start the leaves that are ready before your own first edit. It still shows once per context, so it moves from the end of the kept work to its start. It refines OPT-290. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /procedure -- conducting run-leaf/` or `phase-owner: bash /unit-worktree -- add /`

## Open questions

- **Should finding 4's warning come at the start of every phase that has a handoff, not only when the owner prints the leaf rules?** An owner that never prints them gets no warning before `unit-worktree -- add`. **Recommendation:** no, start with the leaf rules, which an owner is told to print when a leaf would help (**medium**). Many phases have no leaf, and the warning would be noise there.

## Ledger watch

OPT-051: helped, 4 `diagnose-background` fires (P1 call 20, and the scoped check of each of the 3 leaves); each leaf then waited on the same run in one call of at most 170 s; 0 `deny-stdin-read` fires, and no heredoc hung
OPT-060: not exercised, P2 printed two lines of `follow-ups.md`; no refill ran
OPT-066: not exercised, trigger not met: P1's named runs with `token-report.test.ts` (calls 42 and 43) took about a minute or less each
OPT-085: not exercised, 3 leaves in the foreground under a cap of 8, so no nudge was due
OPT-093: not exercised, the match is text in an edit script
OPT-097: not exercised, 3 leaves under a cap of 8, all in one wave
OPT-152: not exercised, the pack has no *Machine stops* section, and the 3.7-minute wait was another story's heavy run (`heavy-runs.jsonl`)
OPT-154: no effect, P1's C2 added a file and the owner ran neither `--lints` nor a scoped check before its commit: the full `verify` (call 65, 4.4 min) failed only on `lint runner edge` (finding 3)
OPT-161: not exercised, trigger not met: the one full `verify` that failed did so on a lint, not on a test
OPT-195: not exercised, trigger not met: no list of examples was sorted; the matches are edit scripts
OPT-247: not exercised, no chain of probes chased one fault; the match is an edit script
OPT-260: not exercised, no truth check ran; the match is a `cat` of its source
OPT-261: not exercised, trigger not met: no `engine-diff` ran; the match is text in a new hook
OPT-273: not exercised, the two scripts timed the steps of the claims, with no search or solver to size, and neither hit its timeout
OPT-276: not exercised, 4 `diagnose-background` fires, and no agent stopped its call or tried to
OPT-284: helped, P2's two full `verify` runs (calls 45 and 52) set `BUILD_NO_CACHE=1 CLAIMS_NO_CACHE=1`, and the first timed the claims with no kept pass; nobody edited `build-jobs.ts` for it
OPT-285: not exercised, C2's new refusals are a hook's, and no test outside its `--cluster` list broke on them
OPT-290: no effect, 1 fire (P2, 04:45:50), after the owner had built and committed the cluster it kept; its leaves started about 9 minutes late (finding 4)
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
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
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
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
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-283: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
OPT-288: not exercised, probe matched nothing
OPT-289: not exercised, probe matched nothing
OPT-291: not exercised, probe matched nothing
OPT-292: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
