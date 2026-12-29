# Tips from optimization-refill-2026-12-25

**Status:** IDEA, 2026-12-26 (retro of `optimization-refill-2026-12-25.md`).
**Related:** [a docs-only story](../../../../.runner/rules/conducting.md#docs-only), [the refill's work](../../../../.runner/node_modules/story-runner/docs/standing-epics.md#refill-work), [`scripts/verify.ts`](../../../../scripts/verify.ts)

One phase with four scouts, then the auditor: 4.7M weighted tokens, $15.16, 52 minutes for the phase. The owner's own work took 13 of those minutes and scout S1 took 39. The effort (`high`) fitted: the recipe is settled, and the owner ranks the candidates and writes the stories. Savings are estimates.

## Problem

1. **Two long timings in one message outlived a scout's prompt cache** (P1, S1 speed scout, calls 30 to 32): **about 160k weighted avoidable** (high confidence).
   - Calls 30 and 31 went in one message, each with a timeout of 174000 ms. They ran one after another, 2.7 and 2.7 minutes, so the turn lasted 5.4 minutes. The next call (32) wrote the whole context again: 184k at 147k context, where the calls around it cost about 25k.
   - The brief said to keep each Bash call under 175 s, and S1 did. It did not say that the calls of one message add up. `worker.md` says so, but a `researcher` does not get that file, and `conducting.md` limits its rule to checks. The `long-turn` hook said it at 21:47:33, once the cache had lapsed.
2. **Two scouts investigated and prototyped the same hot spot** (P1, S1 calls 17 to 23, S2 from call 13): **about 70k weighted avoidable** (high confidence on the cause, medium on the amount).
   - Both profiled `src/knowledge/slice.test.ts`, found that `fitLines` builds the same `TermSite` again for each comparison, and proposed keeping it: S1 as `translator-sites-held` (`refactor`), S2 as `solver-fits-site-table` (`lookup`). The owner wrote one story.
   - S1's reads of the translator and the matcher, and its patch (calls 17 to 20), carry 88k. Part of call 19 served another idea. One line for S2 would have cost under 10k.
   - S1 finished 8 minutes after S2 and held the phase up, so its share of this work was on the critical path. Its minutes were not separated from its other timings.
   - The lenses overlap here: S1's names the slowest test files, and S2's names every repeated scan under `src/`.
3. **The owner read the candidates' code widely, much of it before it had ranked them** (P1 calls 24 to 26, 28, 29 and 32 to 35): **about 65k weighted avoidable of 105k carried** (medium confidence). About 40k would have done.
   - Calls 24 to 29 read code behind candidates while scouts were still running. Calls 32 to 35 then went back to several of the same files (`translate-hinge-members.ts`, `word-test-shard.ts`, `node-modules-sync`) for the exact steps.
   - The scouts' files already give functions with file and line, and the auditor checks the `auto` stories against the code again. The owner's *Inefficient* line names this cost too. Finding 2 of `tips-from_agent-ideas-refill-2026-12-25.md` is the same habit in another refill.
4. **The final check ran three times on one docs-only change** (P1 calls 39, 40, 42 and 43): **about 60k weighted and 4.7 critical-path minutes avoidable** (high confidence on the cause).
   - `verify -- --changed` (call 39, 209 s) ran no test file. `verify -- --since main` (call 40, 229 s) then covered the same files and the doc-reading tests: `--since` is `--changed` plus the branch's commits. The epic's recipe asks for the first, and `conducting.md#docs-only` for the second.
   - In call 40 the commit had failed on a `git reset` of a path no longer in the tree, and the check followed after a `;`. It passed on the uncommitted files. The owner committed the same files, could not tell whether `--since` had covered them, searched the code (call 42, 32k) and ran it again (call 43, 28k, 62 s). The help text does say it, but the owner's grep matched an earlier `--since` and cut off before that line.

Below the threshold:

- `backlog -- new` printed 27k characters over five stories (call 37, 21k carry).
- The auditor spent about 54k (calls 22 to 24) on one count, 185 readings against 226, that S2 had reported wrongly. Checking it was its job, and it moved the story to `review`.
- The missing `xstate` package failed S4's scoped check, off the critical path. `lock-drift-checks-folders.md` now covers it.

## Sketch

1. **For finding 1:** in `runner/docs/conducting.md` (the paragraph after *A docs-only story*), widen the sentence that starts *A leaf runs each long check*: each long check or timing goes alone in its message, since the Bash calls of one message run one after another and the turn lasts their sum. A brief that asks for timings says so, to a `researcher` too.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `hook long-turn`
2. **For finding 2:** in `docs/backlog/epics/optimization.md` (*The scouts*, lens 1), add: when a profile leads to a value under `src/` that is worked out again on each call or comparison, S1 does not read further or prototype it. It names the function and its share of the profile in one line of its file, since that is S2's lens.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: read docs/plans/run-state/optimization-refill-*/S1.md`
3. **For finding 3:** in the same epic (*The synthesizer*, step 3), tighten the clause *names where it is today, found with `grep`*: the owner opens no code before it has ranked the candidates, takes each function and line from the scout's file, and then confirms those of the chosen stories in one `grep` call, reading a range only where the two disagree.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: read docs/plans/run-state/optimization-refill-*/S2.md`
4. **For finding 4, the rerun:** in `scripts/verify.ts`, when `--since` runs with uncommitted changes, print one advisory line on stderr: how many uncommitted paths it checked too, and that committing them unchanged needs no second run. The summary line, the verdict and the exit code stay as they are. Add a case to `scripts/verify.test.ts`.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /verify -- --since main/`
5. **For finding 4, the double check:** in the *Refill* section of `docs/backlog/epics/optimization.md` and its Definition of Done, have the owner remove the scouts' worktrees and run `npm run verify -- --since main` once, in place of `verify -- --changed` followed by it. The refill sections of `agent-ideas.md`, `follow-ups.md`, `full-check.md` and `hygiene.md` name `--changed` too.
   - **Confidence:** medium
   - **Tier:** needs-user: it removes a check the recipes and their Definitions of Done name
   - **Probe:** `phase-owner: bash /verify -- --since main/`

## Open questions

1. **Does the check of sketch 5 run before or after the commit?** (a) Before: a failure is fixed without a second commit, and `--since` covers uncommitted files. (b) After: the result plainly belongs to the commit. **Recommendation:** (a), joined to the commit with `&&`, so that neither goes ahead when the other fails (medium confidence).

## Ledger watch

OPT-051: helped, `diagnose-background` fired 3 times (S4 once, S2 twice); no scout started a second copy, and S4 had its result after one 20 s wait; no `deny-stdin-read` fire
OPT-083: not exercised, the guard stopped no job; the probe matched a grep for `MEM_GUARD_MAX_MB`
OPT-085: not exercised, one `worker` leaf ran, under the leaf cap
OPT-098: not exercised, no leaf trimmed or rewrote tests
OPT-131: not exercised, no leaf ran `engine-diff -- --diff`; the probe matched text S4 wrote in its report
OPT-132: not exercised, no cluster over the split size went to a leaf; the probe matched the report's *Incidents* line on the scouts
OPT-152: not exercised, the pack has no *Machine stops* section and no lock wait
OPT-154: not exercised, the owner's one `verify -- --changed` (call 39) passed at once, so no lint failure cost a second scoped check
OPT-190: not exercised, no new solver code was timed on growing logs
OPT-195: not exercised, no list of examples was sorted by hand
OPT-205: not exercised, the three researchers were scouts, not readers of word groups
OPT-207: no effect, the warning fired once (owner call 39, whose test passed); in the next call a 229 s `verify` still ran after a `;` though the commit before it had failed
OPT-221: helped, S4's `verify -- --changed` had 175000 ms, moved to the background and was read after one 20 s wait; the calls after it cost 27k and 28k, with no full rewrite
OPT-222: not exercised, no leaf ran `truth-check -- --rows`; the probe matched report text
OPT-223: not exercised, nobody checked chosen pairs; the probe matched report text
OPT-224: no effect, S1 sent two timings in one message (calls 30 and 31, 5.4 minutes) and the next call wrote the whole context again (184k); the sentence is in `worker.md`, which a `researcher` does not get
OPT-226: not exercised, no law breaks were printed; the probe matched a story's text
OPT-236: not exercised, the owner ran no solver check; the probe matched the stories' proof commands
OPT-237: not exercised, no `full-check` ran; the probe matched written text
OPT-238: not exercised, the owner edited nothing under `src/parse/`; the probe matched written text
OPT-243: no effect, it fired once, on the auditor (call 17), whose 76 s script gave the result its next step needed; no owner waited on a scratch script
OPT-249: not exercised, no build failed
OPT-251: not exercised, a docs-only story starts no baseline, so the hook had none to read; S4 met the missing `xstate` alone, and the owner ran `npm-ci.mjs` after S4 reported
OPT-252: not exercised, no baseline ran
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
OPT-084: not exercised, probe matched nothing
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
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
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
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-245: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
