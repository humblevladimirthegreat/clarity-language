# Tips from claims-advanced

**Status:** IDEA, 2026-12-27 (retro of `claims-advanced.md`).
**Related:** [unit worktrees](../../../../scripts/unit-worktree.ts), [the scoped check](../../../../scripts/verify.ts), [the claims report](../../../meta/grammar-tables.md#claims)

Two phases, 11 workers, 9 researchers: 13.5M weighted tokens, $41.82, 91 minutes. The effort (`xhigh`) fitted: a claim that says less than its sentence passes every check, and the first readers found a difference in 22 of the 71 sentences. The epic ends with this story, so a fix that serves only claims is worth little now. Savings are estimates.

## Problem

Token findings:

1. **One leaf held six small pages, and ran out of context** (high confidence on the cause, medium on the time, medium-low on the tokens). C6 had 12 sentences, as C4 and C5 did, but on six pages with six subjects and as many grammar files. It stopped at its limit with 5 done (phase 1, 966k), after reading the pages and trying the examples of sentences it never wrote (calls 17, 18, 23, 24, 35 to 37). A second writer read the rules, the types and the word groups again (calls 1 to 7) and did the other 7 (596k). About 200k was spent twice. The other five leaves were through their second comparison at 23:55, C6 only at 00:11: about 16 minutes of the critical path. It also kept the owner in the phase past 300k. Two leaves of three pages, started with the rest, would have cost neither.
2. **Leaves looked up stale blocks that only the merge refreshes** (high confidence on the cause, medium on the cost). A leaf that edits a grammar page gets `FAIL` from its scoped check on that page's generated blocks and stamps. Six leaves then went through `verify -- --last` or `verify-last.log` to learn that nothing was theirs: C1 (call 52), C2 (51), its fixer (21), C4 (41 to 43), C6 (49) and its second writer (47). About 150k, where a verdict line that names them would cost nearly nothing.
3. **Every leaf added lines at one place in `word-groups.ts`** (high confidence). Each merge after the first conflicted, though both sides only added lines. The owner wrote a loop that keeps both sides, aborted a pick that came up twice, and resolved C6's conflict the same way (phase 1, calls 90, 91 and 104). Since the resolved patches differed, `unit-worktree -- remove` then refused the merged units, and the owner compared the lines with a script and forced it (calls 113 to 115). About 160k at 286k to 323k of context, where about 25k would do.

Time findings:

4. **The build that times the claims ran alone, after the phase's other work** (high confidence on the wait, medium-low on the saving). Phase 2 started an ordinary baseline build at 00:19 and the build with no pass kept at 00:29, then waited 6.7 minutes with nothing else to do (calls 51 to 54). Only documents changed between the two. One build with no pass kept, at the start of the phase, could have run beside the ten minutes of reading and writing.
5. **`grammar-rows -- --claims` over every page, for a question `--unclaimed` answers** (high confidence). The Definition of Done names the bare command. In phase 1 it passed its 120 s timeout (call 9), and the owner slept 60 s and 45 s more for it (calls 13 and 16) before it ran `--unclaimed` (call 17). In phase 2 it passed the timeout again (call 16). About 6 minutes, where a few seconds would do.

Not findings:

- **The owner's calls past 300k** (phase 1, calls 98 to 122): claims nobody has compared fail the gate, so it could not hand off before C6 was done. Finding 1 is the cause.
- **What the leaves share** (`types.ts`, `grammar-tables.md`, the word groups): the rules each writer needs.
- **Settling the readers' differences:** four fixers, 1.17M, for the 22 sentences.
- **The approach:** the fourth case of `claim-forms-by-letters.md` took part of one fixer, and phase 2 added none.

## Sketch

1. **For finding 1:** in `docs/meta/procedures/planning.md`, the rule for sizing a leaf: for sentences to claim, count pages and subjects as well as sentences, and split a leaf with more than about three pages.
   - **Confidence:** medium
   - **Tier:** `opportunity: leaf-sized-past-its-context, about 200k weighted tokens and 16 critical-path minutes`
2. **For finding 2:** `scripts/verify.ts` and `scripts/lib/changed-scope.ts`: in a unit worktree, count the stale blocks and stamps of the pages the leaf changed in the verdict line, as *refreshed after the merge*.
   - **Confidence:** medium
   - **Tier:** `opportunity: leaf-verify-own-page-stale-keys, about 150k weighted tokens`
3. **For finding 3:** a flag `--union FILE` for `merge` in `scripts/unit-worktree.ts`: when a pick conflicts in that file alone and both sides only added lines, keep both sides and go on. The refusal of `remove` has its own fix, sketch 4 of `tips-from_claims-intermediate-first.md`, which now has a second run behind it.
   - **Confidence:** medium
   - **Tier:** `opportunity: unit-merge-same-spot-additions, about 135k weighted tokens`
4. **For finding 4:** where a Definition of Done asks for the time of a build with no pass kept, its item says to run that build first in the phase, before the tree changes, in place of a later one. Whether it can also stand in for the baseline is not tried: `verify -- --baseline` would have to hand on `BUILD_NO_CACHE` and `CLAIMS_NO_CACHE`.
   - **Confidence:** medium-low
   - **Tier:** `opportunity: done-item-repeats-full-build, about 6.7 critical-path minutes`
5. **For finding 5:** in `docs/meta/grammar-tables.md`, at the entry for `grammar-rows -- --claims [PAGE|BAND…]`, which does not name the flag: `--unclaimed` lists only the sentences with neither a claim nor a verdict, in seconds, while the list of every page takes over two minutes.
   - **Confidence:** medium-low: both owners took the command from the story, and no story that names it is left
   - **Tier:** `deferred: a later retro finds another owner that ran grammar-rows -- --claims over every page to learn which sentences have no claim`
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims\s*(?:\d?>|\||;|$)/`

## Open questions

1. **How should leaves that add to one shared file merge?** (a) The flag of sketch 3. (b) `merge=union` for `word-groups.ts` in `.gitattributes`. (c) Each leaf adds at a place of its own. **Recommendation:** (a), **medium** confidence. The queue reads (b) as leave for two stories to change the file at once, and nobody checks (c).

## Ledger watch

OPT-025: not exercised, the workers' log lookups were for stale blocks and stamps, none for a `no verdict` sentence
OPT-046: not exercised, the start baseline had reached every job before the leaves' scoped checks
OPT-051: helped, 9 `diagnose-background` fires (7 on workers, 2 on owners); the leaves then waited on the same run in calls of 170 s at most, and no heredoc hung
OPT-060: not exercised, no follow-ups refill; phase 2 read `follow-ups.md` only to add to it
OPT-065: not exercised, the one `lookup-chain` fire was on a worker (C3)
OPT-071: not exercised, no owner had a `lookup-chain` fire
OPT-085: not exercised, six leaves ran at once, and nothing points to a wave over the leaf cap or a memory stop
OPT-097: not exercised, all six writers started in one wave
OPT-098: not exercised, no leaf trimmed or rewrote tests
OPT-101: not exercised, no parked handoff
OPT-123: not exercised, no owner had a `lookup-chain` fire
OPT-152: not exercised, no machine stop
OPT-153: not exercised, no leaf wrote a foreign-word fence
OPT-154: no effect, phase 2 ran `--changed --lints` on its documents (call 49) and it caught nothing; the full `verify` then passed
OPT-195: not exercised, no list of over 100 examples; phase 2 asked the parser and the solver about the 73 pending claims by script (call 33)
OPT-207: no effect, the warning came once in each of the two owners and in ten leaves; after it, owner calls still joined checks with `;` (phase 1 call 104, phase 2 call 62), and no long check was seen to run on after a failure
OPT-249: not exercised, no build failed
OPT-254: not exercised, no `verify` after a render failed on a cite
OPT-261: not exercised, `engine-diff` showed 0 differences, so nothing was taken back
OPT-270: no effect, the first readers found a difference in 22 of 71 sentences (31%, against 32% before and 21% in `claims-intermediate-rest`), and 4 fixers and the owner settled them
OPT-276: not exercised, 9 `diagnose-background` fires, and no agent set out to stop its call
OPT-281: no effect, six leaves still ran `verify -- --last` or searched the log, C6 with a `grep -v` (call 49), now mostly for stale blocks and stamps (finding 2)
OPT-282: no effect, both owners still ran the whole list past its 120 s timeout (about 6 minutes, finding 5); the two C6 writers used `--unclaimed` from the start
OPT-283: helped, the owner stamped the claims of five leaves in one call (92), and the later rounds in one call each (101, 109)
OPT-284: helped, phase 2 timed the claims with `CLAIMS_NO_CACHE=1` in one build (call 51) and edited no script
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
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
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
OPT-245: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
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
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-285: not exercised, probe matched nothing

## Sizes

First estimate 1, map forecast 1, phases run 2. The second phase was the close: the epic's section, the pending claims, the timing. No story was resized: the epic has no open story, and none outside it writes claims or has a list of sentences to judge by hand.

- **Left alone, engine or tooling work of another kind:** the stories of `provider-agnostic.md`, `effect-v4.md`, `separate-runner.md` and `recall-check-in-runs.md`.
- **Left alone, grammar work with another cost:** `forms-trade-retie-gaps-7`, `forms-tree-trade-trial-8` (trades of the forms tree), `simplify-joins-adjective-swap` and `simplify-joins-front-joins` (a change of the language).
- **Left alone, no size to change:** the two refills and `mind-map-node-font`.
